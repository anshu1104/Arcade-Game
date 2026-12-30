'use strict';
// Short pixel strokes keep rotated limbs, handlebars and wheel spokes sharp.
function stroke(x,y,u,v,width,color){
 const length=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
 for(let i=0;i<=length;i++)rect(x+(u-x)*i/length-width/2,y+(v-y)*i/length-width/2,width,width,color)
}
function head(x,y,girl,helmet,color){
 const hair=girl?'#713652':'#51313e';
 if(girl){
  const sway=round(sin(T*10)*2);
  box(x-14,y-4+sway,9,7,2,ink);box(x-13,y-3+sway,7,5,2,hair);
  box(x-16,y+sway,6,6,2,ink);box(x-15,y+sway,4,4,1,hair);rect(x-10,y-4,2,4,'#ffcf31')
 }
 box(x-8,y-8,17,17,4,ink);box(x-7,y-7,15,15,3,hair);
 box(x-4,y-2,13,10,3,ink);box(x-3,y-2,11,9,2,'#f4a066');box(x-2,y-2,10,8,2,'#ffce8b');
 rect(x-6,y+1,4,4, '#f9b179');rect(x-5,y+2,2,1,'#df795b');
 rect(x-2,y-3,2,4,hair);rect(x,y-3,3,2,hair);
 rect(x+3,y+1,2,3,ink);rect(x+4,y+1,1,1,'white');rect(x+5,y+5,2,1,'#8c3f40');
 rect(x,y+4,2,1,'#fc8761');
 if(girl)rect(x+2,y,3,1,ink);
 if(helmet){
  box(x-9,y-10,18,12,4,ink);box(x-8,y-9,16,10,3,color);rect(x-5,y-8,7,2,'#fff2c2');
  box(x-2,y-4,13,8,2,ink);box(x-1,y-3,11,5,1,'#386f9a');rect(x+1,y-3,8,2,'#7defff');rect(x+2,y-3,2,3,'#fff');
  box(x-8,y-3,6,9,2,ink);box(x-7,y-2,4,7,1,color)
 }else{
  box(x-9,y-9,17,8,3,ink);box(x-8,y-8,15,6,2,color);rect(x-5,y-8,6,1,'#fff2b2');
  rect(x-1,y-4,12,3,ink);rect(x,y-4,10,2,color);rect(x+2,y-7,3,3,'#fff9d6')
 }
}
function wheel(x,y,r,color,moving){
 oval(x,y,r,r,ink);oval(x,y,r-2,r-2,color);oval(x,y,r-3,r-3,'#292749');
 for(let i=0;i<3;i++){
  const a=i*2*pi/3+(moving?T*10:0);
  stroke(x,y,x+(r-3)*Math.cos(a),y+(r-3)*sin(a),1,'#a7b4e6')
 }
 oval(x,y,1,1,'white')
}
function bike(n,moving){
 const color=rides[n].color,r=n===2||n===5?8:7;
 if(n===3){
  for(let x of [-12,12]){
   box(x-9,-11,18,9,3,ink);box(x-7,-9,14,5,2,color);rect(x-6,-3,12,1,'#9bfcff');rect(x-3,-2,6,2,'#cfffff');
  }
  if(moving)rect(-26,-8,10,2,'#65ffff')
 }else for(let x of [-12,12])wheel(x,-r-1,r,color,moving);
 stroke(12,-8,7,-21,4,ink);stroke(12,-8,7,-21,2,'#bccae6');
 stroke(-12,-8,0,-10,3,ink);stroke(-12,-8,0,-10,1,'#a3aed3');
 box(-13,-17,23,11,3,ink);box(-12,-16,21,7,2,color);
 box(-12,-19,12,4,1,ink);rect(-10,-18,9,1,'#956091');
 box(1,-20,12,10,2,ink);box(2,-19,10,8,2,color);rect(4,-18,6,2,'#fffacf');
 rect(11,-16,4,4,ink);rect(12,-16,3,3,'#fff899');
 rect(-16,-16,5,3,ink);rect(-16,-15,4,1,'#ff6050');
 if(n===4){
  stroke(-18,-19,-6,-14,5,ink);stroke(-18,-19,-6,-14,3,color);
  stroke(9,-21,20,-14,5,ink);stroke(9,-21,20,-14,3,color);
  rect(15,-16,4,2,'#fffede');stroke(7,-17,4,-13,2,ink);stroke(6,-13,3,-10,2,ink)
 }
 if(n===5){
  for(const side of [-1,1]){
   box(side*13-7,-20,15,7,2,ink);rect(side*13-5,-19,11,2,color);
   rect(side*13-4,-16,9,1,'#65faff')
  }
  box(-4,-14,10,8,2,ink);rect(-2,-13,6,3,'#8e54d8')
 }
 if(n===6){
  for(let i=0;i<2;i++){
   const y=-11-i*5;
   box(-21,y-2,13,5,1,ink);rect(-20,y-1,9,2,'#c6cffe');
   if(moving){const l=9+round(3*sin(T*28+i));rect(-21-l,y-1,l,3,'#ff722d');rect(-21-l/2,y,l/2,1,'#fff8af')}
  }
  stroke(8,-21,17,-14,6,ink);stroke(8,-21,17,-14,4,color);
  rect(10,-17,7,2,'#fffebe');rect(1,-14,7,2,'#ffe33d')
 }
 if(n===2){rect(10,-19,10,2,ink);rect(10,-19,9,1,color);rect(-19,-17,7,2,color)}
 if(n===3){stroke(-11,-14,-20,-21,4,ink);stroke(-11,-14,-20,-21,2,color)}
}
function slidingRider(who,ride,color,accent,remaining){
 // Boots forward on foot, elbows in and helmet over the tank on a bike.
 const settle=Math.min(1,(slideDuration-remaining)*14,remaining*14);
 const hip=ride?-8:-3,seat=ride?-16:-6;
 const hx=ride?8:-10,hy=(ride?-19:-16)-round((1-settle)*4);
 const line=(x,y,u,v,col)=>{stroke(x,y,u,v,7,ink);stroke(x,y,u,v,4,col)};
 if(ride)bike(ride,true);
 for(let j=0;j<4;j++){
  const d=(T*54+j*5)%17;
  rect(-15-d,-2-j%2*2,4,1,j%2?'#ffcf39':'#fffadd')
 }
 for(let i=0;i<13;i++)rect(hx-8-i,hy+6+sin(i*.4+T*16),2,3,'#ffcb29');
 for(let j=0;j<(ride?1:2);j++){
  const boot=ride?3:10+7*j,knee=ride?1:4+6*j;
  line(hip,seat,knee,ride?-13:-10+j*4,'#474582');
  line(knee,ride?-13:-10+j*4,boot,ride?-6:-3,'#474582');
  box(boot-3,ride?-8:-6,9,6,1,ink);rect(boot-2,ride?-7:-5,6,3,color);
  rect(boot-2,ride?-4:-2,6,1,'white')
 }
 line(hip,seat,hx,hy+5,accent);line(hip,seat-3,hx,hy+2,color);
 line(hx-2,hy+7,ride?10:-17,ride?-17:-4,who?'#8856ec':'#369aff');
 head(hx,hy,who,ride,color)
}
function person(x,y,who,ride,moving,air,v=0,stuntAngle=0,slideTime=0){
 c.save();c.translate(round(x),round(y));
 if(stuntAngle){c.translate(0,ride?-22:-17);c.rotate(stuntAngle);c.translate(0,ride?22:17)}
 const color=who?'#f43e83':'#ff5232',accent=who?'#af2a7a':'#cc302c';
 if(slideTime>0&&!air){slidingRider(who,ride,color,accent,slideTime);c.restore();return}
 const body=ride?-18:-12,phase=moving?sin(T*17):0;
 if(ride){c.rotate(air?Math.max(-.28,Math.min(.24,v*.0013)):0);bike(ride,moving)}
 const bob=body+(air?0:round(moving?-Math.abs(phase)*2:sin(T*3)));
 const hip=ride?-5:0;
 function limb(a,b,d,e,f,g,tone){
  for(const [w,col] of [[6,ink],[4,tone]]){
   stroke(a,b,d,e,w,col);stroke(d,e,f,g,w,col)
  }
 }
 for(let side of [-1,1]){
  if(ride&&side<0)continue;
  let dx=ride?2:air?side*6:side*(moving?phase*7:3),dy=ride?-7:air?(side===1?-7:-4):moving?-3-Math.max(0,-side*phase)*4:-3;
  limb(hip,bob,ride?3:dx*.57+1,ride?-14:bob+4,dx,dy,'#424581');
  box(dx-3,dy-2,9,5,1,ink);rect(dx-2,dy-1,7,2,color);rect(dx-2,dy+1,7,1,'#fff')
 }
 const lean=ride?4:moving?2:0;
 for(let i=0;i<13;i++){
  const yy=bob-9+sin(T*11+i*.4)*1.3;
  rect(hip-3-i,yy-1,2,5,ink);rect(hip-3-i,yy,2,3,'#ffca32')
 }
 limb(hip,bob-1,hip+lean,bob-6,hip+lean,bob-9,color);
 box(hip-5,bob-9,11,10,2,ink);box(hip-4,bob-8,9,8,1,accent);rect(hip-1,bob-8,6,7,color);
 const hand=ride?8:air?7:moving?-phase*7:-5;
 limb(hip-2,bob-7,ride?3:hand*.65-3,bob-2,hand,ride?-20:bob-4,who?'#6858df':'#3488ef');
 box(hand-2,ride?-22:bob-6,5,5,1,ink);rect(hand-1,ride?-21:bob-5,3,3,'#ffbb73');
 rect(hip-5,bob-10,11,3,'#ffdb3b');
 head(hip+lean+1,bob-17,who,ride,color);
 c.restore()
}
