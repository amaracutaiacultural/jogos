/* Repassa o endereço antigo (arte-e-caos.onrender.com) para o servidor único, páginas e partidas (WebSocket). */
'use strict';
const http=require('http'),https=require('https');
const DESTINO=new URL(process.env.DESTINO||'https://rabo-solto.onrender.com/arte'),lib=DESTINO.protocol==='https:'?https:http;
const opcoes=req=>({hostname:DESTINO.hostname,port:DESTINO.port||(lib===https?443:80),method:req.method,path:DESTINO.pathname.replace(/\/$/,'')+req.url,
 headers:Object.assign({},req.headers,{host:DESTINO.host})});
const server=http.createServer((req,res)=>{const p=lib.request(opcoes(req),r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
 p.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});req.pipe(p)});
server.on('upgrade',(req,socket,head)=>{socket.on('error',()=>{});const p=lib.request(opcoes(req));
 p.on('upgrade',(r,outro,resto)=>{outro.on('error',()=>socket.destroy());socket.on('close',()=>outro.destroy());outro.on('close',()=>socket.destroy());
  let h='HTTP/1.1 101 Switching Protocols\r\n';for(let i=0;i<r.rawHeaders.length;i+=2)h+=r.rawHeaders[i]+': '+r.rawHeaders[i+1]+'\r\n';
  socket.write(h+'\r\n');if(resto.length)socket.write(resto);if(head.length)outro.write(head);socket.pipe(outro).pipe(socket)});
 p.on('response',()=>socket.destroy());p.on('error',()=>socket.destroy());p.end()});
server.listen(process.env.PORT||3000,()=>console.log('Encaminhando para '+DESTINO.href));
