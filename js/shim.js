/* small base for the number sheet */
(function(){const L={};FY.clamp=(x,a,b)=>Math.max(a,Math.min(b,x));FY.on=(n,f)=>(L[n]=L[n]||[]).push(f);FY.emit=(n,x)=>(L[n]||[]).forEach(f=>f(x));FY.fail=(x,w)=>console.error(w,x);FY.speed=()=>1;FY.save={opt:{numbers:true}};FY.txt=k=>k;FY.tick=dt=>FY.emit("frame",dt)})();
