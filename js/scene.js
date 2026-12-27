/* the stage: two fighters, their recorded motion, a calm camera. Shi Kai stands left and faces +z, the opponent right */
(function(){const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),D=Math.PI/180,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
const R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.outputColorSpace="srgb";R.debug.checkShaderErrors=false;document.getElementById("view").appendChild(R.domElement);
const s=new T.Scene(),cam=new T.PerspectiveCamera(35,1.78,.05,320),A=FY.Arena(s,R),F=FY.Fx(s,A),BN=FY.motion.bones,HIT=FY.motion.hit;FY.camera=cam;
const size=()=>{R.setPixelRatio(Math.min(devicePixelRatio,1.25)*(FY.low||1));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener("resize",size);size();
const W=(f,b)=>f.N[b].getWorldPosition(V(0,0,0)),WQ=(f,b)=>f.N[b].getWorldQuaternion(new T.Quaternion());
/* arm or leg reaches a point */
const turn=(o,q)=>{const p=o.parent.getWorldQuaternion(new T.Quaternion());o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));o.updateWorldMatrix(false,true)},face3=(o,q,w)=>{const p=o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q);o.quaternion.slerp(p,w);o.updateWorldMatrix(false,true)};
const aim=(f,b,c,to)=>{const p=W(f,b);turn(f.N[b],new T.Quaternion().setFromUnitVectors(W(f,c).sub(p).normalize(),to.clone().sub(p).normalize()))};
const ik=(f,a,b,c,to,w=1,pole)=>{if(w<=0)return;const p=W(f,a),e=W(f,b),h=W(f,c),t=h.clone().lerp(to,w),l1=p.distanceTo(e),l2=e.distanceTo(h),dir=t.clone().sub(p),d=cl(dir.length(),Math.abs(l1-l2)+.02,(l1+l2)*.996);dir.normalize();const n=(pole||e.clone().sub(p)).clone();n.addScaledVector(dir,-n.dot(dir));if(n.length()<1e-3)n.set(0,0,1);n.normalize();const x=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);aim(f,a,b,p.clone().addScaledVector(dir,l1*x).addScaledVector(n,l1*Math.sqrt(1-x*x)));aim(f,b,c,p.clone().addScaledVector(dir,d))};
/* the opponent uses every recording mirrored, so that both show their chest to the camera */
const MC=FY.motion.clips,mir=c=>{const n=c+"~";if(!MC[n]){const ix=BN.map(b=>BN.indexOf(b.endsWith("_l")?b.slice(0,-1)+"r":b.endsWith("_r")?b.slice(0,-1)+"l":b));MC[n]={q:MC[c].q.map(r=>{const o=new Array(r.length);ix.forEach((j,i)=>{o[i*4]=r[j*4];o[i*4+1]=-r[j*4+1];o[i*4+2]=-r[j*4+2];o[i*4+3]=r[j*4+3]});return o}),p:MC[c].p.map(v=>[-v[0],v[1],v[2]])};if(HIT[c]){const h=HIT[c];HIT[n]={...h,yaw:-h.yaw,limb:h.limb.slice(0,-1)+(h.limb.endsWith("l")?"r":"l")}}}return n};
const LIMB={hand_l:["upperarm_l","lowerarm_l","hand_l"],hand_r:["upperarm_r","lowerarm_r","hand_r"],foot_l:["thigh_l","calf_l","foot_l"],foot_r:["thigh_r","calf_r","foot_r"]};
/* feet stay where they are put down */
const feet=(f,dt,o)=>{f.g.updateMatrixWorld(true);f.pl=f.pl||{};const S={};for(const q of["l","r"]){const p=W(f,"foot_"+q),L=f.pl[q]||(f.pl[q]={dx:0,dz:0,on:0});if(!o.free&&p.y-f.g.position.y<.185){if(!L.on){L.on=1;L.x=p.x+L.dx;L.z=p.z+L.dz}const dx=L.x-p.x,dz=L.z-p.z,l=Math.hypot(dx,dz),m=o.max||.22;if(l>m){L.x=p.x+dx/l*m;L.z=p.z+dz/l*m}L.dx=L.x-p.x;L.dz=L.z-p.z}else{L.on=0;const e=Math.exp(-dt*16);L.dx*=e;L.dz*=e}p.x+=L.dx;p.z+=L.dz;p.y=Math.max(p.y,f.g.position.y+.1);S[q]=[p,WQ(f,"foot_"+q)]}
 if(o.drop){f.N.pelvis.position.y-=o.drop;f.g.updateMatrixWorld(true)}for(const q of["l","r"]){ik(f,"thigh_"+q,"calf_"+q,"foot_"+q,S[q][0]);face3(f.N["foot_"+q],S[q][1],1)}};
const GUARD=48*D,YW={bounce:GUARD,dodgel:GUARD,dodger:GUARD,duck:GUARD,blockh:GUARD,blockm:GUARD,win:0,taunt:GUARD,relax:GUARD,salute:0,ready:9*D};
function Actor(kind,side){const f=FY.Figure(kind);f.add(s);f.settle(20);const a={f,kind,side,x:0,y:0,z:-side*.85,clip:side<0?mir("bounce"):"bounce",base:"bounce",ct:Math.random()*2,rate:1,yaw:side<0?-GUARD:GUARD,drop:.05,dropT:.05,fc:{},face:{glare:.8},pit:0,vp:0,tw:0,vt:0,hd:0,vh:0,lean:0,leanT:0,strike:null,guard:0,guardT:0,block:null,mv:null,hands:[2,2],h:1.85,alive:true,s:null};
 a.anim=(c,o={})=>{a.q0=BN.map(b=>f.N[b].quaternion.clone());a.y0=f.N.pelvis.position.y;a.bt=0;a.bd=o.blend||.13;a.base=c;a.clip=side<0?mir(c):c;a.ct=o.at||0;a.rate=o.rate||1;a.yaw=(HIT[c]?HIT[c].yaw*D:YW[c]||0)*(side<0?-1:1);a.strike=null};
 a.go=(z,d)=>{a.mv={a:a.z,b:z,t:0,d}};a.idle=(b=.25)=>{if(a.base!=="bounce")a.anim("bounce",{blend:b,at:Math.random()*2.5})};
 a.hurt=(p,h,sgn)=>{a.vp+=(h===2?-5.5:7)*p;a.vh+=(h===2?-9:6)*p;a.vt+=sgn*5*p};
 /* he is thrown on his back: chest and head first, the legs follow */
 a.thrown=dir=>{f.fall(V(0,0,0));const G=f.rag,vy=[2.0,2.3,2.4,2.6,3.0,3.2,2.6,3.0,3.2,2.0,2.3,2.8,1.8,2.2,2.8],vz=[2.7,3.6,4.2,3.4,2.6,1.6,3.4,2.6,1.6,2.1,1.6,1.4,2.1,1.7,1.5];G.Q.forEach((q,i)=>q.copy(G.P[i]).add(V((i%3-1)*-.002,-vy[i]/120,-vz[i]*dir/120)));G.g=11;a.rag=true};
 a.dispose=()=>{s.remove(f.g);f.cloth.forEach(c=>{s.remove(c.mesh);c.mesh.geometry.dispose()});f.g.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose()})};
 a.head=()=>W(f,"head");a.part=h=>{const d=V(0,0,a.side*1);return h===2?W(f,"head").add(V(0,.03,0)).addScaledVector(d,.10):h===1?W(f,"spine_02").addScaledVector(d,.15):W(f,"calf_"+(a.side>0?"l":"r")).add(V(0,.06,0)).addScaledVector(d,.07)};
 return a}
const spring=(a,k,v,dt,st,dm)=>{a[v]+=(-st*a[k]-dm*a[v])*dt;a[k]+=a[v]*dt};
function body(a,o,dt,real){const f=a.f,p=f.g.position;
 if(a.rag){a.acc=(a.acc||0)+dt;while(a.acc>=1/120){a.acc-=1/120;f.ragStep(1/120)}setf(a,dt);f.g.updateMatrixWorld(true);return}
 if(a.mv){const m=a.mv;m.t+=dt;const k=cl(m.t/m.d);a.z=lp(m.a,m.b,k*k*(3-2*k));if(k>=1)a.mv=null}
 a.ct+=dt*a.rate;let t=a.ct;const c=FY.motion.clips[a.clip],L=(c.q.length-1)/30;if(a.base==="bounce"){const m=t%(2*L-.2);t=m<L?m:2*L-.1-m}
 p.set(a.x,a.y,a.z);f.g.rotation.y=a.side>0?0:Math.PI;f.pose(a.clip,cl(t,0,L-.04),{from:0,yaw:a.yaw});const q=f.N.pelvis.position;q.x=q.z=0;
 if(a.q0&&a.bt<a.bd){a.bt+=dt;const w=sm(0,a.bd,a.bt);BN.forEach((b,i)=>f.N[b].quaternion.copy(a.q0[i].clone().slerp(f.N[b].quaternion,w)));q.y=lp(a.y0,q.y,w)}
 const h=Math.min(dt,.03);spring(a,"pit","vp",h,190,17);spring(a,"tw","vt",h,170,16);spring(a,"hd","vh",h,260,20);const e=1-Math.exp(-dt*12);a.lean+=(a.leanT-a.lean)*e;a.drop+=(a.dropT-a.drop)*e;a.guard+=(a.guardT-a.guard)*(1-Math.exp(-dt*22));
 const pi=cl(a.pit,-.55,.7)+a.lean,br=Math.sin(real*2.4+a.side)*.02;f.bend("spine_01",pi*.45,a.tw*.4,0);f.bend("spine_02",pi*.35+br,a.tw*.5,0);f.bend("neck_01",cl(a.hd,-.5,.5)*.6-a.lean*.4,a.tw*.3,0);
 feet(f,dt,{drop:a.drop,free:a.air});
 if(a.lookAt)f.look(a.lookAt,.9);else if(o&&!o.rag)f.look(W(o.f,"head").add(V(0,.05,0)),.8);
 /* the blow lands exactly on the body */
 if(a.strike){const S=a.strike,H=HIT[a.clip],k=a.ct-H.t,w=S.w*(k<0?Math.pow(cl(1+k/.20),2):1-sm(0,.16,k));if(w>0){const to=S.to();ik(f,...LIMB[H.limb],to,w)}}
 /* arms up against the coming blow */
 if(a.guard>.01){const h0=W(f,"head"),z=a.side,hi=a.block===2?.02:a.block===1?-.34:-.62;ik(f,...LIMB.hand_l,h0.clone().add(V(.10*z,hi,.30*z)),a.guard);ik(f,...LIMB.hand_r,h0.clone().add(V(-.10*z,hi-.10,.26*z)),a.guard)}
 if(a.lock){const m=a.lock;ik(f,...LIMB.hand_l,m.clone().add(V(.10,.03,0)),1);ik(f,...LIMB.hand_r,m.clone().add(V(-.10,-.05,0)),1)}
 f.hands(...a.hands);setf(a,dt);f.g.updateMatrixWorld(true)}
const setf=(a,dt)=>{const c=a.fc,e=1-Math.exp(-Math.max(dt,.004)*20);a.bl=(a.bl||2)-dt;if(a.bl<0)a.bl=2.4+Math.random()*3;const g={...a.face};if(a.bl<.1&&!a.rag)g.blink=1;for(const n of a.f.names)c[n]=lp(c[n]||0,g[n]||0,n==="blink"?.6:e);a.f.setFace(c)};
/* the camera glides between places. It never shakes, never tilts */
const C={p:V(-3.4,1.5,-2.0),a:V(0,1.1,.2),f:36,P:V(-3.4,1.5,-2.0),A:V(0,1.1,.2),F:36,k:2.2};
const view=(p,a,f=36,k=2.2)=>{C.P.set(...p);C.A.set(...a);C.F=f;C.k=k},snap=()=>{C.p.copy(C.P);C.a.copy(C.A);C.f=C.F};
function shot(dt){const e=1-Math.exp(-dt*C.k);C.p.lerp(C.P,e);C.a.lerp(C.A,e);C.f+=(C.F-C.f)*e;cam.position.copy(C.p);cam.up.set(0,1,0);cam.lookAt(C.a);if(Math.abs(cam.fov-C.f)>.01){cam.fov=C.f;cam.updateProjectionMatrix()}const z=C.a.z;A.sun.target.position.set(0,1,z);A.sun.position.set(-7,7,z+7);A.rim.target.position.copy(A.sun.target.position);A.rim.position.set(6,5,z-7)}
/* pictures of the moves for the cards: the fighter himself at the moment of the hit */
function cards(a,list){const out={},rt=[220,250];const pr=R.getPixelRatio(),c=new T.PerspectiveCamera(33,rt[0]/rt[1],.05,300);R.setPixelRatio(1);R.setSize(rt[0],rt[1]);const keep={x:a.x,z:a.z};a.f.cloth.forEach(c=>c.mesh.visible=false);
 for(const[k,m]of list){a.anim(m.clip,{at:HIT[m.clip].t,blend:.0001});a.x=0;a.z=0;a.drop=a.dropT=.05;a.face={roar:.7,glare:1};a.strike={w:m.h===0?1:.0,to:()=>V(0,.55,.98)};a.f.pl=null;for(let i=0;i<9;i++)body(a,null,i?1e-5:.001,0);a.fc={roar:.6,glare:1};a.f.setFace(a.fc);c.position.set(-2.55,.75,1.9);c.lookAt(0,1.12,.28);c.updateMatrixWorld();A.sun.target.position.set(0,1,0);A.sun.position.set(-7,7,7);A.sun.target.updateMatrixWorld();R.render(s,c);const q=document.createElement("canvas");q.width=rt[0];q.height=rt[1];q.getContext("2d").drawImage(R.domElement,0,0);out[k]=q.toDataURL("image/jpeg",.86)}
 a.f.cloth.forEach(c=>c.mesh.visible=true);a.x=keep.x;a.z=keep.z;a.face={glare:.8};a.f.pl=null;a.anim("bounce",{blend:.001});R.setPixelRatio(pr);size();return out}
FY.stage={T,V,s,cam,A,F,R,W,HIT,Actor,body,shot,view,snap,cards,size,C,cl,sm,lp}})();
