/* Split Stone: the drawing sheet over the picture and the damage numbers on it.
   FY.over: one canvas above the battle, layers draw on it; it is hidden while nothing is drawn.
   FY.num.show({ent,amount,crit,chain,last,kind,sign,taken,heal}), FY.num.word(ent,text,colour,size), FY.num.clear().
   Flat white: a normal blow. Flat yellow: a strong one. A critical shoots up to twice its size, drops back and stands still.
   Strong blows write larger numbers, and in a row of criticals each one shoots up higher than the one before.
   The numbers of one foe stand side by side in rows and never cover each other. */
"use strict";
(function(){
const cl=FY.clamp,DOC=document,cv=(w,h)=>{const c=DOC.createElement("canvas");c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
/* ---- the sheet. U: one unit of the 1280x720 layout in css pixels, OD: device pixels per css pixel ---- */
const sheet=DOC.createElement("canvas"),og=sheet.getContext("2d");sheet.id="over";sheet.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:30;display:none";
(DOC.getElementById("ui").parentNode||DOC.body).append(sheet);
let U=1,OD=1,OW=1280,OH=720,shown=false,dirty=false;const layers=[],digits=new Map();
const O=FY.over={cv:sheet,g:og,layers,add(name,step,draw,z=0){layers.push({name,step,draw,z});layers.sort((a,b)=>a.z-b.z)}};
function fit(){OW=innerWidth;OH=innerHeight;U=Math.min(OW/1280,OH/720);OD=Math.min(devicePixelRatio||1,1.5);sheet.width=Math.round(OW*OD);sheet.height=Math.round(OH*OD);digits.clear();O.u=U;O.od=OD;O.W=OW;O.H=OH;FY.emit("sheet")}
addEventListener("resize",fit);
/* step(dt) returns true while the layer has something to draw; draw(g) paints in css pixels */
O.frame=dt=>{
  let any=false;for(const l of layers){try{l.on=!!l.step(dt)}catch(x){l.on=false;FY.fail(x,"sheet "+l.name)}any=any||l.on}
  if(!any){if(dirty){og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,sheet.width,sheet.height);dirty=false}if(shown){sheet.style.display="none";shown=false}return}
  if(!shown){sheet.style.display="block";shown=true}
  og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,sheet.width,sheet.height);og.setTransform(OD,0,0,OD,0,0);dirty=true;
  for(const l of layers)if(l.on){og.save();try{l.draw(og)}catch(x){FY.fail(x,"sheet "+l.name)}og.restore()}
};

/* ---- every value to tune sits here; sizes are units of the 1280x720 layout ---- */
const FCT={
  scale:1.5,pool:96,edge:1.3,critEdge:1.2,space:0,critSpace:0,       /* thin dark line, no shadow; space between digits in % of their height */
  styles:{                                                            /* h: height of a digit */
    hit:{h:20,fill:"#FFFFFF"},skill:{h:20,fill:"#FAE51A"},
    critHit:{h:30,fill:"#FFFFFF",crit:true},critSkill:{h:30,fill:"#FAE51A",crit:true},
    tick:{h:17,fill:"#FAE51A"},                                       /* burn, bleed, helpers */
    heal:{h:18,fill:"#46E24A",prefix:"+",life:1.1,at:[-52,4]},
    taken:{h:23,fill:"#FF4B3E",prefix:"-",life:1.1,at:[44,4]}         /* damage to the hero */
  },
  normal:{life:1.47,in:.1,fade:.4},
  critical:{life:1.6,from:.1,peak:2,grow:.133,shrink:.15,fade:.4,jump:32},
  tier:{base:25,at:.9,step:.2,min:.84,max:1.5,great:1.15},            /* size by strength: .9 at 25 damage, .2 more for every ten times as much; the last blow of a great move on top */
  chain:{rest:.07,peak:.2,wait:.04,max:8},                            /* criticals in a row, for each step: resting size, extra height of the jump, longer at the top */
  wave:{gap:.012,within:.12,max:9},
  place:{gap:.6,row:46,first:10,rowCost:62,glide:60,most:9,hold:.45}, /* gap in digit heights, rows upwards, most numbers of one foe, seconds a critical keeps its place */
  word:{life:1.15,px:15,fade:.35},high:.8                              /* high: share of the figure's height where the first row hangs */
};
/* numerals: outlines drawn from Marcellus with own widths and weight (free licence), box 100 high */
const NUM={"0": [92.4, "M6.9 50Q6.9 43.2 8.3 36.8Q9.6 30.5 12.1 24.9Q14.5 19.4 18 14.8Q21.5 10.2 25.7 6.9Q30 3.6 34.9 1.8Q39.8 0 45.1 0Q50.4 0 55.4 1.8Q60.3 3.6 64.6 6.9Q68.8 10.2 72.3 14.8Q75.7 19.4 78.2 24.9Q80.7 30.5 82 36.8Q83.4 43.2 83.4 50Q83.4 56.8 82 63.2Q80.7 69.5 78.2 75Q75.7 80.6 72.3 85.2Q68.8 89.8 64.6 93.1Q60.3 96.4 55.4 98.2Q50.4 100 45.1 100Q39.8 100 34.9 98.2Q30 96.4 25.7 93.1Q21.5 89.8 18 85.2Q14.5 80.6 12.1 75Q9.6 69.5 8.3 63.2Q6.9 56.8 6.9 50ZM17.6 50.2Q17.6 55.4 18.6 60.2Q19.7 65 21.4 69.2Q23.2 73.4 25.8 76.9Q28.3 80.3 31.4 82.7Q34.4 85.1 37.9 86.4Q41.3 87.7 45.1 87.7Q48.9 87.7 52.4 86.4Q55.9 85.1 58.9 82.7Q62 80.3 64.5 76.9Q67 73.4 68.8 69.2Q70.6 65 71.6 60.2Q72.7 55.4 72.7 50.2Q72.7 42.4 70.5 35.6Q68.3 28.7 64.5 23.6Q60.7 18.6 55.7 15.6Q50.8 12.7 45.1 12.7Q39.5 12.7 34.5 15.6Q29.5 18.6 25.8 23.6Q22 28.7 19.8 35.6Q17.6 42.4 17.6 50.2Z"], "1": [63.4, "M22.2 97.6Q22.8 96.3 23.4 94.3Q23.9 92.3 24.3 89.3Q24.8 86.3 25 82.1Q25.2 77.9 25.2 72.2V28.3Q25.2 22.8 24 19.7Q22.8 16.7 21.2 15.1Q19.7 13.5 18.1 12.8Q16.1 11.9 14.8 11.2L14 10.8V8.5L50 0V2.5L49.9 2.8Q49.3 4.1 48.7 6.1Q48.1 8.1 47.7 11.1Q47.3 14.2 47.1 18.4Q46.9 22.6 46.9 28.3V72.2Q46.9 77.9 47.1 82.1Q47.3 86.3 47.7 89.3Q48.1 92.3 48.7 94.3Q49.3 96.3 49.9 97.6L50 97.9V100H22.1V97.9Z"], "2": [88.6, "M17.7 96.2Q18.8 94.9 21.1 92.7Q23.3 90.5 26.3 87.6Q29.2 84.6 32.6 81Q35.9 77.4 39.3 73.1Q42.6 68.9 45.7 64.2Q48.8 59.5 51.1 54.3Q53.4 49.2 54.9 43.6Q56.3 38.2 56.3 32.4Q56.3 26.4 54.7 22Q53.3 17.7 50.7 14.9Q48.2 12.1 44.8 10.7Q41.4 9.4 37.4 9.4Q32.3 9.4 28.3 11Q24.1 12.6 21 14.8Q18 16.9 16.1 19.1Q14.2 21.2 13.5 22.3L12.9 23.4L9.4 22L14.9 6.5L15.5 6.2Q19.3 4.6 22.6 3.4Q25.9 2.2 29.4 1.5Q32.8 0.7 36.4 0.4Q40.1 0 44.4 0Q47.5 0 50.8 0.6Q54.2 1.3 57.5 2.6Q60.9 4 63.9 6.2Q66.9 8.5 69.3 11.7Q71.6 14.9 73 19.1Q74.4 23.3 74.4 28.7Q74.4 34.4 72.5 40.1Q70.7 45.7 67.8 51.2Q64.8 56.5 61.1 61.7Q57.3 66.8 53.3 71.4Q49.3 76 45.4 80.1Q43 82.6 40.9 84.9H64.5Q67.1 84.9 69.5 84.8Q72 84.7 74.1 84.5Q76.1 84.2 77.6 83.9Q78.9 83.5 79.5 83.1L79.9 82.8H82.1V100H17.3V96.6Z"], "3": [87.1, "M32.3 34.1Q36 33.7 40.1 32.6Q44 31.5 47.4 29.6Q50.7 27.7 52.7 24.9Q54.7 22.2 54.7 18.4Q54.7 16.3 53.9 14.4Q53.1 12.5 51.5 11.1Q49.7 9.7 47 8.8Q44.2 7.9 40.3 7.9Q35.6 7.9 31.9 8.9Q28.2 9.9 25.3 11.4Q22.4 12.9 20.2 14.8Q18 16.6 16.6 18.4L15.9 19.2L12.5 17.9L18 4.5L18.7 4.3Q21.5 3.5 24.3 2.7Q27.2 1.8 30.5 1.3Q33.7 0.7 37.4 0.3Q41 0 45.4 0Q47.7 0 50.5 0.3Q53.3 0.6 56.2 1.4Q59.1 2.1 61.9 3.3Q64.7 4.6 67 6.5Q69.3 8.4 70.7 11.1Q72.1 13.8 72.1 17.2Q72.1 21.5 69.8 24.8Q67.7 27.9 64.6 30.1Q61.5 32.3 58.1 33.7Q58 33.7 58 33.8Q59.3 34 60.7 34.4Q65.4 35.5 69.2 37.8Q73.2 40.2 75.7 44.1Q78.2 48 78.2 53.6Q78.2 59.8 75.2 65.4Q72.3 70.9 67.3 75.6Q62.5 80.3 56.1 84.2Q49.7 88.1 42.7 91.1Q35.6 94.1 28.4 96.4Q21.2 98.6 14.6 99.8L13.5 100L10.8 94.4L12.7 94.1Q22.8 92.1 31.5 88.6Q40.1 85 46.5 80Q52.8 75 56.4 68.6Q59.9 62.2 59.9 54.5Q59.9 50.4 58.4 47.7Q56.9 44.9 54.4 43.3Q51.9 41.6 48.8 40.9Q45.6 40.1 42.3 40.1Q40.3 40.1 38.6 40.3Q36.9 40.4 35.6 40.6Q34.1 40.8 32.8 41.2L30.9 41.6V34.2Z"], "4": [94.7, "M73.3 2 73.3 2.1Q72.9 3.5 72.7 5.4Q72.4 7.4 72.2 10.4Q72 13.5 71.9 17.7Q71.8 21.9 71.8 27.5V67Q77.4 66.8 81.1 66.6Q85.2 66.3 87.6 65.8L87.8 65.8H89.7V78.3H87.8L87.7 78.3Q85.2 77.9 81.1 77.6Q77.4 77.3 71.8 77.1Q71.9 81 72 84.1Q72.2 87.7 72.4 90.3Q72.7 93 73.1 94.8Q73.4 96.6 73.8 97.7L73.9 98V100H53.3V98L53.4 97.7Q53.8 96.6 54.1 94.8Q54.5 93 54.7 90.3Q55 87.7 55.2 84.1Q55.3 81 55.4 77.1H5V72L69.6 0H73.3V2ZM55.4 67V30.7L23.1 67H55.4Z"], "5": [88.1, "M12.1 93.7Q23.1 91.6 32.2 88.5Q41.4 85.4 48 81.3Q54.5 77.2 58.1 71.9Q61.6 66.9 61.6 60.7Q61.6 54.6 58.4 50.3Q55 46 49.2 43.2Q43.3 40.3 35.2 38.9Q27.1 37.6 17.8 37.5L15.8 37.4L26.6 0.3L42.5 0.3L53.9 0.3L62.3 0.3Q65.8 0.2 68.2 0.2Q70.6 0.1 72.1 0L72.2 0H74V15.6H72.1L71.9 15.6Q70.4 15.2 68.1 14.9Q65.7 14.7 62.2 14.4Q58.7 14.2 53.9 14.1Q49 14 42.5 14H32.1L29 24.1Q34.3 24.3 39.5 24.9Q45.7 25.7 51.3 27.4Q57 29 61.9 31.5Q66.8 34 70.4 37.4Q74.1 40.9 76.2 45.3Q78.3 49.8 78.3 55.3Q78.3 62.4 75.4 68.1Q72.6 73.7 67.8 78.3Q63 82.7 56.7 86.2Q50.5 89.6 43.4 92.2Q36.3 94.8 28.9 96.7Q21.4 98.5 14.3 99.8L13.2 100L10.1 94Z"], "6": [91.0, "M77.8 6.1Q64.3 10.4 54.4 16.4Q44.7 22.4 38.4 29.6Q32.1 36.9 29 45.2Q28.3 47.1 27.8 49.1Q32 47 36 45.8Q43.7 43.5 50.6 43.5Q56 43.5 61.5 45.1Q67.2 46.8 71.7 50.2Q76.2 53.6 79.1 58.8Q82 64 82 70.9Q82 76.4 79.8 81.6Q77.6 86.9 73.1 91Q68.7 95 62 97.5Q55.3 100 46.5 100Q38.8 100 31.9 97.8Q24.9 95.6 19.6 91.1Q14.2 86.6 11 79.7Q7.9 72.9 7.9 63.5Q7.9 55.7 10.4 48.7Q12.9 41.7 17.4 35.6Q21.9 29.6 28.2 24.3Q34.4 19.1 41.9 14.7Q49.3 10.4 57.8 6.8Q66.2 3.2 75.3 0.4L76.4 0L79.6 5.6ZM26 62.4Q26 71.2 27.7 77.1Q29.3 82.8 32.3 86.3Q35.3 89.7 39.3 91.2Q43.5 92.6 48.7 92.6Q52 92.6 55.1 91.6Q58.2 90.5 60.6 88.3Q63 86.2 64.4 83Q65.9 79.7 65.9 75.4Q65.9 70.7 64.1 66.6Q62.3 62.5 59.3 59.5Q56.4 56.5 52.6 54.8Q48.9 53.1 45 53.1Q41.4 53.1 38.3 53.6Q35.3 54 32.7 54.8Q30.1 55.7 28 56.8Q27 57.2 26.2 57.7Q26 60 26 62.4Z"], "7": [83.8, "M37 15.7Q31.1 15.7 26.7 15.9Q22.3 16 19.1 16.3Q15.9 16.5 13.8 16.9Q11.7 17.2 10.3 17.6L10.1 17.6H8.2V0H10L10.1 0Q11.5 0.1 13.6 0.2Q15.8 0.3 19 0.4Q22.2 0.4 26.6 0.4H74.9V3.7L16.5 100H5L55.7 15.7Z"], "8": [99.2, "M82.2 21.4Q82.2 25.3 80.4 28.7Q78.5 31.9 75.6 34.8Q72.7 37.6 68.9 40.1Q66.3 41.8 63.5 43.3Q67.5 45.6 71.2 48.1Q76.2 51.3 80.1 54.9Q84.1 58.5 86.5 62.7Q89 67 89 71.9Q89 77.4 86.3 82.6Q83.7 87.6 78.7 91.5Q73.7 95.4 66.6 97.7Q59.5 100 50.5 100Q40.4 100 33.2 97.9Q26 95.7 21.2 92Q16.5 88.3 14.2 83.6Q11.9 78.8 11.9 73.8Q11.9 68.9 14.1 64.8Q16.2 60.8 20 57.4Q23.6 54 28.7 51Q32.6 48.8 37.1 46.7Q34.2 44.8 31.5 42.9Q27.7 40.2 24.7 37.2Q21.7 34.2 19.9 30.9Q18 27.5 18 23.6Q18 17.1 21.2 12.5Q24.4 8 29.2 5.2Q33.9 2.4 39.6 1.2Q45.2 0 50.3 0Q56.9 0 62.6 1.3Q68.4 2.7 72.7 5.3Q77.1 8 79.6 12Q82.2 16.1 82.2 21.4ZM70.3 76Q70.3 72.6 68.2 69.5Q65.9 66.2 62.3 63.2Q58.6 60.1 53.8 57.1L44.7 51.5Q40 54 36.8 56.5Q33.5 59.2 31.6 61.9Q29.7 64.5 28.9 67.4Q28.2 70.3 28.2 73.7Q28.2 77.9 29.8 81.2Q31.5 84.6 34.5 86.9Q37.5 89.3 41.7 90.7Q45.9 92 50.8 92Q54.8 92.1 58.4 91.1Q61.9 90.1 64.6 88.1Q67.2 86 68.8 83Q70.3 80 70.3 76ZM36.4 19.9Q36.4 22.4 37.8 24.6Q39.4 27.1 42.1 29.5Q44.9 31.9 48.6 34.3Q52 36.5 55.8 38.7Q58.5 37.3 60.7 35.7Q63.2 33.9 64.9 31.8Q66.6 29.7 67.5 27.2Q68.4 24.7 68.4 21.6Q68.4 17.6 66.9 15Q65.4 12.3 63.1 10.8Q60.7 9.2 57.8 8.5Q54.9 7.8 52.2 7.8Q49.1 7.8 46.1 8.6Q43.3 9.4 41.1 10.9Q38.9 12.4 37.6 14.7Q36.4 16.9 36.4 19.9Z"], "9": [92.9, "M10.7 94.3Q17.3 93.9 23.6 92Q29.9 90.1 35.7 86.9Q41.5 83.8 46.6 79.6Q51.7 75.4 55.8 70.4Q59.9 65.3 62.7 59.5Q64.9 55.3 66.2 50.8Q65.2 51.3 64.2 51.7Q61.8 52.9 59.3 53.6Q56.8 54.3 53.9 54.7Q51.1 55.1 47.6 55.1Q43.1 55.1 38.1 53.5Q33 51.9 28.8 48.6Q24.6 45.2 21.8 40.1Q19 34.9 19 27.8Q19 22.9 21 18Q23 13 27 9Q31 5 37 2.5Q43 0 51.1 0Q57.4 0 63.3 2.2Q69.3 4.4 73.9 8.9Q78.5 13.4 81.2 20.2Q83.9 27 83.9 36.1Q83.9 44.1 81.2 51.8Q78.6 59.5 73.9 66.5Q69.2 73.4 62.6 79.3Q56 85.3 48.1 89.7Q40.1 94.1 31.1 96.8Q22 99.5 12.4 100L11.5 100L8.3 94.5ZM54.7 45.9Q58.2 45.9 61.8 45Q65.1 44.1 67.9 42.5Q68.1 41.2 68.2 40Q68.3 38.3 68.3 36.6Q68.3 29.5 66.7 24Q65.1 18.5 62.4 14.8Q59.8 11.2 56.4 9.3Q53 7.4 49.3 7.4Q46.4 7.4 43.7 8.5Q41 9.5 38.8 11.5Q36.7 13.6 35.3 16.8Q34 20 34 24.6Q34 29.2 35.5 33.1Q36.9 37 39.6 39.8Q42.3 42.7 46.1 44.3Q49.9 45.9 54.7 45.9Z"], ",": [35.4, "M9.4 93.9Q9.4 92 10.2 90.4Q10.9 88.7 12.1 87.5Q13.3 86.3 14.9 85.6Q16.6 84.9 18.4 84.9Q20.4 84.9 22 85.7Q23.7 86.5 24.9 87.9Q26.1 89.2 26.7 91Q27.4 92.8 27.4 94.8Q27.4 97.8 26.1 101.3Q24.9 104.6 22.8 108.1Q20.8 111.5 18.2 114.8Q15.7 118.1 13.1 121L12.1 122.1L8 118.6L9 117.4Q12.3 113.5 14.4 109.6Q16 106.4 16.5 102.7Q13.9 102.2 11.9 100.2Q9.4 97.7 9.4 93.9Z"], "+": [94.7, "M52.4 45.9H86.7V56.1H52.4V90.3H42.2V56.1H8V45.9H42.2V11.7H52.4V45.9Z"], "-": [66.1, "M8 56.7H58.1V69.6H8Z"], "!": [43.9, "M15.3 67.4Q14.7 61 14 53.8Q13.4 46.5 12.8 39.4Q12.2 32.3 11.8 26Q11.5 19.8 11.2 15Q10.9 10.3 10.9 8V0H34.6V8Q34.6 10.3 34.4 15Q34.2 19.8 33.7 26Q33.3 32.3 32.7 39.4Q32.1 46.5 31.5 53.8Q30.8 61 30.2 67.4ZM11.8 100V80.5H33.7V100Z"]};
const CH="0123456789,+-",CI={};[...CH].forEach((c,i)=>CI[c]=i);
/* one row of ready glyphs per style, painted at the largest scale it is ever shown, so growing never blurs */
function glyphs(name){
  let a=digits.get(name);if(a)return a;const S=FCT.styles[name],u=U*FCT.scale,max=S.crit?FCT.critical.peak*1.6:1.5,z=u*OD*max,s=S.h/100*z,o=(S.crit?FCT.critEdge:FCT.edge*Math.sqrt(S.h/20))*z,pd=Math.ceil(o+2),H=Math.ceil(120*s+pd*2);
  a={g:[],k:1/(OD*max),pd,H,cap:S.h*u};
  for(const ch of CH){const L=NUM[ch],c=cv(Math.ceil(L[0]*s+pd*2),H),g=c.getContext("2d"),p=new Path2D();p.addPath(new Path2D(L[1]),new DOMMatrix([s,0,0,s,pd,pd]));g.lineJoin="round";g.lineWidth=o*2;g.strokeStyle="#0c0a10";g.stroke(p);g.fillStyle=S.fill;g.fill(p);a.g.push({c,adv:(L[0]+(S.crit?FCT.critSpace:FCT.space)*(ch===","?.5:1))*s})}
  digits.set(name,a);return a;
}
/* a word as a small picture, in the letters of the interface */
const words=new Map();
function sprite(text,px,col){const key=text+"|"+(px*U|0)+col;let c=words.get(key);if(c)return c;const z=OD*px*U*FCT.scale,m=cv(1,1).getContext("2d"),font="600 "+z.toFixed(1)+"px 'FY Text','FY Kai',serif";m.font=font;const w=m.measureText(text).width,p=z*.3;c=cv(Math.ceil(w+p*2),Math.ceil(z*1.5+p*2));const g=c.getContext("2d");g.font=font;g.textBaseline="middle";g.lineJoin="round";g.lineWidth=z*.17;g.strokeStyle="#0c0a10";g.strokeText(text,p,c.height/2);g.fillStyle=col;g.fillText(text,p,c.height/2);c.tw=c.width/OD;c.th=z*1.1/OD;if(words.size>60)words.clear();words.set(key,c);return c}

/* the pool: fixed objects, nothing is created during a fight. tx,ty: place beside the foe; cx,cy: where it is on the way there */
const POOL=Array.from({length:FCT.pool},()=>({on:false,t:0,life:1,st:"",e:null,at:null,n:0,g:new Uint8Array(16),w:0,h:0,v:0,k:1,sc:1,a:1,tx:0,ty:0,cx:0,cy:0,sx:0,sy:0,vis:false,crit:false,peak:2,chain:1,moved:0,axis:0,pushed:false,word:null}));
const live=[];
function take(){for(const t of POOL)if(!t.on)return t;let q=live[0];for(const t of live)if(!t.crit){q=t;break}live.splice(live.indexOf(q),1);q.at.used--;return q}
const _d=new Uint8Array(14);
function setNum(t,v){
  const S=FCT.styles[t.st],A=glyphs(t.st);let q=Math.max(1,Math.round(v)),n=0,m=0;t.v=v;if(S.prefix)t.g[n++]=CI[S.prefix];while(q>0&&m<11){_d[m++]=q%10;q=Math.floor(q/10)}for(let i=m-1;i>=0;i--){t.g[n++]=_d[i];if(i&&i%3===0)t.g[n++]=CI[","]}t.n=n;
  let w=0;for(let i=0;i<n;i++)w+=A.g[t.g[i]].adv;t.w=(w*A.k-(S.crit?FCT.critSpace:FCT.space)*A.cap/100)*t.k;t.h=A.cap*t.k;
}
const lin=(a,b,k)=>a+(b-a)*cl(k,0,1);
/* all numbers of one foe hang on one point over it; it follows the foe softly and stays when the foe is gone */
const spots=new WeakMap();let frameNo=0;
function anchor(e){let p=spots.get(e);if(!p)spots.set(e,p={x:e.x,y:0,z:e.z,sx:0,sy:0,vis:false,f:-1,e,used:0});if(p.used<=0){p.used=0;p.x=e.x;p.z=e.z}p.y=(e.y||0)+(e.h||1.9)*FCT.high;return p}
function project(p){if(p.f===frameNo)return;p.f=frameNo;const q=O.project(p.x,p.y,p.z);p.vis=q.z<1;p.sx=q.x;p.sy=q.y}
const _v=window.THREE?new THREE.Vector3():null,_q={x:0,y:0,z:0};
O.project=(x,y,z)=>{const c=FY.stillCamera||FY.camera;_v.set(x,y,z).project(c);_q.x=(_v.x+1)/2*OW;_q.y=(1-_v.y)/2*OH;_q.z=_v.z;return _q};
/* highest and lowest place for a number */
const topLim=(x,w,h)=>12*U+h*.6,botLim=(x,w,h)=>OH-215*U-h/2;
const shownT=t=>t.on&&t.t<t.life-FCT.normal.fade*.6;
/* the free place nearest to the middle over the foe: first beside the others in the same row, then a row higher or lower */
function seat(t,big,x0=1e9,y0=0){
  const u=U*FCT.scale,P=FCT.place,p=t.at,S=FCT.styles[t.st],ax=S&&S.at?S.at[0]*u:0,ay=S&&S.at?S.at[1]*u:-P.first*u,g=P.gap*20*u,ww=t.w/2,hh=t.h/2;let best=1e9,bx=ax,by=ay;
  for(let r=0;r<8;r++){
    const row=r<5?r:4-r,y=ay-row*P.row*u,cost=(row<0?-row*1.6+1.2:row)*P.rowCost*u;if(cost>=best)continue;
    for(let i=-1;i<live.length*2;i++){
      let x=ax;if(i>=0){const o=live[i>>1];if(o===t||!shownT(o)||big&&!o.crit&&!o.word)continue;const oy=o.at.sy+o.ty-p.sy;if(Math.abs(oy-y)>=hh+o.h/2+2*u)continue;x=o.at.sx+o.tx-p.sx+(i&1?1:-1)*(o.w/2+g+ww)}
      const c=cost+Math.abs(x-ax)*(x0<1e9?.45:1)+(x0<1e9?(Math.abs(x-x0)+Math.abs(y-y0))*.8:0);if(c>=best)continue;const X=p.sx+x,Y=p.sy+y;if(X-ww<4*u||X+ww>OW-4*u||Y<topLim(X,t.w,t.h)||Y>botLim(X,t.w,t.h))continue;
      let free=true;for(const o of live){if(o===t||!shownT(o)||big&&!o.crit&&!o.word)continue;if(Math.abs(o.at.sx+o.tx-X)<o.w/2+ww+g*.98&&Math.abs(o.at.sy+o.ty-Y)<o.h/2+hh+2*u){free=false;break}}
      if(free){best=c;bx=x;by=y}
    }
  }
  if(best>=1e9){const X=cl(p.sx+ax,ww+4*u,OW-ww-4*u);bx=X-p.sx;by=Math.min(Math.max(ay,topLim(X,t.w,t.h)-p.sy),botLim(X,t.w,t.h)-p.sy)}
  t.tx=bx;t.ty=by;t.moved=.06;
}
/* a newcomer takes the middle and pushes the others to the next free place; a fresh critical keeps its own */
function takeMiddle(t){
  const u=U*FCT.scale,p=t.at,S=FCT.styles[t.st],ww=t.w/2,hh=t.h/2;t.tx=S&&S.at?S.at[0]*u:0;t.ty=S&&S.at?S.at[1]*u:-FCT.place.first*u;const X=p.sx+t.tx,Y=p.sy+t.ty;
  let ok=!(X-ww<4*u||X+ww>OW-4*u||Y<topLim(X,t.w,t.h)||Y>botLim(X,t.w,t.h));if(ok)for(const o of live)if(o!==t&&shownT(o)&&(o.word||o.crit&&o.t<FCT.place.hold||!t.crit&&(o.pushed||o.t<.2))&&near(o,t)){ok=false;break}
  if(!ok){seat(t,t.crit);if(!t.crit)return}
  for(const o of live)if(o!==t&&shownT(o)&&near(o,t)&&!(o.crit&&o.t<FCT.place.hold)){o.pushed=true;seat(o,false,o.tx,o.ty)}
}
const near=(a,b)=>{const u=U*FCT.scale;return Math.abs(a.at.sx+a.tx-b.at.sx-b.tx)<(a.w+b.w)/2+FCT.place.gap*19*u&&Math.abs(a.at.sy+a.ty-b.at.sy-b.ty)<(a.h+b.h)/2+2*u};
const over=(a,b)=>Math.abs(a.at.sx+a.tx-b.at.sx-b.tx)<(a.w+b.w)/2+1&&Math.abs(a.at.sy+a.ty-b.at.sy-b.ty)<(a.h+b.h)/2;
/* size, strength and position of an entry at its age */
function pose(t){
  const q=t.t,K=FCT.critical;let s=1,a;
  if(t.crit){const top=(t.chain-1)*FCT.chain.wait;s=q<K.grow?lin(K.from,t.peak,q/K.grow):q<K.grow+top?t.peak:lin(t.peak,1,(q-K.grow-top)/K.shrink);a=Math.min(1,.5+q*5,(t.life-q)/K.fade)}
  else a=Math.min(1,.3+.7*q/FCT.normal.in,(t.life-q)/(t.word?FCT.word.fade:FCT.normal.fade));
  t.sc=s;t.a=q<0?0:cl(a,0,1);t.vis=t.at.vis;let x=t.at.sx+t.cx,y=t.at.sy+t.cy;
  /* while it is large a critical leaps away from its foe and drops back */
  if(t.crit&&s!==1){const l=Math.hypot(t.cx,t.cy)||1,j=(s-1)*FCT.critical.jump*U*FCT.scale;x+=t.cx/l*j;y+=t.cy/l*j;y=Math.max(y,topLim(x,t.w*s,t.h*s));x=cl(x,t.w*s/2+6*U,OW-t.w*s/2-6*U)}
  t.sx=x;t.sy=y;
}
const tierK=(v,great)=>{const T=FCT.tier;return cl(T.at+T.step*Math.log10(Math.max(1,v)/T.base),T.min,T.max)*(great?T.great:1)};
function put(st,e,v,word,k=1,chain=1){
  const t=take(),S=FCT.styles[st]||{},p=anchor(e);chain=Math.min(chain,FCT.chain.max);t.on=true;t.st=st;t.e=e;t.at=p;t.t=0;t.k=k;t.chain=chain;t.peak=FCT.critical.peak+(chain-1)*FCT.chain.peak;t.word=word||null;t.axis=0;t.pushed=false;t.crit=!!S.crit;p.used++;
  if(word){t.life=FCT.word.life;t.w=word.tw;t.h=word.th}else{setNum(t,v);t.life=S.life||(S.crit?FCT.critical.life:FCT.normal.life)}
  if(t.crit)t.peak=Math.max(1.35,Math.min(t.peak,OW*.36/t.w,OH*.24/t.h));frameNo++;project(p);
  let n=0,old=null;for(const o of live)if(o.at===p&&shownT(o)){n++;if(!old&&!o.word)old=o}if(n>=FCT.place.most&&old)old.t=Math.max(old.t,old.life-FCT.normal.fade);
  live.push(t);if(word)seat(t,false);else takeMiddle(t);t.cx=t.tx;t.cy=t.ty;pose(t);return t;
}
function step(dt){
  if(!live.length)return false;frameNo++;const f=1-Math.exp(-dt*10),g=1-Math.exp(-dt*FCT.place.glide);
  for(let i=live.length-1;i>=0;i--){const t=live[i];t.t+=dt;if(t.t>=t.life){t.on=false;t.at.used--;t.e=t.at=t.word=null;live.splice(i,1);continue}
    const p=t.at;if(p.f!==frameNo){const e=p.e;if(e.alive!==false){p.x+=(e.x-p.x)*f;p.z+=(e.z-p.z)*f}project(p)}
    t.moved-=dt;t.cx+=(t.tx-t.cx)*g;t.cy+=(t.ty-t.cy)*g}
  /* foes that walk into each other bring their numbers together: the smaller or older one finds a new place */
  for(let i=live.length-1;i>0;i--){const a=live[i];if(!shownT(a))continue;for(let j=i-1;j>=0;j--){const b=live[j];if(!shownT(b)||!over(a,b))continue;const q=a.crit===b.crit?(a.at.used>b.at.used?b:b.moved<=0?b:a):a.crit?b:a;if(q.moved<=0&&!(q.crit&&q.t<.32))seat(q,false,q.tx,q.ty)}}
  for(const t of live){const y=t.at.sy+t.ty,l=topLim(t.at.sx+t.tx,t.w,t.h);if((y<l-1||y>botLim(t.at.sx+t.tx,t.w,t.h)+1)&&t.moved<=0&&shownT(t))seat(t,t.crit);pose(t)}
  makeRoom();inside();return true;
}
/* while a critical is large it pushes its neighbours away by its size of the moment; they come back with it */
const pops=t=>t.crit&&t.t>=0&&t.t<FCT.critical.grow+FCT.critical.shrink+(t.chain-1)*FCT.chain.wait;
function makeRoom(){
  let any=false;for(const t of live)if(pops(t))any=true;else if(t.axis)t.axis=0;if(!any)return;const u=U*FCT.scale,g=5*u;
  for(let n=0;n<4;n++){let hit=false;
    for(let i=0;i<live.length;i++){const a=live[i];if(a.t<0||a.a<.08)continue;for(let j=i+1;j<live.length;j++){const b=live[j];if(b.t<0||b.a<.08)continue;
      const nx=(a.w*a.sc+b.w*b.sc)/2+g-Math.abs(b.sx-a.sx),ny=(a.h*a.sc+b.h*b.sc)/2+g*.6-Math.abs(b.sy-a.sy);if(nx<=0||ny<=0)continue;hit=true;
      const ra=pops(a)?2+a.sc:a.crit?1:0,rb=pops(b)?2+b.sc:b.crit?1:0,q=ra<rb||ra===rb&&a.at.used<b.at.used?a:b,o=q===a?b:a,share=Math.abs(ra-rb)<.35?.5:1;
      if(!q.axis)q.axis=nx<ny*1.6?1:2;if(q.axis===2){const s=q.sy<=o.sy?-1:1;if(s<0&&q.sy-ny<topLim(q.sx,q.w*q.sc,q.h*q.sc))q.axis=1;else{q.sy+=s*ny*share;if(share<1)o.sy-=s*ny*.5;continue}}
      const s=q.sx<o.sx?-1:1;q.sx+=s*nx*share;if(share<1)o.sx-=s*nx*.5}}
    if(!hit)break}
  inside();
}
function inside(){for(const t of live)if(t.vis){const w=t.w*t.sc/2+6*U;t.sx=cl(t.sx,w,OW-w)}
  for(let i=0;i<live.length;i++){const a=live[i];if(a.t<0||a.a<.08||!a.vis)continue;for(let j=i+1;j<live.length;j++){const b=live[j];if(b.t<0||b.a<.08||!b.vis)continue;const nx=(a.w*a.sc+b.w*b.sc)/2-Math.abs(b.sx-a.sx),ny=(a.h*a.sc+b.h*b.sc)/2+3*U-Math.abs(b.sy-a.sy);if(nx<=2||ny<=3*U)continue;const q=a.w*a.sc<b.w*b.sc?a:b,o=q===a?b:a;q.sy+=(q.sy<=o.sy&&q.sy-ny>q.h?-1:1)*ny}}}
function draw(){for(const t of live){
  if(!t.vis||t.t<0||t.a<=0)continue;og.globalAlpha=t.a;
  if(t.word){const w=t.word.width/OD,h=t.word.height/OD;og.drawImage(t.word,t.sx-w/2,t.sy-h/2,w,h);continue}
  const A=glyphs(t.st),k=A.k*t.sc*t.k;let x=t.sx-t.w*t.sc/2-A.pd*k;const y=t.sy-t.h*t.sc/2-A.pd*k;
  for(let i=0;i<t.n;i++){const g=A.g[t.g[i]];og.drawImage(g.c,x,y,g.c.width*k,g.c.height*k);x+=g.adv*k}}
  og.globalAlpha=1}
O.add("numbers",dt=>step(dt*Math.min(FY.speed(),2)),draw,10);   /* every layer minds the speed option itself */

/* ---- what the game calls ---- */
let great=0;FY.on("step",s=>{if(s.t==="play")great=0});
const wants=()=>FY.save.opt.numbers!==false;
FY.num={
  cfg:FCT,live,
  /* the count tells how great the coming move is; strong moves write yellow */
  tier(t){great=t},
  show(o){
    const e=o.ent;if(!e||!wants())return;
    if(o.taken){if(o.amount>0)put("taken",e,o.amount,null,tierK(o.amount*2.5));return}
    if(o.heal){for(const q of live)if(q.st==="heal"&&q.e===e&&q.t<.2){setNum(q,q.v+o.amount);return}put("heal",e,o.amount);return}
    if(!(o.amount>0)){FY.num.word(e,FY.txt("blocked"),"#a8d4ff");return}
    const own=o.kind==="strike"||o.kind==="brother",strong=o.kind==="brother"||great>=3||great>=1&&o.last,k=tierK(o.amount,strong&&o.last&&great>=3);
    if(!own){for(const q of live)if(q.st==="tick"&&q.e===e&&q.t<.12){setNum(q,q.v+o.amount);return}put("tick",e,o.amount,null,k);return}
    if(o.crit){const c=Math.max(1,o.chain||1);put(strong?"critSkill":"critHit",e,o.amount,null,k*(1+(Math.min(c,FCT.chain.max)-1)*FCT.chain.rest),c);return}
    put(strong?"skill":"hit",e,o.amount,null,k);
  },
  word(e,text,col="#ffe9b8",k=1){if(e&&wants())put("word",e,0,sprite(text,FCT.word.px*k,col))},
  clear(){for(const t of live){t.on=false;if(t.at)t.at.used=0;t.e=t.at=t.word=null}live.length=0},
  warm(){for(const k in FCT.styles)glyphs(k)}
};
FY.on("sheet",()=>FY.num.clear());
FY.on("frame",dt=>O.frame(dt));
fit();
})();
