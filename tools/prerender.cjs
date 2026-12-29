const {chromium}=require('playwright'),fs=require('fs');const OUT=process.argv[2],só=process.argv[3];
const Y=[0,7.5,15,22.5,30,37.5,45,52.5,60,75,90,120,150,180],F=16,C=144;
const it=(ys,fs_,anim,o={})=>ys.flatMap(yaw=>fs_.map(f=>({yaw,f,anim,...o})));const fr=[...Array(F)].map((_,i)=>i/F),doze=[...Array(12)].map((_,i)=>i/12);
// largada: senta na garupa, empina e salta para o galope
const salto=[[.5,.15,-2,-.03],[.5,.4,3,-.05],[.52,.65,8,-.04],[.56,.85,13,-.02],[.62,1,14,0],[.7,1,10,.02],[.8,1,5,.02],[.9,1,0,.01]].map(([f,mescla,empina,sobe],i)=>({f,mescla,empina,sobe,incl:.05+i*.055}));
const J={largada:[C,C,8,Y.flatMap(yaw=>salto.map(q=>({yaw,anim:'Gallop',fantino:1,...q})))],galope:[C,C,F,it(Y,fr,'Gallop',{fantino:1})],scosso:[C,C,F,it(Y,fr,'Gallop',{semPenacho:1})],chicote:[C,C,F,[...it(Y.slice(0,5),fr,'Gallop',{fantino:1,braco:1}),...it(Y.slice(0,5),fr,'Gallop',{fantino:1,braco:2})]],
queda:[C+48,C,7,it([0,30,60,90,120,150,180],[.08,.2,.32,.44,.56,.7,.999],'Death',{semPenacho:1})],parado:[C,C,6,it(Y,[0,.17,.33,.5,.67,.83],'Idle',{fantino:1,incl:.02})],
retrato:[256,224,6,it([118],doze,'Idle',{elev:.12}),{alt:1.42,olho:.54}],lado:[256,224,5,it([62],[...Array(10)].map((_,i)=>i/10),'Gallop',{fantino:1,elev:.14}),{alt:1.62,olho:.6}]};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8130/prerender.html');await p.waitForFunction(()=>document.title=='ok',null,{timeout:60000});console.log(await p.evaluate(()=>JSON.stringify(info)));
for(const k of (só?só.split(','):Object.keys(J))){const t=Date.now();const u=await p.evaluate(([k,j])=>folha(k,...j),[k,J[k]]);fs.writeFileSync(`${OUT}/${k}.png`,Buffer.from(u.split(',')[1],'base64'));console.log(k,Date.now()-t,'ms',fs.statSync(`${OUT}/${k}.png`).size);}await b.close()})()
