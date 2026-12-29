import { getTrack } from '../js/track.js'; import { simular } from '../js/race.js'; import { mulberry } from '../js/rng.js';
for (const p of ['campo','villa','contado']) { const t = getTrack(p); let m=0; for(let s=0;s<t.len;s+=5)m=Math.max(m,t.kappa(s)); console.log(p, t.len|0, 'raio min', 1/m|0, t.curvas.map(c=>[c.nome,c.a|0,c.b|0].join(' ')).join(' | ')); }
for (const [p,n,l,niv] of [['campo',10,3,66],['campo',10,3,82],['campo',6,2,25],['contado',5,2,14],['contado',7,3,31],['villa',8,3,50]]) {
  let q=0,out=0,t=0,w=Array(n).fill(0),mot={},sc=0; const M=60, t0=Date.now();
  for (let k=0;k<M;k++){ const rng=mulberry(k+1); const cs=[...Array(n)].map((_,i)=>{const s=niv+(i-(n-1)/2)*3; return {stats:{vel:s,arr:s,fol:s,cur:s,res:s},pos:(i*7+k)%n===i?i:(i+k)%n};});
    const r=simular({pista:p,voltas:l,corredores:cs,rng}); q+=r.r.reduce((a,x)=>a+x.quedas,0); out+=r.r.filter(x=>x.st==='out').length; t+=r.r[r.chegada[0]]?.tf-r.t0||0; if(r.chegada.length){w[r.chegada[0]]++; sc+=r.r[r.chegada[0]].scosso;} }
  console.log(p,n,niv,'quedas',(q/M).toFixed(1),'fora',(out/M).toFixed(1),'tempo',(t/M).toFixed(1),'vit',w.join(','),'scosso',sc,(Date.now()-t0)/M+'ms');
}
