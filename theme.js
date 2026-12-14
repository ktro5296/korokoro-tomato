/* =====================================================================
   見た目の定義（キッチンの世界）
   ---------------------------------------------------------------------
   ここには「色・絵・文言・操作ボタンの見た目」だけを置く。
   ゲームの動き・当たり判定・ステージ配置は index.html 側にあり、
   このファイルを書き換えても変わらない。
   絵は画像ファイルを使わず、canvas の簡単な図形で描いている。
   道具や食材は斜め上から見下ろした絵（取っ手・フタ・ラベルが見える）。
   紺色や黒に近い色は使わず、明るく暖かい配色にしている。

   差し替えるときは、下の TH の中の
     col（色）／ STAGE_LOOK（ステージごとの床・穴・飾り）／ text（文言）／
     CSS（操作ボタンなど画面まわり）／ 各 draw 関数
   を書き換える。

   座標：画面は横160の論理座標。ワールドの y に oy を足すと画面の y になる。
   ===================================================================== */
const TH=(()=>{

/* ゲーム本体から受け取る描画の道具（index.html が起動時に TH.bind で渡す） */
let E=null,X=null,BS=null;
const px=(...a)=>E.px(...a),txt=(...a)=>E.txt(...a),hash=(a,b)=>E.hash(a,b),isHole=(...a)=>E.isHole(...a),VW=160;
function bind(env){E=env;X=env.X;BS=env.BS}

/* ---------- 色 ---------- */
const col={
 // トマト
 tomato:'#e5352b',tomatoD:'#b3221b',tomatoO:'#7a1a12',tomatoL:'#ff9a88',
 leaf:'#3caa4b',leafD:'#256f30',eye:'#5a2a1a',cheek:'#ff8f8f',
 // マヨネーズ
 mayo:'#fff6d2',mayoO:'#d6ae4c',mayoL:'#ffffff',mayoShadow:'rgba(120,80,30,.35)',mayoFlash:'#fff3a0',
 // 文字と枠
 ink:'#5a3a28',inkSoft:'#8a6a4e',card:'#fff8ea',cardLine:'#b07a4a',cardTitle:'#d9452f',
 // 上の帯（ギンガムチェック）
 ging1:'#e5453a',ging2:'#ffffff',gingMix:'#f2a29b',chip:'#fffdf6',
 // マヨの容器
 bottle:'#fffdf6',bottleO:'#9a7652',bottleFill:'#ffe39a',bottleCap:'#e0392c',bottleCapD:'#b52a20',
 low:'#ff3b30',
 // ボスの体力
 bossHp:'#3fb6c4',bossHpLow:'#ff5a3c',
 // 危険（熱い・落ちる）
 hot:'#ff6a1a',hotHi:'#ffc23a',hotLo:'#d23b1e',
 // ステンレス
 steel:'#dfe4e8',steelHi:'#ffffff',steelMid:'#c3cbd2',steelLo:'#a2acb6',
 // 水
 water:'#8fd8f2',waterHi:'#d8f4fc',waterLo:'#5fc0e6',
 // タイトル
 wallTile:'#fbefdc',wallTile2:'#f1dfc4',counter:'#c98d55',counterD:'#9a6a3e',
 logo:'#e5352b',logoO:'#7a1a12',logo2:'#2f8a3c',sub:'#8a6a4e',
 bg:'#f6e9d3'
};

/* ---------- 文言 ---------- */
const text={
 tag:'（仮）',title1:'ころころ',title2:'トマト',
 stage:'ステージ',best:'ベスト',sec:'びょう',
 stages:['まないた ころころ','シンクを わたれ','ちょうりだいの はし','みずまわりの カーブ','コンロ まわり','ミキサー'],
 places:['まな板','シンク','調理台','水まわり','コンロ','ミキサーの へや'],
 clear:'できあがり！',time:'タイム',falls:'おちた かいすう',newBest:'ベスト きろく！',
 pause:'ひとやすみ',again:'もう一度',next:'つぎの りょうり',end:'ごちそうさま',start:'スタート',
 ink:'マヨ',
 tune:{life:'マヨが きえるまで',regen:'マヨの かいふく',ink:'マヨの さいだいりょう',bounce:'マヨの はねかえり',acc:'かそく',vmax:'さいこうそく',jump:'ジャンプボタンを つかう'}
};

/* ---------- 小さな道具 ---------- */
const circ=(x,y,r,c)=>{X.fillStyle=c;X.beginPath();X.arc(x,y,r,0,7);X.fill()};
const ring=(x,y,r,c,w=1)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.arc(x,y,r,0,7);X.stroke()};
const ell=(x,y,rx,ry,c)=>{X.fillStyle=c;X.beginPath();X.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);X.fill()};
const ellS=(x,y,rx,ry,c,w=1)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);X.stroke()};
const rr=(x,y,w,h,r,c)=>{X.fillStyle=c;X.beginPath();X.roundRect(x,y,w,h,r);X.fill()};
const rrS=(x,y,w,h,r,c,lw=1)=>{X.strokeStyle=c;X.lineWidth=lw;X.beginPath();X.roundRect(x,y,w,h,r);X.stroke()};
const line=(x1,y1,x2,y2,c,w=1)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(x1,y1);X.lineTo(x2,y2);X.stroke()};
const clipRect=(x,y,w,h,fn)=>{X.save();X.beginPath();X.rect(x,y,w,h);X.clip();fn();X.restore()};
const H=(a,b)=>Math.abs(hash(Math.round(a),Math.round(b))|0);
const F=()=>E.frame;

/* ---------- 床の模様 ---------- */
function tiles(x,y,w,h,oy,base,grout,size){
 px(x,y+oy,base,w,h);
 for(let yy=Math.ceil(y/size)*size;yy<y+h;yy+=size)px(x,yy+oy,grout,w,1);
 for(let xx=Math.ceil(x/size)*size;xx<x+w;xx+=size)px(xx,y+oy,grout,1,h);
}
function brushed(x,y,w,h,oy,base,alt){px(x,y+oy,base,w,h);for(let yy=Math.ceil(y/3)*3;yy<y+h;yy+=3)if(((yy/3)|0)%2===0)px(x,yy+oy,alt,w,1)}
function speck(x,y,w,h,oy,base,alt){px(x,y+oy,base,w,h);for(let yy=Math.floor(y/9)*9;yy<y+h;yy+=9)for(let xx=Math.floor(x/9)*9;xx<x+w;xx+=9){const k=H(xx,yy);if(k%3===0)px(xx+(k%7),yy+oy+((k>>3)%7),alt,1,1)}}

/* ---------- 木のまな板（プレイ範囲の1枚板） ---------- */
function cuttingBoard(co,oy){
 const x=12,y=12,w=co.W-24,h=co.H-24;
 rr(x+1,y+oy+2,w,h,9,'rgba(120,80,40,.25)');               // 影
 rr(x,y+oy,w,h,9,'#c8935a');                                 // 板の厚み
 rr(x,y+oy,w,h-3,9,'#ebc48e');                               // 表面
 X.save();X.beginPath();X.roundRect(x,y+oy,w,h-3,9);X.clip();
 // 木目
 const y0=Math.max(y,-oy-8),y1=Math.min(y+h,-oy+E.VH+8);
 for(let yy=Math.floor(y0/7)*7;yy<y1;yy+=7){const k=H(3,yy);X.strokeStyle='rgba(185,130,70,.35)';X.lineWidth=.8;X.beginPath();X.moveTo(x,yy+oy);for(let xx=x;xx<=x+w;xx+=16)X.lineTo(xx,yy+oy+Math.sin((xx+k)*.07)*1.5);X.stroke()}
 // 包丁の傷あと
 for(let yy=Math.floor(y0/40)*40;yy<y1;yy+=40)for(let i=0;i<3;i++){const k=H(i*31,yy),sx=x+12+(k%(w-30)),sy=yy+((k>>5)%30)+oy,l=6+(k>>9)%8,a=-.5+((k>>12)%10)/10;
  line(sx,sy,sx+Math.cos(a)*l,sy+Math.sin(a)*l,'rgba(150,100,50,.45)',.7);line(sx,sy+.8,sx+Math.cos(a)*l,sy+.8+Math.sin(a)*l,'rgba(255,240,210,.7)',.6)}
 X.restore();
 // 吊り下げ用の穴（飾り）
 const hx=x+w/2,hy=y+h-14+oy;ell(hx,hy,5,3.6,'#b07a44');ell(hx,hy+.6,4,2.8,'#f4f1ea');ellS(hx,hy,5,3.6,'#9a6a3a',.8);
}

/* ---------- 穴：ステンレスのシンク（暗いのは排水口の中だけ） ---------- */
function sink(h,oy){
 const [x,y,w,hh]=h,sy=y+oy,lip=3;
 rr(x,sy,w,hh,4,col.steelMid);                                  // ふちの厚み
 px(x+2,sy,col.steelHi,w-4,1);px(x,sy+hh-1,col.steelLo,w,1);
 rr(x+lip,sy+lip,w-lip*2,hh-lip*2,3,'#b9c3cc');                   // 底
 X.fillStyle='rgba(120,135,150,.45)';X.fillRect(x+lip,sy+lip,w-lip*2,3);   // ふちの影
 X.save();X.beginPath();X.roundRect(x+lip,sy+lip,w-lip*2,hh-lip*2,3);X.clip();
 X.strokeStyle='rgba(255,255,255,.55)';X.lineWidth=3;for(let gx=x+10;gx<x+w;gx+=46){X.beginPath();X.moveTo(gx,sy+hh);X.lineTo(gx+hh*.8,sy);X.stroke()}   // 光沢
 X.restore();
 // 排水口（銀の金具、中だけ暗い）
 const dx=x+Math.min(w*.3,w/2),dy=sy+hh/2,r=Math.min(5.5,hh/2-4);
 circ(dx,dy,r+1,col.steelLo);circ(dx,dy,r,'#e9edf0');circ(dx,dy,r*.55,'#6a5546');
 line(dx-r*.55,dy,dx+r*.55,dy,'#e9edf0',1);line(dx,dy-r*.55,dx,dy+r*.55,'#e9edf0',1);
}
// 蛇口と水滴（シンクの上端）
function faucet(h,oy){
 const fx=h[0]+h[2]*.72,ty=h[1]+oy;
 ell(fx,ty-1,4,1.6,col.steelLo);rr(fx-1.5,ty-13,3,12,1.5,'#cdd4da');px(fx-1.5,ty-13,col.steelHi,1,12);
 X.lineCap='round';X.strokeStyle='#cdd4da';X.lineWidth=3;X.beginPath();X.moveTo(fx,ty-12);X.quadraticCurveTo(fx,ty-18,fx-6,ty-16);X.lineTo(fx-8,ty-11);X.stroke();
 X.strokeStyle=col.steelHi;X.lineWidth=1;X.beginPath();X.moveTo(fx-.5,ty-13);X.quadraticCurveTo(fx-.5,ty-17,fx-6,ty-15.5);X.stroke();
 rr(fx+1,ty-12,6,2,1,'#e14b3c');                                   // レバー
 const fall=(F()%40)/40,dyp=ty-10+fall*(h[3]*.6+10);circ(fx-8,dyp,1.2,col.waterLo);circ(fx-8.3,dyp-.4,.5,'#ffffff');
 if(fall>.85)ellS(fx-8,ty+h[3]*.6,2+(fall-.85)*20,1,'rgba(95,192,230,.7)',.8);
}
// スポンジと洗剤ボトル（シンクの脇の縁に置く）
function sponge(x,y){rr(x-4,y-2,8,4,1,'#ffd84a');rr(x-4,y-5,8,3,1,'#4cb34f');px(x-4,y+1,'#e5b92c',8,1)}
function detergent(x,y){rr(x-3.5,y-11,7,11,2.5,'#7fd36a');rr(x-3.5,y-7,7,4,1,'#ffffff');px(x-2,y-6,'#e5453a',4,1);px(x-2,y-4.6,'#7fd36a',3,1);rr(x-1.5,y-14,3,3,1,'#f6c945');px(x+.5,y-15,'#f6c945',2,1.5)}

/* ---------- 穴：カウンターの下に見える台所の床 ---------- */
function below(h,oy){
 const [x,y,w,hh]=h,sy=y+oy;
 clipRect(x,sy,w,hh,()=>{
  px(x,sy,'#c48d5c',w,hh);
  for(let yy=Math.floor(y/10)*10;yy<y+hh;yy+=10){px(x,yy+oy,'#a97648',w,1);const k=H(yy,1)%40;for(let xx=x-40+k;xx<x+w;xx+=40)px(xx,yy+oy,'#a97648',1,10)}
  X.fillStyle='rgba(110,60,25,.28)';X.fillRect(x,sy,w,hh);
 });
}
/* ---------- 穴：シンクにたまった水（明るい水色、波と泡） ---------- */
function water(h,oy){
 const [x,y,w,hh]=h,sy=y+oy;
 clipRect(x,sy,w,hh,()=>{
  px(x,sy,col.water,w,hh);X.fillStyle='rgba(60,150,200,.25)';X.fillRect(x,sy,w,4);
  X.strokeStyle='rgba(255,255,255,.85)';X.lineWidth=1;
  for(let yy=Math.floor(y/14)*14+7;yy<y+hh;yy+=14){const ph=(F()*.4+yy*3)%24;X.beginPath();for(let xx=x-24+ph;xx<x+w;xx+=24){X.moveTo(xx,yy+oy);X.quadraticCurveTo(xx+6,yy+oy-2.5,xx+12,yy+oy)}X.stroke()}
  for(let i=0;i<w*hh/400;i++){const k=H(x+i*13,y+i*7),bx=x+k%w,by=y+((k>>8)%Math.max(1,hh)),bob=Math.sin(F()*.05+i)*1.2;ring(bx,by+oy+bob,1+(k>>16)%3*.6,'rgba(255,255,255,.9)',.7)}
 });
}
/* ---------- 穴：コンロの火（熱い場所は赤とオレンジではっきり） ---------- */
function burners(h,oy){
 const [x,y,w,hh]=h,sy=y+oy;
 clipRect(x,sy,w,hh,()=>{
  px(x,sy,'#c2412a',w,hh);
  const g=34,fl=.5+.5*Math.sin(F()*.25);
  for(let yy=Math.floor(y/g)*g+g/2;yy<y+hh+g;yy+=g)for(let xx=Math.floor(x/g)*g+g/2;xx<x+w+g;xx+=g){const cy=yy+oy;
   ell(xx,cy,13,11,'#a8321f');
   for(let i=0;i<10;i++){const a=i*.628+F()*.05,r=8+Math.sin(F()*.4+i)*1.2;ell(xx+Math.cos(a)*r,cy+Math.sin(a)*r*.85,2.2,1.6,fl>.5?col.hotHi:col.hot)}
   ellS(xx,cy,9,7.5,'#ffe07a',1);ell(xx,cy,3.5,3,'#d9d2c8');
   for(let i=0;i<4;i++){const a=i*1.5708+.785;line(xx+Math.cos(a)*5,cy+Math.sin(a)*4,xx+Math.cos(a)*13,cy+Math.sin(a)*11,'#d7dbe0',1.5)}   // 五徳（銀色）
  }
 });
 X.strokeStyle=col.hot;X.lineWidth=1;X.strokeRect(x+.5,sy+.5,w-1,hh-1);
}

/* ---------- 流れる床：こぼれた油 / 流れる水 / 湯気 ----------
   向きは、しずくの尖った先と、流れていく動きで分かるようにする */
function belt(z,oy,kind){
 const ux=Math.sign(z[4]),uy=Math.sign(z[5]),sp=(Math.abs(z[4])+Math.abs(z[5]))*14,[x,y,w,h]=z,sy=y+oy;
 clipRect(x,sy,w,h,()=>{
  if(kind==='oil'){X.globalAlpha=.4;px(x,sy,'#f2c04a',w,h);X.globalAlpha=1}
  if(kind==='water'){X.globalAlpha=.55;px(x,sy,col.water,w,h);X.globalAlpha=1}
  const step=14,ph=(F()*sp)%step;
  for(let j=0;j<h+step;j+=step)for(let i=0;i<w+step;i+=step){
   const k=H(x+i,y+j),jx=((k%5)-2),jy=(((k>>4)%5)-2);
   const cx=x+i+jx+ux*ph-(ux>0?step:0)+(ux?0:-step/2)+step/2,cy=y+j+jy+uy*ph-(uy>0?step:0)+(uy?0:-step/2)+step/2+oy;
   if(kind==='oil'){ // 油のしずく：尖った方が進む向き
    X.fillStyle='rgba(200,130,20,.85)';X.beginPath();X.moveTo(cx+ux*4,cy+uy*4);X.quadraticCurveTo(cx-uy*3-ux*1,cy+ux*3-uy*1,cx-ux*3,cy-uy*3);X.quadraticCurveTo(cx+uy*3-ux*1,cy-ux*3-uy*1,cx+ux*4,cy+uy*4);X.fill();
    circ(cx-ux*1-uy*.8,cy-uy*1+ux*.8,.8,'rgba(255,250,220,.9)');
    line(cx-ux*5,cy-uy*5,cx-ux*9,cy-uy*9,'rgba(200,130,20,.35)',1.5);
   }else if(kind==='water'){ // 流れる水：波の筋と先の泡
    X.strokeStyle='rgba(255,255,255,.9)';X.lineWidth=1;X.beginPath();X.moveTo(cx-ux*6+uy*2,cy-uy*6-ux*2);X.quadraticCurveTo(cx-ux*2-uy*2,cy-uy*2+ux*2,cx+ux*3,cy+uy*3);X.stroke();
    circ(cx+ux*4,cy+uy*4,1,'#ffffff');
   }else{ // 湯気：流れていく白いもくもく
    X.globalAlpha=.6;circ(cx,cy,2.2,'#ffffff');circ(cx-ux*2.5-uy*1.5,cy-uy*2.5+ux*1.5,1.6,'#ffffff');X.globalAlpha=1;
   }
  }
 });
}

/* ---------- ゴール：ランチョンマットとサラダボウル（斜め上から） ---------- */
function goal(g,oy){
 const [x,y,w,h]=g,sy=y+oy;
 clipRect(x,sy,w,h,()=>{for(let j=0;j<h;j+=5)for(let i=0;i<w;i+=5)px(x+i,sy+j,((i+j)/5)&1?'#ffe9a8':'#fff7dd',5,5)});
 rrS(x+.5,sy+.5,w-1,h-1,3,'#e2b24a',1);
 const bw=Math.min(w-8,56),cx=x+w/2,rimY=sy+h*.45,rx=bw/2,ry=Math.max(3,h*.13);
 ell(cx+1,sy+h-4,rx*.8,3,'rgba(120,80,30,.25)');
 // ボウルの胴
 X.fillStyle='#ffffff';X.beginPath();X.ellipse(cx,rimY,rx,ry,0,0,Math.PI);X.lineTo(cx-rx*.55,sy+h-5);X.quadraticCurveTo(cx,sy+h-2,cx+rx*.55,sy+h-5);X.closePath();X.fill();
 X.save();X.clip();px(cx-rx,rimY+ry+1,'#3fa7d6',bw,2);X.restore();
 ellS(cx,rimY,rx,ry,'#c9d6e0',1);
 // サラダ（レタス・トマト・きゅうり・コーン）
 const n=Math.max(5,Math.round(bw/7));
 for(let i=0;i<n;i++){const t=(i+.5)/n,lx=cx-rx*.85+t*rx*1.7,ly=rimY-2-Math.sin(t*Math.PI)*5;ell(lx,ly,4.2,3.2,i&1?'#5fb848':'#7fd05e');ell(lx-1,ly-1,1.6,1,'#b5ec8e')}
 circ(cx-rx*.25,rimY-6,2.2,'#e5352b');circ(cx-rx*.25-.6,rimY-6.6,.7,'#ff9a88');
 ell(cx+rx*.3,rimY-5,2.4,1.8,'#a8d36a');ell(cx+rx*.3,rimY-5,1.3,.9,'#e8f5c8');
 px(cx+rx*.05,rimY-4,'#ffd23f',2,2);px(cx-rx*.5,rimY-3,'#ff8c1a',2,2);
 if((F()>>4)%3===0){const sx=cx+rx-2,s2=rimY-10;px(sx,s2-2,'#ffffff',1,5);px(sx-2,s2,'#ffffff',5,1)}
}

/* ---------- 壁の道具（斜め上から：取っ手・フタ・ラベルが見える） ----------
   cx: 中心、by: 置いてある面（壁の下端）、w: 幅 */
function pot(cx,by,w){
 const h=10,top=by-h;
 rr(cx-w/2-2.5,top+2.5,3,3,1,'#a8301f');rr(cx+w/2-.5,top+2.5,3,3,1,'#a8301f');   // 両側の取っ手
 rr(cx-w/2,top,w,h,3,'#d9452f');rr(cx-w/2+1.5,top+2,w*.28,h-4,2,'#ef6a52');      // 胴とつや
 ell(cx,top,w/2,2.6,'#b8382a');ell(cx,top-.6,w/2-1.5,2.2,'#eceae4');ellS(cx,top-.6,w/2-1.5,2.2,'#c9c3b8',.6);   // フタ
 rr(cx-2,top-3.4,4,2,1,'#8a5a32');                                                    // つまみ
}
function pan(cx,by,w){
 X.lineCap='round';line(cx+w/2-2,by-5,cx+w/2+8,by-10,'#8a5a32',2.6);line(cx+w/2+1,by-7,cx+w/2+7,by-10.5,'#b07a44',1);   // 木の柄
 ell(cx,by-4,w/2,4.6,'#9aa1a8');ell(cx,by-5,w/2-1.6,3.4,'#c9cfd5');                  // フライパン
 ell(cx-1,by-5,4.5,2.6,'#ffffff');ell(cx-.5,by-5.3,1.8,1.2,'#ffc21a');               // 目玉焼き
}
function shakers(cx,by){
 for(const [sx,c,dots] of [[cx-4,'#5aa0d8','#ffffff'],[cx+4,'#a8683c','#fff0dc']]){
  rr(sx-3,by-10,6,10,2,'#fbfaf5');rrS(sx-3,by-10,6,10,2,'#c4b8a2',.6);rr(sx-3,by-6.5,6,3,.5,c);   // 瓶とラベル
  rr(sx-3,by-12.5,6,3,1.5,'#c7ccd2');px(sx-1.5,by-12,dots,1,.8);px(sx+.5,by-12,dots,1,.8);       // フタの穴
 }
}
function plates(cx,by,w){
 for(let i=0;i<4;i++){const yy=by-2.4-i*2.2;ell(cx,yy+.6,w/2,2.6,'#c7dbe8');ell(cx,yy,w/2,2.6,'#ffffff');ellS(cx,yy,w/2-1.5,1.6,'#9cc3dc',.6)}
}
const ITEMS=[pot,pan,shakers,plates];
function wallItems(w,oy){
 const [x,y,ww,hh]=w;
 rr(x,y+oy,ww,hh,3,'rgba(150,100,55,.22)');                     // ぶつかる範囲を淡い影で示す
 const along=ww>=hh,len=along?ww:hh,n=Math.max(1,Math.floor(len/26));
 for(let i=0;i<n;i++){const t=(i+.5)/n,cx=along?x+t*ww:x+ww/2,by=(along?y+hh-2:y+t*hh+6)+oy,f=ITEMS[(H(x,y)+i)%ITEMS.length];
  f(cx,by,Math.min(20,(along?ww/n:ww)-6))}
}

/* ---------- 外枠：調理台の縁 ---------- */
function frame(w,L,oy){
 const [x,y,ww,hh]=w;
 if(L.frame==='tile')tiles(x,y,ww,hh,oy,'#fbf8f2','#e6ddcf',8);
 else if(L.frame==='steel')brushed(x,y,ww,hh,oy,'#cfd6dc','#c2cad1');
 else px(x,y+oy,L.frame,ww,hh);
}

/* ---------- 飾り（当たり判定なし） ---------- */
function cucumber(x,y){circ(x,y,3.4,'#3f9a35');circ(x,y,2.7,'#cfeaa0');for(let i=0;i<5;i++){const a=i*1.256;px(x+Math.cos(a)*1.3,y+Math.sin(a)*1.3,'#f4fbe4',.8,.8)}}
function carrot(x,y){ell(x,y,3.2,2.6,'#f07a1e');ell(x,y,2,1.6,'#ffa64a');for(let i=0;i<6;i++){const a=i*1.047;line(x,y,x+Math.cos(a)*2,y+Math.sin(a)*1.6,'#ffc27a',.4)}}
function parsley(x,y){for(let i=0;i<6;i++){const a=i*1.047,k=1.6;circ(x+Math.cos(a)*k,y+Math.sin(a)*k*.8,1.6,i&1?'#2f8a3c':'#4cb34f')}line(x,y+1,x+1,y+5,'#4cb34f',.8)}
function knife(x,y){ // 縦に置いた包丁（まな板の脇）
 X.save();X.translate(x,y);X.rotate(1.5708);
 rr(-8,-2,9,4,1.5,'#8a5a32');px(-6,-.5,'#c49a6a',1,1);px(-3,-.5,'#c49a6a',1,1);          // 木の柄
 X.fillStyle='#d9dee3';X.beginPath();X.moveTo(1,-2.6);X.lineTo(24,-2.6);X.quadraticCurveTo(26,-1,24,2.2);X.lineTo(1,2.2);X.closePath();X.fill();
 px(1,-2.6,'#ffffff',22,1);px(1,1.6,'#aab3bb',22,.8);
 X.restore();
}
const DECO={cu:cucumber,ca:carrot,pa:parsley};

/* ---------- ステージごとの見た目（index.html の STAGES と同じ順） ---------- */
const STAGE_LOOK=[
 { // 1 まな板
  floor:(x,y,w,h,oy)=>tiles(x,y,w,h,oy,'#fbf8f2','#e6ddcf',8),board:true,frame:'tile',face:'#c8935a',hole:sink,dot:'#8a5a32',
  deco:[['cu',20,120],['ca',140,150],['pa',19,262],['cu',141,300],['ca',20,470],['pa',140,520],['cu',139,700],['pa',21,640],['ca',140,420]],
  knife:[6,300]
 },
 { // 2 シンク
  floor:(x,y,w,h,oy)=>tiles(x,y,w,h,oy,'#d4eceb','#bfe0df',12),frame:'#a9d3d0',face:'#93c2bf',hole:sink,faucet:true,sinkside:true,dot:'#3d6e6a'
 },
 { // 3 調理台（ステンレス）
  floor:(x,y,w,h,oy)=>brushed(x,y,w,h,oy,'#e1e6ea','#d5dbe0'),frame:'steel',face:'#a9b3bc',hole:below,belt:'oil',dot:'#5a6670'
 },
 { // 4 水まわり（タイルと水）
  floor:(x,y,w,h,oy)=>tiles(x,y,w,h,oy,'#f8dcc8','#fff3ea',12),frame:'#efc2a4',face:'#e3a986',hole:water,belt:'water',dot:'#9a5a3a'
 },
 { // 5 コンロまわり
  floor:(x,y,w,h,oy)=>speck(x,y,w,h,oy,'#cbe8da','#b4dbc8'),frame:'#9fd0ba',face:'#86bfa6',hole:burners,belt:'oil',dot:'#2f6a50'
 },
 { // 6 ミキサーのへや
  floor:(x,y,w,h,oy)=>tiles(x,y,w,h,oy,'#f3e2c7','#fff7ea',16),frame:'#e3cba5',face:'#d4b78a',hole:sink,dot:'#8a5a32'
 },
];
const look=i=>STAGE_LOOK[i]||STAGE_LOOK[0];

/* ---------- ステージ全体 ---------- */
function bg(){return col.bg}
function drawStage(co,oy,camY){
 const L=look(co.i),y0=Math.max(0,Math.floor(camY/16)*16),y1=Math.min(co.H,camY+E.VH+16);
 const vis=r=>r[1]<y1&&r[1]+r[3]>y0;
 L.floor(0,y0,co.W,y1-y0,oy);
 if(L.board)cuttingBoard(co,oy);
 for(const h of co.holes)if(vis(h))L.hole(h,oy);
 for(const f of co.floors)if(vis(f))L.floor(f[0],f[1],f[2],f[3],oy);
 // カウンターの端：落ちる側に厚みと影
 for(const f of co.floors)for(let x=f[0];x<f[0]+f[2];x+=2)if(isHole(co,x+1,f[1]+f[3]+1)){px(x,f[1]+f[3]+oy,L.face,2,4);X.fillStyle='rgba(90,50,20,.25)';X.fillRect(x,f[1]+f[3]+4+oy,2,3)}
 if(L.hole!==sink)for(const h of co.holes)for(let x=h[0];x<h[0]+h[2];x+=2)if(!isHole(co,x,h[1]-1)){px(x,h[1]+oy,L.face,2,4);X.fillStyle='rgba(90,50,20,.25)';X.fillRect(x,h[1]+4+oy,2,3)}
 for(const z of co.belts)if(vis(z))belt(z,oy,z[6]?(L.belt||'oil'):'steam');
 if(L.deco)for(const [k,x,y] of L.deco)if(y>y0-8&&y<y1+8)DECO[k](x,y+oy);
 if(co.goal)goal(co.goal,oy);
 for(const w of co.walls){if(!vis(w))continue;const outer=w[0]<=0||w[1]<=0||w[0]+w[2]>=co.W||w[1]+w[3]>=co.H;if(outer)frame(w,L,oy);else wallItems(w,oy)}
 if(L.knife&&vis([0,L.knife[1]-4,12,40]))knife(L.knife[0],L.knife[1]+oy);
 if(L.faucet)for(const h of co.holes)if(vis([h[0],h[1]-20,h[2],h[3]+20]))faucet(h,oy);
 if(L.sinkside)for(const h of co.holes)if(vis([0,h[1]-20,co.W,h[3]+20])){detergent(6,h[1]-2+oy);sponge(154,h[1]-3+oy)}
}
// 見本の点線の色（床と穴のどちらでも見える色）
function demoDot(i,onHole){const L=look(i);return onHole?(L.hole===burners?'#ffffff':'#5a3a28'):L.dot}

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
 if(o.sq>0){const a=o.sa||0,k=o.sq*.28;X.rotate(a);X.scale(1-k,1+k*.8);X.rotate(-a)}
 if(o.flat>0){X.translate(0,o.flat*r*.3);X.scale(1+o.flat*.6,1-o.flat*.55)}
 X.fillStyle='rgba(120,60,30,.25)';X.beginPath();X.ellipse(1,2,r,r*.9,0,0,7);X.fill();
 circ(0,0,r,col.tomatoO);circ(0,0,r-.9,col.tomato);
 X.save();X.beginPath();X.arc(0,0,r-.9,0,7);X.clip();
 for(const k of [0,2.1,4.2]){const a=th+k;if(Math.cos(a)>0){const o2=Math.sin(a)*r*.85;X.strokeStyle=col.tomatoD;X.lineWidth=.8;X.beginPath();X.moveTo(dx*o2-dy*r,dy*o2+dx*r);X.lineTo(dx*o2+dy*r,dy*o2-dx*r);X.stroke()}}
 X.fillStyle=col.tomatoD;X.globalAlpha=.55;X.beginPath();X.arc(r*.35,r*.4,r*.85,0,7);X.fill();X.globalAlpha=1;
 X.restore();
 circ(-r*.38,-r*.42,r*.26,col.tomatoL);
 const at=(a,k)=>({x:dx*Math.sin(a)*r*k,y:dy*Math.sin(a)*r*k,c:Math.cos(a)});
 const face=at(th,.72),stem=at(th+1.15,.72);
 if(stem.c>0){X.save();X.translate(stem.x,stem.y);X.rotate(th*1.3);const s=Math.max(.4,stem.c)*1.35;X.scale(s,s);
  X.fillStyle=col.leafD;for(let i=0;i<5;i++){const a=i*1.2566;X.beginPath();X.ellipse(Math.cos(a)*2.6,Math.sin(a)*2.6,2.8,1.2,a,0,7);X.fill()}
  X.fillStyle=col.leaf;for(let i=0;i<5;i++){const a=i*1.2566;X.beginPath();X.ellipse(Math.cos(a)*2.4,Math.sin(a)*2.4,2.2,.8,a,0,7);X.fill()}
  circ(0,0,1.2,col.leafD);X.restore()}
 if(face.c>.15){X.save();X.translate(face.x,face.y);const s=Math.min(1,face.c*1.3);X.scale(s,s);
  if(o.dizzy||o.flat>0){
   X.strokeStyle=col.eye;X.lineWidth=.7;for(const ex of [-2.4,2.4]){X.beginPath();X.arc(ex,-1,1.4,F()*.3,F()*.3+5);X.stroke()}
   X.beginPath();X.moveTo(-1.5,2.4);X.quadraticCurveTo(0,1.6,1.5,2.4);X.stroke();
  }else{
   circ(-2.3,-1,1,col.eye);circ(2.3,-1,1,col.eye);px(-2.6,-1.6,'#ffffff',.6,.6);px(2,-1.6,'#ffffff',.6,.6);
   X.strokeStyle=col.eye;X.lineWidth=.7;X.beginPath();X.arc(0,1,1.6,.25,2.9);X.stroke();
   X.globalAlpha=.7;circ(-3.6,1.3,.9,col.cheek);circ(3.6,1.3,.9,col.cheek);X.globalAlpha=1;
  }
  X.restore()}
 X.restore();
}

/* ---------- 上の帯：ギンガムチェックのクロス、マヨの絞り容器、キッチンタイマー ---------- */
function gingham(x,y,w,h){
 const s=3.5;X.save();X.beginPath();X.rect(x,y,w,h);X.clip();
 for(let j=0;j*s<h;j++)for(let i=0;i*s<w;i++){const a=i&1,b=j&1;px(x+i*s,y+j*s,a&&b?col.ging1:(a||b)?col.gingMix:col.ging2,s,s)}
 X.restore();
}
function chip(x,y,w,h){rr(x,y,w,h,3,col.chip);rrS(x+.5,y+.5,w-1,h-1,3,'#d9b48a',.8)}
// マヨの絞り容器（残量）。low のときは赤く点滅
function mayoBottle(x,y,ratio,low,on){
 const bw=44,h=10;
 rr(x,y,bw,h,5,col.bottleO);rr(x+.8,y+.8,bw-1.6,h-1.6,4.2,low&&on?'#ffd6d2':col.bottle);
 const fw=Math.max(low?2:0,(bw-1.6)*ratio);
 X.save();X.beginPath();X.roundRect(x+.8,y+.8,bw-1.6,h-1.6,4.2);X.clip();
 px(x+.8,y+.8,low?(on?col.low:'#ff9a90'):col.bottleFill,fw,h);px(x+.8,y+2,'rgba(255,255,255,.7)',bw,1.2);
 X.restore();
 rr(x+bw*.3,y+2.2,bw*.4,h-4.4,1.5,'rgba(255,255,255,.85)');txt(text.ink,x+bw*.5,y+h/2+.3,low&&on?col.low:col.cardTitle,6,'center');   // ラベル
 // 首と赤いキャップ（細い口）
 rr(x+bw-1,y+3,3,4,1,col.bottleO);
 rr(x+bw+1.5,y+1,6,8,2,low&&on?col.low:col.bottleCap);px(x+bw+2.5,y+2,'rgba(255,255,255,.5)',1,6);
 X.fillStyle=col.bottleCapD;X.beginPath();X.moveTo(x+bw+7.5,y+3);X.lineTo(x+bw+10.5,y+4.2);X.lineTo(x+bw+10.5,y+5.8);X.lineTo(x+bw+7.5,y+7);X.fill();
}
// キッチンタイマー（まるい目盛りと、時間で回る針）
function kitchenTimer(x,y,sec){
 circ(x,y,6.2,'#d9452f');circ(x,y,5,'#ffffff');
 for(let i=0;i<12;i++){const a=i*.5236;px(x+Math.cos(a)*4-.3,y+Math.sin(a)*4-.3,'#e8a090',.7,.7)}
 rr(x-1.5,y-8.2,3,2.4,1,'#d9452f');
 const a=sec/60*6.283-1.5708;line(x,y,x+Math.cos(a)*3.8,y+Math.sin(a)*3.8,col.ink,.9);circ(x,y,.9,col.ink);
}
function drawHud(o){
 gingham(0,0,VW,E.HB);
 chip(2,1.5,22,E.HB-3);txt(o.stage,13,7.3,col.ink,7,'center');
 mayoBottle(30,2,o.ink,o.low,o.on);
 kitchenTimer(118,7,o.sec);chip(126,1.5,32,E.HB-3);txt(o.time,142,7.3,col.ink,8,'center');
 if(o.boss){const k=o.boss,w=Math.round(140*k.hp/BS.HP);rr(8,E.HB+2,144,8,3,col.ink);rr(10,E.HB+3.5,140,5,2,'#fbe9d0');if(w>0)rr(10,E.HB+3.5,w,5,2,k.hurt&&(F()&2)?'#ffffff':k.hp<=BS.HP/2?col.bossHpLow:col.bossHp)}
}
// ステージ開始時の場所名（t: 0〜1 で表示の進み）
function drawPlace(name,t){
 const a=t<.15?t/.15:t>.8?(1-t)/.2:1;X.globalAlpha=Math.max(0,a);
 const w=Math.max(70,name.length*13+26),x=(VW-w)/2,y=40;
 rr(x+1,y+2,w,24,6,'rgba(120,70,30,.3)');rr(x,y,w,24,6,col.card);gingham(x+3,y+3,w-6,3.5);rrS(x+.5,y+.5,w-1,23,6,col.cardLine,1);
 txt(name,VW/2,y+15.5,col.ink,12,'center');
 X.globalAlpha=1;
}
// 線を描くパッドで描いているとき、画面のどこにペンがあるかを示す輪
function drawPadPen(x,y){ring(x,y,4.5,'#ffffff',2.2);ring(x,y,4.5,col.cardTitle,1.2);circ(x,y,1,col.cardTitle)}
// ひとやすみ・できあがりの札
function card(x,y,w,h){rr(x+1,y+2,w,h,7,'rgba(120,70,30,.3)');rr(x,y,w,h,7,col.card);gingham(x+4,y+4,w-8,3.5);rrS(x+.5,y+.5,w-1,h-1,7,col.cardLine,1.2)}

/* ---------- ボス：ミキサー（斜め上から） ----------
   床の円（当たる範囲）に、正面は赤、背中の弱点側は黄色の印。予告の表示とタイミングは今のまま */
function drawBoss(k,oy){
 const x=k.x,y=k.y+oy,R=BS.R,blink=(F()>>2)&1,f={x:Math.cos(k.a),y:Math.sin(k.a)};
 const spinRate=k.dead?0:k.stun>0&&k.st==='idle'?0:k.st==='wave'?.9:k.st==='warnWave'?.15+.6*(1-k.t/BS.WARN):k.st==='charge'?.4:.12;
 k.spin=(k.spin||0)+spinRate;
 // 予告（1秒前）
 if(k.st==='warnCharge'&&blink){X.save();X.translate(x,y);X.rotate(k.a);X.globalAlpha=.35;X.fillStyle=col.low;X.fillRect(0,-R,220,R*2);X.restore()}
 if(k.st==='warnWave'&&blink){X.strokeStyle=col.low;X.lineWidth=2;X.setLineDash([4,3]);X.beginPath();X.arc(x,y,BS.WAVE,0,7);X.stroke();X.setLineDash([])}
 // 回転の風（衝撃波）
 if(k.st==='wave'){const a0=k.spin;X.strokeStyle='rgba(70,170,225,.9)';X.lineCap='round';
  for(let i=0;i<6;i++){const a=a0+i*1.047,rw=k.wave;X.lineWidth=3-1.5*rw/BS.WAVE;X.beginPath();X.arc(x,y,rw,a,a+.7);X.stroke();X.beginPath();X.arc(x,y,rw*.7,a+.5,a+.9);X.stroke()}}
 if(k.dead&&((F()&2)||k.dead>60))return;
 const sc=k.dead?1-k.dead/90:1,hurt=k.hurt&&(F()&1);
 // 突進：本体ごと滑ってくる
 if(k.st==='charge')for(const o of [-8,0,8]){const bx=x-f.x*(R+2)-f.y*o,by=y-f.y*(R+2)+f.x*o,l=10+(F()%4)*2;line(bx,by,bx-f.x*l,by-f.y*l,'rgba(140,100,60,.6)',1.5)}
 // 床の円：正面（赤）と背中の弱点側（黄色）
 ell(x,y+2,R+1,R*.75,'rgba(120,70,30,.22)');
 X.lineWidth=2.5;X.strokeStyle='rgba(229,69,58,.75)';X.beginPath();X.ellipse(x,y,R,R*.75,0,k.a-.7,k.a+.7);X.stroke();
 const g=.5+.5*Math.sin(F()*.2);X.strokeStyle=`rgba(255,200,40,${.5+.5*g})`;X.lineWidth=3;X.beginPath();X.ellipse(x,y,R,R*.75,0,k.a+Math.PI-.8,k.a+Math.PI+.8);X.stroke();
 X.save();X.translate(x,y);X.scale(sc,sc);
 if(k.st==='charge')X.translate(Math.sin(F()*.8),0);
 // 背中のスイッチ（向こう側にあるときは本体の後ろに描く）
 const sw={x:-f.x*11,y:-f.y*7+1},swFront=sw.y>1;
 const drawSwitch=()=>{X.globalAlpha=.35+.45*g;circ(sw.x,sw.y,5.5,'#ffd23f');X.globalAlpha=1;rr(sw.x-3,sw.y-2.5,6,5,1.5,'#8a5a32');rr(sw.x-2.2,sw.y-1.8,4.4,3.6,1,'#ffd23f');px(sw.x-1.6,sw.y-1.4,'#ffffff',1.4,1.2)};
 if(!swFront)drawSwitch();
 // 本体の台（赤）とボタン
 rr(-11,-7,22,13,4,hurt?'#ffffff':'#c93c2a');rr(-11,-7,22,5,3,hurt?'#ffffff':'#e2553f');
 px(-7,1,'#f4d7a8',3,2);px(-1.5,1,'#f4d7a8',3,2);px(4,1,'#f4d7a8',3,2);
 // ガラスの容器と回る刃
 X.fillStyle=hurt?'#ffffff':'rgba(205,238,250,.92)';X.beginPath();X.moveTo(-8,-6);X.lineTo(-10,-25);X.lineTo(10,-25);X.lineTo(8,-6);X.closePath();X.fill();
 X.strokeStyle='#7fb3c9';X.lineWidth=1;X.stroke();
 for(let i=0;i<4;i++){const a=k.spin+i*1.5708;ell(Math.cos(a)*3.5,-9+Math.sin(a)*1,3.2,.9,'#9aa6b0')}
 circ(0,-9,1.3,'#7a8690');
 X.fillStyle='rgba(255,255,255,.6)';X.fillRect(-7.5,-22,1.5,13);
 // フタと注ぎ口（正面の向き）
 ell(0,-25,10.5,3,'#c93c2a');ell(0,-25.8,8.5,2.2,'#e2553f');rr(-2,-29.5,4,3,1,'#8a5a32');
 X.fillStyle='#cdeefa';X.beginPath();X.moveTo(f.x*10.5,-25+f.y*3);X.lineTo(f.x*14-f.y*2,-24.5+f.y*4.2);X.lineTo(f.x*14+f.y*2,-24.5+f.y*4.2);X.fill();X.strokeStyle='#7fb3c9';X.stroke();
 // 目（正面を向いているときに見える）
 if(f.y>-.55){const ex=f.x*5,ey=-15+f.y*1.5;for(const e of [-3.4,3.4]){circ(ex+e,ey,2.4,'#ffffff');ring(ex+e,ey,2.4,'#7fb3c9',.6);
  if(k.stun>0&&k.st==='idle'){line(ex+e-1.4,ey-1.4,ex+e+1.4,ey+1.4,col.ink,.9);line(ex+e+1.4,ey-1.4,ex+e-1.4,ey+1.4,col.ink,.9)}
  else circ(ex+e+f.x*.8,ey+f.y*.6+.3,1.2,col.ink)}
  if(k.st==='warnCharge'||k.st==='warnWave'){line(ex-5,ey-3.2,ex-2,ey-2.2,col.ink,.8);line(ex+5,ey-3.2,ex+2,ey-2.2,col.ink,.8)}}
 if(swFront)drawSwitch();
 X.restore();
 if(k.stun>0&&k.st==='idle')for(let i=0;i<3;i++){const a=F()*.12+i*2.1;txt('★',x+Math.cos(a)*11,y-34+Math.sin(a)*3,'#ffb000',7,'center')}
 if((k.st==='warnCharge'||k.st==='warnWave')&&blink)txt('!',x,y-40,col.low,14,'center');
}

/* ---------- タイトル画面 ---------- */
function drawTitleBg(){
 px(0,0,col.wallTile,VW,E.VH);
 for(let y=10;y<E.VH;y+=12)px(0,y,col.wallTile2,VW,1);
 for(let y=10;y<E.VH;y+=12)for(let x=((y/12)&1)*6;x<VW;x+=12)px(x,y,col.wallTile2,1,12);
 gingham(0,0,VW,8);
 px(0,E.VH-10,col.counter,VW,3);px(0,E.VH-7,col.counterD,VW,7);
}
function drawTitle(){
 txt(text.tag,26,26,col.sub,8,'left');
 for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[1,2]])txt(text.title1,VW/2+ox,41+oy,col.logoO,22,'center');
 txt(text.title1,VW/2,41,col.logo,22,'center');
 for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1]])txt(text.title2,VW/2+ox,62+oy,'#ffffff',13,'center');
 txt(text.title2,VW/2,62,col.logo2,13,'center');
 // まな板の上を転がるトマトと、飾りの野菜
 rr(14,88,132,8,3,'#c8935a');rr(14,87,132,6,3,'#ebc48e');
 cucumber(24,84);carrot(136,84);parsley(122,83);
 const bx=VW/2+Math.sin(E.frame/40)*44;
 drawTomato(bx,80,7.5,1,0,(bx-VW/2)/7.5);
}

/* ---------- 画面まわり（操作ボタン・枠・パネル）の見た目 ----------
   index.html の CSS より後に読み込まれ、色や形を上書きする */
const CSS=`
:root{--bg:#d9a66b;--acc:#ffd23f;--red:#e5453a}
html,body{background:#c8935a;color:#5a3a28}
#view{background-color:#fbf8f2;background-image:linear-gradient(#e6ddcf 1px,transparent 1px),linear-gradient(90deg,#e6ddcf 1px,transparent 1px);background-size:16px 16px}
#scr{box-shadow:0 0 0 3px #b07a4a,0 6px 14px rgba(120,70,30,.35)}
/* ボタンまわり：木目 */
#ctl{background:
 repeating-linear-gradient(180deg,rgba(255,255,255,0) 0 9px,rgba(140,90,45,.18) 9px 10px,rgba(255,255,255,0) 10px 23px,rgba(140,90,45,.12) 23px 24px),
 linear-gradient(180deg,#e2b07a,#d39a5e);border-top:4px solid #b07a4a}
/* スティック：コンロのつまみ */
#base{background:radial-gradient(circle,#f7f3ea 0 55%,#e7dfd0 56% 100%);border:3px solid #c9bfae;box-shadow:inset 0 0 0 6px #efe8dc,0 3px 0 #b5a892}
#base::before{content:"";position:absolute;inset:7%;border-radius:50%;background:repeating-conic-gradient(#b5a892 0 2deg,transparent 2deg 30deg);-webkit-mask:radial-gradient(circle,transparent 0 80%,#000 81%);mask:radial-gradient(circle,transparent 0 80%,#000 81%)}
#base::after{content:"弱 ・ 中 ・ 強";position:absolute;left:0;right:0;top:5px;text-align:center;font-size:10px;line-height:1;color:#a8977c}
#knob{background:radial-gradient(circle at 40% 35%,#ffffff,#e4ddd2 70%);box-shadow:0 3px 0 #b5a892,0 6px 10px rgba(120,80,40,.35)}
#knob::after{content:"";position:absolute;left:44%;top:8%;width:12%;height:84%;border-radius:4px;background:linear-gradient(90deg,#d6cdbf,#fbf8f2,#cfc5b5);box-shadow:0 0 0 1px #bdb19c}
#knob::before{content:"";position:absolute;left:46%;top:2%;width:8%;height:12%;border-radius:2px;background:#e5453a;z-index:1}
/* 小さいボタン：木の札 */
.sm{background:linear-gradient(180deg,#f4d6a8,#e8be84);color:#5a3a28;border:2px solid #b07a4a;box-shadow:0 3px 0 #9a6a3e}
.sm.on{background:#ffe7bd}
/* ジャンプ：鍋つかみ（赤と白のキルト） */
#bJump{background:repeating-linear-gradient(45deg,rgba(255,255,255,.18) 0 4px,transparent 4px 9px),repeating-linear-gradient(-45deg,rgba(255,255,255,.18) 0 4px,transparent 4px 9px),#d9452f;
 border:4px solid #f7efe2;color:#fff;box-shadow:inset -4px -5px 0 rgba(120,30,20,.25),0 5px 0 #9e2c1f}
#bJump.on{box-shadow:inset 3px 3px 0 rgba(120,30,20,.3),0 1px 0 #9e2c1f}
#bTune{background:rgba(255,248,234,.92);color:#8a5a32;border:2px solid #b07a4a}
#tune{background:rgba(255,248,234,.97);color:#5a3a28;border:2px solid #b07a4a}
#tune .v{color:#d9452f}#tune input{accent-color:#e5453a}
#tuneReset{background:#e5453a;color:#fff}
.ta{border-color:#8a5a32;color:#8a5a32;box-shadow:0 4px 0 #8a5a32}
.ta:active,#bStart:active{box-shadow:0 1px 0 #8a5a32}
#tinfo{border-color:#8a5a32;color:#5a3a28}#tname,#tbest{color:#8a6a4e}
#bStart{border-color:#8a5a32;box-shadow:0 5px 0 #8a5a32;background:#e5453a}
.cb{color:#5a3a28;box-shadow:0 4px 0 #8a5a32;border:2px solid #b07a4a}
#help,#rot{background:rgba(255,248,234,.98);color:#5a3a28}
#help h2,#help h3{color:#d9452f}#help dt{color:#8a5a32}
#help .x{background:#e5453a;color:#fff}
#tune .chk{display:flex;align-items:center;gap:8px;margin-top:4px}#tune .chk input{-webkit-appearance:none;appearance:none;width:22px;height:22px;margin:0;display:inline-grid;place-content:center;border:2px solid #b07a4a;border-radius:5px;background:#fff}#tune .chk input:checked{background:#e5453a;border-color:#e5453a}#tune .chk input:checked::after{content:"✓";color:#fff;font-size:15px;line-height:1}
/* 線を描くパッド：小さなまな板 */
#pad{background:repeating-linear-gradient(180deg,transparent 0 11px,rgba(185,130,70,.25) 11px 12px),#f3d3a0;border:3px solid #b07a4a;box-shadow:inset 0 -4px 0 #c8935a,0 4px 0 #9a6a3e}
#pad::after{content:"ここでも\\Aかける";white-space:pre;position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font:13px/1.5 "DotGothic16",sans-serif;color:rgba(138,90,50,.55);pointer-events:none}
`;
{const s=document.createElement('style');s.id='theme-css';s.textContent=CSS;document.head.appendChild(s)}

return {bind,col,STAGE_LOOK,text,bg,drawStage,demoDot,drawMayo,drawTomato,drawHud,drawPlace,drawPadPen,card,drawBoss,drawTitleBg,drawTitle};
})();
