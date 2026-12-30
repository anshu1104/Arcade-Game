'use strict';
const $=s=>document.getElementById(s),screenCanvas=$('game'),main=screenCanvas.getContext('2d',{alpha:false});
let c=main,W,H,T=0,travel=0;
const ink='#252345',round=Math.round, sin=Math.sin,pi=Math.PI;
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
function drawCloudTile(seed,w){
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
 const region=worlds[activeWorld];
 const rand=rng(154);
 sky=tile(W,H,()=>{
 let g=c.createLinearGradient(0,0,0,H);
 (profile.night?['#121537','#24205e','#453384','#7d51a2','#d577ad','#f09aab']:region.sky).forEach((k,i)=>g.addColorStop(i/5,k));rect(0,0,W,H,g);
 if(profile.night){
  for(let n=0;n<155;n++)rect(rand()*W,rand()*H*.71,1,1,'#faf1ff');
  let x=round(W*.81),y=round(H*.21);
  oval(x,y,21,21,'#fffde114');oval(x,y,17,17,'#fffeec26');oval(x,y,13,13,'#fff9cb');
  oval(x+5,y-4,3,3,'#ffdfa7');oval(x-5,y+5,2,2,'#ffdfa7');
 }else if(activeWorld===1){
  oval(W*.8,H*.24,23,23,'#ffe790');oval(W*.8,H*.24,19,19,'#fffacc')
 }
 if(activeWorld===6){
  for(let n=0;n<170;n++)rect(rand()*W,rand()*H*.76,1,1,'#d7edff');
  const x=W*.21,y=H*.38;
  oval(x,y,28,28,'#8c6bea');oval(x,y-3,27,24,'#b796ff');
  oval(x,y-10,24,14,'#edaffe');
  for(let i=-47;i<47;i++){
   const offset=Math.sqrt(1-i*i/(48*48))*9;
   if(Math.abs(i)>26)rect(x+i,y-i*.27-offset,1,3,'#ffba96');
   rect(x+i,y-i*.27+offset,1,4,'#ffbf87');rect(x+i,y-i*.27+offset,1,2,'#fff9cd')
  }
 }
 for(let n=0;n<55;n++){
 let x=rand()*W,y=rand()*H*.67;
 rect(x,y,2+rand()*29,rand()*1.35,'#ffffff24');
 }
 });
 let cw=Math.min(W,520);
 clouds=[[.01,.35,.41],[.965,.30,.37],[.19,.57,.29],[.78,.55,.27],[.5,.67,.36],[.025,.6,.46],[.98,.62,.38],[.24,.12,.14],[.73,.105,.115]].map(([x,y,size],i)=>({x:x*W,y:y*H,img:drawCloudTile(i+32,round(cw*size))}));
 if(activeWorld===6)clouds=[];
 if(activeWorld===4)for(const item of clouds)tint(item.img,'#784065bb');
 if(profile.night)for(const item of clouds)tint(item.img,'#43377df0');
 hills=(profile.night?['#544682','#413779','#332b60','#221f4c']:region.hills).map((col,k)=>tile(720,round(H*.54),()=>{
  const bottom=round(H*.54);
  for(let i=0;i<32;i++){
   let x=rand()*720,ht=(.12+rand()*.27)*(1-.19*k)*H,w=15+rand()*50;
   if(activeWorld===5){
    const w=4+k;
    rect(x,bottom-ht,w,ht,col);rect(x,bottom-ht,1,ht,'#beffd244');
    for(let b=bottom-ht;b<bottom;b+=16){
     rect(x-1,b,w+2,2,col);rect(x,b+1,w,1,'#b7ffb65a');
     if(rand()<.55)for(let d of [-1,1]){
      const length=7+rand()*12;
      for(let j=0;j<length;j++)rect(x+w/2+j*d,b-j*.65,2,1+4*sin(j/length*pi),col)
     }
    }
    continue
   }
   if(activeWorld===3){
    const y=bottom-ht;
    rect(x,y,w,bottom,col);rect(x+3,y-4,w*.52,5,col);rect(x+7,y-11,1,9,col);rect(x+7,y-12,1,2,'#ff7592');
    for(let a=4;a<w-3;a+=6)for(let b=y+4;b<bottom;b+=8)if(rand()<.43)rect(x+a,b,3,4,rand()>.4?'#66d7ff':'#ffc168');
    continue
   }
   for(let j=-w;j<w;j++){
    let a=j/w,y=bottom-ht*(1-Math.abs(a)**1.4)+2*sin(j*.42)+rand()*2;
    let tone=col;
    if(activeWorld===1)y=bottom-ht*(Math.abs(a)<.4?1:1.4-Math.abs(a))+sin(j*.7);
    if(activeWorld===4){
     y=bottom-ht*Math.min(1,1.16-Math.abs(a)*1.17);
     if(Math.abs(a)<.18||Math.abs(a-.38-.04*sin(j*.6))<.04)tone=k<2?'#ffbd4a':'#ff6030'
    }
    if(activeWorld===6)y=bottom-ht*(1-Math.abs(a)**.65);
    if(activeWorld===2&&y<bottom-.72*ht)tone=profile.night?'#a19fde':'#fff';
    if(a<-.18+sin(j*.31)*.19)rect(x+j,y-1,1,1,'#ffffff44');
    rect(x+j,y,1,bottom,tone);
    if(a<-.18+sin(j*.31)*.19)rect(x+j,y,1,bottom,'#ffffff23')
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
function weather(){
 if(activeWorld===4||activeWorld===5){
  const hot=activeWorld===4;
  for(let i=0;i<38;i++){
   const x=((i*127.75-travel*.24+sin(T+i)*10)%W+W)%W,y=(i*59+T*(hot?31:20))%H;
   if(hot)rect(x,H-y,2,2+i%3,i%2?'#ffbd56':'#ff6f34');
   else{rect(x,y,3,2,'#97db5d');rect(x+2,y+sin(T*4+i)*2,2,1,'#ffefa3')}
  }
  return
 }
 if(activeWorld!==2&&activeWorld!==3)return;
 const snow=activeWorld===2;
 for(let i=0;i<62;i++){
  let x=((i*93.15-T*18-travel*.25)%W+W)%W;
  let y=(i*41.7+T*(snow?17:97))%H;
  rect(x,y,1+i%2,snow?1+i%2:4,'#ffffff87')
 }
}
function tint(canvas,col){
 const ctx=canvas.getContext('2d');ctx.save();ctx.globalCompositeOperation='source-atop';
 ctx.fillStyle=col;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()
}
function foreground(){for(let x=-(travel*.5%720);x<W;x+=720)blit(fringe,x,H-37)}
function island(w,seed,region=activeWorld){
 const out=rock(w,seed,region);
 if(profile.night)tint(out,'#20155c45');
 return out
}
function rock(w,seed,region){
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
 if(region){
 const scheme=[null,['#ffdd72','#ff9836','#a04b31'],['#ffffff','#8cecff','#5485d4'],['#8cf9ff','#bb6eff','#482c76'],
 ['#fff693','#ff7027','#742642'],['#c9ff79','#4fbe51','#164e48'],['#ffecf9','#f670ff','#453289']][region];
 c.globalCompositeOperation='source-atop';rect(0,0,w+8,110,[null,'#e57a2944','#394ab889','#271950ee','#4a132cdd','#075146a6','#35235fef'][region]);c.globalCompositeOperation='source-over';
 box(3,base-1,w+2,10,2,scheme[2]);rect(4,base,w,6,scheme[1]);rect(4,base-1,w,3,scheme[0]);
 for(let j=5;j<w;j+=5){
  let len=round(2+rand()*10);
  if(region===1)rect(j,base+rand()*4,3,2,scheme[0]);
  if(region===2){rect(j,base+1,3,len,scheme[1]);rect(j,base,1,len+4,'#e2ffff')}
  if(region===4){rect(j,base+2,2,len,scheme[1]);rect(j,base+4,1,len*.55,scheme[0])}
  if(region===5){rect(j,base+3,1,len+3,'#8fd749');rect(j-2,base+len,3,2,'#cfef64')}
  if(region===6)rect(j,base+4,3,2,'#6cf8ff');
  if(region===3)rect(j,base+5,3,2,rand()<.5?'#ffe478':'#ff72e0')
 }
 for(let x of [15,w-9]){
  if(region===1){
   box(x-2,5,5,15,1,'#288c64');rect(x-1,6,1,13,'#73c54a');
   rect(x-6,9,2,6,'#2c9169');rect(x-5,13,5,2,'#2c9169');rect(x+2,11,4,2,'#218460');rect(x+4,7,2,5,'#218460');rect(x-1,3,3,3,'#ff5681')
  }else if(region===2){
   rect(x,11,2,9,'#395888');
   for(let i=0;i<8;i++){rect(x-i,3+2*i,2*i+2,2,'#1f7792');rect(x-i,3+2*i,2+i,2,'#81c7dc');if(i%3===0)rect(x-i,3+2*i,2*i+2,2,'#fff')}
  }else if(region===4||region===6){
   for(let k=-5;k<=5;k++)rect(x+k,base-13+Math.abs(k)*2,1,13-Math.abs(k)*2,k>0?scheme[2]:scheme[1]);
   rect(x-1,base-12,1,7,scheme[0])
  }else if(region===5){
   for(let j=0;j<3;j++){
    rect(x+3*j-3,base-10-j*3,2,10+j*3,'#125e49');
    rect(x+3*j-4,base-10-j*3,4,2,'#9fdf42');rect(x+3*j-4,base-5-j*3,4,1,'#99d647')
   }
  }else{
   rect(x,5,2,15,ink);box(x-2,4,6,7,1,ink);rect(x-1,5,4,4,'#ffec67')
  }
 }
 return
 }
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
function spike(x,y){
 sprite(['......kk......','.....krrk.....','.....krwk.....','....krwwrk....','....krwrrk....','...krwwrrdk...','...krwrrrdk...','..krwwrrrrdk..','..krwrrrrrdk..','.krwrrrrrdddk.','.krrrrrrddddk.','kddddddddddddk','kkkkkkkkkkkkkk'],{k:ink,r:'#ff4751',w:'#fff8cf',d:'#ae2749'},x-7,y-13)
}

function sawBlade(x,y){
 x=round(x);y=round(y);
 for(let i=0;i<8;i++){
  const a=T*5+i*pi/4,dx=round(8*Math.cos(a)),dy=round(8*sin(a));
  rect(x+dx-2,y+dy-2,5,5,ink);rect(x+dx-1,y+dy-1,3,3,'#f5f6ff')
 }
 oval(x,y,9,9,ink);oval(x,y,8,8,'#cfdafa');oval(x,y,6,6,'#ae2453');
 oval(x,y,4,4,'#fe4a46');rect(x-2,y-2,3,2,'#ffdeb1')
}
function pickup(kind,x,y){
 const gem=kind==='gem';
 const rows=gem?['....kkk....','...kpwppk..','..kpwwppk..','.kpwwpgppk.','kpwwgpggppk','kpppgggggbk','.kgggggbbk.','..kgggbbk..','...kgbbk...','....kbk....','.....k.....']:
 ['.....k.....','...kkwkk...','.kkwwwwwkk.','kwcccccccwk','kwccwwwccwk','kwcccwcccwk','kwcccwcccwk','.kwcccccwk.','.kbwcccwbk.','..kbwwwbk..','...kbbbk...','....kkk....'];
 sprite(rows,{k:ink,w:'#ffffff',p:'#ffb8fa',g:'#ff3b99',b:gem?'#981e93':'#4567ed',c:'#28d4fc'},x-5,y-6);
 star(x+6,y-6,1,'#fff5bd')
}

// All suspended obstacles share a cyan down marker. Ground hazards use red.
function drawTrap(h,x,y){
 c.save();c.translate(round(x),round(y));
 const red='#fb365a',gold='#ffcc35',steel='#aebddd',cyan='#5df5ff',white='#fff9db';
 const flash=sin(T*12)>0?white:red;
 function bar(x,y,w,height,col){
  box(x,y,w,height,2,ink);box(x+2,y+2,w-4,height-4,1,col);
  rect(x+3,y+2,w-6,1,white)
 }
 function stripes(y){
  bar(-17,y,34,10,gold);
  for(let i=-11;i<=13;i+=7)stroke(i,y+3,i-3,y+7,3,ink)
 }
 function eyes(y){
  box(-8,y,16,6,1,ink);
  for(const i of [-5,2])rect(i,y+2,3,2,flash)
 }
 switch(h.kind){
  case 'spike':spike(0,-1);break;
  case 'twins':spike(-7,-1);spike(7,-1);break;
  case 'saw':sawBlade(0,-10);break;
  case 'crate':
   bar(-11,-21,22,21,'#ac442e');
   for(const d of [-1,1])stroke(-7*d,-17,7*d,-4,3,gold);
   for(const i of [-7,7]){rect(i-1,-18,2,2,white);rect(i-1,-5,2,2,white)}
   break;
  case 'roller':
   oval(0,-10,10,10,ink);oval(0,-10,8,8,red);
   for(let i=0;i<4;i++){
    const a=T*5+pi*i/2;
    stroke(3*Math.cos(a),-10+3*sin(a),7*Math.cos(a),-10+7*sin(a),3,gold)
   }
   oval(0,-10,4,4,ink);oval(0,-10,2,2,steel);break;
  case 'bot':
   for(const i of [-1,1]){oval(i*7,-4,4,4,ink);oval(i*7,-4,2,2,steel)}
   rect(-1,-24,2,6,ink);box(-2,-25,5,4,1,flash);
   bar(-11,-21,22,16,'#ec4a33');eyes(-17);rect(-4,-9,8,2,gold);break;
  case 'fence':
   for(const x of [-15,10]){bar(x,-18,6,18,steel);rect(x+1,-15,4,4,flash)}
   for(let j=0;j<2;j++)for(let k=-10;k<10;k+=5){
    const yy=-5-j*6,off=sin(k+T*24)*3;
    stroke(k,yy,k+3,yy+off,3,'#ec1970');stroke(k+3,yy+off,k+5,yy,3,'#ec1970');
    stroke(k,yy,k+3,yy+off,1,white);stroke(k+3,yy+off,k+5,yy,1,white)
   }
   break;
  case 'drone':
   for(const i of [-1,1]){
    bar(i*14-3,-46,7,11,steel);
    const w=round(3+5*Math.abs(sin(T*31)));
    rect(i*14-w,-48,w*2,2,ink);rect(i*14-w,-49,w*2,1,white)
   }
   bar(-13,-45,26,14,'#8762da');eyes(-41);break;
  case 'crusher':
   for(let i=-12;i<=12;i+=8){
    for(let j=0;j<5;j++)rect(i-4+j,-40+j*2,9-2*j,2,ink);
    for(let j=0;j<3;j++)rect(i-2+j,-40+j*2,5-2*j,2,steel)
   }
   stripes(-49);break;
  case 'laser':
   rect(-16,-43,32,12,'#ff297848');
   rect(-15,-40,30,6,red);rect(-15,-38,30,2,white);
   for(const i of [-18,10]){bar(i,-47,8,16,'#745996');rect(i+2,-39,4,4,flash)}
   break;
  case 'rotor':
   rect(-11,-49,22,7,ink);sawBlade(-9,-42);sawBlade(9,-42);break
 }
 if(h.duck){
  box(-10,-65,20,15,3,ink);
  const b=-61+round(sin(T*7));
  for(let k=0;k<2;k++)for(const d of [-1,1])stroke(d*5,b+4*k,0,b+3+4*k,2,k?white:cyan)
 }
 c.restore()
}
