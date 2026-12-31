const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--host-resolver-rules=MAP * ~NOTFOUND']});
 const size={width:1160,height:700};
 const p=await browser.newPage({locale:'ja-JP',viewport:size,recordVideo:{dir:'test/movie',size}});
 const video=p.video();
 try {
   await p.goto(pathToFileURL(path.resolve('deliver/体験版.html')).href);
   await p.waitForTimeout(750);
   await p.locator('#play').click();
   await p.waitForTimeout(14530);
   console.log('end %',await p.locator('#count').innerText());
 } finally {await p.close();await browser.close();console.log(await video.path())}
})().catch(e=>{console.error(e);process.exitCode=1});