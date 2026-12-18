function createArena(container){
 const T=THREE,pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.06,95)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 container.appendChild(renderer.domElement)
 scene.fog=new T.FogExp2(0x15213d,.029)
 function resize(){
  let w=container.clientWidth,h=container.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,1800/w));renderer.setSize(w,h)
  cam.aspect=w/h;cam.fov=w<h?62:48;cam.updateProjectionMatrix()
 }
 new ResizeObserver(resize).observe(container);resize()
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 function put(parent,o,x=0,y=0,z=0){o.position.set(x,y,z);parent.add(o);return o}
 function group(parent,...args){return put(parent,new T.Group(),...args)}
 const cache=new Map()
 function mat(c){
  if(c.isMaterial)return c
  if(!cache.has(c)){
   let m=typeof c==='string'&&c[0]==='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshPhongMaterial({color:c,shininess:27,specular:0x3a3c50,flatShading:true})
   cache.set(c,m)
  }
  return cache.get(c)
 }
 const boxGeo=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,16,12),gemGeo=new T.OctahedronGeometry()
 function mesh(p,geo,c,x,y,z,a=1,b=1,d=1){
  let m=put(p,new T.Mesh(geo,mat(c)),x,y,z);m.scale.set(a,b,d);return m
 }
 const box=(p,...a)=>mesh(p,boxGeo,...a),ball=(p,...a)=>mesh(p,ballGeo,...a),gem=(p,...a)=>mesh(p,gemGeo,...a)
 function cyl(p,c,x,y,z,r,s,h,n=12){let key=[r,s,h,n].join()
 if(!cache.has(key))cache.set(key,new T.CylinderGeometry(r,s,h,n))
 return mesh(p,cache.get(key),c,x,y,z)}
 function ring(p,c,x,y,z,r,t=.025){
  const key='r'+r+','+t
  if(!cache.has(key))cache.set(key,new T.TorusGeometry(r,t,6,64))
  let m=mesh(p,cache.get(key),c,x,y,z);m.rotation.x=pi/2;return m
 }
 function spike(p,c,start,end,r,base=0){
  const a=vec(...start),b=vec(...end),mid=a.clone().lerp(b,.5)
  let m=cyl(p,c,mid.x,mid.y,mid.z,base,r,a.distanceTo(b),7)
  m.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize());return m
 }
 function texture(n,draw){
  let c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }
 const glowMap=texture(96,(g,w)=>{
  let f=g.createRadialGradient(48,48,0,48,48,48);f.addColorStop(0,'#fff');f.addColorStop(.28,'#ffffff77');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,w,w)
 })
 function glow(p,c,x,y,z,s){
  let m=new T.SpriteMaterial({color:c,map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const o=put(p,new T.Sprite(m),x,y,z);o.scale.setScalar(s);return o
 }
 const floorMap=texture(2048,(g,w)=>{
  g.fillStyle='#0b1120';g.fillRect(0,0,w,w)
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
   let x=i*128+j%2*64,y=j*128
   g.fillStyle='#687184';g.fillRect(x+2,y+2,125,125)
   let v=38+Math.floor(Math.random()*14);g.fillStyle='rgb('+v+','+(v+9)+','+(v+24)+')';g.fillRect(x+3,y+3,124,123)
   for(let t=0;t<120;t++){
    g.fillStyle=Math.random()<.5?'#98a9bf0a':'#06041610';g.fillRect(x+4+Math.random()*117,y+4+Math.random()*119,Math.random()*14,Math.random()*3)
   }
  }
  g.translate(w/2,w/2);g.strokeStyle='#aa8551';g.fillStyle='#c7ac72'
  for(let r of [54,110,285,300,312,692,704,906,932,953]){
   g.beginPath();g.lineWidth=r===300||r===932?7:2;g.arc(0,0,r,0,tau);g.stroke()
  }
  for(let i=0;i<48;i++){
   g.rotate(tau/48);g.fillRect(-2,906,4,24)
   if(i%4===0){
    g.beginPath();g.moveTo(0,96);g.lineTo(22,193);g.lineTo(0,278);g.lineTo(-22,193);g.closePath();g.stroke()
    g.beginPath();g.moveTo(-65,696);g.lineTo(0,645);g.lineTo(65,696);g.stroke()
    g.save();g.translate(0,675);g.rotate(pi/4);g.fillRect(-9,-9,18,18);g.restore()
   }
  }
 })
 floorMap.anisotropy=8
 const floor=mesh(scene,new T.CircleGeometry(13,96),new T.MeshPhongMaterial({map:floorMap,shininess:24,specular:0x282a39}),0,0,0)
 floor.rotation.x=-pi/2
 cyl(scene,0x131520,0,-.55,0,13,13,.99,96)
 scene.add(new T.HemisphereLight(0xdce8ff,0xafa2cb,1.68))
 put(scene,new T.DirectionalLight(0xffe8da,2.25),5,9,4)
 put(scene,new T.DirectionalLight(0x97caff,2.6),-5,3,-6)
 const flash=put(scene,new T.PointLight(0xff4859,0,6))
 const rail=[],ink=0x101324,verm=0x9d1c23,bronze=0xb68a48
 for(let i=0;i<36;i++){
  let a=tau*i/36,p=group(scene,12.65*sin(a),0,12.65*cos(a));p.rotation.y=a;rail.push(p)
  box(p,ink,0,.5,0,.17,1,.18);box(p,bronze,0,.98,0,.21,.06,.22)
  for(let y of [.36,.81])box(p,verm,1.1,y,-.095,2.26,.12,.11).rotation.y=pi/36
  if(i%3===0){
   box(p,ink,0,1.11,0,.56,.15,.56)
   box(p,'!#ff8947',0,1.46,0,.4,.59,.4)
   for(let k of [-1,1])for(let l of [-1,1])box(p,ink,k*.21,1.46,l*.21,.046,.68,.046)
   cyl(p,ink,0,1.87,0,.15,.64,.28,4).rotation.y=pi/4
   gem(p,bronze,0,2.08,0,.09,.18,.09);glow(p,0xff5217,0,1.46,-.32,2.2)
  }
  if(i%9===0){
   let gate=group(scene,16*sin(a),-.7,16*cos(a));gate.rotation.y=a;rail.push(gate)
   for(let k of [-1,1]){
    cyl(gate,verm,k*3,3.6,0,.25,.34,7.3).rotation.z=k*.033
    cyl(gate,ink,k*3.09,.92,0,.39,.42,1.84)
    cyl(gate,bronze,k*3.05,1.9,0,.39,.39,.14)
    box(gate,ink,k*3.9,7.65,0,3,.38,.8).rotation.z=k*.15
    box(gate,verm,k*3.9,7.36,0,3,.21,.62).rotation.z=k*.15
   }
   box(gate,verm,0,5.7,0,8.1,.27,.35);box(gate,verm,0,7.11,0,5,.34,.61);box(gate,ink,0,7.43,0,5,.4,.8)
   box(gate,bronze,0,6.41,0,1.09,1.65,.5);box(gate,ink,0,6.41,-.04,.96,1.54,.54)
   gem(gate,bronze,0,6.4,-.33,.3,.62,.08)
  }
 }
 const embers=new Float32Array(350*3)
 for(let i=0;i<embers.length;i++)embers[i]=Math.random()*32-16
 const embGeo=new T.BufferGeometry();embGeo.setAttribute('position',new T.BufferAttribute(embers,3))
 scene.add(new T.Points(embGeo,new T.PointsMaterial({size:.09,color:0xff7959,map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
 const white=0xf3f5ff,teal=0x03b6bd,orange=0xff5909,black=0x131622,steel=0x58647a
 function character(id){
  const hero=id===-1,oni=id===0,mage=id===1,knight=id===2,ronin=id===3,sun=id===4
  const base=group(scene),body=group(base,0,.9,0),head=group(body,0,.97,0)
  const main=hero?teal:[0x891829,0x602793,0x1b2747,0xeeeeee,0xb16b19][id]
  const trim=hero?white:knight?steel:bronze,hair=oni?white:sun?0xf7c785:mage?0x2d1542:black
  const shine=hero?'!#59fff8':'!'+bosses[id].color
  const shadow=mesh(base,new T.PlaneGeometry(2.7,1.65),new T.MeshBasicMaterial({color:0x000001,map:glowMap,transparent:true,opacity:.94,depthWrite:false}),0,.017,0)
  shadow.rotation.x=-pi/2
  const arms=[],legs=[],fists=[]
  if(hero){
   body.position.y=.61;head.position.y=.75
   ball(body,white,0,.21,0,.34,.35,.3);ball(body,black,0,.16,-.1,.31,.29,.25)
   box(body,teal,0,.26,-.31,.29,.28,.11);box(body,shine,0,.28,-.38,.16,.042,.04)
   ball(body,white,0,-.035,-.34,.145,.145,.145)
   ball(head,teal,0,.04,0,.51,.46,.46)
   ball(head,white,0,-.09,.08,.49,.35,.45);ball(head,black,0,-.02,.23,.475,.322,.35)
   gem(head,teal,0,.31,.33,.36,.24,.22)
   for(let k of [-1,1]){
    ball(head,shine,k*.18,-.02,.56,.062,.13,.032).rotation.z=k*-.27
    for(let [x,r,c] of [[.45,.215,black],[.475,.18,white],[.512,.129,teal],[.55,.078,ink]])ball(head,c,k*x,0,0,.072,r,r)
    const ear=group(head,k*.215,.34,-.12)
    ear.rotation.set(-.64,0,-k*.29)
    gem(ear,black,0,.37,0,.164,.57,.117);gem(ear,white,0,.4,-.01,.15,.56,.125)
    gem(ear,teal,0,.36,-.05,.085,.43,.101)
   }
   cyl(body,orange,0,.5,0,.395,.38,.165,16)
  }else{
   let skin=sun?0x7d3923:0xffc9ab
   cyl(body,main,0,.44,0,mage?.32:.44,.26,.77)
   cyl(body,black,0,.12,0,.334,.365,.21)
   for(let j of [-1,1])cyl(body,trim,0,.11+j*.079,0,.354,.36,.026)
   gem(body,trim,0,.13,.356,.12,.14,.039)
   cyl(body,main,0,-.19,0,.319,mage?.595:.478,mage||ronin?.83:.47,10)
   if(mage||ronin)cyl(body,main,0,-.593,0,.48,.64,.48,12)
   for(let j=0;j<4;j++){
    if(!mage&&!ronin)cyl(body,j%2?main:black,0,.27+j*.132,0,.37+j*.029,.333+j*.025,.139,10)
    else box(body,trim,0,.52,.365,.035,.66,.046).rotation.z=.54
   }
   cyl(body,trim,0,.822,0,.29,.35,.11)
   ball(head,knight?main:skin,0,.12,0,.315,.364,.31)
   if(knight){
    cyl(head,main,0,.155,0,.369,.325,.496,8)
    gem(head,steel,0,-.03,.21,.285,.31,.235)
    gem(head,steel,0,.38,.3,.132,.43,.122)
   }else{
    ball(head,hair,0,.25,-.098,.38,.387,.367)
    for(let j=0;j<13;j++){
     let a=(j-6)*.395
     spike(head,hair,[.22*sin(a),.38,-.19*cos(a)],[.56*sin(a),oni||sun?.42+.36*cos(a):-1.01,-.58*cos(a)-.235],.179)
    }
    for(let k of [-1,1]){
     spike(head,hair,[k*.16,.44,.18],[k*.32,-.21,.27],.14)
     spike(head,hair,[k*.26,.42,.15],[k*.03,.18,.339],.125)
    }
   }
   if(oni||mage)ball(head,main,0,-.057,.17,.304,.218,.216)
   if(sun)gem(head,hair,0,-.108,.185,.283,.296,.214)
   for(let k of [-1,1]){
    box(head,black,k*.13,.12,.289,.21,.069,.07).rotation.z=k*.19
    box(head,shine,k*.134,.119,knight?.415:.329,knight?.32:.142,knight?.049:.035,.04).rotation.z=k*(knight?.4:.19)
    if(oni){
     spike(head,verm,[k*.228,.37,.093],[k*.444,.835,.19],.119)
     spike(head,white,[k*.145,-.1,.33],[k*.201,.08,.416],.041)
    }
    if(knight||sun)spike(head,trim,[k*.234,.32,0],[k*.391,.748,.02],.118)
    if(mage||ronin)gem(head,trim,k*.323,-.05,.149,.06,.22,.065)
   }
   if(sun||mage||ronin){
    ring(head,trim,0,.33,-.18,sun?.65:.39,.028).rotation.x=0
    gem(head,trim,0,.358,.342,.079,.156,.06)
   }
  }
  for(let k of [-1,1]){
   const arm=group(body,k*(hero?.325:.475),hero?.366:.699,0)
   const fore=group(arm,0,hero?-.255:-.413,0),hand=group(fore,0,hero?-.23:-.435,0)
   arms.push({arm,fore,hand});fists.push(hand)
   ball(arm,black,0,-.145,0,.13,.237,.13)
   if(hero)ball(arm,white,0,0,0,.147,.157,.17)
   else for(let j=0;j<3;j++){
    cyl(arm,main,0,.063-j*.121,0,.21,.271,.185,8)
    cyl(arm,trim,0,.01-j*.121,0,.277,.274,.035,8)
   }
   cyl(fore,hero?teal:main,0,hero?-.113:-.193,0,.145,.183,hero?.236:.387,8)
   cyl(fore,trim,0,hero?-.209:-.369,0,.182,.182,.055)
   ball(hand,black,0,-.056,0,hero?.218:.146,hero?.215:.152,hero?.196:.149)
   if(hero)for(let j=0;j<3;j++)box(hand,steel,(j-1)*.115,-.173,.083,.102,.122,.174)
   let thigh=group(body,k*(hero?.177:.202),0,0),shin=group(thigh,0,hero?-.257:-.44,0)
   legs.push({thigh,shin})
   cyl(thigh,black,0,hero?-.12:-.215,0,.153,.129,hero?.253:.44)
   cyl(shin,hero?white:main,0,hero?-.102:-.18,0,.157,.132,hero?.233:.346)
   ball(shin,hero?teal:trim,0,-.03,.094,.139,.134,.102)
   let bootY=hero?-.244:-.346
   ball(shin,black,0,bootY,.092,.192,.136,.281)
   box(shin,hero?teal:trim,0,bootY,.26,.288,.084,.127)
  }
  const scarf=group(body,0,hero?.491:.714,-.27)
  for(let k of [-1,1]){
   if(hero)gem(scarf,orange,k*.17,.03,-.37,.142,.076,k===1?.609:.448).rotation.y=-k*.41
   else gem(scarf,main,k*.174,-.494,-.189,.384,.949,.124).rotation.x=.35
  }
  const weapon=group(fists[0])
  if(!hero){
   cyl(weapon,black,0,0,0,.052,.052,knight?2.6:.78)
   cyl(weapon,trim,0,.342,0,.142,.142,.07)
   if(mage){ball(weapon,shine,0,.653,0,.224,.224,.224);glow(weapon,bosses[id].color,0,.653,0,1.4)}
   else if(sun){
    cyl(weapon,trim,0,.64,0,.073,.073,1.29)
    box(weapon,main,0,1.234,0,.507,.54,.915)
    for(let k of [-1,1])box(weapon,trim,0,1.234,.38*k,.578,.6,.145)
   }else if(knight)gem(weapon,shine,0,1.45,0,.158,.62,.133)
   else{
    box(weapon,white,0,1.013,0,.051,1.335,.13)
    box(weapon,shine,0,1.013,.066,.044,1.34,.024)
    spike(weapon,white,[0,1.67,0],[0,1.888,-.065],.066)
   }
  }
  const aura=group(body,0,.41,-.24),halo=ring(aura,shine,0,.24,-.26,1.16,.018)
  halo.rotation.x=0
  for(let j=0;j<12;j++){
   let a=j*tau/12
   gem(aura,shine,1.16*sin(a),.24+1.16*cos(a),-.26,.054,j%2?.094:.238,.05).rotation.z=-a
  }
  if(knight)for(let k of [-1,1])for(let n=0;n<6;n++)spike(aura,n%2?shine:steel,[k*.23,.37,0],[k*(2.54-n*.205),1.6-n*.48,-.72],.192)
  const shield=ball(base,new T.MeshBasicMaterial({color:0x54eaff,transparent:true,opacity:.16,depthWrite:false}),0,1,0,1.17,1.21,1.17)
  const shieldR=ring(base,'!#9bfaff',0,1,.49,.918,.033);shieldR.rotation.x=0
  return {base,body,head,legs,arms,scarf,weapon,aura,shield,shieldR,hero}

 }
 const player=character(-1),enemies=[],ghosts=[],missiles=[],fx=[]
 let enemy,theta=0,first=true
 function pose(model,f,other,m){
  const {base,body,head,legs,arms,scarf,weapon,aura,shield,shieldR,hero}=model
  const t=m.time,w=hero?null:m.wind,wind=w?1-w.left/w.total:0
  let run=sin(t*14)*f.speed,block=hero&&m.block,roll=hero&&m.dodge>0
  let a=hero&&m.attack||{},frac=a.duration?1-m.lock/a.duration:0,swing=hero?sin(pi*frac):sin(pi*f.swing/.36)
  let jump=w?.id==='dive'?sin(wind*pi)*1.85:0
  base.position.set(f.x,0,f.z)
  let aim=w?.id==='lance'?w.v:axis(f,other)
  base.rotation.y=Math.atan2(aim.x,aim.z)
  base.scale.setScalar(hero?1:1.15+(m.id===4?.12:0)+(m.phase?.11:0))
  body.position.y=(hero?.625:.937)+.023*sin(t*4)+Math.abs(run)*.052+jump-(block?.145:0)
  body.rotation.set(f.stun>0?.46:f.hit>0?-.21:roll?tau*m.dodge/.26:.065+f.speed*.14+swing*.18,hero?swing*(a.side||1)*.79:wind*-.84+swing*1.18,roll?-.32:wind*-.12)
  if(roll)body.position.y+=.46
  head.rotation.y=-body.rotation.y*.6
  head.rotation.x=-.08+sin(t*3)*.035
  scarf.rotation.x=sin(t*7)*.1+f.speed*.34;scarf.rotation.y=.25*sin(t*5)
  for(let i=0;i<2;i++){
   let k=i===0?-1:1,{arm,fore,hand}=arms[i],{thigh,shin}=legs[i]
   let punch=hero&&a&&k===-a.side?swing:0
   thigh.rotation.x=-.22-k*run*.68-(block?.53:0)-swing*.17;thigh.rotation.z=k*.205
   shin.rotation.x=.39+Math.max(0,k*run)*.66+(block?.88:0)
   arm.rotation.z=k*(block?.06:.27)
   arm.rotation.x=block?-1.35:-.37+run*k*.31-punch*1.17
   fore.rotation.x=block?-1.3:-1.09+punch*.93
   hand.scale.setScalar(1+punch*(a.heavy?1:.31))
   if(!hero&&i===0){
    arm.rotation.x=-.51-wind*1.77-swing*.98;arm.rotation.z=-.52-wind*.6
    fore.rotation.x=-.66+swing*.51;weapon.rotation.x=1.4+swing*1.34;weapon.rotation.z=.37
   }
  }
  aura.visible=!hero&&m.phase;aura.rotation.z=m.id===2?0:t*.83
  weapon.visible=!hero&&!m.disarm;weapon.scale.setScalar(m.weak?.52:1)
  shield.visible=hero?block||m.dome>0||roll:m.counter>0
  shieldR.visible=shield.visible
  shield.material.color.set(hero?0x50efff:0xffb631)
 }
 const warnMat=new T.MeshBasicMaterial({color:0xff3552,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide})
 const warning=mesh(scene,new T.CircleGeometry(1,64),warnMat,0,.036,0);warning.rotation.x=-pi/2
 const border=ring(scene,'!#ff3858',0,.052,0,1,.014)
 const path=box(scene,warnMat,0,.05,0,2.2,.05,10)
 const meteor=group(scene)
 ball(meteor,'!#ff812c',0,0,0,1,1,1);glow(meteor,0xff783d,0,0,0,6)
 const marker=gem(scene,'!#ffffff',0,3,0,.092,.188,.092)
 function warnings(m){
  const w=m.wind,b=m.b
  marker.visible=w?.id!=='dive'
  marker.position.set(b.x,3.77+sin(m.time*4)*.08,b.z)
  marker.material=mat(w?w.red?'!#ff3a52':'!#4cffff':'!#ffffff')
  warning.visible=border.visible=path.visible=meteor.visible=false
  for(const ghost of ghosts)ghost.visible=false
  if(!w)return
  const x=w.spot?w.x:b.x,z=w.spot?w.z:b.z,progress=1-w.left/w.total
  warnMat.color.set(w.red?0xff133a:0x20ccff);warnMat.opacity=.095+progress*.32
  if(w.id==='lance'){
   path.visible=true;path.position.set(x+5*w.v.x,.042,z+5*w.v.z);path.rotation.y=Math.atan2(w.v.x,w.v.z)
  }else if(w.r){
   warning.visible=border.visible=true
   for(let o of [warning,border]){o.position.set(x,.038,z);o.scale.setScalar(w.r)}
   border.material=marker.material;warning.scale.setScalar(w.r*progress)
  }
  if(w.id==='meteor'||w.id==='eclipse'){
   meteor.visible=true;meteor.position.set(x,1+(1-progress)*11,z)
  }
  let count={cage:14,mirror:5,nova:6,petals:9}[w.id]||0
  for(let j=0;j<count;j++){
   const o=ghosts[j]??=gem(scene,'!#ffffff',0,0,0,.13,.59,.13)
   let a=j*tau/count+m.time*2,r=(w.r||2)*(1-progress*.7)
   o.material=mat('!'+m.cfg.color);o.visible=true;o.position.set(x+sin(a)*r,.85+progress+sin(a*3)*.35,z+cos(a)*r)
   o.rotation.z=w.id==='petals'?a:0
  }
 }
 const sliceGeo=new T.RingGeometry(.83,1,39,1,-.66,3.14)
 function effect(type,pos,color,radius){
  let burst=type==='burst',slice=type==='slice'
  let material=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
  let objects=[]
  if(burst)for(let j=0;j<16;j++){
   let o=gem(scene,material,pos.x,1.15,pos.z,.039,.039,.225),v=vec(Math.random()-.5,Math.random()-.35,Math.random()-.5).normalize()
   o.quaternion.setFromUnitVectors(vec(0,0,1),v);o.userData.v=v.multiplyScalar(4+Math.random()*7);objects.push(o)
  }
  else{
   let o=slice?mesh(scene,sliceGeo,material,pos.x,1,pos.z):ring(scene,material,pos.x,.09,pos.z,1,.046)
   if(slice){o.rotation.order='YXZ';o.rotation.set(pi*.4,Math.random()*tau,0)}
   objects.push(o)
  }
  flash.position.set(pos.x,1.4,pos.z);flash.color.set(color);flash.intensity=burst?6:12
  fx.push({objects,material,life:1,burst,slice,radius})
 }
 function effects(dt){
  flash.intensity*=Math.exp(-14*dt)
  for(let i=fx.length-1;i>=0;i--){
   let f=fx[i];f.life-=dt*(f.slice?5.5:3.1)
   if(f.life<=0){scene.remove(...f.objects);f.material.dispose();fx.splice(i,1);continue}
   f.material.opacity=f.life
   for(let o of f.objects){
    if(f.burst)o.position.addScaledVector(o.userData.v,dt)
    else{o.scale.setScalar(f.radius*(1-.8*f.life));if(f.slice)o.rotation.y+=dt*12}
   }
  }
 }
 function reset(i){
  if(enemy)enemy.base.visible=false
  enemy=enemies[i]??=character(i);enemy.base.visible=true
  first=true;theta=0;effects(1);resize()
 }
 function draw(m,dt){
  const {b,p}=m,t=m.time
  pose(player,p,b,m);pose(enemy,b,p,m);warnings(m);effects(dt)
  for(let i=0;i<embers.length;i+=3)embers[i+1]=(embers[i+1]+16+dt*(.25+i%5*.22))%32-16
  embGeo.attributes.position.needsUpdate=true
  for(let o of missiles)o.visible=false
  m.shots.forEach((s,i)=>{
   let o=missiles[i]
   if(!o){
    o=missiles[i]=group(scene);ball(o,'!#ffffff',0,0,0,.23,.23,.45);glow(o,0xffffff,0,0,0,2.4)
    ring(o,'!#ffffff',0,0,0,.42).rotation.x=0
   }
   o.visible=true;o.position.set(s.x,1,s.z);o.rotation.y=Math.atan2(s.v.x,s.v.z)
   o.children[1].material.color.set(s.friendly?'#39deff':m.cfg.color);o.scale.setScalar(!s.friendly&&m.weak?.5:1)
  })
  let angle=Math.atan2(p.x-b.x,p.z-b.z),delta=Math.atan2(sin(angle-theta),cos(angle-theta))
  theta+=delta*(first?1:1-Math.exp(-dt*11))
  const lift=m.wind?.id==='dive'?sin(pi*m.wind.left/m.wind.total):0
  const gap=dist(b,p),back=5.1+Math.min(gap*.16,2.1)+lift*3.5,side=cam.aspect<1?1.45:3.5
  cam.position.set(p.x+back*sin(theta)+side*cos(theta),2.58+Math.max(0,4-gap)*.46+lift*1.1,p.z+back*cos(theta)-side*sin(theta))
  let jitter=m.shake*(Math.random()-.5)
  cam.lookAt(p.x+(b.x-p.x)*.62+jitter,1.15+jitter+lift*1.15,p.z+(b.z-p.z)*.62)
  for(let p of rail)p.visible=cam.position.distanceTo(p.position)>5.7
  container.style.backgroundPosition=(50+sin(theta)*28)+'% 46%'
  renderer.render(scene,cam);first=false
 }
 return {reset,draw,effect}
}
