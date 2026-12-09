// Render Luma products from our own 3D preview (local copy), alpha by difference matting (black vs white bg).
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const T='/Users/zaimmaulana/orca/workspaces/Luma/3d/design/3d/tools/node_modules/';
const handler=(await import(T+'serve-handler/src/index.js')).default;
const puppeteer=(await import(T+'puppeteer-core/lib/esm/puppeteer/puppeteer-core.js')).default;
const S=process.argv[2]; const jobs=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const server=http.createServer((a,b)=>handler(a,b,{public:S+'/prev',cleanUrls:false}));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--force-color-profile=srgb']});
const page=await browser.newPage();
page.on('console',m=>{ if(m.type()==='error') console.log('console:',m.text())});
for (const j of jobs){
  const [w,h]=j.size||[900,1200];
  await page.setViewport({width:1600,height:1400,deviceScaleFactor:j.dpr||2});
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?product=${j.product}&view=${j.view||'product'}${j.light?'&light='+j.light:''}`,{waitUntil:'load'});
  await page.addStyleTag({content:`.stage{position:fixed!important;inset:0 auto auto 0;width:${w}px;height:${h}px;padding:0!important;z-index:9}`});
  await page.evaluate(()=>window.__luma.ready);
  await new Promise(r=>setTimeout(r,1500));
  const shots=await page.evaluate(async (j)=>{
    const L=window.__luma, T=L.THREE;
    if (j.parts) { L.set({parts:j.parts}); await L.whenIdle(); }
    const tgt=new T.Vector3(0,(j.ty??0.06),0);
    const a=(j.az||0)*Math.PI/180, e=(j.el||0)*Math.PI/180, d=j.dist||0.8;
    L.camera.fov=j.fov||22; L.camera.updateProjectionMatrix();
    L.controls.target.copy(tgt);
    L.camera.position.set(tgt.x+Math.sin(a)*Math.cos(e)*d, tgt.y+Math.sin(e)*d, tgt.z+Math.cos(a)*Math.cos(e)*d);
    L.controls.update();
    const out={};
    for (const [k,hex] of [['b','#000000'],['w','#ffffff'],['c',j.bg||'#F8F1E7']]){
      L.setBg(hex); L.controls.update(); await L.whenIdle(); out[k]=L.snap('image/png');
    }
    const sh=L.floorShadows(); sh.forEach(m=>m.visible=false);
    for (const [k,hex] of [['nb','#000000'],['nw','#ffffff']]){ L.setBg(hex); await L.whenIdle(); out[k]=L.snap('image/png'); }
    sh.forEach(m=>m.visible=true);
    return out;
  }, j);
  for (const k of ['b','w','c','nb','nw']) fs.writeFileSync(`${S}/renders/${j.name}-${k}.png`, Buffer.from(shots[k].split(',')[1],'base64'));
  console.log('ok', j.name);
}
await browser.close(); server.close();
