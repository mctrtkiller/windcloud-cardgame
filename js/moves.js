/* the moves, the opponents and the words. h: height of the blow (2 high, 1 middle, 0 low) */
FY.H=[["下","Low"],["中","Middle"],["上","High"]];
FY.MOVES={
 jab:{z:"鑿",e:"Chisel",clip:"jab",h:2,cost:0,dmg:5,bal:1,tag:"open"},
 cross:{z:"重錘",e:"Hammer",clip:"cross2",h:2,cost:1,dmg:10,bal:2},
 body:{z:"楔子",e:"Wedge",clip:"bodyhook",h:1,cost:1,dmg:9,bal:2},
 low:{z:"斷根",e:"Root Cutter",clip:"round",h:0,cost:1,dmg:8,bal:3},
 front:{z:"破門",e:"Gate Breaker",clip:"front",h:1,cost:1,dmg:7,bal:3,tag:"break"},
 upper:{z:"裂石",e:"Split Stone",clip:"upper2",h:2,cost:2,dmg:14,bal:4,tag:"end",heavy:1},
 hook:{z:"回鋒",e:"Turning Edge",clip:"hook",h:2,cost:1,dmg:12,bal:2},
 palm:{z:"推山",e:"Push the Hill",clip:"body",h:1,cost:2,dmg:15,bal:4,tag:"break",heavy:1},
 fist:{z:"鞭石",e:"Stone Whip",clip:"backfist",h:2,cost:0,dmg:6,bal:2,tag:"open"},
 side:{z:"橫樑",e:"Crossbeam",clip:"side",h:1,cost:1,dmg:12,bal:3},
 round:{z:"滾石",e:"Rolling Rock",clip:"round",h:2,cost:1,dmg:13,bal:2},
 spin:{z:"倒崖",e:"Falling Cliff",clip:"spin",h:1,cost:2,dmg:16,bal:4,tag:"end"},
 axe:{z:"落斧",e:"Falling Axe",clip:"axe",h:2,cost:2,dmg:16,bal:5,tag:"break",heavy:1},
 cres:{z:"旋月",e:"Turning Moon",clip:"crescent",h:2,cost:2,dmg:17,bal:4,tag:"end"},
 sweep:{z:"掃塵",e:"Dust Sweep",clip:"crescent",h:0,cost:1,dmg:11,bal:4}};
FY.TAG={open:["起手：免費，只能是第一招","Opener: free, only as the first move"],break:["破防：打碎防守","Breaks the guard"],end:["收招：之前每一招 +60","Finisher: +60 for every move before it"]};
FY.START=["jab","jab","cross","cross","body","body","low","low","front","upper"];
FY.LEARN=["hook","palm","fist","side","round","spin","axe","cres","sweep"];
/* one blow of an opponent: [move, damage, speed, only to dodge] ; "clash" = head to head */
FY.FOES=[
 {k:"foe",z:"灰面",e:"The Grey Mask",hp:150,bal:18,turns:[[["jab",6,.95],["cross",8,.95]],[["round",11,.85]],[["jab",5,1.1],["jab",5,1.1],["hook",8,.95]],[["body",7,1],["side",11,.8,1]]]},
 {k:"ox",z:"鐵牛",e:"Iron Ox",hp:260,bal:28,turns:[[["body",13,.75]],[["hook",9,.85],["upper",13,.75]],[["axe",20,.62,1]],["clash"],[["cross",9,.9],["cross",9,.8],["front",12,.75,1]]]},
 {k:"shen",z:"沈寒山",e:"Master Shen",hp:380,bal:36,turns:[[["fist",8,1.05],["cres",12,.9]],[["jab",6,1.2],["cross",8,1.1],["low",8,1],["spin",13,.85,1]],["clash"],[["round",10,1],["round",10,1.15],["axe",16,.8,1]],[["jab",6,1.25],["jab",6,1.25],["fist",7,1.1],["hook",9,1],["cres",13,.85]]]}];
FY.W={play:["開戰","Fight"],again:["再戰","Fight again"],strike:["出招","Strike"],breath:["氣","Breath"],stone:["石勁","Stone"],guard:["防守","Guards"],next:["下一步","Next"],
 pick:["選招，排好次序","Choose your moves in order"],flow:["換高低，連勢就長","Change the height every blow and the flow grows"],perfect:["準！","Perfect"],parry:["格擋！","Parry"],block:["擋住","Block"],dodge:["閃！","Dodge"],hurt:["中招","Hit"],
 broken:["破防","Guard broken"],stag:["失衡","Off balance"],counter:["反擊！","Counter"],clash:["對峙","Clash"],win:["勝","Victory"],lose:["倒下了","You fell"],learn:["學一招","Learn one move"],end:["山已裂開","The stone is split"],
 only:["紅光：只能閃","Red: dodge only"],hold:["空格：格擋　　　Shift：閃避","Space: parry      Shift: dodge"],tap:["圈合上時按空格","Press Space when the ring closes"],deck:["招式","moves"],skip:["不學","Skip"],lang:["English","繁體中文"],
 how:["選招式，排次序。擊中的一刻按空格，打得更重。敵人出手時：空格格擋，Shift 閃避。","Pick moves and put them in order. Press Space at the moment of the hit to hit harder. When the enemy strikes: Space to parry, Shift to dodge."]};
for(const k in FY.MOVES)FY.MOVES[k].dmg*=10;for(const f of FY.FOES){f.hp*=10;for(const t of f.turns)for(const b of t)if(Array.isArray(b))b[1]*=10}
