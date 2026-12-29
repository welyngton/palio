const {chromium}=require('playwright'),fs=require('fs');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8130/cenas.html');await p.waitForFunction(()=>document.title=='ok',null,{timeout:60000});
const w=(n,u)=>{const d=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(`${OUT}/${n}.png`,d);console.log(n,d.length)};
w('estabulo-h',await p.evaluate(()=>estabulo(480,300,false)));w('estabulo-v',await p.evaluate(()=>estabulo(320,300,false)));w('noite-h',await p.evaluate(()=>estabulo(480,300,true)));w('noite-v',await p.evaluate(()=>estabulo(320,300,true)));
for(const k of await p.evaluate(()=>lista))w('r-'+k,await p.evaluate(k=>retrato(k),k));await b.close()})()
