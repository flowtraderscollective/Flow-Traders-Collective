import * as T from './three.js'
import {RoundedBoxGeometry} from './rounded.js'
import {mergeGeometries} from './merge.js'
import {screen,side,canvas,label} from './chart.js'
const TAU=Math.PI*2
export function room(view){
 const gl=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true,powerPreference:'high-performance'})
 const world=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,30)
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 const put=(o,g,x,y,z)=>{g.add(o);o.position.set(x,y,z);return o}
 const group=(g,x=0,y=0,z=0)=>put(new T.Group(),g,x,y,z)
 const cache={}
 function mat(c){
  if(typeof c!=='string')return c
  if(!cache[c])cache[c]=new T.MeshPhongMaterial({color:c,specular:'#403453',shininess:38})
  return cache[c]
 }
 const flat=c=>new T.MeshBasicMaterial({color:c})
 function mesh(g,geo,m,x,y,z){return put(new T.Mesh(geo,mat(m)),g,x,y,z)}
 function box(g,x,y,z,w,h,d,m,r=0){return mesh(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
 function tube(g,x,y,z,r,h,c,r2=r){return mesh(g,new T.CylinderGeometry(r,r2,h,32),c,x,y,z)}
 function ball(g,x,y,z,sx,sy,sz,c){let o=mesh(g,new T.SphereGeometry(1,18,14),c,x,y,z);o.scale.set(sx,sy,sz);return o}
 function wire(g,pts,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),32,r,8),c,0,0,0)}
 function tex(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 function plane(g,x,y,z,w,h,m){return mesh(g,new T.PlaneGeometry(w,h),m,x,y,z)}
 const dark='#151227',rim='#3e304b',stone='#534758'
 const accent=flat('#ff966d'),led=flat('#9878ff'),white=flat('#fff1cf')
 let dot=canvas(128,128),p=dot.getContext('2d'),f=p.createRadialGradient(64,64,0,64,64,64)
 f.addColorStop(0,'white');f.addColorStop(.24,'#ffffff8a');f.addColorStop(1,'#ffffff00')
 p.fillStyle=f;p.fillRect(0,0,128,128)
 let soft=tex(dot)
 const shade=new T.MeshBasicMaterial({map:soft,color:'black',opacity:.98,transparent:true,depthWrite:false})
 function shadow(g,x,z,w,d,y=.006){plane(g,x,y,z,w,d,shade).rotation.x=-Math.PI/2}
 function glow(g,x,y,z,w,h,color,opacity=.48){
  let s=put(new T.Sprite(new T.SpriteMaterial({map:soft,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),g,x,y,z);s.scale.set(w,h,1);return s
 }
 function light(x,y,z,c,i,dist=5){return put(new T.PointLight(c,i,dist,1.8),world,x,y,z)}
 world.add(new T.HemisphereLight('#cfb6ff','#62497a',1.25))
 const sun=put(new T.DirectionalLight('#ff9760',3.3),world,2.4,2,-3)
 const edge=light(.1,.45,.6,'#a341ff',2.4)
 const warm=light(2.76,.49,1.24,'#ff592a',2.1,3)
 light(1.7,1,1.3,'#6969ff',1.45)
 // Window and shadowed sill
 let frame=group(world)
 for(let x of [-5.2,-2.36,.0,2.86,5.72]){
  box(frame,x,2,-2.08,.104,6,.16,dark)
  box(frame,x-.052,2,-2,.011,6,.02,rim)
 }
 box(frame,0,.03,-1.96,15,.24,.92,dark)
 box(frame,0,.164,-1.82,15,.03,.64,rim)
 for(let i=0;i<4;i++){let b=box(frame,0,4.27-i*.18,-1.85,15,.09,.16,dark);b.rotation.x=-.48}
 // Desk, reflected light and the soft-edged desk mat
 const furniture=group(world)
 box(furniture,.1,-.114,.95,12,.21,4.25,'#4c3445',.045)
 for(let i=0;i<31;i++)box(furniture,.1,-.008,.05+i*.088,10,.001,.002,'#301e31')
 box(furniture,0,.01,-.88,10,.033,.036,led)
 glow(world,1,.05,-.8,8,.95,'#f961fb',.38)
 box(furniture,1.35,.007,1.49,3.54,.02,1.56,'#1c1c37',.014)
 box(furniture,1.35,.018,2.25,3.49,.004,.008,led)
 // Displays
 let mainTex=tex(screen),otherTex=tex(side)
 mainTex.generateMipmaps=false;mainTex.minFilter=T.LinearFilter
 function monitor(x,z,w,h,ang,t){
  let g=group(world,x,0,z);g.rotation.y=ang
  shadow(g,0,.1,2.8,1.28)
  box(g,0,.06,-.06,.87,.084,.5,dark,.034)
  box(g,0,.113,-.06,.72,.035,.36,rim,.016)
  box(g,0,.45,-.08,.16,.74,.15,stone,.03)
  const m=group(g,0,1.21,0)
  box(m,0,0,-.077,w+.094,h+.11,.15,dark,.048)
  box(m,0,0,-.005,w+.052,h+.063,.026,'#090a19',.013)
  const display=plane(m,0,0,.01,w,h,new T.MeshBasicMaterial({map:t}))
  box(m,.0,-h/2-.039,.002,.084,.007,.012,white)
  box(m,w*.47,-h/2-.042,.001,.017,.007,.012,accent)
  return display
 }
 let display=monitor(1.25,0,2.62,1.497,-.125,mainTex)
 const extra=monitor(3.24,.54,1.23,1.528,-.70,otherTex)
 // Speakers
 for(let x of [-.34,2.68]){
  let s=group(world,x,0,.40)
  s.rotation.y=x<0?.3:-.46
  shadow(s,0,.04,.65,.59)
  box(s,0,.295,0,.322,.578,.323,dark,.047)
  for(const [h,r] of [[.217,.127],[.445,.061]]){
   tube(s,0,h,.17,r,.024,rim).rotation.x=Math.PI/2
   tube(s,0,h,.186,r*.88,.013,'#101026').rotation.x=Math.PI/2
   ball(s,0,h,.198,r*.42,r*.42,.019,rim)
  }
  box(s,.105,.054,.17,.025,.008,.003,accent)
 }
 let clock=canvas(448,170),pc=clock.getContext('2d')
 pc.fillStyle='#15101e';pc.fillRect(0,0,448,170);pc.shadowBlur=15;pc.shadowColor='#ff6c30'
 pc.font='bold 131px monospace';pc.fillStyle='#ffae6e';pc.textAlign='center';pc.fillText('18:00',224,133)
 const alarm=group(world,.29,0,.42);alarm.rotation.y=-.09
 shadow(alarm,0,.08,1.2,.72)
 box(alarm,0,.157,0,.61,.279,.205,dark,.048)
 plane(alarm,0,.157,.106,.56,.211,new T.MeshBasicMaterial({map:tex(clock)}))
 glow(alarm,0,.145,.151,.91,.34,'#ff613d',.25)
 // Keys and underglow
 let kb=group(world,.97,.019,1.305);kb.rotation.y=-.105
 shadow(kb,.01,.06,2.66,1.08,.005)
 const keys=group(kb)
 box(keys,0,.056,0,1.65,.083,.614,'#22182e',.034)
 box(keys,0,.10,0,1.592,.011,.55,led)
 box(keys,0,.039,.306,1.568,.011,.01,accent)
 for(let j=0;j<5;j++){
  const lengths=[[1,1,1,1,1,1,1,1,1,1,1,1,1,2],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],[1.8,1,1,1,1,1,1,1,1,1,1,1,2.2],[2.25,1,1,1,1,1,1,1,1,1,1,2.75],[1.25,1.25,1.25,6.25,1,1,1,1,1]][j]
  let a=-.783
  lengths.forEach((s,i)=>{
   let xx=a+s*.0522,zz=(j-2)*.106
   box(keys,xx,.138,zz,s*.1044-.009,.073,.098,(j===0&&i===0)||(j===2&&i===12)?'#ff693d':s===1||s>5?'#695a80':'#403453',.009)
   box(keys,xx,.175,zz,s===1?.018:.034,.002,.008,i%3===0?accent:white)
   a+=.1044*s
  })
 }
 glow(kb,0,.02,.32,1.72,.22,'#ff473b',.35)
 wire(furniture,[[1,.07,1.12],[1.08,.06,.86],[1.78,.048,.53],[1.64,.01,-.33]],.013,dark)
 shadow(world,2.097,1.46,.63,.74,.023)
 let mouse=group(world,2.094,.04,1.42);mouse.rotation.y=-.26
 ball(mouse,0,.021,0,.127,.097,.225,dark)
 box(mouse,0,.112,-.055,.024,.021,.081,led,.01)
 wire(mouse,[[-.118,.021,-.077],[-.119,.018,.064],[0,.02,.225],[.125,.022,.04]],.006,accent)
 // Ceramic mug
 const mug=group(world,-.21,.018,1.245)
 shadow(mug,.02,.11,.99,.97)
 const glaze='#c78972'
 tube(mug,0,.203,0,.183,.388,glaze,.15)
 tube(mug,0,.398,0,.166,.004,'#281522')
 mesh(mug,new T.TorusGeometry(.179,.009,8,42),glaze,0,.40,0).rotation.x=Math.PI/2
 mesh(mug,new T.TorusGeometry(.113,.027,10,26),glaze,-.18,.21,0)
 for(let j=0;j<3;j++)box(mug,-.092+j*.053,.193,.162,.024,.108,.012,dark).rotation.z=-.42
 // Book stack, ribbed plant pot and hand-shaped leaves
 let plant=group(world,-.97,.01,.02)
 shadow(plant,.11,0,1.7,1.3)
 for(let j=0;j<3;j++){
  let b=group(plant,-.055,.061+j*.127,0);b.rotation.y=[-.1,.22,.07][j]
  box(b,0,0,0,.76,.121,.61,['#984552','#473964','#7d382b'][j],.012)
  box(b,.015,0,.017,.709,.09,.596,'#dd9b85')
 }
 tube(plant,0,.603,0,.228,.416,'#392c55',.184)
 tube(plant,0,.81,0,.233,.061,'#614565')
 tube(plant,0,.844,0,.212,.01,dark)
 for(let i=0;i<18;i++){
  const u=i*2.39,l=.24+.36*(.5+.5*Math.cos(i*7)),h=.33+.52*(.5+.5*Math.cos(i*5))
  const leaf=group(plant,0,.81,0);leaf.rotation.y=u
  const geo=new T.PlaneGeometry(1,1,4,10),pos=geo.attributes.position
  for(let j=0;j<pos.count;j++){
   let t=.5+pos.getY(j),a=pos.getX(j);pos.setXYZ(j,a*.245*Math.sin(t*3.14),h*t+.16*Math.sin(t*3.15)-.12*t*Math.abs(a),l*t*t)
  }
  geo.computeVertexNormals()
  let lc=mat(['#205562','#48756a','#232950'][i%3]);lc.side=T.DoubleSide
  mesh(leaf,geo,lc,0,0,0)
 }
 // Desk lamp with two articulated arms
 let lamp=group(world,-1.65,0,-.26)
 tube(lamp,0,.057,0,.31,.095,dark)
 wire(lamp,[[0,.087,0],[-.38,1.45,0],[-.37,1.5,0],[.44,2.18,0]],.04,rim)
 ball(lamp,-.38,1.49,0,.09,.09,.09,dark)
 let shadeG=group(lamp,.56,2.08,0);shadeG.rotation.z=.64
 tube(shadeG,0,0,0,.119,.342,'#26172c',.304)
 tube(shadeG,0,-.171,0,.294,.009,white)
 glow(lamp,.675,1.89,.12,1,1,'#ff883e',.62)
 light(-.93,1.76,-.22,'#ff6327',3.8,3)
 // Merge the repeated geometry so mobile devices can draw the scene in fewer passes
 function merge(g){
  let bins=new Map(),orig=[]
  g.updateWorldMatrix(true,true)
  const inverse=g.matrixWorld.clone().invert()
  g.traverse(o=>{
   if(!o.isMesh||o.material.transparent||o.material.map)return
   if(!bins.has(o.material))bins.set(o.material,[])
   let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
   bins.get(o.material).push(geo);orig.push(o)
  })
  orig.forEach(o=>o.removeFromParent())
  bins.forEach((a,m)=>mesh(g,mergeGeometries(a),m,0,0,0))
 }
 ;[keys,plant,furniture,frame].forEach(merge)
 const particles=Array.from({length:43},(_,i)=>glow(world,Math.sin(i*42)*4,Math.sin(i*25)*1.8+1.9,Math.cos(i*29)+.85,.012+i%4*.008,.012+i%4*.008,'#ffce94',.65))
 let w=0,h=0,plantSize=1,cupSize=1
 function render({zoom,pan,tilt,time,theme,showMug,showPlant,dirty,viewDesk,motion,arrival=0}){
  let W=view.clientWidth,H=view.clientHeight
  if(w!==W||h!==H){
   w=W;h=H;gl.setPixelRatio(Math.min(window.devicePixelRatio,1.75,1850/Math.max(w,h)));gl.setSize(w,h,false)
  }
  const mobile=w/h<1.09||w<760
  const mix=(a,b)=>a+(b-a)*zoom
  const target=v(mix(mobile?1.14-.51*viewDesk:-.73*viewDesk,1.25),mix(mobile?1.22:1.04-.06*viewDesk,1.21),mix(.04,.01))
  let dist=mix(5.43+arrival*1.05,3.54),yaw=mix(-.045+pan*.065-arrival*.16,-.125),pitch=mix(.205+tilt*.036+arrival*.16,0)
  cam.position.copy(target).add(v(Math.sin(yaw)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*dist))
  cam.lookAt(target)
  const worldWidth=mix(mobile?4.7+.3*viewDesk:Math.max(7.46,3.73*w/h),mobile?Math.max(2.99,3.95*w/h):Math.max(4.84,2.56*w/h))
  cam.fov=360/Math.PI*Math.atan(worldWidth*h/w*.5/dist)
  cam.setViewOffset(w,h,-w*mix(mobile?0:0,mobile?0:.179),h*mix(mobile?.166:0,mobile?.24:0),w,h)
  cam.updateProjectionMatrix()
  plantSize+=((showPlant?1:0)-plantSize)*(motion?.18:1)
  cupSize+=((showMug?1:0)-cupSize)*(motion?.18:1)
  mug.scale.setScalar(Math.max(.001,cupSize));plant.scale.setScalar(Math.max(.001,plantSize))
  mug.visible=cupSize>.012;plant.visible=plantSize>.012
  led.color.set(['#bd76ff','#4afaff','#ffbb77'][theme])
  warm.color.set(['#ff5827','#1b7fff','#ff8d51'][theme])
  sun.color.set(['#ff995d','#8693ff','#fff1cb'][theme])
  edge.color.set(['#a341ff','#5c54ff','#ff7474'][theme])
  particles.forEach((s,i)=>{s.position.y=1.86+Math.sin(i*25+time*.00024)*1.77;s.material.opacity=(1-zoom)*(.38+.32*Math.sin(i+time*.001))})
  if(dirty){mainTex.needsUpdate=true;otherTex.needsUpdate=true}
  gl.render(world,cam)
  const project=(obj,point)=>obj.localToWorld(point).project(cam)
  const point=project(display,v(0,0,0))
  const right=project(display,v(1.31,0,0))
  const cup=project(mug,v(0,.37,0))
  return {cupX:.5+cup.x*.5,cupY:.5-cup.y*.5,x:(1+point.x)*.5,y:(1-point.y)*.5,width:right.x-point.x}
 }
 return render
}
