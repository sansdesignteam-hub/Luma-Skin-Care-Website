import puppeteer from 'puppeteer-core';
const [out,w,h]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--hide-scrollbars']});
const p=await b.newPage();await p.setViewport({width:+w,height:+h,isMobile:+w<900,hasTouch:+w<900});
await p.evaluateOnNewDocument(()=>localStorage.setItem('luma-theme','dark'));
await p.goto('http://localhost:4181/?intro=0',{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,1500));
await p.screenshot({path:out});await b.close();
