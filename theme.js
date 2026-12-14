/* =====================================================================
   見た目の定義（キッチンの世界）
   ---------------------------------------------------------------------
   ここには「色・絵・文言」だけを置く。ゲームの動き・当たり判定・
   ステージ配置は index.html 側にあり、このファイルを書き換えても変わらない。
   絵は画像ファイルを使わず、canvas の簡単な図形で描いている。
   差し替えるときは、下の TH の中の色（col）、ステージごとの見た目（LOOK）、
   文言（text）、各 draw 関数を書き換える。

   座標：画面は横160の論理座標。ワールドの y に oy を足すと画面の y になる。
   index.html の X（canvas の描画先）、px（四角を塗る）、txt（文字）、
   frame（経過フレーム）、isHole などを使っている。
   ===================================================================== */
const TH=(()=>{

/* ゲーム本体から受け取る描画の道具（index.html が起動時に TH.bind で渡す） */
let E=null,X=null,BS=null;
const px=(...a)=>E.px(...a),txt=(...a)=>E.txt(...a),hash=(a,b)=>E.hash(a,b),isHole=(...a)=>E.isHole(...a),VW=160;
function bind(env){E=env;X=env.X;BS=env.BS}

/* ---------- 色 ---------- */
const col={
 // トマト
 tomato:'#e5352b',tomatoD:'#b3221b',tomatoO:'#5c100c',tomatoL:'#ff9a88',
 leaf:'#3caa4b',leafD:'#1d6a2b',eye:'#2a1414',cheek:'#ff8f8f',
 // マヨネーズ
 mayo:'#fff6d2',mayoO:'#d6ae4c',mayoL:'#ffffff',mayoShadow:'rgba(20,10,0,.45)',mayoFlash:'#fff3a0',
 // 画面上部のバー
 hud:'#2b2230',hudText:'#fff7e6',
 bottle:'#f6efe0',bottleO:'#5a4a3a',bottleCap:'#e03a2e',bottleEmpty:'#4a3f4c',
 low:'#ff3b30',
 // ボスの体力
 bossHp:'#3fb6c4',bossHpLow:'#ff5a3c',
 // 危険（熱い・落ちる）
 hot:'#ff6a1a',hotHi:'#ffc23a',hotLo:'#c3261a',
 // タイトル
 wallTile:'#fbefdc',wallTile2:'#f1dfc4',cloth:'#e5352b',cloth2:'#ffffff',counter:'#c98d55',counterD:'#8a5a32',
 logo:'#e5352b',logoO:'#4a1410',logo2:'#2f8a3c',sub:'#6b4e3a'
};

/* ---------- ステージごとの見た目（index.html の STAGES と同じ順） ----------
   floor: 床の種類 / hole: 穴（落ちる場所）の描き方 / edge: カウンターの端・外枠の色 */
const FLOOR={
 wood :{base:'#ecc996',alt:'#dcb47c',dot:'#5a3a1e',pat:'wood'},   // 木のまな板
 steel:{base:'#cfd6dc',alt:'#c0c8cf',dot:'#2f3a44',pat:'steel'},  // 調理台（ステンレス）
 sink :{base:'#b7d0de',alt:'#a3bfcf',dot:'#22384a',pat:'grid'},   // シンクのふち（タイル）
 stove:{base:'#44484f',alt:'#3b3f45',dot:'#ffffff',pat:'speck'},  // コンロまわり（ほうろう）
 tile :{base:'#d9e8d2',alt:'#c6d9bd',dot:'#2f4a2a',pat:'grid'}    // ボスの部屋（キッチンのタイル）
};
const LOOK=[
 {floor:'wood', hole:'drain',edge:'#9a673b',edgeTop:'#b98150'},
 {floor:'wood', hole:'drain',edge:'#9a673b',edgeTop:'#b98150'},
 {floor:'steel',hole:'below',edge:'#7c8792',edgeTop:'#9aa5af'},
 {floor:'sink', hole:'basin',edge:'#6f8ea3',edgeTop:'#8eaabd'},
 {floor:'stove',hole:'hot',  edge:'#1f2126',edgeTop:'#2c2f35'},
 {floor:'tile', hole:'drain',edge:'#8aa182',edgeTop:'#a7bc9f'},
];
const look=i=>LOOK[i]||LOOK[0];

/* ---------- 文言 ---------- */
const text={
 tag:'（仮）',title1:'ころころ',title2:'トマト',
 stage:'ステージ',best:'ベスト',sec:'びょう',
 stages:['まないた ころころ','はいすいこう','ちょうりだいの はし','シンクの カーブ','コンロ まわり','ミキサー'],
 clear:'できあがり！',time:'タイム',falls:'おちた かいすう',newBest:'ベスト きろく！',
 pause:'ひとやすみ',again:'もう一度',next:'つぎの りょうり',end:'ごちそうさま',start:'スタート',
 ink:'マヨ',
 tune:{life:'マヨが きえるまで',regen:'マヨの かいふく',ink:'マヨの さいだいりょう',bounce:'マヨの はねかえり',acc:'かそく',vmax:'さいこうそく'},
 rotate:'スマホを縦向きにして<br>あそんでね'
};

/* ---------- 小さな道具 ---------- */
const circ=(x,y,r,c)=>{X.fillStyle=c;X.beginPath();X.arc(x,y,r,0,7);X.fill()};
const ring=(x,y,r,c,w=1)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.arc(x,y,r,0,7);X.stroke()};
const clipRect=(x,y,w,h,fn)=>{X.save();X.beginPath();X.rect(x,y,w,h);X.clip();fn();X.restore()};
const H=(a,b)=>hash(Math.round(a),Math.round(b));

/* ---------- 床 ---------- */
function floorPat(F,x,y,w,h,oy){
 // 模様はひかえめに（キャラとマヨを目立たせる）
 const y0=Math.floor(y/4)*4;
 if(F.pat==='wood'){for(let yy=Math.floor(y/6)*6;yy<y+h;yy+=6)for(let xx=Math.floor(x/14)*14;xx<x+w;xx+=14){const k=H(xx,yy)%7;px(xx+k,yy+oy+(k&1),F.alt,8+(k%3),1)}}
 else if(F.pat==='steel'){for(let yy=y0;yy<y+h;yy+=4)if((yy>>2)%2===0)px(x,yy+oy,F.alt,w,1)}
 else if(F.pat==='grid'){const g=16;for(let yy=Math.floor(y/g)*g;yy<y+h;yy+=g)px(x,yy+oy,F.alt,w,1);for(let xx=Math.floor(x/g)*g;xx<x+w;xx+=g)px(xx,y+oy,F.alt,1,h)}
 else if(F.pat==='speck'){for(let yy=Math.floor(y/9)*9;yy<y+h;yy+=9)for(let xx=Math.floor(x/9)*9;xx<x+w;xx+=9){const k=H(xx,yy);if(k%3===0)px(xx+(k%7),yy+oy+((k>>3)%7),F.alt,1,1)}}
}
function fillFloor(F,r,oy){clipRect(r[0],r[1]+oy,r[2],r[3],()=>{px(r[0],r[1]+oy,F.base,r[2],r[3]);floorPat(F,r[0],r[1],r[2],r[3],oy)})}

/* ---------- 穴（落ちる場所） ---------- */
function drawHole(kind,h,oy){
 const [x,y,w,hh]=h,sy=y+oy;
 clipRect(x,sy,w,hh,()=>{
  if(kind==='drain'){ // 排水口：深い紺色に、丸い排水口
   px(x,sy,'#142236',w,hh);px(x,sy,'#0b1422',w,3);
   const n=Math.max(1,Math.round(Math.max(w,hh)/44)),wide=w>=hh;
   for(let i=0;i<n;i++){const cx=wide?x+(i+.5)*w/n:x+w/2,cy=wide?sy+hh/2:sy+(i+.5)*hh/n,r=Math.min(6,Math.min(w,hh)/2-3);
    circ(cx,cy,r,'#0a111c');ring(cx,cy,r,'#2c405a',1);for(const d of [-2,0,2])px(cx-r*.55,cy+d,'#22344b',r*1.1,1)}
  }else if(kind==='below'){ // カウンターの下：遠くに見える台所の床
   for(let yy=Math.floor(y/12)*12;yy<y+hh;yy+=12)for(let xx=Math.floor(x/12)*12;xx<x+w;xx+=12)px(xx,yy+oy,((xx+yy)/12)&1?'#5c4a3d':'#665345',12,12);
   X.fillStyle='rgba(0,0,0,.38)';X.fillRect(x,sy,w,hh);
  }else if(kind==='basin'){ // シンクの底：暗いステンレスと水
   px(x,sy,'#2a3843',w,hh);for(let yy=Math.floor(y/5)*5;yy<y+hh;yy+=5)px(x,yy+oy,'#30404c',w,1);
   X.strokeStyle='rgba(150,200,230,.35)';X.lineWidth=1;for(let yy=Math.floor(y/30)*30+12;yy<y+hh;yy+=30){const ph=(E.frame*.05+yy)%20;X.beginPath();X.moveTo(x+6+ph,yy+oy);X.quadraticCurveTo(x+16+ph,yy+oy-3,x+26+ph,yy+oy);X.stroke()}
  }else if(kind==='hot'){ // コンロの火：熱いのが一目でわかる赤とオレンジ
   px(x,sy,'#2a0d0a',w,hh);const g=34,fl=.5+.5*Math.sin(E.frame*.25);
   for(let yy=Math.floor(y/g)*g+g/2;yy<y+hh+g;yy+=g)for(let xx=Math.floor(x/g)*g+g/2;xx<x+w+g;xx+=g){const cy=yy+oy;
    circ(xx,cy,13,'#3b1410');ring(xx,cy,11,col.hotLo,2);X.globalAlpha=.65+.35*fl;ring(xx,cy,8,fl>.5?col.hotHi:col.hot,2);X.globalAlpha=1;circ(xx,cy,3,'#5a1a12')}
  }
 });
 // ふちをはっきり：落ちる場所の外周を暗く
 X.strokeStyle=kind==='hot'?col.hot:'rgba(0,0,0,.55)';X.lineWidth=1;X.strokeRect(x+.5,sy+.5,w-1,hh-1);
}

/* ---------- 流れる床（油のすべる床 / 湯気の風） ---------- */
function drawBelt(z,oy){
 const ux=Math.sign(z[4]),uy=Math.sign(z[5]),ph=Math.floor(E.frame*(Math.abs(z[4])+Math.abs(z[5]))*12)%16;
 if(z[6]){X.globalAlpha=.32;px(z[0],z[1]+oy,'#f0b429',z[2],z[3]);X.globalAlpha=1}
 X.strokeStyle=z[6]?'rgba(170,110,10,.85)':'rgba(255,255,255,.7)';X.lineWidth=1.2;X.lineCap='round';
 for(let j=8;j<z[3];j+=16)for(let i=8;i<z[2];i+=16){const x=z[0]+i+ux*(ph-8),y=z[1]+j+uy*(ph-8)+oy;if(x<z[0]+3||x>z[0]+z[2]-3||y-oy<z[1]+4||y-oy>z[1]+z[3]-3)continue;
  // くの字の矢印（流れる向き）
  const px_=-uy,py_=ux;X.beginPath();X.moveTo(x-ux*3+px_*3,y-uy*3+py_*3);X.lineTo(x+ux*1,y+uy*1);X.lineTo(x-ux*3-px_*3,y-uy*3-py_*3);X.stroke()}
}

/* ---------- ゴール：サラダのお皿 ---------- */
function drawGoal(g,oy){
 const cx=g[0]+g[2]/2,cy=g[1]+g[3]/2+oy,rx=g[2]/2-2,ry=g[3]/2-3;
 X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(cx+1,cy+2,rx,ry,0,0,7);X.fill();
 X.fillStyle='#e9eef4';X.beginPath();X.ellipse(cx,cy,rx,ry,0,0,7);X.fill();
 X.fillStyle='#ffffff';X.beginPath();X.ellipse(cx,cy,rx-3,ry-3,0,0,7);X.fill();
 // レタスと彩り
 const n=Math.max(4,Math.round(rx/5));
 for(let i=0;i<n;i++){const k=H(g[0]+i*7,g[1]),a=i/n*6.283+(k%10)/10,rr=.45+(k%5)/14,x=cx+Math.cos(a)*(rx-7)*rr,y=cy+Math.sin(a)*(ry-6)*rr;
  circ(x,y,4,k&1?'#5fb848':'#3f9a35');circ(x-1,y-1,1.5,'#9be07a')}
 for(let i=0;i<Math.max(2,n/2);i++){const k=H(g[0]+i*13,g[1]+5),x=cx+((k%100)/100-.5)*(rx-8),y=cy+(((k>>7)%100)/100-.5)*(ry-6);px(Math.round(x),Math.round(y),i&1?'#ffd23f':'#ff8c1a',2,2)}
 // きらり
 if((E.frame>>4)%3===0){const x=cx+rx-6,y=cy-ry+4;px(x,y-2,'#ffffff',1,5);px(x-2,y,'#ffffff',5,1)}
}

/* ---------- 壁：外枠はカウンターの縁、中の壁は調味料の瓶・積んだ皿・鍋 ---------- */
function drawWall(w,co,L,oy){
 const outer=w[0]<=0||w[1]<=0||w[0]+w[2]>=co.W||w[1]+w[3]>=co.H;
 const [x,y,ww,hh]=w,sy=y+oy;
 if(outer){px(x,sy,L.edge,ww,hh);if(ww<hh)px(x+(x<=0?ww-2:0),sy,L.edgeTop,2,hh);else px(x,sy+(y<=0?hh-2:0),L.edgeTop,ww,2);return}
 px(x,sy,'#6a4a30',ww,hh);px(x,sy+hh-2,'#4a321f',ww,2);
 const along=ww>=hh,len=along?ww:hh,th=along?hh:ww,n=Math.max(1,Math.round(len/15)),r=Math.min(th/2-.5,len/n/2-.5);
 for(let i=0;i<n;i++){const cx=along?x+(i+.5)*len/n:x+ww/2,cy=along?sy+hh/2:sy+(i+.5)*len/n,k=H(x+i*17,y)%3;
  if(k===0){ // 調味料の瓶
   circ(cx,cy,r,'#7d97a3');circ(cx,cy,r-1,'#dcecf1');circ(cx,cy,r*.6,['#d64545','#f2b134','#3d8c4a','#3b6fb6'][H(i,y)%4]);circ(cx-r*.2,cy-r*.2,r*.18,'#ffffff');
  }else if(k===1){ // 積んだ皿
   circ(cx,cy,r,'#9fb0c0');circ(cx,cy,r-1,'#ffffff');ring(cx,cy,r*.62,'#c9d4df',1);ring(cx,cy,r*.35,'#dde5ec',1);
  }else{ // 鍋
   px(cx-r-1.5,cy-1,'#2f363d',2,2);px(cx+r-.5,cy-1,'#2f363d',2,2);circ(cx,cy,r,'#2f363d');circ(cx,cy,r-1,'#6b7680');circ(cx,cy,1.6,'#2f363d');
  }}
}

/* ---------- カウンターの端（床の下に落ちる側の段差） ---------- */
function drawEdges(co,L,oy){
 const face=L.edge;
 for(const f of co.floors)for(let x=f[0];x<f[0]+f[2];x+=2)if(isHole(co,x+1,f[1]+f[3]+1)){px(x,f[1]+f[3]+oy,face,2,3);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x,f[1]+f[3]+3+oy,2,3)}
 for(const h of co.holes)for(let x=h[0];x<h[0]+h[2];x+=2)if(!isHole(co,x,h[1]-1)){px(x,h[1]+oy,face,2,3);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x,h[1]+3+oy,2,3)}
}

/* ---------- ステージ全体（床→穴→床の上書き→段差→流れる床→ゴール→壁） ---------- */
function bg(i){return look(i).hole==='hot'?'#2a0d0a':'#141a26'}
function drawStage(co,oy,camY){
 const L=look(co.i),F=FLOOR[L.floor];
 const y0=Math.max(0,Math.floor(camY/16)*16),y1=Math.min(co.H,camY+E.VH+16);
 fillFloor(F,[0,y0,co.W,y1-y0],oy);
 for(const h of co.holes)if(h[1]<y1&&h[1]+h[3]>y0)drawHole(L.hole,h,oy);
 for(const f of co.floors)if(f[1]<y1&&f[1]+f[3]>y0)fillFloor(F,f,oy);
 drawEdges(co,L,oy);
 for(const z of co.belts)drawBelt(z,oy);
 if(co.goal)drawGoal(co.goal,oy);
 for(const w of co.walls)if(w[1]<y1&&w[1]+w[3]>y0)drawWall(w,co,L,oy);
}
// 見本の点線の色（床と穴のどちらでも見える色）
function demoDot(i,onHole){return onHole?'#ffffff':FLOOR[look(i).floor].dot}

/* ---------- マヨネーズの線 ----------
   strokes: 線ごとの区間の配列 [{a,b,bridge,flash}]。点滅（消える直前）は index.html 側で間引いて渡す */
function drawMayo(strokes,oy){
 X.lineCap='round';X.lineJoin='round';
 const pass=(segs,c,w,dx=0,dy=0)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();for(const s of segs){X.moveTo(s.a.x+dx,s.a.y+oy+dy);X.lineTo(s.b.x+dx,s.b.y+oy+dy)}X.stroke()};
 for(const segs of strokes){if(!segs.length)continue;
  const fl=segs[0].flash,br=segs.filter(s=>s.bridge);
  if(br.length)pass(br,col.mayoShadow,7,1,2);           // 橋は下に影を落として、浮いて見せる
  if(fl)pass(segs,col.mayoFlash,9);                      // 当たった瞬間に光る
  pass(segs,col.mayoO,6.5);pass(segs,fl?'#ffffff':col.mayo,5);pass(segs,col.mayoL,1.2,-.7,-.9);
 }
}

/* ---------- トマト ----------
   r: 半径 / fx,fy: 転がる向き / th: 回転量（ラジアン）
   o.sq: つぶれ具合 0〜1、o.sa: つぶれる向き、o.dizzy: 目を回す、o.flat: 落下でぺちゃっと（0〜1） */
function drawTomato(cx,cy,r,fx,fy,th,o={}){
 if(r<.6)return;
 const fl=Math.hypot(fx,fy)||1,dx=fx/fl,dy=fy/fl;
 X.save();X.translate(cx,cy);
 // つぶれ：当たった向きに縮み、横に広がる
 if(o.sq>0){const a=o.sa||0,k=o.sq*.28;X.rotate(a);X.scale(1-k,1+k*.8);X.rotate(-a)}
 if(o.flat>0){X.translate(0,o.flat*r*.3);X.scale(1+o.flat*.6,1-o.flat*.55)}
 // 影と体
 X.fillStyle='rgba(0,0,0,.22)';X.beginPath();X.ellipse(1,2,r,r*.9,0,0,7);X.fill();
 circ(0,0,r,col.tomatoO);circ(0,0,r-.9,col.tomato);
 // 体の筋（回転が見えるように、転がる向きに流れる）
 X.save();X.beginPath();X.arc(0,0,r-.9,0,7);X.clip();
 for(const k of [0,2.1,4.2]){const a=th+k;if(Math.cos(a)>0){const o2=Math.sin(a)*r*.85;X.strokeStyle=col.tomatoD;X.lineWidth=.8;X.beginPath();X.moveTo(dx*o2-dy*r,dy*o2+dx*r);X.lineTo(dx*o2+dy*r,dy*o2-dx*r);X.stroke()}}
 X.fillStyle=col.tomatoD;X.globalAlpha=.55;X.beginPath();X.arc(r*.35,r*.4,r*.85,0,7);X.fill();X.globalAlpha=1;
 X.restore();
 circ(-r*.38,-r*.42,r*.26,col.tomatoL);
 // 顔とヘタは体と一緒に回る（向こう側に回ると見えない）
 const at=(a,k)=>({x:dx*Math.sin(a)*r*k,y:dy*Math.sin(a)*r*k,c:Math.cos(a)});
 const face=at(th,.72),stem=at(th+1.15,.72);
 if(stem.c>0){X.save();X.translate(stem.x,stem.y);X.rotate(th*1.3);const s=Math.max(.4,stem.c)*1.35;X.scale(s,s);
  X.fillStyle=col.leafD;for(let i=0;i<5;i++){const a=i*1.2566;X.beginPath();X.ellipse(Math.cos(a)*2.6,Math.sin(a)*2.6,2.8,1.2,a,0,7);X.fill()}
  X.fillStyle=col.leaf;for(let i=0;i<5;i++){const a=i*1.2566;X.beginPath();X.ellipse(Math.cos(a)*2.4,Math.sin(a)*2.4,2.2,.8,a,0,7);X.fill()}
  circ(0,0,1.2,col.leafD);X.restore()}
 if(face.c>.15){X.save();X.translate(face.x,face.y);const s=Math.min(1,face.c*1.3);X.scale(s,s);
  if(o.dizzy||o.flat>0){ // 目を回す
   X.strokeStyle=col.eye;X.lineWidth=.7;for(const ex of [-2.4,2.4]){X.beginPath();X.arc(ex,-1,1.4,E.frame*.3,E.frame*.3+5);X.stroke()}
   X.beginPath();X.moveTo(-1.5,2.4);X.quadraticCurveTo(0,1.6,1.5,2.4);X.stroke();
  }else{
   circ(-2.3,-1,1,col.eye);circ(2.3,-1,1,col.eye);px(-2.6,-1.6,'#ffffff',.6,.6);px(2,-1.6,'#ffffff',.6,.6);
   X.strokeStyle=col.eye;X.lineWidth=.7;X.beginPath();X.arc(0,1,1.6,.25,2.9);X.stroke();
   X.globalAlpha=.7;circ(-3.6,1.3,.9,col.cheek);circ(3.6,1.3,.9,col.cheek);X.globalAlpha=1;
  }
  X.restore()}
 X.restore();
}

/* ---------- マヨネーズの容器（インクの残り） ---------- */
function drawInk(x,y,w,ratio,low,on){
 const bw=w-9,h=8;
 X.fillStyle=col.bottleO;X.beginPath();X.roundRect(x-.5,y-.5,bw+1,h+1,3);X.fill();
 X.fillStyle=col.bottleEmpty;X.beginPath();X.roundRect(x+.5,y+.5,bw-1,h-1,2.5);X.fill();
 const fw=Math.max(low?1.5:0,(bw-1)*ratio);
 X.fillStyle=low?(on?col.low:'#ffffff'):col.mayo;X.beginPath();X.roundRect(x+.5,y+.5,fw,h-1,2.5);X.fill();
 if(!low){X.fillStyle='rgba(214,174,76,.6)';X.fillRect(x+1,y+h-2.5,Math.max(0,fw-1),1.5)}
 // 肩・ノズル・赤いキャップ
 X.fillStyle=col.bottleO;X.beginPath();X.moveTo(x+bw,y+1);X.lineTo(x+bw+4,y+2.5);X.lineTo(x+bw+4,y+h-2.5);X.lineTo(x+bw,y+h-1);X.fill();
 X.fillStyle=low&&on?col.low:col.bottleCap;X.beginPath();X.moveTo(x+bw+4,y+2.5);X.lineTo(x+bw+9,y+h/2);X.lineTo(x+bw+4,y+h-2.5);X.fill();
 // ラベル
 if(low&&on){X.strokeStyle=col.low;X.lineWidth=1;X.beginPath();X.roundRect(x-1.5,y-1.5,bw+3,h+3,3.5);X.stroke()}
}

/* ---------- ボス：ミキサー ----------
   前に注ぎ口と目、背面に光るスイッチ（弱点）。予告の表示とタイミングは今のまま */
function drawBoss(k,oy){
 const x=k.x,y=k.y+oy,R=BS.R,blink=(E.frame>>2)&1;
 // 刃の回転（見た目だけ）：衝撃波の前に速くなる
 const spinRate=k.dead?0:k.stun>0&&k.st==='idle'?0:k.st==='wave'?.9:k.st==='warnWave'?.15+.6*(1-k.t/BS.WARN):k.st==='charge'?.4:.12;
 k.spin=(k.spin||0)+spinRate;
 // 予告（1秒前）
 if(k.st==='warnCharge'&&blink){X.save();X.translate(x,y);X.rotate(k.a);X.globalAlpha=.35;X.fillStyle=col.low;X.fillRect(0,-R,220,R*2);X.restore()}
 if(k.st==='warnWave'&&blink){X.strokeStyle=col.low;X.lineWidth=2;X.setLineDash([4,3]);X.beginPath();X.arc(x,y,BS.WAVE,0,7);X.stroke();X.setLineDash([])}
 // 回転の風（衝撃波）
 if(k.st==='wave'){const a0=k.spin;X.strokeStyle='rgba(235,250,255,.9)';X.lineCap='round';
  for(let i=0;i<6;i++){const a=a0+i*1.047,rr=k.wave;X.lineWidth=3-1.5*rr/BS.WAVE;X.beginPath();X.arc(x,y,rr,a,a+.7);X.stroke();X.beginPath();X.arc(x,y,rr*.7,a+.5,a+.9);X.stroke()}}
 if(k.dead&&((E.frame&2)||k.dead>60))return;
 const sc=k.dead?1-k.dead/90:1,hurt=k.hurt&&(E.frame&1);
 // 突進：本体ごと滑ってくる（後ろに流れる線）
 if(k.st==='charge'){X.strokeStyle='rgba(255,255,255,.75)';X.lineWidth=1.5;for(const o of [-8,0,8]){const bx=x-Math.cos(k.dir)*(R+4)-Math.sin(k.dir)*o,by=y-Math.sin(k.dir)*(R+4)+Math.cos(k.dir)*o;X.beginPath();X.moveTo(bx,by);X.lineTo(bx-Math.cos(k.dir)*(10+(E.frame%4)*2),by-Math.sin(k.dir)*(10+(E.frame%4)*2));X.stroke()}}
 X.save();X.translate(x,y);X.rotate(k.a);X.scale(sc,sc);
 if(k.st==='charge')X.rotate(Math.sin(E.frame*.8)*.05);
 // 影・本体の台
 X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.roundRect(-R+1,-R+2,R*2,R*2,6);X.fill();
 X.fillStyle=hurt?'#ffffff':'#2f343b';X.beginPath();X.roundRect(-R,-R,R*2,R*2,6);X.fill();
 X.fillStyle=hurt?'#ffffff':'#4a525c';X.beginPath();X.roundRect(-R+2,-R+2,R*2-4,R*2-4,5);X.fill();
 // 注ぎ口（前）
 X.fillStyle='#cfe6f2';X.beginPath();X.moveTo(R+5,0);X.lineTo(R-3,-5);X.lineTo(R-3,5);X.fill();
 X.strokeStyle='#6d8796';X.lineWidth=1;X.stroke();
 // 容器（すき通ったカップ）と回る刃
 circ(0,0,R-3,'#7f9aa8');circ(0,0,R-4,hurt?'#ffffff':'#d7ecf6');
 X.save();X.rotate(k.spin);X.fillStyle='#8a96a0';for(let i=0;i<4;i++){X.rotate(1.5708);X.beginPath();X.ellipse(4,0,4,1.4,0,0,7);X.fill()}X.restore();
 circ(0,0,2.2,'#3a424b');circ(-.6,-.6,.8,'#9aa6b0');
 X.globalAlpha=.6;X.strokeStyle='#ffffff';X.lineWidth=1;X.beginPath();X.arc(0,0,R-6,3.6,4.6);X.stroke();X.globalAlpha=1;
 // 目（前）：目を回している間は ×
 for(const e of [-5,5]){const ex=R-4,ey=e;circ(ex,ey,2.6,'#ffffff');
  if(k.stun>0&&k.st==='idle'){X.strokeStyle='#22223b';X.lineWidth=.9;X.beginPath();X.moveTo(ex-1.6,ey-1.6);X.lineTo(ex+1.6,ey+1.6);X.moveTo(ex+1.6,ey-1.6);X.lineTo(ex-1.6,ey+1.6);X.stroke()}
  else circ(ex+.9,ey,1.3,'#22223b')}
 // 背面のスイッチ（弱点）：光って知らせる
 const g=.5+.5*Math.sin(E.frame*.2);X.globalAlpha=.3+.4*g;circ(-R+1,0,6.5,'#ffd23f');X.globalAlpha=1;
 X.fillStyle='#22223b';X.beginPath();X.roundRect(-R-2,-4.5,6,9,2);X.fill();
 X.fillStyle='#ffd23f';X.beginPath();X.roundRect(-R-1,-3.5,4,7,1.5);X.fill();px(-R,-2.5,'#ffffff',1.5,2);
 X.restore();
 if(k.stun>0&&k.st==='idle')for(let i=0;i<3;i++){const a=E.frame*.12+i*2.1;txt('★',x+Math.cos(a)*11,y-R-5+Math.sin(a)*3,'#ffd23f',6,'center')}
 if((k.st==='warnCharge'||k.st==='warnWave')&&blink)txt('!',x,y-R-10,col.low,14,'center');
}

/* ---------- タイトル画面 ---------- */
function drawTitleBg(){
 px(0,0,col.wallTile,VW,E.VH);
 for(let y=10;y<E.VH;y+=12)px(0,y,col.wallTile2,VW,1);
 for(let y=10;y<E.VH;y+=12)for(let x=((y/12)&1)*6;x<VW;x+=12)px(x,y,col.wallTile2,1,12);
 for(let i=0;i<VW;i+=6)for(let j=0;j<2;j++)px(i,j*4,((i/6+j)&1)?col.cloth:col.cloth2,6,4); // ギンガムチェックの布
 px(0,E.VH-10,col.counter,VW,3);px(0,E.VH-7,col.counterD,VW,7);
}
function drawTitle(){
 txt(text.tag,26,26,col.sub,8,'left');
 for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[1,2]])txt(text.title1,VW/2+ox,41+oy,col.logoO,22,'center');
 txt(text.title1,VW/2,41,col.logo,22,'center');
 for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1]])txt(text.title2,VW/2+ox,62+oy,'#ffffff',13,'center');
 txt(text.title2,VW/2,62,col.logo2,13,'center');
 // まな板の上を転がるトマト
 px(16,90,col.counter,128,3);px(16,93,col.counterD,128,4);
 const bx=VW/2+Math.sin(E.frame/40)*48;
 drawTomato(bx,82,7.5,1,0,(bx-VW/2)/7.5);
}

return {bind,col,LOOK,FLOOR,text,bg,drawStage,demoDot,drawMayo,drawTomato,drawInk,drawBoss,drawTitleBg,drawTitle};
})();
