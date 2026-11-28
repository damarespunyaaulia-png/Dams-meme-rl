const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('ws');
require('dotenv').config();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
if (ADMIN_PASSWORD.length < 12) { console.error('Set ADMIN_PASSWORD in .env (minimum 12 characters).'); process.exit(1); }
let price = Number(process.env.START_PRICE || 1000);
let direction = 'normal';
let candleStart = Date.now();
let candles = Array.from({length:60},(_,i)=>{const p=price+(Math.random()-.5)*8;return {o:p,c:p,h:p+Math.random()*3,l:p-Math.random()*3};});
const clients = new Set();
const players = new Map();
const server = http.createServer((req,res)=>{
  let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  if (pathname === '/') pathname = '/index.html';
  const file = path.join(__dirname, pathname.replace(/^\/+/,''));
  if (!file.startsWith(__dirname) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('Not found'); }
  const ext=path.extname(file); const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
  res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'no-store'}); fs.createReadStream(file).pipe(res);
});
const wss = new WebSocket.Server({server});
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function broadcast(obj){for(const c of clients)send(c,obj);}
function isAdmin(ws){return ws.admin===true;}
wss.on('connection',ws=>{
  clients.add(ws); ws.admin=false; ws.playerId=null;
  send(ws,{type:'market_state',price,direction,candles});
  ws.on('message',raw=>{
    let m; try{m=JSON.parse(raw.toString())}catch{return;}
    if(!m||typeof m.type!=='string')return;
    if(m.type==='admin_login'){
      const supplied=String(m.password||'');
      const a=Buffer.from(supplied),b=Buffer.from(ADMIN_PASSWORD);
      const ok=a.length===b.length && crypto.timingSafeEqual(a,b);
      ws.admin=ok; send(ws,ok?{type:'admin_ok'}:{type:'admin_error',message:'Password admin salah.'}); return;
    }
    if(m.type==='admin_logout'){ws.admin=false;return;}
    if(m.type==='identify'){
      const id=String(m.userId||'').slice(0,80); if(!id)return;
      if(ws.playerId&&players.get(ws.playerId)===ws)players.delete(ws.playerId);
      ws.playerId=id; players.set(id,ws); return;
    }
    if(m.type==='unidentify'){if(ws.playerId&&players.get(ws.playerId)===ws)players.delete(ws.playerId);ws.playerId=null;return;}
    if(m.type==='set_direction' && isAdmin(ws)){
      if(['normal','up','down'].includes(m.direction))direction=m.direction;
      broadcast({type:'market_tick',price,direction}); return;
    }
    if(m.type==='admin_spike' && isAdmin(ws)){
      const d=Number(m.direction); if(d!==1&&d!==-1)return;
      price=Math.max(10,price+d*35);let c=candles[candles.length-1];c.c=price;c.h=Math.max(c.h,price);c.l=Math.min(c.l,price);broadcast({type:'market_tick',price,direction,candles}); return;
    }
    if(m.type==='admin_credit' && isAdmin(ws)){
      const id=String(m.userId||'').slice(0,80),amount=Math.floor(Number(m.amount)||0),target=players.get(id);
      if(!id||amount<=0||amount>1000000000){send(ws,{type:'notice',message:'ID atau nominal saldo tidak valid.'});return;}
      if(!target||target.readyState!==WebSocket.OPEN){send(ws,{type:'notice',message:'Pemain tidak online. Saldo tidak dikirim.'});return;}
      send(target,{type:'credit',userId:id,amount});send(ws,{type:'notice',message:`Perintah tambah saldo Rp${amount.toLocaleString('id-ID')} dikirim ke pemain online.`});return;
    }
  });
  ws.on('close',()=>{clients.delete(ws);if(ws.playerId&&players.get(ws.playerId)===ws)players.delete(ws.playerId);});
});
setInterval(()=>{
  const profile=10; let delta=direction==='up'?(Math.random()*profile*1.8+profile*.2):direction==='down'?-(Math.random()*profile*1.8+profile*.2):(Math.random()-.5)*profile*1.6;
  price=Math.max(10,price+delta);
  let c=candles[candles.length-1]; c.c=price;c.h=Math.max(c.h,price);c.l=Math.min(c.l,price);
  if(Date.now()-candleStart>=300000){candles.push({o:price,c:price,h:price,l:price});if(candles.length>60)candles.shift();candleStart=Date.now();}
  broadcast({type:'market_tick',price,direction,candles});
},1800);
server.listen(PORT,()=>console.log(`DAMS MEME RL running on port ${PORT}`));
