// Máy chủ chơi nhiều người cho Xe Sinh Tồn 3D.
// Vừa phục vụ trang game (index.html, game.js, assets/) vừa chạy WebSocket ở /ws.
// Chạy: node server/server.js   (cổng lấy từ biến PORT, mặc định 8080; số người tối đa từ MAX_PLAYERS, mặc định 50)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const {WebSocketServer} = require('ws');
const {makeAccounts} = require('./accounts');

const ROOT = path.join(__dirname, '..');
const PORT = +process.env.PORT || 8080;
const PROTO = 5;
const MAX_PLAYERS = Math.max(2, +process.env.MAX_PLAYERS || 50);
const MAX_MSG = 24 * 1024, MAX_SAVE_MSG = 420 * 1024;
const acc = makeAccounts();

/* ---------- static files (đọc sẵn vào bộ nhớ, nén gzip) ---------- */
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8'};
const FILES = new Map();
function addFile(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  FILES.set('/' + rel, {buf, gz: zlib.gzipSync(buf, {level: 9}), type: TYPES[path.extname(rel)]});
}
addFile('index.html');
addFile('game.js');
for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) if (f.endsWith('.txt')) addFile('assets/' + f);

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400).end(); return; }
  if (p === '/healthz') { res.writeHead(200, {'content-type': 'text/plain'}).end('ok'); return; }
  if (p === '/') p = '/index.html';
  const f = FILES.get(p);
  if (!f || (req.method !== 'GET' && req.method !== 'HEAD')) { res.writeHead(404, {'content-type': 'text/plain; charset=utf-8'}).end('Không tìm thấy'); return; }
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const body = gz ? f.gz : f.buf;
  const h = {'content-type': f.type, 'content-length': body.length, 'cache-control': p === '/index.html' || p === '/game.js' ? 'no-cache' : 'public, max-age=86400', 'vary': 'accept-encoding'};
  if (gz) h['content-encoding'] = 'gzip';
  res.writeHead(200, h);
  res.end(req.method === 'HEAD' ? undefined : body);
});

/* ---------- one shared world ---------- */
// Mọi người chơi cùng một thế giới: chung bản đồ, ngày/đêm và thời tiết.
// Mỗi người chỉ nhận trạng thái của người ở gần và của đồng đội trong tổ đội.
const world = {players: new Map(), time: 8, day: 1, wx: 'clear', wxT: 90};
const WXT = ['clear', 'cloudy', 'rain', 'storm'];
const worldMsg = () => JSON.stringify({t: 'world', time: world.time, day: world.day, wx: world.wx, n: world.players.size});
function bcast(s, except) { for (const p of world.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); }
const sendTo = (p, m) => { if (p && p.ws.readyState === 1) p.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
const posOf = p => p.st ? (p.st.in && Array.isArray(p.st.car) ? [num(p.st.car[0]), num(p.st.car[1])] : [num(p.st.x), num(p.st.z)]) : null;
// a recipient hears a sender when they are within range, or in the same party
function near(a, b, r) { const pa = posOf(a), pb = posOf(b); return !!(pa && pb && Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) < r); }
const mates = (a, b) => !!a.party && a.party === b.party;
function relay(from, s, r) { for (const p of world.players.values()) if (p !== from && (mates(p, from) || near(p, from, r))) sendTo(p, s); }

/* ---------- the shared boats: 7 at the sea port, then 4 rowboats along the beach (same order as FLEET in src/p6d.js) ----------
   Chỉ nhớ trong lúc máy chủ chạy (không lưu). null = đang neo ở cảng. by = id người đang lái. */
const NBOATS = 11, BOAT_IDLE = 20 * 60 * 1000;
const boats = new Array(NBOATS).fill(null);
const boatsMsg = () => JSON.stringify({t: 'boats', b: boats.map(b => b ? [b.x, b.z, b.a, b.f, b.by, b.h] : null)});
const boatIdx = i => Number.isInteger(i) && i >= 0 && i < NBOATS ? i : -1;
function boatPos(b, m) { const x = num(m.x), z = num(m.z); if (x > -200 && x < 2100 && z > -200 && z < 2100) { b.x = x; b.z = z; b.a = num(m.a); } if (typeof m.f === 'number' && isFinite(m.f)) b.f = Math.max(0, Math.min(100, m.f)); if (typeof m.h === 'number' && isFinite(m.h)) b.h = Math.max(0, Math.min(300, m.h)); }
function freeBoats(p) { let ch = false; for (const b of boats) if (b && b.by === p.id) { b.by = 0; b.t = Date.now(); ch = true; } if (ch) bcast(boatsMsg()); }

/* ---------- military airdrop: one crate a day at a random hour, inside the army base ----------
   The first player to open it gets the vehicle inside (tank, fighter jet or small plane). */
const MD_SPOTS = [[1384, 1640], [1352, 1742], [1420, 1702], [1460, 1622], [1372, 1655], [1404, 1652]];
let md = null, mdPlan = {day: world.day, h: world.time + .5 + Math.random() * Math.max(0, 23 - world.time)};
const mdMsg = () => md ? JSON.stringify({t: 'md', id: md.id, x: md.x, z: md.z, k: md.k, age: (Date.now() - md.t) / 1000, by: md.by, name: md.byName}) : null;
function mdTick() {
  if (mdPlan.day !== world.day) mdPlan = {day: world.day, h: .5 + Math.random() * 23};
  if (!mdPlan.done && world.time >= mdPlan.h) {
    mdPlan.done = true;
    const s = MD_SPOTS[Math.random() * MD_SPOTS.length | 0], q = Math.random();
    md = {id: world.day, x: s[0] + (Math.random() - .5) * 4, z: s[1] + (Math.random() - .5) * 4, k: q < .4 ? 'plane' : q < .75 ? 'tank' : 'jet', t: Date.now(), by: 0, byName: ''};
    if (world.players.size) bcast(mdMsg());
  }
}

let last = Date.now();
setInterval(() => {
  const now = Date.now(), dt = Math.min(5, (now - last) / 1000); last = now;
  world.time += dt / 30;                      // 30 giây thật = 1 giờ trong game (giống bản chơi đơn)
  if (world.time >= 24) { world.time -= 24; world.day++; }
  world.wxT -= dt;
  if (world.wxT <= 0) { const q = Math.random(); world.wx = q < .42 ? 'clear' : q < .62 ? 'cloudy' : q < .86 ? 'rain' : 'storm'; world.wxT = 50 + Math.random() * 90; }
  if (world.players.size) bcast(worldMsg());
  mdTick();
  let ch = false;
  for (let i = 0; i < NBOATS; i++) { const b = boats[i]; if (b && !b.by && (!world.players.size || now - b.t > BOAT_IDLE)) { boats[i] = null; ch = true; } }  // tàu bỏ lâu thì về cảng
  if (world.players.size && (ch || boats.some(b => b && b.by))) bcast(boatsMsg());
  for (const [id, pt] of parties) for (const [to, t] of pt.invites) if (now - t > 60000) pt.invites.delete(to);
}, 2000);

/* ---------- parties (tổ đội) ---------- */
const PARTY_MAX = 8;
const parties = new Map();
let nextParty = 1;
const CODE_A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() { let c; do { c = ''; for (let i = 0; i < 5; i++) c += CODE_A[Math.random() * CODE_A.length | 0]; } while ([...parties.values()].some(p => p.code === c)); return c; }
const partyMsg = pt => JSON.stringify(pt ? {t: 'party', id: pt.id, code: pt.code, leader: pt.leader, members: [...pt.members]} : {t: 'party', id: 0});
function partySync(pt) { const s = partyMsg(pt); for (const id of pt.members) sendTo(world.players.get(id), s); }
const info = (p, msg) => sendTo(p, {t: 'info', msg});
function createParty(p) { const pt = {id: nextParty++, code: newCode(), leader: p.id, members: new Set([p.id]), invites: new Map()}; parties.set(pt.id, pt); p.party = pt.id; partySync(pt); return pt; }
function joinParty(p, pt) {
  if (p.party === pt.id) return;
  if (pt.members.size >= PARTY_MAX) { info(p, 'Tổ đội đã đủ ' + PARTY_MAX + ' người'); return; }
  if (p.party) leaveParty(p, true);
  pt.members.add(p.id); p.party = pt.id; pt.invites.delete(p.id);
  for (const id of pt.members) if (id !== p.id) info(world.players.get(id), p.name + ' đã vào tổ đội');
  partySync(pt);
}
function leaveParty(p, quiet) {
  const pt = parties.get(p.party); p.party = 0;
  if (!pt) return;
  pt.members.delete(p.id);
  if (!quiet) sendTo(p, partyMsg(null));
  if (pt.members.size <= 1) {                 // còn một người thì giải tán
    for (const id of pt.members) { const q = world.players.get(id); if (q) { q.party = 0; sendTo(q, partyMsg(null)); info(q, 'Tổ đội đã giải tán'); } }
    parties.delete(pt.id); return;
  }
  if (pt.leader === p.id) { pt.leader = pt.members.values().next().value; }
  for (const id of pt.members) info(world.players.get(id), p.name + ' đã rời tổ đội');
  partySync(pt);
}
function partyCmd(me, m) {
  const pt = parties.get(me.party);
  switch (m.t) {
    case 'pNew': if (!pt) createParty(me); break;
    case 'pInv': {
      const to = world.players.get(num(m.to));
      if (!to || to === me) return;
      if (mates(to, me)) { info(me, to.name + ' đã ở trong tổ đội'); return; }
      const p2 = pt || createParty(me);
      if (p2.members.size >= PARTY_MAX) { info(me, 'Tổ đội đã đủ ' + PARTY_MAX + ' người'); return; }
      p2.invites.set(to.id, Date.now());
      sendTo(to, {t: 'pInvite', party: p2.id, from: me.id, name: me.name, n: p2.members.size});
      info(me, 'Đã gửi lời mời tới ' + to.name);
      break;
    }
    case 'pAcc': {
      const p2 = parties.get(num(m.party));
      if (!p2 || !p2.invites.has(me.id)) { info(me, 'Lời mời đã hết hạn'); return; }
      joinParty(me, p2); break;
    }
    case 'pDec': {
      const p2 = parties.get(num(m.party));
      if (p2 && p2.invites.delete(me.id)) info(world.players.get(p2.leader), me.name + ' đã từ chối lời mời');
      break;
    }
    case 'pJoin': {
      const code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      const p2 = [...parties.values()].find(p => p.code === code);
      if (!p2) { info(me, 'Không tìm thấy tổ đội ' + code); return; }
      joinParty(me, p2); break;
    }
    case 'pLeave': if (pt) leaveParty(me); break;
    case 'pKick': {
      if (!pt || pt.leader !== me.id) return;
      const q = world.players.get(num(m.id));
      if (!q || q.party !== pt.id || q === me) return;
      info(q, 'Bạn đã bị mời ra khỏi tổ đội'); leaveParty(q); break;
    }
    case 'pLead': {
      if (!pt || pt.leader !== me.id || !pt.members.has(num(m.id))) return;
      pt.leader = num(m.id); partySync(pt); break;
    }
  }
}

/* ---------- sanitizing ---------- */
const LOOK_KEYS = ['g', 'head', 'face', 'skin', 'hair', 'hairC', 'beard', 'outfit', 'outC', 'hat', 'cape', 'top', 'back', 'eyes', 'uni', 'shirt', 'shirtC', 'pants', 'pantsC', 'shoes', 'shoesC', 'neck'];
function cleanLook(l) {
  const o = {};
  if (!l || typeof l !== 'object') return o;
  for (const k of LOOK_KEYS) { const v = l[k]; if (v === null || (typeof v === 'string' && v.length <= 24 && /^[#\w-]*$/.test(v))) o[k] = v; }
  return o;
}
const num = v => typeof v === 'number' && isFinite(v) ? v : 0;

/* ---------- websocket ---------- */
// Chơi online cần tài khoản: trước 'hello', người chơi gửi 'reg' (tạo tài khoản) hoặc 'login' (mật khẩu, hoặc mã ghi nhớ đăng nhập).
const wss = new WebSocketServer({server, path: '/ws', maxPayload: MAX_SAVE_MSG});
const online = new Map();      // tài khoản đang chơi -> ws
const ipOf = req => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';
async function authCmd(ws, m, ip) {
  if (m.v !== PROTO) { ws.send(JSON.stringify({t: 'err', msg: 'Phiên bản game khác máy chủ. Hãy tải lại trang.'})); ws.close(); return; }
  if (ws.authBusy || ws.acct) return;
  ws.authBusy = true;
  try {
    const res = m.t === 'reg' ? await acc.register(m.user, m.pass, ip) : m.tok ? await acc.resume(m.user, m.tok, ip) : await acc.login(m.user, m.pass, ip);
    if (ws.readyState !== 1) return;
    const old = online.get(res.r.k);
    if (old && old !== ws) { try { old.send(JSON.stringify({t: 'err', kick: 1, msg: 'Tài khoản của bạn vừa đăng nhập ở nơi khác'})); old.close(); } catch (e) {} }
    online.set(res.r.k, ws);
    ws.acct = res.r; ws.tok = res.tok;
    ws.send(JSON.stringify({t: 'auth', user: res.r.user, tok: res.tok, isNew: m.t === 'reg', save: res.r.save, saveT: res.r.saveT}));
  } catch (e) {
    if (!(e instanceof acc.AuthError)) console.error(e);
    ws.authFails = (ws.authFails || 0) + 1;
    if (ws.readyState === 1) ws.send(JSON.stringify({t: 'authErr', msg: e instanceof acc.AuthError ? e.message : 'Máy chủ gặp lỗi, thử lại sau'}));
    if (ws.authFails >= 8) ws.close();
  } finally { ws.authBusy = false; }
}
async function acctCmd(ws, m) {
  const r = ws.acct;
  try {
    if (m.t === 'save') { if (!(await acc.setSave(r, m.d === null ? null : m.d))) ws.send(JSON.stringify({t: 'info', msg: 'Tiến trình quá lớn, máy chủ không lưu được'})); }
    else if (m.t === 'pw') { await acc.changePw(r, m.old, m.pass, ws.tok); ws.send(JSON.stringify({t: 'pwOk'})); }
    else if (m.t === 'logout') { await acc.logout(r, ws.tok); ws.close(); }
  } catch (e) {
    if (!(e instanceof acc.AuthError)) console.error(e);
    ws.send(JSON.stringify({t: 'authErr', msg: e instanceof acc.AuthError ? e.message : 'Máy chủ gặp lỗi, thử lại sau', pw: m.t === 'pw'}));
  }
}
let nextId = 1;
const pub = p => ({id: p.id, name: p.name, look: p.look});
wss.on('connection', (ws, req) => {
  let me = null;
  const ip = ipOf(req);
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (data, isBin) => {
    if (isBin) return;
    let m;
    try { m = JSON.parse(data.toString()); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t !== 'save' && data.length > MAX_MSG) return;
    if (m.t === 'reg' || m.t === 'login') { authCmd(ws, m, ip); return; }
    if (m.t === 'save' || m.t === 'pw' || m.t === 'logout') { if (ws.acct) acctCmd(ws, m); return; }
    if (!me) {
      if (m.t !== 'hello') return;
      if (!ws.acct) { ws.send(JSON.stringify({t: 'authErr', msg: 'Hãy đăng nhập để chơi online'})); return; }
      if (m.v !== PROTO) { ws.send(JSON.stringify({t: 'err', msg: 'Phiên bản game khác máy chủ. Hãy tải lại trang.'})); ws.close(); return; }
      if (world.players.size >= MAX_PLAYERS) { ws.send(JSON.stringify({t: 'err', msg: 'Máy chủ đã đủ ' + MAX_PLAYERS + ' người, thử lại sau nhé'})); ws.close(); return; }
      me = {id: nextId++, ws, name: ws.acct.user, look: cleanLook(m.look), st: null, party: 0};
      ws.send(JSON.stringify({t: 'welcome', id: me.id, max: MAX_PLAYERS, partyMax: PARTY_MAX, players: [...world.players.values()].map(pub)}));
      ws.send(worldMsg());
      ws.send(boatsMsg());
      if (md) ws.send(mdMsg());
      world.players.set(me.id, me);
      bcast(JSON.stringify(Object.assign({t: 'join'}, pub(me))), me);
      if (m.party) partyCmd(me, {t: 'pJoin', code: m.party});
      return;
    }
    switch (m.t) {
      case 'st': {  // trạng thái người chơi: gửi cho người ở gần và đồng đội
        me.st = m.s && typeof m.s === 'object' ? m.s : null;
        const bt = me.st && Array.isArray(me.st.bt) ? me.st.bt : null, bi = bt ? boatIdx(bt[0]) : -1;
        if (bi >= 0 && bt[4] === 0 && boats[bi] && boats[bi].by === me.id) boatPos(boats[bi], {x: bt[1], z: bt[2], a: bt[3], f: bt[5], h: bt[6]});
        relay(me, JSON.stringify({t: 'st', id: me.id, s: me.st}), 300);
        break;
      }
      case 'zs':    // zombie mình quản lý
        relay(me, JSON.stringify(Object.assign({}, m, {from: me.id})), 220);
        break;
      case 'ev':    // hiệu ứng (chém, bắn)
        relay(me, JSON.stringify(Object.assign({}, m, {from: me.id})), 160);
        break;
      case 'chat': {
        const text = String(m.text || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 120);
        if (!text) break;
        if (m.ch === 'p') {
          const pt = parties.get(me.party);
          if (!pt) { info(me, 'Bạn chưa ở trong tổ đội'); break; }
          const s = JSON.stringify({t: 'chat', ch: 'p', from: me.id, name: me.name, text});
          for (const id of pt.members) sendTo(world.players.get(id), s);
        } else bcast(JSON.stringify({t: 'chat', from: me.id, name: me.name, text}));
        break;
      }
      case 'look':
        me.look = cleanLook(m.look);
        bcast(JSON.stringify(Object.assign({t: 'join'}, pub(me))), me);
        break;
      case 'hitZ': case 'dmg': case 'kill': {   // gửi riêng cho một người
        const to = world.players.get(num(m.to));
        if (to) sendTo(to, JSON.stringify(Object.assign({}, m, {from: me.id})));
        break;
      }
      case 'mdOpen': {  // mở hòm thính: ai đến trước được xe
        if (!md || md.by || md.id !== num(m.id)) { if (md) sendTo(me, mdMsg()); break; }
        const pp = posOf(me);
        if (!pp || Math.hypot(pp[0] - md.x, pp[1] - md.z) > 10) break;
        md.by = me.id; md.byName = me.name; bcast(mdMsg());
        break;
      }
      case 'bClaim': {  // xin lái một chiếc tàu
        const i = boatIdx(m.i); if (i < 0) break;
        const b = boats[i];
        if (b && b.by && b.by !== me.id && world.players.has(b.by)) { sendTo(me, boatsMsg()); break; }
        boats[i] = Object.assign(b || {x: null, z: null, a: null, f: null, h: null}, {by: me.id, t: Date.now()});
        bcast(boatsMsg());
        break;
      }
      case 'bFree': {   // rời tàu: tàu nằm lại chỗ đó
        const i = boatIdx(m.i); if (i < 0) break;
        const b = boats[i]; if (!b || b.by !== me.id) break;
        b.by = 0; b.t = Date.now(); boatPos(b, m);
        bcast(boatsMsg());
        break;
      }
      case 'bHull': {   // giáp tàu: cá mập húc khi mình ngồi sau, hoặc vá tàu người khác đang lái
        const i = boatIdx(m.i), d = num(m.d); if (i < 0 || !d || d < -60 || d > 150) break;
        const now = Date.now(); if (now - (me.hullT || 0) < 250) break; me.hullT = now;
        const b = boats[i] || (boats[i] = {x: null, z: null, a: null, f: null, h: null, by: 0, t: now});
        const drv = b.by && b.by !== me.id ? world.players.get(b.by) : null;
        if (drv) sendTo(drv, JSON.stringify({t: 'bHull', i, d}));
        else if (!b.by && typeof m.h === 'number' && isFinite(m.h)) { b.h = Math.max(0, Math.min(300, m.h)); bcast(boatsMsg()); }
        break;
      }
      case 'pNew': case 'pInv': case 'pAcc': case 'pDec': case 'pJoin': case 'pLeave': case 'pKick': case 'pLead':
        partyCmd(me, m);
        break;
    }
  });
  ws.on('close', () => {
    if (ws.acct && online.get(ws.acct.k) === ws) online.delete(ws.acct.k);
    if (!me) return;
    if (me.party) leaveParty(me, true);
    world.players.delete(me.id);
    freeBoats(me);
    bcast(JSON.stringify({t: 'leave', id: me.id}));
  });
  ws.on('error', () => {});
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 20000);

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { acc.flush(); process.exit(0); });
acc.init().then(async () => {
  const n = await acc.store.count();
  server.listen(PORT, () => console.log('Xe Sinh Tồn 3D đang chạy ở http://localhost:' + PORT + ' (tối đa ' + MAX_PLAYERS + ' người) · ' + n + ' tài khoản, lưu ở ' + acc.store.where));
}).catch(e => { console.error('Không mở được nơi lưu tài khoản: ' + e.message); process.exit(1); });
