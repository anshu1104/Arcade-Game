'use strict';
const $=s=>document.getElementById(s),screenCanvas=$('game'),main=screenCanvas.getContext('2d',{alpha:false});
let c=main,W,H,T=0,travel=0;
const ink='#252345',round=Math.round, sin=Math.sin,pi=Math.PI;
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function tile(w,h,paint,el=document.createElement('canvas')){
 const old=c;el.width=w;el.height=h;c=el.getContext('2d');c.imageSmoothingEnabled=false;paint();c=old;return el
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function box(x,y,w,h,r,col){
 rect(x+r,y,w-2*r,h,col);rect(x,y+r,w,h-2*r,col);
 if(r>1)rect(x+1,y+1,w-2,h-2,col)
}
function blit(im,x,y){c.drawImage(im,round(x),round(y))}
function oval(x,y,a,b,col){
 for(let i=-b;i<=b;i++){let width=round(a*Math.sqrt(1-i*i/(b+.3)**2));rect(x-width,y+i,2*width+1,1,col)}
}
function star(x,y,s=1,col='#fffddb'){
 rect(x-2*s,y,5*s,s,col);rect(x,y-3*s,s,7*s,col);rect(x-s,y-s,3*s,3*s,col)
}
function sprite(rows,palette,x,y,s=1){
 rows.forEach((row,i)=>[...row].forEach((ch,j)=>{if(palette[ch])rect(x+j*s,y+i*s,s,s,palette[ch])}))
}
// Five by seven pixel lettering, also used for the in-game HUD.
const glyphs={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
 '?':[14,17,1,2,4,0,4],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],'/':[1,1,2,4,8,16,16],'.':[0,0,0,0,0,0,4]
};
function label(str,x,y,col='white',s=1,b=0,spacing=1){
 x-=round(((5+spacing)*str.length-spacing)*s/2);
 for(const letter of str){
  (glyphs[letter]||[]).forEach((v,i)=>{for(let j=0;j<5;j++)if(v&(16>>j))rect(x+j*s,y+i*s,s+b,s,col)});
  x+=(5+spacing)*s
 }
}
const logoChars={
 C:['0111110','1111111','1100011','1100000','1100000','1100000','1100011','1111111','0111110'],
 L:['110000','110000','110000','110000','110000','110000','110000','111111','111111'],
 O:['0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
 U:['1100011','1100011','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
 D:['1111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','1111110'],
 H:['1100011','1100011','1100011','1100011','1111111','1111111','1100011','1100011','1100011'],
 P:['1111110','1111111','1100011','1100011','1111111','1111110','1100000','1100000','1100000']
};
const logo=tile(268,53,()=>{
 function layer(off,d,col){
 let x=4;
 for(let ch of 'CLOUD HOP'){
 if(ch===' '){x+=8;continue}
 const rows=logoChars[ch];
 rows.forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')rect(x+4*j-d,4+i*4-d+off,4+2*d,4+2*d,col||['#ffffff','#fffef3','#fffef3','#fffef3','#fffbe7','#fff6ce','#ffe999','#ffda74','#ffc959'][i])}));
 x+=rows[0].length*4+4
 }}
 rect(6,18,24,18,'#23234a');rect(72,16,18,21,'#23234a');rect(137,16,18,21,'#23234a');rect(209,16,18,21,'#23234a');layer(8,4,'#23234a');layer(0,4,'#23234a');layer(5,2,'#713554');layer(4,0,'#ed692d');layer(2,0,'#ff982c');layer(0,0);
});
function money(x,y,t=0,small=false){
 let w=small?4:Math.max(1,round(5*Math.min(1,1.4*Math.abs(Math.cos(t)))));
 let h=small?5:7;
 oval(x,y,w+1,h,small?'#983f21':'#953c28');oval(x,y-1,w,h-1,'#ff9712');oval(x,y-2,w,h-2,'#ffe333');
 if(w>=3){oval(x,y-1,w-2,h-3,'#ee8016');oval(x+1,y-1,w-2,h-3,'#ffbf11');rect(x,y-h+3,1,2*h-6,'#fff577');rect(x-w+1,y-h+2,2,3,'#fffee3');rect(x-1,y-h,3,1,'white')}
}
function cloud(seed,w){
 let rand=rng(seed);
 return tile(w+40,round(w*.62)+28,()=>{
 c.translate(20,12);
 let parts=[],base=round(w*.49);
 for(let i=0;i<15;i++){
  let u=.06+.88*i/14,r=round(w*(.046+(.04+rand()*.125)*sin(u*pi)));
  parts.push([round(w*u),round(base-r*(.55+.39*rand())),r,round(r*(.68+.4*rand()))])
 }
 function bank(d,col){
  for(let [x,y,a,b] of parts)oval(x,y+d,a,b,col)
  oval(w/2,base-4+d,w*.43,5,col)
 }
 bank(3,'#bcbff8');bank(0,'#e1dcff');bank(-4,'#fffdf2');
 for(let [x,y,a,b] of parts){
  oval(x+2,y+round(b*.42),a,round(b*.7),'#f5f1ff');
 }
 for(let [x,y,a,b] of parts)oval(x+4,y+round(b*.75),a,round(b*.52),'#dfdfff');
 for(let i=0;i<16;i++)rect(rand()*w*.81,base-8+rand()*12,rand()*w*.22,1+rand()*2,'#e0dfff')
 })
}
let sky,clouds,hills,fringe;
function scenery(){
 const rand=rng(154);
 sky=tile(W,H,()=>{
 let g=c.createLinearGradient(0,0,0,H);
 ['#4389ef','#57b3fb','#83d8ff','#afefff','#ffe6d5','#ffa6ba'].forEach((k,i)=>g.addColorStop(i/5,k));rect(0,0,W,H,g);
 for(let n=0;n<55;n++){
 let x=rand()*W,y=rand()*H*.67;
 rect(x,y,2+rand()*29,rand()*1.35,'#ffffff24');
 }
 });
 let cw=Math.min(W,520);
 clouds=[[.01,.35,.41],[.965,.30,.37],[.19,.57,.29],[.78,.55,.27],[.5,.67,.36],[.025,.6,.46],[.98,.62,.38],[.24,.12,.14],[.73,.105,.115]].map(([x,y,size],i)=>({x:x*W,y:y*H,img:cloud(i+32,round(cw*size))}));
 hills=['#98c8f4','#819fe0','#626fc0','#4255a0'].map((col,k)=>tile(720,round(H*.54),()=>{
  const bottom=round(H*.54);
  for(let i=0;i<32;i++){
   let x=rand()*720,ht=(.12+rand()*.27)*(1-.19*k)*H,w=15+rand()*50;
   for(let j=-w;j<w;j++){
    let a=j/w,y=bottom-ht*(1-Math.abs(a)**1.4)+2*sin(j*.42)+rand()*2;
    let tone=a<-.18+sin(j*.31)*.19?['#ade0fa','#92c2ef','#7e91db','#5969b0'][k]:col;
    rect(x+j,y,1,bottom,tone)
   }
  }
 }));
 fringe=tile(720,50,()=>{
  for(let k=0;k<3;k++)for(let j=0;j<110;j++){
   let x=rand()*720,y=25+sin(x/28)*8+10*k+rand()*10;
   let r=round(5+rand()*11),cols=['#38649a','#274579','#212e5b'];
   oval(x,y,r,r,['#5995b9','#35719a','#28446c'][k]);oval(x,y+3,r,r,cols[k]);rect(x-r,y+6,2*r,34,cols[k]);
   for(let n=0;n<6;n++)rect(x-r/2+rand()*r,y-r+rand()*r,2,2,['#78bfcb','#4896ac','#375684'][k])
  }
 })
}
function background(){
 blit(sky,0,0);
 clouds.forEach(({x,y,img},i)=>{
 let range=W+img.width,px=((x+img.width/2-travel*.087+sin(T*.15+i)*6+range*500)%range)-img.width;
 blit(img,px,y-img.height*.465);
 if(px+img.width>W-1)blit(img,px-range,y-img.height*.465)
 });
 for(let i=0;i<42;i++){
 let x=(i*137.35+7)%W,y=(i*59.15+12)%(H*.65);
 if(sin(T*2+i)>.64)star(x,y,1,'#ffffffba');else rect(x,y,1,1,'#fffdf3')
 }
 hills.forEach((im,i)=>{for(let x=-(travel*(.1+i*.061)%720);x<W;x+=720)blit(im,x,H-im.height+6)});
}
function foreground(){for(let x=-(travel*.5%720);x<W;x+=720)blit(fringe,x,H-37)}
function island(w,seed){
 const rand=rng(seed);
 return tile(w+8,110,()=>{
 const base=20;
 // Terraced rock, mottled stone, and hanging vines
 let depth=[];
 for(let x=0;x<w;x+=4){
 let d=round(13+Math.min(36,Math.min(x,w-x)*.77)+rand()*7+sin(x*.16)*3);
 depth.push(d);
 rect(x+4,base+3,4,d+2,'#392341');
 }
 depth.forEach((d,i)=>{
 let x=6+i*4;
 if(x>w+1)return;
 rect(x,base+4,4,d-4,'#64334b');
 rect(x,base+6,4,d*.63,'#94444c');
 rect(x,base+6,4,d*.35,'#c46045');
 for(let j=11;j<d-3;j+=5){
 let shade=(j-11)/d+rand()*.35;
 let col=shade<.29?'#ed9651':shade<.47?'#a94e42':shade<.6?'#793849':shade<.79?'#582b44':'#442741';
 box(x+rand()*2,base+j+rand()*2,3+rand()*2,2+rand()*4,1,col)
 }
 });
 for(let x=6;x<w-2;x+=round(7+rand()*13)){
 let len=round(10+rand()*26);rect(x,base+5,1,len,'#23513f');
 for(let j=10;j<len+6;j+=4){let dx=j%8===2?0:-3;rect(x+dx,base+j,4,3,'#175343');rect(x+dx,base+j,3,2,rand()>.5?'#7fcd32':'#34a342')}
 }
 for(let x=3;x<w+2;x+=4){
 let d=round(7+rand()*4);
 box(x,base+2,6,d+2,1,'#40243c');box(x,base,6,d+2,1,'#176044');rect(x+1,base+1,4,d-1,'#279b38');rect(x+1,base,4,d-4,'#70cf25')
 }
 box(3,base-1,w+2,6,2,'#81de2b');rect(5,base-1,w-2,2,'#dffc49');
 for(let i=0;i<w*.58;i++){
 let x=5+rand()*(w-4);rect(x,base+1+rand()*3,2+rand()*2,1,rand()<.5?'#c6f836':'#4abb28');
 if(rand()<.4)rect(x,base-1-rand()*2,1,3,'#a5e82d')
 }
 function plant(x){
  for(let j=0;j<7;j++){
   let a=x+round(rand()*14)-7,b=round(rand()*6)+3;
   rect(a,base-b,2,b,'#279643');rect(a+1,base-b-1,1,b-2,'#83d829')
  }
  let y=base-7-round(rand()*4);
  rect(x,y,1,base-y,'#318a30');rect(x-2,y+3,2,1,'#58b837');
  let col=rand()<.5?'#ff6b9d':'#fffdee';rect(x-2,y-1,5,3,col);rect(x-1,y-2,3,5,col);rect(x-1,y-1,2,2,'#ffc31a')
 }
 plant(13);plant(w-9);
 if(w>95){plant(w-18);plant(24)}
 })
}
function bunny(x,y,active,air,fall){
 const bob=air?0:active?round(sin(T*19)*1.6):round(sin(T*4));
 x=round(x);y=round(y);
 let top=y-25+bob;
 const pal={k:ink,w:'#fffdf5',s:'#d1cdea',p:'#ff98a6',a:'#ff6476',r:'#ef3544',d:'#ad1c46',h:'#ff9e53'};
 // Animated scarf tails
 for(let j=0;j<14;j++){
 const z=top+15+round(1.8*sin(T*10-j/3))+round(j*.16);
 rect(x-5-j,z,2,5,ink);rect(x-5-j,z+1,2,3,'#ed2940');rect(x-5-j,z+1,2,1,'#ff6452')
 }
 const ears=['.kkk.','kwwwk','kwppk','kwppk','kwppk','kwppk','kwssk','kwwwk'];
 [0,1].forEach(i=>ears.forEach((line,j)=>sprite([line],pal,x-6+i*7-(active?round((8-j)*.45):0),top-7+j+i)));
 box(x-11,y-8,7,7,2,ink);box(x-10,y-7,5,5,2,'white');
 sprite(['....kkkkkkkkkk....','..kkwwwwwwwwwwk...','.kwwwwwwwwwwwwwk..','.kwwwwwwwwwwwwwwk.','kwwwwwwwwwwwwwwwk.','kwwwwwwwwwwwwwwwk.','kwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwk','kswwwwwwwwwwwwwwwk','kswwwpppwwwwwwwwwk','.kswwpppwwwwwwwwsk','..ksswwwwwwwwwwsk.','...kkssssssssskk..','..krrrrrrrrrrrk...','..kdrrrrrrrrrdk...','...kdddddddddk....','...kswwwwwwwwk....','..kswwwwwwwwwwk...','..kswwwwwwwwwwk...','..ksswwwwwwwwsk...','..ksssssssssssk...','...kkkkkkkkkkk....'],pal,x-8,top);
 let blink=!active&&T%3.5>3.33;
 for(let dx of [1,7]){rect(x+dx,top+(blink?8:5),2,blink?1:4,ink);if(!blink)rect(x+dx,top+5,1,1,'#ffffff')}
 rect(x+4,top+8,2,1,ink);rect(x+4,top+9,1,1,'#ae4857');
 box(x+2,top+16,7,5,2,ink);box(x+3,top+16,5,4,1,'#fffdf9');
 let stride=air?2:active?round(2*sin(T*19)):0;
 for(let i of [-1,1]){
  const fx=x-3+i*(4+stride),fy=y-5+(active?Math.min(0,-i*stride):0);
  box(fx,fy-1,8,6,1,ink);box(fx+1,fy-1,6,5,1,'#fffef5');rect(fx+2,fy+3,4,1,'#d1cdea')
 }
}
function spike(x,y){
 sprite(['......kk......','.....krrk.....','.....krwk.....','....krwwrk....','....krwrrk....','...krwwrrdk...','...krwrrrdk...','..krwwrrrrdk..','..krwrrrrrdk..','.krwrrrrrdddk.','.krrrrrrddddk.','kddddddddddddk','kkkkkkkkkkkkkk'],{k:ink,r:'#ff4751',w:'#fff8cf',d:'#ae2749'},x-7,y-13)
}
