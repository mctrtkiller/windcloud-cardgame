/* the duel: choose moves, hit on time, answer the opponent's blows. Everything runs as one script of steps (generators) on the game's own clock */
(function(){const S=FY.stage,{V,A,F,W,HIT,view,cl,lp}=S,sd=FY.snd,M=FY.MOVES;let real=0,clock=0,stop=0,slow=1,slowT=0,co=null,me=null,foe=null,run=null,st=null;const UI=()=>FY.ui;
const T=k=>FY.W[k][FY.en?1:0],G=1.75,mid=()=>(me.z+foe.z)/2;
const say=(n,v=1.1)=>{if(FY.voices[n])sd.say(n,v)};
function*wait(t){const e=clock+t;while(clock<e)yield}
const freeze=(h,k=.35,d=.18)=>{stop=h;slow=k;slowT=d};
const ent=a=>{const h=W(a.f,"head");a.nt=a.nt||{h:.01,alive:true};a.nt.x=h.x;a.nt.y=h.y+.12;a.nt.z=h.z;return a.nt};
const word=(a,k,col,size=1.2)=>FY.num.word(ent(a),T(k),col,size);
const look={plan:()=>view([-4.0,1.46,mid()-.75],[0,.74,mid()+.02],40,1.25),fight:()=>view([-4.15,1.42,mid()-.25],[0,1.02,mid()],36,1.25),face:a=>view([-1.9,1.55,a.z+a.side*1.9],[0,1.38,a.z],34,1.1),clash:()=>view([-3.1,1.46,mid()-.2],[0,1.2,mid()],35,1.2)};
/* ---------- one blow, with everything that belongs to it ---------- */
const reach=(m,h)=>HIT[m.clip].r+(h===2?.16:h===1?.20:.10)-(m.clip==="low"?.1:0);
function*swing(a,d,m,rate,inp){const H=HIT[m.clip],lead=.42/rate;a.anim(m.clip,{at:Math.max(0,H.t-.42),rate,blend:.12});a.leanT=0;const g=d.z-a.side*reach(m,m.h);a.go(g,lead*.82);a.face={snarl:.7,glare:1};a.hands=H.limb[0]==="h"&&m.h===1&&m.heavy?[1,1]:[2,2];a.strike={w:.92,to:()=>d.part(m.h)};a.dropT=m.h===0?.16:.05;a.f.wind.set(0,0,0);let wh=false;const t0=clock,tc=clock+lead;while(a.ct<H.t){if(!wh&&clock>tc-.2){wh=true;sd.whoosh(m.cost>1||m.heavy?.8:.5,.2);a.face={roar:.8,glare:1}}if(inp)inp(tc-clock);yield}}
const burst=(p,big,col=0xffd9a0)=>{F.flash(p,big?.55:.32,0xffd9a8,.08);F.spark(p,big?20:10,big?6:4,col);F.dust(p,big?8:4,1.6,.24,.5,0xb8a898,.6,.4);if(big)F.ring(p,.8,.32,false,V(1,0,0))};
function hurt(d,a,n,o={}){n=Math.max(1,Math.round(n*(.96+.08*Math.random())));d.hp=Math.max(0,d.hp-n);d.hurt(o.big?1:.6,o.h==null?1:o.h,Math.random()<.5?1:-1);d.face={pain:1};d.z-=0;d.go(d.z+a.side*(o.big?.20:.09),.16);d.nt=ent(d);if(d===me){FY.num.show({ent:d.nt,amount:n,taken:true,kind:"foe"});run.stone=Math.min(300,run.stone+n)}else FY.num.show({ent:d.nt,amount:n,crit:o.crit,kind:"strike",last:o.last,chain:o.chain||1});UI().bars()}
function balance(n){if(foe.stag)return;foe.b=Math.min(foe.B,foe.b+n);if(foe.b>=foe.B){foe.stag=2;foe.leanT=.42;foe.dropT=.22;word(foe,"stag","#ffd35a",1.5);sd.drum(1)}UI().bars()}
/* ---------- your turn ---------- */
FY.plan=c=>{let f=0,L=null,g=foe.gd,o=[],sum=0;c.forEach((k,i)=>{const m=M[k];f=L==null||L===m.h?0:f+1;L=m.h;let n=m.dmg+(m.tag==="end"?60*i:0)+(m.heavy&&!c.slice(0,i).some(x=>M[x].heavy)?run.stone:0);n*=1+.25*f;const gu=g===m.h;if(gu&&m.tag==="break")g=-1;else if(gu)n*=.5;if(foe.stag)n*=1.5;o.push({n:Math.round(n),f,gu:gu&&m.tag!=="break",br:gu&&m.tag==="break"});sum+=Math.round(n)});return{o,sum}};
FY.can=k=>{const m=M[k],c=st.pick;return st.on&&c.length<4&&m.cost<=st.br-c.reduce((s,i)=>s+M[st.hand[i]].cost,0)&&!(m.tag==="open"&&c.length)};
FY.toggle=i=>{if(!st||!st.on)return;const p=st.pick,j=p.indexOf(i);if(j>=0){p.splice(j,1);if(p.length&&p.slice(1).some(x=>M[st.hand[x]].tag==="open"))st.pick=[p.find(x=>M[st.hand[x]].tag==="open")];}else if(FY.can(st.hand[i]))p.push(i);else return UI().no(i);sd.hit(.3);UI().hand()};
FY.strike=()=>{if(st&&st.on){st.on=false;st.go=true}};
const draw=n=>{const h=[];while(h.length<n){if(!run.pile.length){run.pile=run.drop.splice(0);for(let i=run.pile.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[run.pile[i],run.pile[j]]=[run.pile[j],run.pile[i]]}if(!run.pile.length)break}h.push(run.pile.pop())}return h};
let press=null;FY.key=k=>{if(press)press(k)};
function*mine(){foe.gd=foe.turn%3===2?1:foe.turn%3===1?0:2;if(foe.stag)foe.gd=-1;st={hand:draw(5),pick:[],br:Math.min(5,3+run.bonus),on:true,go:false};run.bonus=0;me.idle();foe.stag?0:foe.idle();me.face={glare:.8};look.plan();UI().turn(true);while(!st.go)yield;
 const c=st.pick.map(i=>st.hand[i]),pl=FY.plan(c);run.drop.push(...st.hand);UI().turn(false);look.fight();yield*wait(.35);let stoned=false,ch=0;
 for(let i=0;i<c.length&&foe.hp>0;i++){const m=M[c[i]],q=pl.o[i];let hit=null;press=k=>{if(k==="hit"&&hit==null)hit=clock};if(i===0||m.heavy)say(["kai.strike","kai.ha","kai.he"][Math.floor(Math.random()*3)],1.1);
  let tc=0;yield*swing(me,foe,m,1.12,l=>{tc=clock+l;UI().ring(foe.part(m.h),l/.42*1)});press=null;UI().ring(null);const ok=hit!=null&&clock-hit<.17,last=i===c.length-1,big=ok||m.cost>1||m.heavy,p=W(me.f,HIT[m.clip].limb);ch=ok?ch+1:0;
  if(q.gu&&!foe.stag){foe.block=m.h;foe.guard=1}if(q.br){foe.gd=-1;word(foe,"broken","#ffb35a",1.3);balance(3)}
  sd.hit(big?1.3:1,m.h===1?"palm":m.cost>1?"air":"rise");burst(p,big);freeze(big?.11:.06,.4,.12);let n=q.n*(ok?1.5:1);if(m.heavy&&!stoned&&run.stone){stoned=true;run.stone=0;A.break(0,me.z,1.1);sd.crack()}
  hurt(foe,me,n,{crit:ok,big,h:m.h,last,chain:ch});if(ok)run.perf++;balance(m.bal+(ok?1:0)+q.f);UI().flow(i,q.f,ok);
  yield*wait(foe.hp<=0?0:.13)}
 if(foe.hp<=0)return;yield*wait(.22);apart();yield*wait(.5)}
const apart=()=>{const z=mid();me.idle();if(!foe.stag)foe.idle();me.go(z-G/2,.5);foe.go(z+G/2,.5);me.dropT=.05;me.leanT=0;foe.guardT=me.guardT=0;foe.face=foe.stag?{pain:.5}:{glare:.9};me.face={glare:.8}};
/* ---------- the opponent's turn ---------- */
function*theirs(){if(foe.stag){foe.stag--;if(foe.stag===1){yield*wait(.7);foe.stag=0;foe.b=0;foe.leanT=0;foe.dropT=.05;foe.idle(.4);UI().bars();foe.turn++;return}}
 const L=foe.D.turns[foe.turn%foe.D.turns.length];foe.turn++;look.fight();UI().defend(true,L[0]==="clash");yield*wait(.55);if(L[0]==="clash"){yield*clash();UI().defend(false);return}
 say(foe.kind+".hit",1);let all=true;for(let i=0;i<L.length&&me.hp>0;i++){const[mk,dm,rt,red]=L[i],m=M[mk];let act=null,at=0,tl=9;press=k=>{const now=clock;if(k==="hit"||k==="parry"){if(act&&now-at<.38)return;act="parry";at=now;me.block=m.h;me.guard=.5;me.guardT=1}else if(k==="dodge"){if(act)return;act="dodge";at=now;sd.cloth();me.leanT=m.h===2?.5:-.25;me.dropT=m.h===2?.42:.02;me.go(me.z-(m.h===2?.12:.42),.18)}};
  let gl=false;yield*swing(foe,me,m,rt,l=>{tl=l;if(!gl&&l<.30){gl=true;const p=W(foe.f,HIT[foe.clip].limb);F.flash(p,red?.30:.22,red?0xff3020:0xffffff,.16)}UI().ring(me.part(m.h),l/(.42/rt),red)});press=null;UI().ring(null);const dt=clock-at,p=W(foe.f,HIT[foe.clip].limb);
  if(act==="dodge"&&dt<.45){word(me,"dodge","#bfe6ff",1.1);sd.whoosh(.7,.2)}
  else if(act==="parry"&&!red&&dt<.17){sd.hit(1.1,"rise");burst(p,true,0xfff2c8);freeze(.10,.35,.16);word(me,"parry","#ffe28a",1.4);foe.hurt(.7,2,1);run.bonus=Math.min(2,run.bonus+1);run.par++;balance(2);me.face={snarl:1,glare:1}}
  else{all=false;const bl=act==="parry"&&!red&&dt<.6;hurt(me,foe,dm*(bl?.5:1),{h:m.h,big:dm>120});if(bl)word(me,"block","#d8d8d8",.9);sd.hit(bl?.7:1.1,"palm");burst(p,dm>120);freeze(.07,.5,.1)}
  if(!red&&act==="dodge")all=false;yield*wait(.16);me.guardT=0;me.leanT=0;me.dropT=.05;if(act==="dodge")me.go(foe.z-G*.78,.25);if(me.hp>0)yield*wait(i<L.length-1?.10/rt:.12)}
 if(me.hp>0&&all){say("kai.block",1.1);yield*wait(.1);word(me,"counter","#ffd35a",1.4);const m=M.palm;yield*swing(me,foe,m,1.35);sd.hit(1.4,"air");burst(W(me.f,"hand_r"),true);freeze(.12,.35,.2);hurt(foe,me,120+run.foe*40,{crit:true,big:true,h:1});balance(4);yield*wait(.25)}
 UI().defend(false);if(foe.hp<=0||me.hp<=0)return;apart();yield*wait(.5)}
/* head to head: three beats on time and he goes back */
function*clash(){word(me,"clash","#ffd35a",1.6);const z=mid();for(const a of[me,foe]){a.anim("cross2",{at:HIT.cross2.t-.12,rate:.001,blend:.25});a.go(z-a.side*.42,.45);a.leanT=.20;a.dropT=.14;a.hands=[3,3];a.face={snarl:1,glare:1};a.nolook=false}look.clash();yield*wait(.45);sd.hit(1.2,"palm");burst(V(0,1.3,z),true);me.lock=V(0,1.28,z);foe.lock=me.lock;let sc=0;
 for(let i=0;i<4;i++){const d=[.95,.80,.68,.58][i],te=clock+d;let hit=null;press=k=>{if((k==="hit"||k==="parry")&&hit==null)hit=clock};while(clock<te){UI().ring(me.lock,(te-clock)/d,false);yield}press=null;const ok=hit!=null&&te-hit<.17;sc+=ok?1:-1;sd.hit(ok?1.2:.6,"palm");if(ok){F.spark(me.lock,14,4,0xffd9a0);word(me,"perfect","#ffe28a",1)}const q=sc*.10;me.go(z+q-.42,.18);foe.go(z+q+.42,.18);me.lock.z=z+q;me.face=ok?{roar:.8,glare:1}:{pain:.6,snarl:.5};foe.face=ok?{pain:.6,snarl:.5}:{roar:.8,glare:1};yield*wait(.12)}
 UI().ring(null);me.lock=foe.lock=null;me.hands=foe.hands=[2,2];look.fight();if(sc>0){say("kai.down",1.15);yield*swing(me,foe,M.palm,1.3);sd.hit(1.5,"air");burst(W(me.f,"hand_r"),true);freeze(.14,.3,.25);hurt(foe,me,160+sc*40+run.stone,{crit:true,big:true,h:1});run.stone=0;balance(9)}else{yield*swing(foe,me,M.body,1.1);sd.hit(1.3,"palm");burst(W(foe.f,"hand_l"),true);freeze(.1,.4,.2);hurt(me,foe,sc===0?80:160,{big:true,h:1})}
 yield*wait(.3);if(foe.hp<=0||me.hp<=0)return;apart();yield*wait(.5)}
/* ---------- the last blow, the way from duel to duel ---------- */
function*fallen(a,w){a.guard=a.guardT=0;a.strike=null;a.lock=null;const dir=-a.side;a.thrown(dir);a.face={pain:1};freeze(.16,.22,1.1);sd.hit(1.6,"air");view([-4.6,1.25,a.z+dir*.5],[0,.80,a.z+dir*.5],42,1.1);yield*wait(.42);sd.slam();A.break(0,a.z+dir*1.1,1.3);F.dust(V(0,.08,a.z+dir*1.1),24,3,.8,1.4);yield*wait(1.3);w.idle(.5);w.go(w.z,.1);w.face={glare:.7};look.face(w);if(w===me){say("kai.again",1.1);yield*wait(.4);w.anim("relax",{blend:.4,at:1.2})}yield*wait(1.7)}
function enter(i){if(foe){foe.dispose()}FY.num.clear();F.clear();A.reset();const d=FY.FOES[i];foe=S.Actor(d.k,-1);foe.D=d;foe.hp=foe.HP=d.hp;foe.b=0;foe.B=d.bal;foe.turn=0;foe.stag=0;foe.gd=2;foe.z=G/2+1.2;foe.face={glare:1};foe.anim('relax',{at:3.1,rate:.12,blend:.001});foe.lookAt=S.cam.position;me.z=-G/2-1.2;me.rag=false;me.f.rag=null;me.f.pl=null;me.anim("bounce");me.f.settle(20)}
function*game(){run={hp:800,foe:0,stone:0,bonus:0,perf:0,par:0,deck:[...FY.START],pile:[],drop:[]};me.HP=800;me.hp=800;
 for(let i=0;i<FY.FOES.length;i++){run.foe=i;run.pile=[];run.drop=[...run.deck];run.stone=0;run.bonus=0;enter(i);const d=foe.D;UI().bars();look.face(foe);S.snap();sd.drum(1);UI().title(d);yield*wait(.5);say(d.k+".start",1.1);yield*wait(1.9);UI().title(null);foe.lookAt=null;foe.idle(.5);look.plan();me.go(-G/2,.9);foe.go(G/2,.9);yield*wait(1);UI().show(true);let half=false;
  while(foe.hp>0&&me.hp>0){yield*mine();if(foe.hp<=0)break;if(!half&&d.k==="shen"&&foe.hp<foe.HP/2){half=true;say("shen.half",1.15);yield*wait(1.2)}yield*theirs()}
  UI().show(false);press=null;if(me.hp<=0){yield*fallen(me,foe);yield*end(false);return}yield*fallen(foe,me);
  if(i<FY.FOES.length-1){const L=[...FY.LEARN].filter(k=>!run.deck.includes(k)),o=[];while(o.length<3&&L.length)o.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);let got;UI().learn(o,k=>got=k||"");while(got==null)yield;if(got)run.deck.push(got);UI().learn(null);me.hp=Math.min(me.HP,me.hp+350)}}
 yield*end(true)}
function*end(w){let r=false;UI().end(w,run,()=>r=true);while(!r)yield;co=game()}
const title=()=>{me.mv=foe.mv=null;me.z=-.2;foe.z=4.2;me.lookAt=S.cam.position;me.face={glare:.9};view([-1.75,1.5,.75],[0,1.36,-.92],34);S.snap()};
FY.duel={start(){me.lookAt=null;co=game()},menu(){co=null},get st(){return st},get run(){return run},get me(){return me},get foe(){return foe},
 async init(){me=S.Actor("kai",1);for(const k of["ox","shen"])S.Actor(k,-1).dispose();/* so that every skin is ready before its owner appears */await new Promise(r=>{const m=S.T.DefaultLoadingManager;let t=setTimeout(r,6000);m.onLoad=()=>{clearTimeout(t);setTimeout(r,30)}});foe=S.Actor("foe",-1);FY.pics=FY.pics||S.cards(me,Object.entries(M));foe.D=FY.FOES[0];foe.hp=foe.HP=1;foe.b=0;foe.B=1;foe.turn=0;foe.z=2.6;me.z=-.2;title();if(S.R.compileAsync)await S.R.compileAsync(S.s,S.cam).catch(()=>{});FY.num.warm()},
 rest(){press=null;stop=slowT=0;me.lock=null;me.leanT=me.guardT=0;me.dropT=.05;enter(0);me.hp=me.HP=800;me.z=-.2;foe.z=2.6;title()},
 step(dt){real+=dt;let d=dt;if(stop>0){stop-=dt;d=0}else if(slowT>0){slowT-=dt;d=dt*slow}if(d>0){clock+=d;if(co&&co.next().done)co=null}S.body(me,foe,d,real);S.body(foe,me,d,real);const c=Math.max(d||dt*.05,.0015);me.f.simulate(c,real);foe.f.simulate(c,real);A.step(d||dt*.05);F.step(d||dt*.1);S.shot(dt);UI()&&UI().frame(dt);FY.tick(dt)},render:()=>S.R.render(S.s,S.cam),get clock(){return clock}}})();
