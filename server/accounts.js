// Tài khoản người chơi cho máy chủ Xe Sinh Tồn 3D.
// Mỗi tài khoản: tên đăng nhập, mật khẩu (băm scrypt, có muối), các phiên "ghi nhớ đăng nhập" và tiến trình chơi online.
// Nơi lưu:
//   - có biến DATABASE_URL: lưu vào PostgreSQL (bảng xs_accounts, tự tạo). Dùng cách này trên Render gói miễn phí,
//     vì ổ đĩa ở đó bị xóa mỗi lần máy chủ khởi động lại.
//   - không có: lưu vào file server/data/accounts.json (đổi thư mục bằng biến DATA_DIR).
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const USER_RE = /^[\p{L}\p{N}_.]{3,14}$/u;
const PW_MIN = 6, PW_MAX = 64;
const TOKEN_DAYS = 60, TOKENS_MAX = 5;
const SAVE_MAX = 400 * 1024;
const keyOf = u => String(u).normalize('NFC').toLowerCase();
const sha = t => crypto.createHash('sha256').update(String(t)).digest('hex');
const scrypt = (pw, salt) => new Promise((res, rej) => crypto.scrypt(String(pw).normalize('NFC'), salt, 32, {N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024}, (e, k) => e ? rej(e) : res(k)));

class AuthError extends Error {}

/* ---------- storage ---------- */
class FileStore {
  constructor(dir) {
    this.dir = dir; this.file = path.join(dir, 'accounts.json'); this.m = new Map(); this.t = null;
    try { for (const r of JSON.parse(fs.readFileSync(this.file, 'utf8'))) if (r && r.k) this.m.set(r.k, r); } catch (e) { if (e.code !== 'ENOENT') console.error('Không đọc được ' + this.file + ': ' + e.message); }
  }
  get where() { return 'file ' + this.file; }
  async init() {}
  async get(k) { return this.m.get(k) || null; }
  async put(r) { this.m.set(r.k, r); if (!this.t) this.t = setTimeout(() => this.flush(), 1500); }
  flush() {
    clearTimeout(this.t); this.t = null;
    try {
      fs.mkdirSync(this.dir, {recursive: true});
      const tmp = this.file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify([...this.m.values()]));
      fs.renameSync(tmp, this.file);
    } catch (e) { console.error('Không ghi được ' + this.file + ': ' + e.message); }
  }
  async count() { return this.m.size; }
}
class PgStore {
  constructor(url) {
    let pg;
    try { pg = require('pg'); } catch (e) { throw new Error('Thiếu gói "pg": chạy npm install trong thư mục game'); }
    const ssl = process.env.PGSSL === '0' ? false : process.env.PGSSL === '1' || /sslmode=(require|verify)/.test(url) || !/@[\w-]+(:\d+)?\//.test(url) ? {rejectUnauthorized: false} : false;
    this.pool = new pg.Pool({connectionString: url.replace(/[?&]sslmode=[^&]*/, ''), ssl, max: 4});
    this.pool.on('error', e => console.error('PostgreSQL: ' + e.message));
    this.c = new Map(); this.q = new Map(); this.busy = new Set();
  }
  get where() { return 'PostgreSQL'; }
  async init() { await this.pool.query('create table if not exists xs_accounts (k text primary key, data jsonb not null, updated timestamptz not null default now())'); }
  async get(k) {
    if (this.c.has(k)) return this.c.get(k);
    const r = await this.pool.query('select data from xs_accounts where k=$1', [k]);
    const v = r.rows[0] ? r.rows[0].data : null;
    if (v) this.c.set(k, v);
    return v;
  }
  async put(r) { this.c.set(r.k, r); this.q.set(r.k, r); this.drain(r.k); }
  async drain(k) {    // one write at a time per account; the latest version wins
    if (this.busy.has(k)) return;
    this.busy.add(k);
    try {
      while (this.q.has(k)) {
        const r = this.q.get(k); this.q.delete(k);
        try { await this.pool.query('insert into xs_accounts (k,data,updated) values ($1,$2,now()) on conflict (k) do update set data=excluded.data, updated=now()', [k, r]); }
        catch (e) { console.error('PostgreSQL: không lưu được tài khoản: ' + e.message); if (!this.q.has(k)) this.q.set(k, r); await new Promise(f => setTimeout(f, 5000)); }
      }
    } finally { this.busy.delete(k); }
  }
  flush() {}
  async count() { const r = await this.pool.query('select count(*)::int n from xs_accounts'); return r.rows[0].n; }
}

/* ---------- accounts ---------- */
function makeAccounts() {
  const url = process.env.DATABASE_URL || '';
  const store = url ? new PgStore(url) : new FileStore(process.env.DATA_DIR || path.join(__dirname, 'data'));
  // too many wrong passwords: from one address, or against one account, wait a while
  const fails = new Map();
  const failKey = (kind, k) => kind + ':' + k;
  function checkFails(...keys) { const now = Date.now(); for (const k of keys) { const f = fails.get(k); if (f && f.n >= 8 && now - f.t < 10 * 60 * 1000) throw new AuthError('Sai mật khẩu nhiều lần. Thử lại sau 10 phút'); } }
  function addFail(...keys) { const now = Date.now(); for (const k of keys) { const f = fails.get(k); if (!f || now - f.t > 10 * 60 * 1000) fails.set(k, {n: 1, t: now}); else { f.n++; f.t = now; } } }
  setInterval(() => { const now = Date.now(); for (const [k, f] of fails) if (now - f.t > 15 * 60 * 1000) fails.delete(k); }, 5 * 60 * 1000).unref();

  async function newToken(r) {
    const tok = crypto.randomBytes(24).toString('base64url'), now = Date.now();
    r.tokens = (r.tokens || []).filter(t => t.exp > now).slice(-(TOKENS_MAX - 1));
    r.tokens.push({h: sha(tok), exp: now + TOKEN_DAYS * 864e5});
    return tok;
  }
  const userOk = u => typeof u === 'string' && USER_RE.test(u.normalize('NFC'));
  const pwOk = p => typeof p === 'string' && p.length >= PW_MIN && p.length <= PW_MAX;

  return {
    store, AuthError,
    async init() { await store.init(); },
    async register(user, pass, ip) {
      if (!userOk(user)) throw new AuthError('Tên tài khoản dài 3–14 ký tự, chỉ gồm chữ, số, dấu chấm hoặc gạch dưới, không có dấu cách');
      if (!pwOk(pass)) throw new AuthError('Mật khẩu dài từ ' + PW_MIN + ' đến ' + PW_MAX + ' ký tự');
      checkFails(failKey('reg', ip));
      user = user.normalize('NFC');
      const k = keyOf(user);
      if (await store.get(k)) throw new AuthError('Tên tài khoản "' + user + '" đã có người dùng');
      addFail(failKey('reg', ip));     // at most 8 new accounts per address every 10 minutes
      const salt = crypto.randomBytes(16).toString('hex');
      const r = {k, user, salt, hash: (await scrypt(pass, salt)).toString('hex'), created: Date.now(), last: Date.now(), tokens: [], save: null, saveT: 0};
      if (await store.get(k)) throw new AuthError('Tên tài khoản "' + user + '" đã có người dùng');
      const tok = await newToken(r);
      await store.put(r);
      return {r, tok};
    },
    async login(user, pass, ip) {
      if (typeof user !== 'string' || !user) throw new AuthError('Nhập tên tài khoản');
      const k = keyOf(user);
      checkFails(failKey('ip', ip), failKey('acc', k));
      const r = userOk(user) ? await store.get(k) : null;
      const salt = r ? r.salt : 'x'.repeat(32);
      const h = await scrypt(typeof pass === 'string' ? pass.slice(0, PW_MAX) : '', salt);   // same work either way
      if (!r || !pwOk(pass) || !crypto.timingSafeEqual(h, Buffer.from(r.hash, 'hex'))) { addFail(failKey('ip', ip), failKey('acc', k)); throw new AuthError('Sai tên tài khoản hoặc mật khẩu'); }
      fails.delete(failKey('acc', k));
      r.last = Date.now();
      const tok = await newToken(r);
      await store.put(r);
      return {r, tok};
    },
    async resume(user, tok, ip) {   // "ghi nhớ đăng nhập"
      if (typeof user !== 'string' || typeof tok !== 'string' || tok.length > 80) throw new AuthError('Phiên đăng nhập không hợp lệ');
      checkFails(failKey('ip', ip));
      const r = await store.get(keyOf(user)), h = sha(tok), now = Date.now();
      const t = r && (r.tokens || []).find(x => x.h === h && x.exp > now);
      if (!t) { addFail(failKey('ip', ip)); throw new AuthError('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại'); }
      r.last = now; t.exp = now + TOKEN_DAYS * 864e5;
      await store.put(r);
      return {r, tok};
    },
    async logout(r, tok) { const h = sha(tok || ''); r.tokens = (r.tokens || []).filter(t => t.h !== h); await store.put(r); },
    async changePw(r, old, nw, keepTok) {
      if (!pwOk(nw)) throw new AuthError('Mật khẩu mới dài từ ' + PW_MIN + ' đến ' + PW_MAX + ' ký tự');
      const h = await scrypt(typeof old === 'string' ? old.slice(0, PW_MAX) : '', r.salt);
      if (!crypto.timingSafeEqual(h, Buffer.from(r.hash, 'hex'))) throw new AuthError('Mật khẩu hiện tại không đúng');
      r.salt = crypto.randomBytes(16).toString('hex');
      r.hash = (await scrypt(nw, r.salt)).toString('hex');
      const kh = sha(keepTok || '');
      r.tokens = (r.tokens || []).filter(t => t.h === kh);     // sign out everywhere else
      await store.put(r);
    },
    async setSave(r, d) {
      if (d !== null && (typeof d !== 'string' || d.length > SAVE_MAX)) return false;
      r.save = d; r.saveT = Date.now();
      await store.put(r);
      return true;
    },
    flush() { store.flush(); }
  };
}
module.exports = {makeAccounts};
