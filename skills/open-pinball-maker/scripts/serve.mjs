// Development server for a self-contained reference or a private build.
// node scripts/serve.mjs [static-directory] [port]   (port 0 = choose a free one)
import {createServer} from 'node:http'
import {createReadStream, realpathSync,statSync} from 'node:fs'
import {resolve,relative,isAbsolute,extname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=realpathSync(process.argv[2]||fileURLToPath(new URL('../assets/reference/play/',import.meta.url)))
const port=Number(process.argv[3]||0)
const mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.txt':'text/plain','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.webp':'image/webp','.wav':'audio/wav','.zip':'application/zip','.svg':'image/svg+xml','.woff2':'font/woff2','.wasm':'application/wasm'}
const server=createServer((req,res)=>{
 try{
   if(!['HEAD','GET'].includes(req.method)){res.writeHead(405);res.end();return}
   const u=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
   let f=resolve(root,'.'+u)
   if(statSync(f).isDirectory())f=join(f,'index.html')
   f=realpathSync(f)
   const rel=relative(root,f),s=statSync(f)
   if(rel.startsWith('..')||isAbsolute(rel)||!s.isFile())throw Error()
   res.writeHead(200,{'Content-Type':mime[extname(f).toLowerCase()]||'application/octet-stream','Content-Length':s.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
   if(req.method==='HEAD')res.end()
   else createReadStream(f).pipe(res)
 }catch{res.writeHead(404);res.end('No such file')}
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))

