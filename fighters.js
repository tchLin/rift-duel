/* Joint hierarchies use +Z as forward. Smooth ring profiles are drawn from
   the foot of a section upward, with separate center offsets for cloth folds. */
function fighterStudio({T,scene,vec,put,group,texture,glowMap,glow}){
 const {sin,cos,PI}=Math,TAU=2*PI
 const white=0xf7f9ff,black=0x0b0b15,navy=0x171927,blue=0x0097dc,red=0xe41926,skin=0xffc5a1
 const sphere=new T.SphereGeometry(1,32,20),materials=new Map()
 const rim=new T.MeshBasicMaterial({color:0x080b17,side:T.BackSide})
 function material(color){
  if(color.isMaterial)return color
  if(!materials.has(color)){
   const m=new T.MeshPhongMaterial({color,shininess:16,specular:0x16161d})
   m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float edgeLight = 1.0 - max(0.0, dot(normal,normalize(vViewPosition)));
     float lit = dot(normal, normalize(vec3(-0.45,0.8,0.4)));
     float cel = .76 + .23*smoothstep(-.09,-.035,lit) + .12*smoothstep(.65,.69,lit);
     outgoingLight = mix(outgoingLight, diffuseColor.rgb*1.18, .46)*cel
       + vec3(.19,.25,.43)*pow(edgeLight,4.0)*max(0.0,normal.y+.24);
     #include <opaque_fragment>`)
   }
   materials.set(color,m)
  }
  return materials.get(color)
 }
 function shape(p,g,c,x=0,y=0,z=0,edge=0){
  const o=put(p,new T.Mesh(g,material(c)),x,y,z)
  if(edge)put(o,new T.Mesh(g,rim)).scale.setScalar(1+edge)
  return o
 }
 function orb(p,c,x,y,z,rx,ry=rx,rz=rx,edge=0){
  const o=shape(p,sphere,c,x,y,z,edge)
  o.scale.set(rx,ry,rz);return o
 }
 function loft(p,c,rows,n=24,fold=0){
  const v=[],ix=[],uv=[]
  for(let j=0;j<rows.length;j++){
   const [y,rx,rz=rx,z=0,x=0]=rows[j]
   for(let i=0;i<=n;i++){
    let a=i*TAU/n-PI,m=1+fold*sin(a*8+j*.16),k=j*(n+1)+i
    v.push(x+rx*sin(a)*m,y,z+rz*cos(a)*m);uv.push(i/n,j/(rows.length-1))
    if(j&&i)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ix);geo.computeVertexNormals()
  return shape(p,geo,c)
 }
 function line(p,c,r,...pts){
  const path=new T.CatmullRomCurve3(pts.map(q=>vec(...q)))
  return shape(p,new T.TubeGeometry(path,Math.max(6,pts.length*4),r,7,false),c)
 }
 function point(p,c,from,to,r=.08,bend=0){
  const a=vec(...from),b=vec(...to),mid=a.clone().lerp(b,.57);mid.x+=bend
  return loft(p,c,[[a.y,r,r,a.z,a.x],[mid.y,r*.68,r*.66,mid.z,mid.x],[b.y,.002,.002,b.z,b.x]].sort((x,y)=>x[0]-y[0]),10)
 }
 function luminous(color,opacity=1){
  return new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
 }
 function floorShadow(p){
  const s=shape(p,new T.PlaneGeometry(2.9,1.97),new T.MeshBasicMaterial({map:glowMap,color:0x000000,transparent:true,opacity:.96,depthWrite:false}),0,.02,0)
  s.rotation.x=-PI/2
 }
 function shield(p){
  return orb(p,luminous(0x72eaff,.16),0,1.13,0,1.04,1.21,1.04)
 }
 function doraemon(){
  const base=group(scene),body=group(base,0,.58,0),head=group(body,0,.76,0),arms=[],feet=[]
  floorShadow(base)
  orb(body,blue,0,.016,0,.42,.452,.365,.022)
  orb(body,white,0,.024,.213,.345,.349,.185,.017)
  const pocket=[]
  for(let i=0;i<=16;i++){let a=PI*i/16;pocket.push([.237*cos(a),.028-.188*sin(a),.362+.014*sin(a)])}
  line(body,black,.009,...pocket);line(body,black,.009,[-.235,.028,.362],[0,.028,.408],[.235,.028,.362])
  orb(body,red,0,.314,0,.452,.094,.397,.029)
  orb(body,0xffce12,0,.232,.404,.104,.104,.104,.055)
  orb(body,0xffed55,0,.253,.407,.116,.019,.111,.04)
  orb(body,black,0,.213,.507,.023)
  line(body,black,.009,[0,.211,.503],[0,.136,.463])
  orb(body,red,0,-.128,-.389,.083,.083,.083,.04)
  orb(head,blue,0,0,0,.638,.616,.583,.019)
  orb(head,white,0,-.082,.149,.575,.505,.478,.012)
  for(let k of [-1,1]){
   const eye=orb(head,white,k*.129,.219,.538,.133,.18,.089,.053);eye.rotation.z=k*.09
   orb(head,black,k*.069,.192,.619,.042,.064,.023)
   orb(head,white,k*.066,.202,.64,.016,.024,.012)
   for(let i=-1;i<2;i++)line(head,black,.008,[k*.168,-.071+i*.053,.609],[k*.33,-.075+i*.098,.548],[k*.51,-.078+i*.147,.401])
   const arm=group(body,k*.328,.176,0)
   orb(arm,blue,0,-.197,0,.145,.299,.151,.024)
   const hand=group(arm,0,-.457,0)
   orb(hand,white,0,0,0,.17,.169,.169,.037)
   arms.push({arm,hand})
   let foot=group(body,k*.202,-.457,.074)
   orb(foot,white,0,0,0,.208,.132,.308,.03);feet.push(foot)
  }
  orb(head,red,0,.083,.63,.09,.09,.088,.046)
  orb(head,white,-.028,.119,.71,.024)
  const smile=[]
  for(let i=-12;i<=12;i++){
   let x=i/30,y=-.289+x*x*1.04
   smile.push([x,y,.155+.48*Math.sqrt(1-(x/.575)**2-((y+.082)/.506)**2)])
  }
  line(head,black,.01,...smile)
  line(head,black,.009,[0,.06,.643],[0,-.098,.636],[0,-.284,.599])
  const cannon=group(arms[0].hand)
  loft(cannon,0x6297b4,[[-.71,.225],[-.65,.231],[-.55,.215],[-.519,.19],[.08,.19],[.14,.15]])
  orb(cannon,black,0,-.71,0,.197,.015,.197)
  return {base,body,head,arms,feet,cannon,shield:shield(base),id:-1}
 }
 function playerPose(o,p,b,m){
  const t=m.time,step=sin(t*16)*p.speed,roll=m.dodge/.26,a=m.attack
  const amount=a?1-m.lock/a.duration:0,heavy=!!a?.heavy
  const swing=sin(PI*Math.pow(amount,heavy?.98:.75)),side=a?.side||1
  const guard=m.block?1:0,hammer=heavy?swing:0
  o.base.position.set(p.x,0,p.z)
  let v=axis(p,b)
  // Start facing the camera, turning to the opponent as soon as an action starts.
  if(t<.09)o.turn=0
  o.turn=Math.min(1,Math.max(o.turn||0,(t-.35)*1.6,p.speed||m.lock||roll||m.cast||guard?1:0))
  let turn=o.turn*o.turn*(3-2*o.turn)
  o.base.rotation.y=Math.atan2(v.x,v.z)+3.56*(1-turn)
  o.body.position.set(0,.584+.066*Math.abs(step)+.36*sin(roll*PI)+hammer*.116-guard*.081,.262*swing)
  o.body.rotation.set(.145*p.speed+.1*guard+roll*TAU-p.hit,side*swing*.89,.08*step-.125*swing*side)
  o.head.rotation.set(-p.speed*.06+.038*sin(3*t),-side*swing*.67,-step*.046)
  for(let i=0;i<2;i++){
   let k=i?1:-1,{arm,hand}=o.arms[i],power=-k===side?swing:0
   arm.rotation.set(-.42+k*step*.64-power*(1.33+hammer*.36)-guard*1.43,0,k*(.29+.21*power-.44*guard))
   arm.scale.y=1+power*.69
   hand.scale.setScalar((1+power*(heavy?1.1:.32))/(arm.scale.y**.28))
   o.feet[i].position.set(.207*k,-.457+.16*Math.max(0,step*k),.065+step*k*.234)
   o.feet[i].rotation.x=step*k*.51
  }
  o.cannon.visible=m.cast>0
  if(o.cannon.visible)o.arms[0].arm.rotation.set(-1.53,0,-.2)
  o.shield.visible=!!(guard||m.dome||roll)
 }
 const cloudTexture=texture(128,g=>{
  g.beginPath();g.moveTo(8,78);g.bezierCurveTo(11,63,16,57,29,58);g.bezierCurveTo(26,25,65,13,83,38)
  g.bezierCurveTo(120,33,131,83,107,89);g.bezierCurveTo(101,108,72,108,62,97)
  g.bezierCurveTo(45,113,22,103,8,80);g.lineTo(1,89);g.closePath();g.fillStyle='#bd1224';g.fill()
  g.lineWidth=5;g.strokeStyle='white';g.stroke()
 })
 const cloudMat=new T.MeshBasicMaterial({map:cloudTexture,transparent:true,alphaTest:.3})
 const fabric=material(0x141523)
 function cloak(p){
  loft(p,fabric,[[-.87,.01],[-.86,.51,.417,-.04],[-.41,.461,.326],[-.09,.34,.248],[.25,.318,.23],[.63,.421,.275],[.77,.382,.222],[.87,.25,.227],[1.05,.359,.312],[1.077,.342,.30]],32,.023)
  line(p,0xd1192b,.013,[-.05,-.85,.391],[-.01,-.4,.334],[.008,.1,.245],[.016,.64,.29],[.023,.82,.242],[.1,1.046,.319])
  for(let [x,y,z,w,a] of [[-.096,.362,.268,.366,-.23],[.211,-.352,.277,.392,.42],[0,-.068,-.296,.485,PI]]){
   let m=shape(p,new T.PlaneGeometry(w,w),cloudMat,x,y,z)
   m.rotation.y=a;m.rotation.x=y<0?.18:0
  }
 }
 function face(id,path){
  const img=texture(384,(g,n)=>{
   g.fillStyle=id===2?'#fafafa':'#ffcaa8';g.fillRect(0,0,n,n)
   function draw(c,width,...points){
    g.lineWidth=width;g.strokeStyle=c;g.beginPath()
    for(let v of points)g.lineTo(...v);g.stroke()
   }
   function ellipse(c,x,y,w,h){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
   for(let k of [-1,1]){
    const x=192+k*86
    ellipse('#fff',x,176,54,21)
    ellipse('#13111a',x,176,26,26);ellipse(['#aa86da','#f12433','#17bd8a','#636181','#ec2429'][id],x,176,21,21)
    if(id===0)for(let r of [17,11]){g.beginPath();g.arc(x,176,r,0,TAU);g.lineWidth=2;g.strokeStyle='#16151e';g.stroke()}
    ellipse('#080916',x,176,8,10);ellipse('#ffffff',x-5,168,4,4)
    draw('#1a131e',10,[x-k*52,183],[x+k*48,152],[x+k*63,148])
    draw('#231727',11,[x-k*50,144],[x+k*43,110])
    if(id===2)draw('#035344',13,[x,197],[x+k*25,326])
    if(id===1)draw('#784743',4,[x-k*32,197],[x+k*22,266])
    if(id===0)for(let j=0;j<3;j++)ellipse('#2a2431',192+k*22,204+18*j,7,7)
    if(id===4)draw('#693d37',3,[x+k*36,219],[x,245],[x+23,279],[x,301])
   }
   draw('#5a3431',5,[192,216],[183,255],[198,259])
   draw('#451f24',5,[158,300],[191,296],[224,300])
  })
  let geo=new T.SphereGeometry(1,32,28,PI*.1,PI*.8,.28,2.53)
  return new T.Mesh(geo,new T.MeshLambertMaterial({map:img,side:T.DoubleSide}))

 }
 function headDetails(head,id,path){
  const hair=id===0?0xef5916:0x0c0c16
  const skinMat=id===2?white:skin
  orb(head,skinMat,0,0,0,.224,.284,.219)
  const features=put(head,face(id,path),0,-.011,.003)
  features.scale.set(.229,.281,.225)
  const cap=orb(head,hair,0,.105,-.086,.262,.253,.236)
  if(path===2)cap.visible=false
  if(id===0||id===1){
   loft(head,black,[[.095,.249,.231],[.182,.265,.252],[.231,.245,.219]])
   let plate=orb(head,0x9a9faf,0,.158,.212,.196,.071,.051)
   line(head,black,.006,[-.156,.155,.245],[0,.155,.269],[.156,.155,.245])
   if(!id)for(let j=-1;j<=2;j++)line(head,black,.006,[j*.042-.021,.132,.268],[j*.042-.021,.188,.264])
   else line(head,black,.007,[-.052,.181,.269],[-.036,.135,.269],[.013,.136,.269],[.023,.173,.269],[-.015,.159,.269],[.054,.203,.269])
  }
  if(id===0&&path!==2){
   for(let i=0;i<15;i++){
    let a=i*2.4,h=.21+(i%4)*.049
    point(head,hair,[.127*sin(a),.205,.108*cos(a)],[h*sin(a),.31+.14*(i%3)/2,h*cos(a)],.087)
   }
   if(path===1||path===4)for(let k of [-1,1])point(head,hair,[k*.16,.17,-.09],[k*.37,-.73,-.389],.153,k*.076)
   if(path===4)orb(head,hair,0,.376,-.15,.148)
   if(path===3)for(let k of [-1,1])point(head,hair,[k*.17,.17,.09],[k*.16,-.061,.25],.091)
  }
  if(id===1||id===2||id===3||id===4){
   for(let i=-6;i<=6;i++){
    let a=i*.265,long=id===4||id===3,extent=(long?.86:.36)+.07*cos(i)
    point(head,hair,[.143*sin(a),.172,-.135*cos(a)],[.338*sin(a),-extent,-.417*cos(a)-.108],.12,.066*sin(a))
   }
   for(let k of [-1,1]){
    point(head,hair,[k*.094,.296,.075],[k*.241,-.286,.136],.094,k*.061)
    point(head,hair,[k*.046,.267,.134],[k*.22,id===2?-.097:.021,.171],.079)
   }
   if(id===2||id===4)point(head,hair,[.025,.253,.138],[-.09,-.14,.246],.091)
   if(id===4){
    for(let i=-4;i<=4;i++){
     let k=i<0?-1:1
     point(head,hair,[.115*k,.165,-.138],[k*(.56-.1*Math.abs(i)),.45-.26*Math.abs(i),-.37],.163,k*.081)
    }
    point(head,hair,[-.112,.22,.155],[-.159,-.276,.136],.129,-.047)
   }
   if(id===3){
    for(let i=0;i<3;i++)line(head,0xe3fff0,.032,[.012+i*.061,.225,.188],[.011+i*.065,.332,.016],[.004+i*.055,.31,-.153])
    line(head,white,.034,[-.226,.129,.147],[-.255,.104,.014],[-.208,.094,-.174])
   }
  }
 }
 function wing(p,k){
  const w=group(p,k*.125,.68,-.15)
  const s=new T.Shape()
  s.moveTo(0,0);s.bezierCurveTo(.65,.47,1.27,1.58,2.02,1.74)
  s.bezierCurveTo(1.72,1.42,2.6,.75,2.74,-.76)
  s.quadraticCurveTo(2.09,.03,1.72,-.92)
  s.quadraticCurveTo(1.21,-.35,.93,-.75);s.quadraticCurveTo(.53,-.58,0,-.31);s.closePath()
  shape(w,new T.ExtrudeGeometry(s,{depth:.043,bevelEnabled:false,curveSegments:14}),0x090910)
  for(let tip of [[2.72,-.69,.055],[1.72,-.87,.055],[.93,-.72,.055]]){
   line(w,0x272331,.026,[0,0,0],[1.6,1.18,.05],[1.99,1.735,.05],tip)
  }
  w.scale.x=k
  return w
 }
 function guardian(p,id){
  const root=group(p,0,0,-.78),color=id===1?0xff481a:0x367bff
  const mat=luminous(color,.29),edge=luminous(color,.78),eyes=luminous(0xffdc63)
  const upper=group(root,0,1.32,0)
  loft(upper,mat,[[0,1.06,.62],[.85,1,.58],[1.85,1.45,.75],[2.32,.7,.46],[2.4,.43,.32]])
  for(let i=0;i<5;i++){
   let h=.22+i*.33
   line(upper,edge,.052,[-1.13,h+.25,0],[-.89,h,.44],[0,h-.12,.68],[.89,h,.44],[1.13,h+.25,0])
  }
  orb(upper,mat,0,2.7,0,.6,.6,.521)
  for(let k of [-1,1]){
   orb(upper,edge,k*.198,2.575,.493,.283,.089,.051).rotation.z=k*.36
   orb(upper,eyes,k*.194,2.579,.53,.146,.044,.048).rotation.z=k*.36
   point(upper,edge,[k*.351,2.834,0],[k*.89,3.65,.041],.21)
   point(upper,mat,[k*.381,2.68,.066],[k*.55,1.92,.121],.19)
   const arm=group(upper,k*1.2,1.91,0)
   orb(arm,mat,k*.22,-.47,.07,.422,.94,.482).rotation.z=k*.4
   orb(arm,mat,k*.41,-.94,.57,.382,.367,.929)
   orb(arm,edge,k*.41,-.95,1.38,.34)
   if(k===-1){
    const blade=group(arm,k*.41,-.95,1.38)
    point(blade,edge,[0,0,0],[-.61,3.55,.61],.193)
    root.blade=blade
   }else if(id===1)orb(arm,edge,.33,-.91,1.51,.861,1.08,.163)
  }
  return root
 }
 function ninja(id,path=0){
  const base=group(scene),body=group(base,0,1.02,0),head=group(body,0,1.177,0),arms=[],legs=[],wings=[]
  const coat=id<2,arr=id===2,by=id===3,mad=id===4,cloth=arr?white:navy,trim=0x852b29
  floorShadow(base)
  headDetails(head,id,path)
  orb(body,arr?white:skin,0,.88,0,.134,.274,.132)
  const top=group(body),bottom=group(body),released=group(body)
  if(coat)cloak(top)
  else{
   loft(top,cloth,[[-.24,.34,.273],[0,.246,.2],[.3,.26,.2],[.598,.361,.231],[.766,.35,.174],[.84,.143,.151]],28,.028)
   loft(top,black,[[.019,.319,.246],[.13,.303,.227]])
  }
  if(arr){
   loft(top,white,[[.702,.26,.236],[.897,.245,.201],[1.001,.291,.221]])
   line(top,black,.021,[0,-.2,.269],[0,.21,.211],[0,.64,.232],[0,.989,.22])
   orb(top,white,.21,1.308,.021,.116,.238,.234)
   point(top,white,[.213,1.407,0],[.578,1.798,.042],.091)
   loft(bottom,white,[[-.74,.53,.388],[-.433,.443,.292],[.119,.267,.18]],32,.043)
   loft(released,white,[[-.23,.297,.213],[.224,.222,.18],[.612,.367,.264],[.784,.369,.201],[.825,.14,.14]])
   orb(released,black,0,.611,.258,.121,.121,.027)
   point(released,black,[0,.52,.251],[0,-.19,.19],.055)
   line(released,black,.041,[0,.012,-.13],[.58,-.426,-.499],[1.061,-.752,-.686],[1.52,.16,-.912])
   for(let k of [-1,1]){
    const w=wing(body,k);wings.push(w)
    line(w.horn=group(head),white,.046,[k*.169,.186,.025],[k*.354,.35,.04],[k*.569,.771,.081])
   }
  }
  if(by){
   for(let k of [-1,1]){
    let side=group(body);side.rotation.y=k*-.2
    loft(side,white,[[-.867,.13,.331,-.178,.44*k],[-.58,.114,.411,-.111,.392*k],[.065,.092,.31,-.036,.287*k],[.732,.149,.257,0,.301*k],[.83,.071,.17,0,.168*k]])
    line(body,white,.043,[k*.172,.79,.182],[-k*.041,.448,.224])
   }
   loft(body,white,[[.738,.329,.233],[.851,.31,.25],[.946,.281,.23]])
   line(body,white,.071,[0,.81,-.15],[-.448,.801,-.409],[-.68,.582,-.761],[-1.077,.533,-.986])
  }
  if(mad){
   for(let j=0;j<4;j++)loft(body,trim,[[.109+j*.169,.39,.254],[.24+j*.169,.368,.249],[.285+j*.169,.353,.23]],16)
   for(let k of [-1,1]){
    for(let j=0;j<3;j++){
     let plate=loft(body,trim,[[-.201,.218,.147],[.012,.195,.101]],12)
     plate.position.set(k*(.28+.073*j),.148-.16*j,.145)
     plate.rotation.z=k*.393
    }
   }
  }
  for(let k of [-1,1]){
   const leg=group(body,k*.156,-.031,0),knee=group(leg,0,-.452,0)
   loft(leg,by?black:cloth,[[-.54,.122],[-.267,.148],[-.012,.169]])
   loft(knee,by?black:mad?0xe0d1be:cloth,[[-.445,.067],[-.337,.078],[-.198,.112],[.016,.121]])
   if(by)loft(leg,black,[[-.851,.248,.273],[-.16,.201,.207],[.05,.131,.154]],24,.05)
   orb(knee,by?white:black,0,-.423,.055,.117,.096,.214)
   legs.push({leg,knee})
   let arm=group(body,k*.34,.701,0),elbow=group(arm,0,-.398,0),hand=group(elbow,0,-.426,0)
   const sleeve=by?white:coat?fabric:cloth
   loft(arm,sleeve,[[-.51,.153],[-.371,.155],[-.036,.166],[.074,.134],[.121,.024]])
   loft(elbow,sleeve,[[-.398,coat||by?.207:.106],[-.27,.155],[-.031,.145],[.071,.114]])
   orb(hand,arr?white:skin,0,-.035,0,.084,.139,.092)
   if(mad)for(let j=0;j<3;j++)loft(arm,trim,[[.015-j*.127,.243,.276],[.166-j*.127,.186,.194]],12)
   arms.push({arm,elbow,hand})
  }
  const weapon=group(arms[0].hand)
  if(by||arr){
   line(weapon,black,.027,[0,-.251,0],[0,.22,0])
   orb(weapon,0xcdab68,0,.18,0,.096,.021,.096)
   line(weapon,arr?luminous(0x3dffcd):white,.037,[0,.17,0],[0,.97,0],[0,1.599,-.104])
  }else if(mad){
   line(weapon,black,.037,[0,-.351,0],[0,1.63,0])
   for(let j of [.77,1.276]){
    orb(weapon,0xceb6a1,0,j,0,.367,.425,.061,.04)
    for(let k of [-1,1])orb(weapon,black,k*.132,j,.061,.043)
   }
  }else line(weapon,black,.026,[0,-.158,0],[0,id===0?.92:.35,0])
  const spirit=(id===1||mad)?guardian(base,id):null
  const paths=id===0&&!path?[1,2,3,4,5].map(n=>ninja(0,n)):[]
  for(let q of paths)base.add(q.base)
  return {base,body,arms,legs,head,shield:shield(base),id,weapon,spirit,wings,top,bottom,released,paths}
 }
 function pose(o,f,target,m){
  if(o.id===-1){playerPose(o,f,target,m);return}
  const {base,body,head,arms,legs,id,weapon,shield,spirit,paths}=o
  const time=m.time,w=m.wind,ratio=w?1-w.left/w.total:0
  const release=1-f.swing/.36
  const wind=w?ratio*ratio*(3-2*ratio):Math.max(0,1-release*5)
  const swing=sin(PI*Math.pow(release,.8))
  const step=sin(time*12)*f.speed,guard=!!m.counter
  const v=w?.line?w.v:axis(f,target)
  base.position.set(f.x,0,f.z)
  const targetAngle=Math.atan2(v.x,v.z),change=targetAngle-base.rotation.y
  const dt=Math.max(0,time-(o.time||0))
  base.rotation.y+=Math.atan2(sin(change),cos(change))*(time<.1||w?.line?1:1-Math.exp(-dt*22))
  o.time=time
  const dive=w?.id==='dive'?sin(PI*ratio):0
  const levitate=id===2&&m.phase?.25+.11*sin(time*3):0
  body.position.set(0,1.021+.018*sin(time*3)+.032*Math.abs(step)+dive*1.95+levitate-.137*swing,.36*swing)
  body.rotation.set(.26*f.speed+.27*swing-.19*wind+(f.stun>0?.48:0)-f.hit,-.86*wind+1.19*swing,.051*step)
  head.rotation.set(.064-.21*f.speed,-body.rotation.y*.73,.016*sin(time))
  for(let i=0;i<2;i++){
   let k=i?1:-1,{arm,elbow}=arms[i],{leg,knee}=legs[i]
   leg.rotation.set(-.18-k*.62*step-.26*swing-.051*k,0,k*.214)
   knee.rotation.x=.296+Math.max(0,k*step)*.86+.5*swing
   arm.rotation.set(-.123+k*.49*step-(i?wind*1.12:wind*2+swing*1.23),0,k*(.245+wind*.46))
   elbow.rotation.x=-.426-(i?.59:.19)-.24*wind
   if(w?.line&&i){arm.rotation.set(-1.42,0,0);elbow.rotation.x=-.126}
   if(guard)arm.rotation.x=-1
  }
  weapon.rotation.set(1.53+swing*1.66,0,.46)
  weapon.visible=!m.disarm;weapon.scale.setScalar(m.weak?.45:1)
  shield.visible=guard||w?.id==='drain'
  if(id===2){
   o.top.visible=!m.finalForm;o.released.visible=m.finalForm;o.bottom.visible=!m.finalForm
   for(const {leg,knee} of o.legs)for(const mesh of [...leg.children,...knee.children]){
    if(mesh.isMesh)mesh.material=material(m.finalForm?black:white)
   }
   for(const {elbow,hand} of o.arms){
    elbow.children.find(child=>child.isMesh).material=material(m.finalForm?black:white)
    hand.children[0].material=material(m.finalForm?black:white)
   }
   for(let wing of o.wings){
    wing.visible=wing.horn.visible=m.phase
    wing.rotation.y=wing.scale.x*(.49+.306*sin(time*3))
    wing.rotation.z=wing.scale.x*.14*sin(time*3)
   }
  }
  if(spirit){
   spirit.visible=m.phase
   spirit.position.y=.073*sin(time*3)
   spirit.rotation.y=body.rotation.y*.48
   spirit.blade.rotation.x=swing*1.71-.39*wind
  }
  // The Deva Path is the lock-on target. The five supports share his health.
  const support={soul:0,missiles:1,drain:2,pack:3,restore:4}[w?.id]
  paths.forEach((q,i)=>{
   const casting=i===support,spread=i-2
   q.base.position.set(spread*1.7,0,-(3.4-.35*Math.abs(spread)))
   q.base.position.y+=.02*sin(time*2+i)
   q.base.rotation.y=-spread*.17
   q.base.scale.setScalar([.99,1.09,.9,.92,.96][i])
   q.body.position.y=1.027+.031*sin(time*3+i)
   q.weapon.visible=q.shield.visible=false
   q.arms.forEach(({arm,elbow},n)=>{
    arm.rotation.x=casting?-1.4:-.15;arm.rotation.z=(n?1:-1)*.22
    elbow.rotation.x=casting?-.42:-.16
   })
  })
 }
 function makeFighter(id){return id===-1?doraemon():ninja(id)}
 return {makeFighter,pose}
 }
