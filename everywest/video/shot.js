const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const [,,mode,ss,...ts]=process.argv;const D=__dirname;
const srv=http.createServer((q,r)=>{const f=path.join(D,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:+ss});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
await p.goto(`http://localhost:${srv.address().port}/film.html?ss=${ss}${'&low=1'}`);await p.waitForFunction(()=>window.ok,null,{timeout:120000});
const go=async(t,o)=>{await p.evaluate(t=>window.render(t),t);await p.screenshot({path:o,type:'jpeg',quality:mode==='r'?97:88,timeout:120000})};
const T=Date.now();let n=0;
if(mode==='r'){const [i0,step,N]=ts.map(Number);for(let i=i0;i<N;i+=step){const o=`fr/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(o)&&fs.statSync(o).size>1000)continue;await go(i/30,o+'.tmp.jpg');fs.renameSync(o+'.tmp.jpg',o);n++}}
else for(const t of ts){await go(+t,`p_${t}.jpg`);n++}
console.log(n,'q',((Date.now()-T)/n/1000).toFixed(2),'s/q');await b.close();srv.close()})
