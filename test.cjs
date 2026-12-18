const fs=require('node:fs'),assert=require('node:assert/strict')
const {Duel,dist,tools}=Function(fs.readFileSync(__dirname+'/combat.js','utf8')+';return {Duel,dist,tools}')()
const dt=1/90
function tick(m,t,keys=new Set(),y=0,x=0){
 for(let i=0;i<Math.round(t/dt)&&!m.done;i++)m.step(dt,x,y,keys)
}
for(let id=0;id<5;id++){
 const idle=new Duel(id)
 tick(idle,120)
 assert.equal(idle.p.hp,0)
 const duel=new Duel(id),attack=new Set(['KeyJ'])
 let phase=false
 for(let i=0;i<90*120&&!duel.done;i++){
  const w=duel.wind
  if(w&&w.left<.2)duel.input(w.red?'Space':'KeyF')
  if(!duel.cd[0])duel.gadget(0)
  if(duel.p.hp<75)duel.gadget(5)
  duel.step(dt,0,dist(duel.p,duel.b)>1.8?1:0,w&&w.left<.4?new Set():attack)
  phase||=duel.phase
 }
 console.log(duel.cfg.name,duel.time.toFixed(2),'s',duel.p.hp,'hp',duel.parries,'parries')
 assert(phase);assert.equal(duel.b.hp,0)
 const m=new Duel(id)
 m.b.hp=m.b.max*.49;tick(m,.5);assert(m.phase)
 m.gadget(2);tick(m,.5);assert(!m.phase)
 m.gadget(1);assert(!m.wind&&m.disarm>0)
 m.gadget(4);m.hurtPlayer(40,true);assert.equal(m.p.hp,125)
 const d=dist(m.p,m.b);m.gadget(3);assert(dist(m.p,m.b)<d)
 tick(m,9);assert(m.phase)
}
let m=new Duel(0);m.input('KeyF');m.hurtPlayer(10,false);assert.equal(m.parries,1)
m=new Duel(1);m.gadget(0);m.gadget(0);assert.equal(m.shots.length,1)
m=new Duel(2);m.input('Space');m.hurtPlayer(40,true);assert.equal(m.p.hp,125)
m=new Duel(4);m.input('KeyK');m.p.z=-.7;tick(m,.5);assert(m.b.hp<m.b.max)
const rush=new Duel(3)
rush.input('KeyF');rush.hurtPlayer(12,false)
tick(rush,.25);rush.input('KeyK');tick(rush,.4)
assert(rush.b.max-rush.b.hp>=45)
const release=new Duel(2)
release.b.hp=release.b.max*.32;tick(release,.1)
assert(release.finalForm);release.gadget(2);assert(!release.phase&&!release.finalForm)
console.log('Combat checks passed')
