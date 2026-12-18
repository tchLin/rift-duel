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
const {makeFighter,pose}=fighterStudio({T,scene,vec,put,group,texture,glowMap,glow})
 const player=makeFighter(-1),enemies=[],ghosts=[],missiles=[],fx=[]
 let enemy,theta=0,first=true
 const warnMat=new T.MeshBasicMaterial({color:0xff3552,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide})
 const warning=mesh(scene,new T.CircleGeometry(1,64),warnMat,0,.036,0);warning.rotation.x=-pi/2
 const border=ring(scene,'!#ff3858',0,.052,0,1,.014)
 const path=box(scene,warnMat,0,.05,0,2.2,.05,10)
 const meteor=group(scene)
 function rockGeometry(detail){
  const g=new T.IcosahedronGeometry(1,detail),v=g.getAttribute('position')
  const colors=[]
  for(let j=0;j<v.count;j++){
   let x=v.getX(j),y=v.getY(j),z=v.getZ(j)
   const noise=sin(7*x+2*z)*cos(6*y-x)+sin(14*z+9*x-6*y)*.32
   const r=1+.126*noise
   v.setXYZ(j,x*r,y*r,z*r)
   const fracture=Math.pow(Math.max(0,.95-Math.abs(noise+.4)),7)
   colors.push(.1+fracture*3.5,.033+fracture*.7,.019+fracture*.05)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
 }
 const hotRock=rockGeometry(15),rockMat=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,emissive:0x581402})
 mesh(meteor,hotRock,rockMat,0,0,0);glow(meteor,0xff590d,0,0,0,6)
 const corona=group(meteor)
 for(let i=0;i<32;i++){
  const a=tau*i/32
  const j=gem(corona,i%3?'!#ff6116':'!#ffbe4d',1.13*sin(a),.53,1.13*cos(a),.105,.61+sin(9*i)*.44,.118)
  j.rotation.z=sin(i)*.23
 }
 const marker=gem(scene,'!#ffffff',0,3,0,.065,.116,.065)
 const beam=group(scene)
 const beamShell=box(beam,warnMat,0,0,0,1,1,1)
 const beamCore=ball(beam,'!#ffffff',0,0,0,.18,.24,.51)
 const plume=glow(beam,0x23ffc9,0,0,-.45,1.1)
 const swirl=group(scene)
 const shards=new T.InstancedMesh(gemGeo,new T.MeshBasicMaterial({color:0xffaacc}),128)
 const debris=rockGeometry(1),debrisMat=new T.MeshPhongMaterial({color:0x5c555a,flatShading:true})
 const petalsMat=shards.material
 shards.frustumCulled=false
 scene.add(shards)
 const spark=new T.Object3D()
 const singularity=ball(scene,'!#0e0615',0,0,0,.45,.45,.45)
 const gravityRing=ring(scene,'!#ff9351',0,0,0,.47)
 const feathers=[]
 for(let j=0;j<13;j++){
  const bird=group(swirl);feathers.push(bird)
  ball(bird,0x04050a,0,0,0,.077,.078,.19)
  for(let k of [-1,1])gem(bird,0x05060c,k*.215,.052,0,.251,.038,.115)
 }
 function specials(m,w){
  const t=m.time,b=m.b,progress=w?1-w.left/w.total:0
  beam.visible=!!m.beam
  if(beam.visible){
   const ray=m.ray,flame=ray.id==='flame'
   beam.position.set(ray.x+ray.v.x*ray.r/2,1.23,ray.z+ray.v.z*ray.r/2)
   beam.rotation.y=Math.atan2(ray.v.x,ray.v.z)
   beam.scale.set(ray.line*2*m.beam/.32,flame?2.3:1.1,ray.r)
   beamCore.material=mat(ray.id==='oscuro'?'!#060710':flame?'!#fff2a1':'!#bdfff8')
   beamShell.material=mat(flame?'!#f54f14':'!#04ae86')
   beamShell.scale.set(.77,.4,1)
   plume.material.color.set(flame?0xff5500:0x31ffdf)
  }
  swirl.visible=m.id===1&&!!m.fade
  if(swirl.visible){
   swirl.position.set(m.previous.x,0,m.previous.z)
   feathers.forEach((o,i)=>{
    let a=i*2.4+t,d=(.69-m.fade)*(i%4+2)
    o.position.set(d*cos(a),.95+d,d*sin(a));o.rotation.y=-a
    o.children[1].rotation.z=sin(i+t*19);o.children[2].rotation.z=-sin(i+t*19)
   })
  }
  const gravity=w?.id==='nova',flames=w?.id==='fire',flowers=m.id===3
  singularity.visible=gravityRing.visible=gravity
  if(gravity){
   singularity.position.set(w.x,2.9,w.z)
   gravityRing.position.copy(singularity.position);gravityRing.quaternion.copy(cam.quaternion)
  }
  shards.visible=gravity||flames||flowers
  if(!shards.visible)return
  shards.geometry=gravity?debris:gemGeo
  shards.material=gravity?debrisMat:petalsMat
  petalsMat.color.set(flames?0x0a0312:0xff8eba)
  const cx=w?.spot?w.x:b.x,cz=w?.spot?w.z:b.z
  shards.count=flowers?128:50
  for(let i=0;i<shards.count;i++){
   const a=t*(1+i%5*.31)+i*2.4,k=(i*73%109)/109
   let r=(1+k)*(m.phase?2:1),y=1.34+sin(a*2)*.83
   if(flames){r=k*2.4;y=.29; spark.scale.set(.13,.25+.6*progress+.3*sin(a*5),.13)}
   else if(gravity){r=4*(1-progress)+.55+k;y=progress*2.7+k;spark.scale.setScalar(.052+.197*k)}
   else{if(w?.id==='cage')r=w.r*(1-progress*.72);spark.scale.set(.038,.114,.028)}
   spark.position.set(cx+sin(a)*r,y,cz+cos(a)*r)
   spark.rotation.set(flames?0:a,a*2,flames?.17*sin(a):a*4)
   spark.updateMatrix();shards.setMatrixAt(i,spark.matrix)
  }
  shards.instanceMatrix.needsUpdate=true
 }
 function warnings(m){
  const w=m.wind,b=m.b
  specials(m,w)
  marker.visible=w?.id!=='dive'&&!(m.phase&&(m.id===1||m.id===4))
  marker.position.set(b.x,2.97+sin(m.time*4)*.08,b.z)
  marker.material=mat(w?w.red?'!#ff3a52':'!#4cffff':'!#ffffff')
  warning.visible=border.visible=path.visible=meteor.visible=false
  for(const ghost of ghosts)ghost.visible=false
  if(!w)return
  const x=w.spot?w.x:b.x,z=w.spot?w.z:b.z,progress=1-w.left/w.total
  warnMat.color.set(w.red?0xff133a:0x20ccff);warnMat.opacity=.095+progress*.32
  if(w.line){
   path.visible=true;path.position.set(x+w.r*.5*w.v.x,.042,z+w.r*.5*w.v.z);path.rotation.y=Math.atan2(w.v.x,w.v.z)
   path.scale.set(w.line*2,.04,w.r)
  }else if(w.r){
   warning.visible=border.visible=true
   for(let o of [warning,border]){o.position.set(x,.038,z);o.scale.setScalar(w.r)}
   border.material=marker.material;warning.scale.setScalar(w.r*progress)
  }
  if(w.id==='meteor'||w.id==='eclipse'||w.id==='lanza'){
   const spear=w.id==='lanza'
   corona.visible=!spear
   meteor.children[0].material=spear?mat('!#65ffca'):rockMat
   meteor.children[0].geometry=spear?gemGeo:hotRock
   meteor.children[0].rotation.set(spear?0:m.time,m.time*1.2,0)
   meteor.children[1].material.color.set(spear?0x4fffcc:0xff783d)
   meteor.children[0].scale.set(spear?.09:1.24,spear?1.9:1.24,spear?.09:1.24)
   meteor.visible=true;meteor.position.set(x,1+(1-progress)*6,z)
  }
  let count={cage:16,mirror:5,senkei:22,pack:5}[w.id]||0
  for(let j=0;j<count;j++){
   const o=ghosts[j]??=gem(scene,'!#ffffff',0,0,0,.13,.59,.13)
   let a=j*tau/count+m.time*2,r=(w.r||2)*(1-progress*.7)
   o.material=mat('!'+m.cfg.color);o.visible=true;o.position.set(x+sin(a)*r,.85+progress+sin(a*3)*.35,z+cos(a)*r)
   o.rotation.z=w.id==='mirror'?a:0
  }
 }
 const sliceGeo=new T.RingGeometry(.83,1,48,1,-.66,3.14)
 const points=sliceGeo.getAttribute('position')
 for(let i=0;i<49;i++){
  const scale=(1-.19*sin(i/48*pi))/.83
  points.setXYZ(i,points.getX(i)*scale,points.getY(i)*scale,0)
 }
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
   if(slice){
    const model=pos===currentPlayer?player:enemy
    o.rotation.order='YXZ';o.rotation.set(pi*.4,model.base.rotation.y-1.35,.24)
   }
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
 let currentPlayer
 function reset(i){
  if(enemy)enemy.base.visible=false
  const fresh=!enemies[i]
  enemy=enemies[i]??=makeFighter(i);enemy.base.visible=true
  first=true;theta=0;effects(1);resize()
  if(fresh){
   // Prepare hidden release forms and instanced debris before combat starts.
   renderer.compile(scene,cam)
   if(i===0){
    shards.geometry=debris;shards.material=debrisMat
    renderer.compile(scene,cam)
    shards.geometry=gemGeo;shards.material=petalsMat
   }
  }
 }
 function draw(m,dt){
  const {b,p}=m,t=m.time
  currentPlayer=p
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
  const rise=m.wind?.id==='dive'?sin(pi*m.wind.left/m.wind.total):0
  const big=m.phase&&(m.id===1||m.id===4)
  cam.userData.lift=T.MathUtils.damp(first?0:cam.userData.lift,big?.85:0,5,dt)
  const lift=rise+cam.userData.lift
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
