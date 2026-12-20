import {positions} from './projection.js'
import {screen,side} from './chart.js'
// Project each chart onto the four measured corners of its rendered display.
function projection(from,to){
 const a=[]
 from.forEach(([x,y],i)=>{
  let [u,v]=to[i]
  a.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])
 })
 for(let i=0;i<8;i++){
  for(let j=i+1;j<8;j++)if(Math.abs(a[j][i])>Math.abs(a[i][i]))[a[i],a[j]]=[a[j],a[i]]
  let q=a[i][i]
  for(let k=i;k<9;k++)a[i][k]/=q
  for(let j=0;j<8;j++)if(j!==i){
   const f=a[j][i]
   for(let k=i;k<9;k++)a[j][k]-=f*a[i][k]
  }
 }
 const [b,c,d,e,f,g,h,j]=a.map(row=>row[8])
 return 'matrix3d('+[b,e,0,h,c,f,0,j,0,0,1,0,d,g,0,1].join(',')+')'
}
export function lite(){
 const plate=document.createElement('div')
 plate.id='plate'
 document.querySelector('#overlay').before(plate)
 plate.innerHTML='<div class="art"><img src="/replay/studio/desk.webp" alt=""></div>'
 const art=plate.firstChild
 function prop(name){
  const [x,y,x2,y2]=positions[name],img=new Image()
  img.src='/replay/studio/'+name+'.webp';img.alt=''
  img.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+(x2-x)+'px;height:'+(y2-y)+'px;transform-origin:50% 90%'
  art.append(img);return img
 }
 const plant=prop('plant'),mug=prop('mug')
 const displays=[screen,side].map((c,i)=>{
  let el=document.createElement('canvas'),w=el.width=c.width,h=el.height=c.height
  el.style.transform=projection([[0,0],[w,0],[w,h],[0,h]],positions.quad[i])
  plate.append(el);return el.getContext('2d')
 })
 return ({zoom,pan,tilt,time,theme,showMug,showPlant,dirty,viewDesk,arrival})=>{
  const w=innerWidth,h=innerHeight,mobile=w/h<1.09||w<760
  let scale=mobile?Math.min(w/1140,h/1270):Math.max(w/1810,h/1270)
  const X=w*.5+scale*((mobile?-285+126*viewDesk:183*viewDesk)-pan*15)
  const Y=h*(mobile?.331:.50)+scale*(tilt*7+arrival*119)
  scale*=1-arrival*.20
  const proj=([x,y])=>[X+scale*(x-1200),Y+scale*(y-735)]
  const zWidth=mobile?Math.min(w*.879,h*.657):Math.min(w*.542,h*1.03)
  const zx=w*(mobile?.5:.679),zy=h*(mobile?.26:.5)
  const target=positions.quad[0].map((q,i)=>{
   let [px,py]=proj(q)
   return [px+(zx+zWidth*(i===0||i===3?-.5:.5)-px)*zoom,py+(zy+zWidth*(i<2?-.286:.286)-py)*zoom]
  })
  plate.style.transform=projection(positions.quad[0],target)
  plant.classList.toggle('away',!showPlant);mug.classList.toggle('away',!showMug)
  if(dirty){displays[0].drawImage(screen,0,0);displays[1].drawImage(side,0,0)}
  const cup=proj([positions.cup[0]*2400,positions.cup[1]*1470])
  return {x:(target[0][0]+target[2][0])/(2*w),y:(target[0][1]+target[2][1])/(2*h),width:(target[1][0]-target[0][0])/w,cupX:cup[0]/w,cupY:cup[1]/h}
 }
}
