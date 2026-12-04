// Máy chủ chơi nhiều người cho Xe Sinh Tồn 3D.
// Vừa phục vụ trang game (index.html, game.js, assets/) vừa chạy WebSocket ở /ws.
// Chạy: node server/server.js   (cổng lấy từ biến PORT, mặc định 8080)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const {WebSocketServer} = require('ws');

const ROOT = path.join(__dirname, '..');
const PORT = +process.env.PORT || 8080;
const PROTO = 1;
const MAX_PLAYERS = 8;
const MAX_MSG = 24 * 1024;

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

/* ---------- rooms ---------- */
// Mỗi phòng có đồng hồ ngày/đêm và thời tiết chung cho mọi người.
const rooms = new Map();
const WXT = ['clear', 'cloudy', 'rain', 'storm'];
function getRoom(code) {
  let r = rooms.get(code);
  if (!r) { r = {code, players: new Map(), time: 8, day: 1, wx: 'clear', wxT: 90}; rooms.set(code, r); }
  return r;
}
const worldMsg = r => JSON.stringify({t: 'world', time: r.time, day: r.day, wx: r.wx});
function bcast(r, s, except) { for (const p of r.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); }

let last = Date.now();
setInterval(() => {
  const now = Date.now(), dt = Math.min(5, (now - last) / 1000); last = now;
  for (const r of rooms.values()) {
    r.time += dt / 15;                      // 15 giây thật = 1 giờ trong game (giống bản chơi đơn)
    if (r.time >= 24) { r.time -= 24; r.day++; }
    r.wxT -= dt;
    if (r.wxT <= 0) { const q = Math.random(); r.wx = q < .42 ? 'clear' : q < .62 ? 'cloudy' : q < .86 ? 'rain' : 'storm'; r.wxT = 50 + Math.random() * 90; }
    bcast(r, worldMsg(r));
  }
}, 2000);

/* ---------- sanitizing ---------- */
const LOOK_KEYS = ['g', 'face', 'skin', 'hair', 'hairC', 'beard', 'outfit', 'outC', 'hat', 'cape', 'top', 'back', 'eyes'];
function cleanLook(l) {
  const o = {};
  if (!l || typeof l !== 'object') return o;
  for (const k of LOOK_KEYS) { const v = l[k]; if (v === null || (typeof v === 'string' && v.length <= 24 && /^[#\w-]*$/.test(v))) o[k] = v; }
  return o;
}
const cleanName = n => String(n || 'Bạn').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Bạn';
const cleanRoom = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const num = v => typeof v === 'number' && isFinite(v) ? v : 0;

/* ---------- websocket ---------- */
const wss = new WebSocketServer({server, path: '/ws', maxPayload: MAX_MSG});
let nextId = 1;
wss.on('connection', ws => {
  let me = null, room = null;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (data, isBin) => {
    if (isBin) return;
    let m;
    try { m = JSON.parse(data.toString()); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (!me) {
      if (m.t !== 'hello') return;
      if (m.v !== PROTO) { ws.send(JSON.stringify({t: 'err', msg: 'Phiên bản game khác máy chủ. Hãy tải lại trang.'})); ws.close(); return; }
      const code = cleanRoom(m.room);
      if (!code) { ws.send(JSON.stringify({t: 'err', msg: 'Mã phòng không hợp lệ'})); ws.close(); return; }
      room = getRoom(code);
      if (room.players.size >= MAX_PLAYERS) { ws.send(JSON.stringify({t: 'err', msg: 'Phòng đã đủ ' + MAX_PLAYERS + ' người'})); ws.close(); room = null; return; }
      me = {id: nextId++, ws, name: cleanName(m.name), look: cleanLook(m.look), st: null};
      ws.send(JSON.stringify({t: 'welcome', id: me.id, room: code, players: [...room.players.values()].map(p => ({id: p.id, name: p.name, look: p.look, st: p.st}))}));
      ws.send(worldMsg(room));
      room.players.set(me.id, me);
      bcast(room, JSON.stringify({t: 'join', id: me.id, name: me.name, look: me.look}), me);
      return;
    }
    switch (m.t) {
      case 'st':   // trạng thái người chơi, gửi cho mọi người khác
        me.st = m.s && typeof m.s === 'object' ? m.s : null;
        bcast(room, JSON.stringify({t: 'st', id: me.id, s: me.st}), me);
        break;
      case 'zs': case 'ev':   // zombie mình quản lý, hiệu ứng (chém, bắn)
        bcast(room, JSON.stringify(Object.assign({}, m, {from: me.id})), me);
        break;
      case 'chat': {
        const text = String(m.text || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 120);
        if (text) bcast(room, JSON.stringify({t: 'chat', from: me.id, name: me.name, text}));
        break;
      }
      case 'look':
        me.name = cleanName(m.name); me.look = cleanLook(m.look);
        bcast(room, JSON.stringify({t: 'join', id: me.id, name: me.name, look: me.look}), me);
        break;
      case 'hitZ': case 'dmg': case 'kill': {   // gửi riêng cho một người
        const to = room.players.get(num(m.to));
        if (to && to.ws.readyState === 1) to.ws.send(JSON.stringify(Object.assign({}, m, {from: me.id})));
        break;
      }
    }
  });
  ws.on('close', () => {
    if (!me || !room) return;
    room.players.delete(me.id);
    bcast(room, JSON.stringify({t: 'leave', id: me.id}));
    if (!room.players.size) rooms.delete(room.code);
  });
  ws.on('error', () => {});
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 20000);

server.listen(PORT, () => console.log('Xe Sinh Tồn 3D đang chạy ở http://localhost:' + PORT));
