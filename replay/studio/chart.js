import {targetFor,fmt,reward,planRatio} from './setup.js'
const mint='#50efcb',red='#ff766f',paper='#f7f5ff',amber='#ffba76',dim='#999ab6'
export function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
export const screen=canvas(1400,800)
export const side=canvas(740,920)
export function label(p,x,y,text,c=paper,size=24,align='left',weight=500){
 p.font=weight+' '+size+'px Arial';p.textBaseline='middle';p.textAlign=align;p.fillStyle=c;p.fillText(text,x,y)
}
function bg(p,w,h){const g=p.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1b1830');g.addColorStop(.7,'#0e1226');g.addColorStop(1,'#211731');p.fillStyle=g;p.fillRect(0,0,w,h)}
export function drawSide(t,phase){
 let p=side.getContext('2d');bg(p,740,920)
 label(p,36,55,'FLOW   /   PLAYBOOK',paper,34,'left',700)
 label(p,34,135,'US500',paper,52,'left',650);label(p,684,135,phase<3?'4H':'15m',amber,32,'right')
 p.fillStyle='#25243f';p.fillRect(34,190,665,210)
 let n=t.context.length-(phase<2?1:0)
 let vals=t.context.slice(0,n).map(bar=>bar.close),lo=Math.min(...vals),hi=Math.max(...vals)
 p.beginPath()
 vals.forEach((v,i)=>p.lineTo(48+637*i/(n-1),380-(v-lo)/(hi-lo)*165))
 p.lineWidth=5;p.strokeStyle=mint;p.stroke();p.lineTo(688,400);p.lineTo(48,400)
 let g=p.createLinearGradient(0,210,0,410);g.addColorStop(0,'#39dac57a');g.addColorStop(1,'#39dac503');p.fillStyle=g;p.fill()
 label(p,34,466,'SESSION CHECKLIST',dim,29)
 ;['Market structure','Internal sweep','Entry candle','Risk & reward','Trade review'].forEach((s,i)=>{
  let y=538+78*i;p.fillStyle='#33314e';p.fillRect(34,y-38,665,2)
  label(p,39,y,'0'+(i+1),amber,27);label(p,108,y,s,paper,32)
  label(p,676,y,i<phase?'DONE':'—',i<phase?mint:dim,25,'right')
 })
}
export const endAt=(t,phase)=>[t.context.length-2,t.context.length-2,t.context.length-1,t.order,t.order,t.bars.length-1][phase]
export function chart(t,phase,last,rr,time,hover,style,submitted){
 const p=screen.getContext('2d'),bars=phase<3?t.context:t.bars
 const end=Math.min(bars.length-1,Math.ceil(last)),target=rr===null?null:targetFor(rr),shown=submitted?t.target:target
 const start=[0,0,t.context.length-9,t.order-32,0,t.order-15][phase]
 const through=endAt(t,phase)
 const left=48,right=1224,top=125,bottom=688,pitch=(right-left)/(through-start+(phase===4?33:4)),x=i=>left+(i-start+.45)*pitch
 const visible=bars.slice(start,through+1)
 let min=Math.min(...visible.map(b=>b.low)),max=Math.max(...visible.map(b=>b.high))
 if(phase>=4){min=t.entry-150;max=t.stop}
 const pad=(max-min)*.12;min-=pad;max+=pad
 screen.bounds={min,max}
 const y=v=>bottom-(v-min)/(max-min)*(bottom-top)
 const line=(x,y,x2,y2,c,w=2,dash=[])=>{p.beginPath();p.strokeStyle=c;p.lineWidth=w;p.setLineDash(dash);p.moveTo(x,y);p.lineTo(x2,y2);p.stroke();p.setLineDash([])}
 const tag=(x,y,text,c,dark=false,align='left')=>{
  p.font='bold 24px Arial';let w=p.measureText(text).width+29;if(align==='right')x-=w
  p.fillStyle=c;p.beginPath();p.roundRect(x,y-20,w,40,6);p.fill();label(p,x+14,y+1,text,dark?'#100e20':paper,24,'left',700)
 }
 bg(p,1400,800)
 label(p,41,57,'US500',paper,39,'left',700);label(p,214,58,phase<3?'/   4H':'/   15m',dim,30)
 label(p,1363,58,['TRADE REPLAY','MARKET STRUCTURE','INTERNAL 4H SWEEP','LONDON ENTRY','RISK & REWARD','TRADE REVIEW'][phase],amber,26,'right',650)
 line(0,108,1400,108,'#37344b')
 for(let j=0;j<=6;j++){
  const v=min+(max-min)*j/6;line(34,y(v),right,y(v),'#302e47')
  label(p,1360,y(v),fmt(v),dim,24,'right')
 }
 for(let j=0;j<10;j++){let xx=left+j*(right-left)/10;line(xx,top,xx,bottom,'#2d2b42',1.4)}
 if(phase===5){
  for(const [name,first,final] of [['LONDON',t.order-1,t.order+6],['NEW YORK',t.order+20,t.order+33]]){
   const startX=x(first)-pitch/2
   p.fillStyle='#9389d517';p.fillRect(startX,top,pitch*(final-first+1),bottom-top)
   label(p,startX+pitch*(final-first+1)/2,bottom-12,name,dim,21,'center',600)
  }
 }
 if(phase>=1&&phase<=3){
  const origin=phase===3?50:x(t.internalIndex)
  const stop=phase===2?x(through):phase===3?x(t.order-1):right
  line(50,y(t.level),origin,y(t.level),'#ffba7655',2,[5,9])
  line(origin,y(t.level),stop,y(t.level),amber,3,[10,7])
 }
 if(phase>=4){
  const pos=x(t.order),endPos=phase===5?x(last):right
  p.fillStyle='#fe625738';p.fillRect(pos,y(t.stop),endPos-pos,y(t.entry)-y(t.stop))
  if(shown!==null){p.fillStyle='#25e5bc22';p.fillRect(pos,y(t.entry),endPos-pos,y(shown)-y(t.entry))}
 }
 for(let i=start;i<=end;i++){
  const bar=bars[i],a=bar.open,xx=x(i)
  let b=bar.close,hi=bar.high,lo=bar.low
  if(i===end&&last%1){
   const f=last%1
   b=a+(b-a)*f;hi=a+(hi-a)*Math.min(1,f*3);lo=a+(lo-a)*f
  }
  const up=b>=a,c=up?(style?'#81c2ff':mint):(style?'#ed99ff':red)
  if(i===end){p.shadowColor=c;p.shadowBlur=14+6*Math.sin(time/460)}
  line(xx,y(hi),xx,y(lo),c,Math.max(1.7,pitch*.065))
  let w=pitch*.61
  p.fillStyle=c;p.fillRect(xx-w*.5,Math.min(y(a),y(b)),w,Math.max(3,Math.abs(y(b)-y(a))))
  p.shadowBlur=0
  if(i===end&&!phase){
   line(xx,y(b),right+5,y(b),c,2,[7,6]);tag(1232,y(b),fmt(b),c,true)
  }
 }
 if(phase>=1&&phase<=3)tag(48,y(t.level),'Internal 4H liquidity  ≈ '+fmt(t.level),amber,true)
 if(phase===2){
  const origin=x(t.internalIndex)
  p.fillStyle=amber;p.beginPath();p.arc(origin,y(t.level),6,0,Math.PI*2);p.fill()
  const row=y(7044)
  for(let n=1;n<=3;n++){
   const xx=x(t.internalIndex+n)
   line(xx,y(bars[t.internalIndex+n].low)+10,xx,row-23,'#a8a2c385',2,[4,6])
   p.fillStyle='#35334d';p.beginPath();p.arc(xx,row,20,0,Math.PI*2);p.fill()
   label(p,xx,row+1,String(n),paper,23,'center',700)
  }
 }
 if(phase===1){
  line(x(43),y(t.legLow),right,y(t.legLow),dim,2,[7,7])
  tag(right,y(t.legLow)+29,'Swing low   '+fmt(t.legLow),dim,true,'right')
 }
 if(phase===2||phase===3){
  const xx=x(phase===2?through:t.order-1),yy=y(t.peak)
  if(last>=through-.65){
   p.strokeStyle=amber;p.lineWidth=4;p.beginPath();p.arc(xx,yy,19+3*Math.sin(time/220),0,2*Math.PI);p.stroke()
   const dir=phase===2?1:-1
   line(xx+dir*22,yy,xx+dir*54,yy,amber,3);tag(xx+dir*54,yy,'Sweep   7,132.0',amber,true,phase===2?'left':'right')
  }
  if(phase===3&&last>=t.order-.18){
   line(360,y(t.entry),right,y(t.entry),paper,2,[8,5]);tag(48,y(t.entry),'Bearish close   '+fmt(t.entry),paper,true)
  }
 }
 if(phase>=4){
  const levels=[[t.stop,red,'Stop'],[t.entry,paper,'Entry']]
  if(shown!==null)levels.push([shown,mint,submitted&&target!==t.target?'George’s target':'Your target'])
  for(const [v,c,str] of levels){
   line(60,y(v),right,y(v),c,2,[9,7]);tag(46,y(v),str+'   '+fmt(v),c,true)
  }
  if(phase===4){
   line(50,y(t.legLow),right,y(t.legLow),dim,2,[6,6])
   tag(48,y(t.legLow)+33,'4H low   '+fmt(t.legLow),dim,true)
   if(submitted)tag(right-44,y(t.target),'90%   '+fmt(t.target),mint,true,'right')
   else if(target!==null){
    const yy=y(target);p.beginPath();p.fillStyle=mint;p.arc(right-13,yy,14,0,Math.PI*2);p.fill()
    line(right-20,yy-3,right-6,yy-3,'#16312d',3);line(right-20,yy+3,right-6,yy+3,'#16312d',3)
   }
  }
  if(submitted&&target!==t.target){
   line(100,y(target),right,y(target),'#dac1ff',2,[9,7])
   const labelY=Math.abs(t.target-target)<18?y(t.target)+(target>t.target?-46:46):y(target)
   tag(right-44,labelY,'Your target   '+fmt(target),'#dac1ff',true,'right')
  }
 }
 if(hover!=null&&hover>.02&&hover<.9){
  let j=Math.max(start,Math.min(end,start+Math.floor((hover*1400-left)/pitch)))
  let v=bars[j].close
  line(x(j),top,x(j),bottom,'#ffffff8a',2,[5,6]);line(36,y(v),right,y(v),'#ffffff8a',2,[5,6]);tag(1230,y(v),fmt(v),paper,true)
 }
 line(0,721,1400,721,'#37344b')
 label(p,42,761,'RECONSTRUCTED FROM TRADINGVIEW',dim,22)
 label(p,1358,761,phase===5?reward+' PTS   /   '+planRatio+'R':phase===4?'RISK   /   25 PTS':'FLOW TRADERS COLLECTIVE',dim,22,'right',600)
}
