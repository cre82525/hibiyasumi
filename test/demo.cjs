const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--host-resolver-rules=MAP * ~NOTFOUND']});
 const p=await browser.newPage({locale:'ja-JP',viewport:{width:1160,height:700}});
 try {
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
  await p.goto(pathToFileURL(path.resolve('deliver/体験版.html')).href);
  const snap=async name=>p.screenshot({path:'test/demo-'+name+'.png'});
  await snap('home');
  await p.locator('#scene').click({position:{x:369,y:158}});
  await p.waitForTimeout(220);
  await snap('clicked');
  assert.notEqual(await p.locator('#count').innerText(),'0%');
  await p.mouse.wheel(0,480);await p.waitForTimeout(190);
  console.log('two hits',await p.locator('#count').innerText());
  await p.locator('#reset').click();
  assert.equal(await p.locator('#count').innerText(),'0%');
  await p.setViewportSize({width:385,height:710});await snap('mobile');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),385);
  await p.setViewportSize({width:1160,height:700});
  await p.locator('#play').click();await p.waitForTimeout(1880);await snap('mid');
  await p.waitForTimeout(2440);await snap('full');
  console.log('full',await p.locator('#count').innerText());
  await p.keyboard.press('Escape');
  await p.waitForTimeout(180);
  await snap('clear');
  assert.equal(await p.locator('#count').innerText(),'0%');
  assert.equal(errors.length,0);
  console.log('PASS');
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});