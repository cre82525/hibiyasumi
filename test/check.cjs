const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
const bundle=path.resolve(process.argv[2]||'extension');
const m=JSON.parse(fs.readFileSync(path.join(bundle,'manifest.json'),'utf8'));
const mock='<!doctype html><meta charset=utf-8><title>Offline sample</title><style>body{margin:0;background:#f8fafc;min-height:7000px;font:20px Arial;color:#20365c}main{padding:30px;margin:auto;width:88%;max-width:830px;}h1{margin:20px 0;font-size:30px} img{display:block;width:100%;border-radius:18px;}button{padding:12px 24px;background:#1c50e0;color:white;font:inherit;border:none;border-radius:12px;}p{line-height:1.6}</style><main><h1>ひびやすみ　・　動作テスト</h1><img src="/lake.svg"><p>クリックやスクロールでひびが広がります。少し休むと透明に戻ります。</p><button>クリック</button><div id=sc style="height:110px;overflow:auto"><div style="height:3000px"></div></div></main>';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 const ctx=await chromium.launchPersistentContext('',{
    executablePath:chromium.executablePath(),headless:true,
    args:['--disable-extensions-except='+bundle,'--load-extension='+bundle,'--disable-background-networking','--disable-component-update','--no-first-run','--disable-default-apps','--disable-sync','--host-resolver-rules=MAP * ~NOTFOUND'],
    viewport:{width:1040,height:700},deviceScaleFactor:1,locale:'ja-JP'});
 const errors=[];
 try{
   await ctx.route(/^https?:/,async r=> {
     const u = new URL(r.request().url());
     if (u.pathname==='/lake.svg') return r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(path.join(bundle,'lake.svg'))});
     if(r.request().resourceType()==='document') return r.fulfill({contentType:'text/html; charset=utf-8',body:mock});
     return r.fulfill({status:204});
   });
   const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:6500});
   const url=worker.url().replace(/worker.js$/,'popup.html');
   assert(url.startsWith('chrome-extension://'));
   const p=ctx.pages()[0]||await ctx.newPage();
   const popup=await ctx.newPage();
   for(const tab of [p,popup]){
     tab.setDefaultTimeout(3500);
     tab.on('pageerror',e=>errors.push(e.message));
     tab.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))});
   }
   const snap=async name=>p.screenshot({path:'test/'+name+'.png'});
   const layer=p.locator('[data-hibiyasumi]');
   const pending=()=>worker.evaluate(async()=>Object.values(await chrome.storage.session.get(null)).flat().length);
   const open=async host=>{await p.goto('https://'+host+'/');await p.bringToFront();await sleep(175)};
   await popup.goto(url);
   await popup.setViewportSize({width:382,height:600});
   await popup.waitForSelector('#duration');
   await sleep(140);
   const rect=await popup.locator('body').boundingBox();
   console.log('popup size',rect);
   assert(rect.height<=600);
   await popup.locator('body').screenshot({path:'test/popup.png'});
   await popup.locator('#lake').click({position:{x:130,y:50}});
   await sleep(200);
   await popup.locator('body').screenshot({path:'test/popup-hit.png'});
   await popup.getByText('強め',{exact:true}).click();
   await popup.locator('#seconds').press('Home');
   await sleep(160);
   console.log('settings',await worker.evaluate(()=>chrome.storage.local.get(null)));
   assert.equal(await popup.locator('#duration').innerText(),'15秒');
   await open('x.com');
   await p.mouse.click(380,245);
   await layer.waitFor();
   await sleep(240); await snap('one');
   const box=await layer.boundingBox();
   assert.deepEqual(box,{x:0,y:0,width:1040,height:700});
   assert.equal(await layer.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
   await p.evaluate(()=>document.querySelector('button').onclick=()=>document.title='works');
   await p.locator('button').click();
   assert.equal(await p.title(),'works');
   await sleep(150);
   console.log('click count',await pending());
   assert.equal(await pending(),2);
   await p.reload();await layer.waitFor();
   await p.mouse.wheel(0,320);await sleep(290);
   assert((await p.evaluate(()=>scrollY))>0);
   console.log('same-tab restore and wheel',await pending());
   assert.equal(await pending(),3);
   await p.evaluate(()=>scrollTo(0,0));await sleep(140);
   for(let i=0;i<9;i++){await p.mouse.click(110+((i*311)%810),90+((i*227)%521));await sleep(115);}
   await sleep(330);await snap('many');
   console.log('accumulated',await pending());
   await popup.locator('#clear').click();await layer.waitFor({state:'detached'});
   await sleep(130);
   assert.equal(await pending(),0);
   await popup.locator('label').filter({hasText:/^X$/}).click();
   await p.bringToFront();await sleep(120);await p.mouse.click(420,230);await sleep(100);assert.equal(await layer.count(),0);
   await popup.locator('label').filter({hasText:/^X$/}).click();
   await p.bringToFront();await sleep(120);await p.mouse.click(410,240);await layer.waitFor();
   await popup.locator('label.master').click();await layer.waitFor({state:'detached'});
   await popup.locator('label.master').click();await p.bringToFront();await sleep(110);
   for(const host of ['www.youtube.com','www.instagram.com','www.tiktok.com','www.threads.com','www.reddit.com']){
     await open(host);await p.mouse.wheel(0,115);await layer.waitFor();
     console.log(host,'OK');
     await popup.locator('#clear').click();await layer.waitFor({state:'detached'});
   }
   for(const host of ['example.org','x.com.example.org','studio.youtube.com']){
     await open(host);await p.mouse.click(370,240);await sleep(190);assert.equal(await layer.count(),0);
   }
   console.log('off-target OK');
   await open('www.instagram.com');
   await p.keyboard.press('PageDown');await layer.waitFor();
   await popup.locator('#clear').click();await layer.waitFor({state:'detached'});
   await p.bringToFront();await sleep(200);
   await p.mouse.click(320,221);await layer.waitFor();
   await sleep(235);await snap('fade-start');
   await sleep(7600);await snap('fade-half');
   await layer.waitFor({state:'detached',timeout:9000});
   await snap('fade-end');
   console.log('timer OK');
   await popup.locator('#seconds').press('End');
   await sleep(260);
   assert.equal(await pending(),0);
   await p.reload();await sleep(320);
   assert.equal(await layer.count(),0);
   await p.mouse.click(350,250);await layer.waitFor();
   await popup.bringToFront();
   await popup.getByText('弱め',{exact:true}).click();
   await sleep(130);
   await p.bringToFront();await sleep(140);await layer.waitFor();
   await p.setViewportSize({width:795,height:612});
   await sleep(220);
   assert.equal((await layer.boundingBox()).width,795);
   await popup.locator('#clear').click();await layer.waitFor({state:'detached'});
   await p.bringToFront();await sleep(180);await p.mouse.click(280,200);await layer.waitFor();
   await sleep(100);
   await p.close();await sleep(350);
   assert.equal(await pending(),0);
   console.log('lifetime change, resize and tab cleanup OK');
   console.log('Errors',errors);
   assert.equal(errors.length,0);
   console.log('PASS');
 } finally {await ctx.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
