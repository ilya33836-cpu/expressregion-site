import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'

const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',jpg:'image/jpeg',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml',pdf:'application/pdf'}
createServer(async(req,res)=>{
 const send=(code,data='',type='text/plain')=>{
  res.writeHead(code,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"})
  res.end(data)
 }
 try{
  if(req.method!=='GET')return send(404)
  let path=req.url.split('?')[0]
  if(path==='/')path='/index.html'
  const type=types[path.split('.').pop()]
  if(!/^\/[\w-]+\.(html|css|js|jpg|webp|avif|svg|pdf)$/.test(path)||!type)return send(404)
  return send(200,await readFile(join(import.meta.dirname,'docs',path.slice(1))),type)
 }catch(error){send(error.code==='ENOENT'?404:500)}
}).listen(Number(process.env.PORT||4186),process.env.HOST||'127.0.0.1')
