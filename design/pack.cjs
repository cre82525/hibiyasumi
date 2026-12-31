const fs=require('fs'),path=require('path');
const read=(file,encoding='utf8')=>fs.readFileSync(file,encoding);
const output=path.resolve(process.argv[2]||'deliver');
const pkg=path.join(output,'Hibiyasumi');
fs.mkdirSync(pkg,{recursive:true});
const manifest=JSON.parse(read('extension/manifest.json'));
const files=['manifest.json','settings.js','glass.js','surface.js','content.js','worker.js','popup.html','popup.css','popup.js','lake.svg',...Object.values(manifest.icons)];
for(const file of files){
 const dest=path.join(pkg,file);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.copyFileSync(path.join('extension',file),dest);
}
const logo='data:image/png;base64,'+read('extension/icons/128.png',null).toString('base64');
const art='data:image/svg+xml;base64,'+read('extension/lake.svg',null).toString('base64');
const code=['settings','glass','surface'].map(n=>read('extension/'+n+'.js')).join('\n');
const html=read('design/demo.txt').replace('{{LAKE}}',art).replace('{{MARK}}',logo).replace('{{ENGINE}}',()=>code);
fs.writeFileSync(path.join(output,'体験版.html'),html);
fs.writeFileSync(path.join(output,'使い方.txt'),'\ufeff'+read('design/guide.txt').replace(/\r?\n/g,'\r\n'));
console.log('packed',files.length,output);