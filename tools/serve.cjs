// Dependency-free local preview. Run: node tools/serve.cjs
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');const port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf','.glb':'model/gltf-binary','.stl':'model/stl','.step':'application/step','.x_t':'application/octet-stream','.mp4':'video/mp4','.zip':'application/zip'};
http.createServer((req,res)=>{
 let requested;try{requested=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
 const parts=requested.split('/');if(parts.some(p=>p==='..'||(p.startsWith('.')&&p!=='.nojekyll'))){res.writeHead(403).end();return;}
 let filename=path.resolve(root,'.'+requested);if(filename!==root&&!filename.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(filename)&&fs.statSync(filename).isDirectory())filename=path.join(filename,'index.html');
 fs.stat(filename,(err,stat)=>{if(err||!stat.isFile()){res.writeHead(404).end('Not found');return;}
  const headers={'Content-Type':types[path.extname(filename).toLowerCase()]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
  let start=0,end=stat.size-1,status=200;
  if(req.headers.range){const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!m){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;}if(m[1])start=Number(m[1]);if(m[2])end=Number(m[2]);if(!m[1]){start=Math.max(0,stat.size-Number(m[2]));end=stat.size-1;}end=Math.min(end,stat.size-1);if(start>end||start>=stat.size){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;}status=206;headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;}
  headers['Content-Length']=end-start+1;res.writeHead(status,headers);if(req.method==='HEAD'){res.end();return;}const stream=fs.createReadStream(filename,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);
 });
}).listen(port,'127.0.0.1',()=>console.log(`Portfolio preview: http://127.0.0.1:${port}`));
