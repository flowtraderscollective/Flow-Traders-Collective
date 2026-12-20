import {setup as t,fmt,targetFor,planRatio,reward} from './setup.js'
import {screen,side,drawSide,endAt,chart} from './chart.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>'
const card=$('#card'),sky=$('#sky'),modal=$('#modal'),caption=$('#caption'),readout=$('#readout')
const pdf='/the-basics-of-the-ftc-strategy.pdf'
const vapor=document.createElement('div')
vapor.className='vapor';vapor.innerHTML='<b></b><b></b><b></b>'
$('#overlay').before(vapor);sky.innerHTML='<i></i>'
for(let i=0;i<27;i++){
 let el=document.createElement('span')
 el.className='spark'
 el.style.cssText='left:'+((i*57.16)%98)+'%;top:'+(16+(i*19.68)%70)+'%;animation-delay:-'+i*.63+'s'
 $('#overlay').before(el)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let step=0,mode='intro',rr=null,theme=0,showMug=true,showPlant=true,style=false,motion=!reduced.matches
theme=Math.max(0,['evening','night','sunrise'].indexOf(new URLSearchParams(location.search).get('scene')))
document.body.dataset.theme=theme
let playing=false,answers=[],hover=null,progress=0,changed=true,pan=0,tilt=0,tx=0,ty=0,zoom=0,room=null,dirty=true,renderTime=0,elapsed=0,focusDesk=0,previousEnd=46
let submitted=false
const names=['The desk','Setup','Sweep','Entry','Risk','Exit']
const tradeName=()=>step<3?'US500 · 4H':'US500 · 15m'
let arrival=motion?1:0,propsUntil=0
let rain=false,shower=null
let audio=null,amp=null,audioTimer,muted=true
function note(hz,when,len,volume){
 if(muted)return
 const o=audio.createOscillator(),g=audio.createGain()
 o.type='sine';o.frequency.value=hz;o.connect(g).connect(amp)
 g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(volume,when+Math.min(len*.3,.9));g.gain.exponentialRampToValueAtTime(.0001,when+len)
 o.start(when);o.stop(when+len+.1)
}
function tick(i=0){if(!muted){note(440*2**(i/12),audio.currentTime,.25,.14);note(660*2**(i/12),audio.currentTime+.055,.27,.09)}}
let chord=0
function score(){
 const chordNotes=[[55,110,164.81,246.94,329.63],[43.65,130.81,164.81,220,329.63],[65.4,98,146.83,196,293.66],[49,110,146.83,220,293.66]][chord++%4]
 chordNotes.forEach((v,i)=>note(v,audio.currentTime+.04*i,6.8,.12/(1+i*.36)))
 for(let i=0;i<4;i++)note(chordNotes[2+(i*5+chord)%3]*2,audio.currentTime+1+i*.75,2,.021)
}
$('#sound').onclick=()=>{
 if(!audio){audio=new AudioContext();amp=audio.createGain();amp.connect(audio.destination);amp.gain.value=.45}
 muted=!muted
 if(!muted){audio.resume();weather();amp.gain.setTargetAtTime(.45,audio.currentTime,.08);score();audioTimer=setInterval(score,4800)}
 else{amp.gain.setTargetAtTime(0,audio.currentTime,.08);clearInterval(audioTimer)}
 $('#audioText').textContent=muted?'Sound off':'Sound on';$('#sound').setAttribute('aria-pressed',!muted)
}
document.addEventListener('visibilitychange',()=>{if(audio&&!muted)document.hidden?audio.suspend():audio.resume()})
function weather(){
 document.body.classList.toggle('rain',rain)
 const glass=$('#glass')
 if(rain&&!glass.childElementCount){
  for(let i=0;i<164;i++){
   const drop=document.createElement('span')
   drop.style.cssText='left:'+Math.random()*106+'%;top:'+Math.random()*98+'%;animation-delay:-'+Math.random()*8+'s;animation-duration:'+(Math.random()*.42+.54)+'s;opacity:'+(Math.random()*.35+.09)
   glass.append(drop)
  }
 }
 if(!audio)return
 if(rain&&!shower){
  const n=audio.sampleRate*3,buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0)
  for(let i=1;i<n;i++)data[i]=data[i-1]*.86+(Math.random()-.5)*.11
  const stream=audio.createBufferSource();shower=audio.createGain()
  shower.gain.value=0;stream.buffer=buffer;stream.loop=true;stream.connect(shower).connect(amp);stream.start()
 }
 if(shower)shower.gain.setTargetAtTime(rain?.47:0,audio.currentTime,.25)
}
function join(){
  tick(5)
 $('#info').innerHTML=`<div class="meta">Flow Traders Collective</div><h2>One plan,<br>everything included.</h2>
 <p>Learn a price action strategy you can practise across markets, including forex and gold. No upsells, no signal tiers. Your price is locked in for as long as you stay.</p>
 <ul><li>Two live Zoom calls a week, Tue & Thu at 6pm UK</li><li>Daily prep on the Nasdaq 100, S&P 500 and DAX</li><li>Strategy course, trade reviews and call recordings</li><li>Private Discord community and Q&A</li></ul>
 <a class="primary" href="https://www.launchpass.com/flow-traders-collective/discord-b" target="_blank" rel="noopener">Join for €150/month ${icon('up')}</a>
 <p class="note">Auto-renews monthly through LaunchPass. Cancel anytime.</p><p class="note">For education only. Trading carries a high risk of loss. These examples do not predict your results.</p>
 <div class="footlinks"><a href="${returnPath}" data-return>Back to site</a><a target="_blank" href="${pdf}">Free guide</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/risk-disclosure">Risk disclosure</a><a href="mailto:toskovcapital@gmail.com">Contact</a></div>`
 modal.showModal()
}
all('[data-join]').forEach(b=>b.onclick=join)
$('#dismiss').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function banner(text){return '<div class="meta"><span class="pulse"></span>'+text+'</div>'}
function button(fn,label,ico='right',type='primary'){return '<button class="'+type+'" data-act="'+fn+'">'+label+(ico?icon(ico):'')+'</button>'}
function home(){
 return banner('Interactive trade replay')+`<h1>Inside <br>the <em>trade.</em></h1>
 <p>Take a seat at George’s desk. Follow one S&amp;P&nbsp;500 short from an internal four-hour liquidity sweep to the London entry. Where would you take profit?</p>
 <div class="actions"><button class="primary" data-act="start">${icon('play')} Start replay</button>${button('style','Style desk','tune','secondary')}</div>
 <div class="caseLabel">US500 &nbsp; / &nbsp; 4H → 15m &nbsp; / &nbsp; London</div>`
}
function stylePanel(){
 const toggle=(id,name,on)=>`<button class="formrow" data-toggle="${id}" aria-pressed="${on}">${name}<span class="switch"></span></button>`
 return banner('Desk settings')+`<h2>Set the <em>mood.</em></h2><div class="k">Room lighting</div>
 <div class="options">${['Sunset','Midnight','Sunrise'].map((v,i)=>`<button data-themeid="${i}" aria-pressed="${theme===i}"><span class="swatch n${i}"></span>${v}</button>`).join('')}</div>
 ${toggle('rain','Rain on glass',rain)}${toggle('mug','Coffee mug',showMug)}${toggle('plant','Plant & books',showPlant)}${toggle('style','Blue & pink candles',style)}${toggle('motion','Ambient motion',motion)}
 <div class="actions">${button('done','Done')}${button('reset','Reset','restart','secondary')}</div>`
}
function data(){
 return [null,{
  title:'Read the <em>setup.</em>',text:'Price has bounced from 6,985.4 towards <strong>internal 4H liquidity</strong> near 7,123.6. Does that bounce alone change the downtrend?',
  picks:['Yes, turn bullish','No, wait'],correct:1,
  why:'The level sits inside the current four-hour range. The range high is still intact. George looks for two convincing breaks before calling a trend change.'
 },{
  title:'Spot the <em>sweep.</em>',text:'Three candles stay below the <strong>internal 4H liquidity</strong> level. The next candle sweeps it at 7,132.0 and closes back below. What would you check next?',
  picks:['A strong 15m close','Sell on the wick'],correct:0,
  why:'The 8.4-point sweep clears the three-point minimum for US500. George now looks for a strong bearish 15-minute close with little or no lower wick.'
 },{
  title:'Plan the <em>entry.</em>',text:'In London, the 15-minute candle opens at 7,126.3 and closes at its low of 7,109.8. Where does the short setup trigger?',
  picks:['At the sweep high','At the candle low'],correct:1,
  why:'The guide uses a sell stop at the candle low. Here the entry is 7,109.8. The stop-loss is 7,134.8, about three points above the sweep high. That leaves 25 points of risk.'
 }][step]
}
function exercise(){
 const q=data(),a=answers[step]
 return `<h2>${q.title}</h2><p>${q.text}</p><div class="choiceRow">${q.picks.map((s,i)=>`<button class="${a===i?'selected':''}" aria-pressed="${a===i}" data-pick="${i}">${s}</button>`).join('')}</div><div id="feedback" aria-live="polite">${feedback()}</div>`
}
function feedback(){
 const q=data(),a=answers[step]
 return a===undefined?'':`<p class="explain"><strong>${a===q.correct?'That fits the rules.':'Check the rule.'}</strong> ${q.why}</p><div class="actions">${button('next',['','See the sweep','Reveal the candle','Set your target'][step])}</div>`
}
function risk(){
 const heading='<h2>Plan your <em>exit.</em></h2>'
 if(!submitted)return heading+`<p>Where would you take profit on this short? The sweep reached 7,132.0 and the four-hour low is 6,985.4.</p>
 <div class="control"><label for="ratio">Reward to risk</label><output id="out" for="ratio">${rr===null?'—':rr+':1'}</output></div>
 <input id="ratio" type="range" min="1" max="6" step="0.1" value="${rr??3.5}" aria-describedby="tip">
 <p id="tip" class="note" aria-live="polite">${tip()}</p>
 <div class="actions"><button class="primary" data-act="check" ${rr===null?'disabled':''}>Check my target ${icon('right')}</button></div>`
 const right=rr===planRatio
 const reason=right?'You chose the same exit as George.':rr<3?'Your exit falls short of the 3:1 minimum.':rr<planRatio?'Your exit takes profit earlier than George’s plan.':'Your exit needs a bigger move than George’s plan.'
 return heading+`<p>Your target was <strong>${fmt(targetFor(rr))}</strong> at about ${rr}:1.</p>
 <p class="explain"><strong>${right?'Correct.':'Not quite.'}</strong> ${reason} George targets 90% of the move from 7,132.0 to 6,985.4. That gives <strong>${fmt(t.target)}</strong>, about ${planRatio}R.</p>
 <div class="actions">${button('next','Play the outcome','play')}${button('retry','Try again','restart','secondary')}</div>`
}
function tip(){
 return rr===null?'Tap the chart or move the slider to place your target.':'Your target · '+fmt(targetFor(rr))
}
function resetTarget(){rr=null;submitted=false}
function exitText(){
 const price=targetFor(rr),correct=answers.filter((v,i)=>i===2?v===0:v===1).length+Number(rr===planRatio)
 const firstHit=t.bars.findIndex((b,i)=>i>t.order&&b.low<=price)
 const verdict=firstHit<0?'was never reached. The final low was 6,984.4.':firstHit===t.bars.length-1?'was reached on the same final candle.':'was reached earlier in the move.'
 return `<h2>The <em>debrief.</em></h2><p>Price rallied again in New York but stayed below 7,134.8. It then hit George’s 90% target at <strong>${fmt(t.target)}</strong>. That’s ${reward} points for 25 points of risk, or about ${planRatio}R.</p>
 <p class="explain">${rr===planRatio?'The final candle reached the target before breaking the 4H low.':'Your target at '+fmt(price)+' '+verdict} ${answers.filter(v=>v!=null).length===3?'You matched '+correct+' of 4 decisions.':''}</p>
 <p class="note"><a target="_blank" href="${pdf}#page=10">Read the 90% rule ${icon('up')}</a> · One historical example. Results vary.</p><div class="actions">${button('join','Explore mentorship','up')}${button('start','Replay','restart','secondary')}</div>`
}
function playback(){
 return `<h2>Watch it <em>unfold.</em></h2><p>Watch the New York rally. Does it reach the stop above the London high? Then follow price towards George’s 90% target at ${fmt(t.target)}.</p><div class="actions">${button('finish','Skip to debrief')}</div>`
}
function rail(){
 $('#steps').innerHTML=names.map((s,i)=>(i?`<span class="path ${i<=step?'passed':''}"></span>`:'')+`<button aria-label="${i+1}. ${s}" ${i===step?'aria-current="step"':''} data-step="${i}" class="step ${i===step?'current':i<step?'done':''}"><span class="count">0${i+1}</span><span class="stepLabel">${s}</span></button>`).join('')
 $('#next').disabled=step===4&&!submitted
 $('[data-step="5"]').disabled=step===4&&!submitted
 $('#back').disabled=step===0&&mode==='intro'
 $('#next').innerHTML=icon(step===5?'restart':'right')
 $('#next').setAttribute('aria-label',step===5?'Replay again':'Next step')
}
function details(){
 if(step===5)caption.innerHTML=`<button data-act="pause" id="pause">${playing?'Pause':progress>=1?'Replay':'Play'}</button><input type="range" min="0" max="1000" value="${Math.round(progress*1000)}" id="scrub" aria-label="Scrub through the trade">`
 else if(step>0)caption.innerHTML=`<button data-act="again">${icon('restart')} Replay step</button><button data-act="desk">${icon('left')} Desk</button>`
 else caption.innerHTML=''
 if(step===4)caption.innerHTML='<button data-act="again">'+icon('restart')+' Replay step</button><button data-act="expand">'+icon('full')+' Enlarge chart</button>'
 $('#inspect').setAttribute('aria-label',step===4&&!submitted?'Set target directly on chart':step?'Enlarge chart':'Start trade replay on monitor')
}
function body(){
 document.body.dataset.checked=String(submitted);document.body.dataset.mode=mode;document.body.dataset.phase=step
 let content=mode==='style'?stylePanel():step===0?home():banner(tradeName())+(step<=3?exercise():step===4?risk():progress>=1?exitText():playback())
 card.innerHTML='<div class="article">'+content+'</div>'
 card.scrollTop=0;rail();details()
 $('#live').textContent=mode==='style'?'Desk settings':tradeName()+', '+names[step]
}
function update(){document.body.classList.toggle('static',!motion);changed=true;dirty=true;drawSide(t,step)}
function go(to){
 if(to===5&&!submitted){
  if(step===4){$('#live').textContent='Choose and check your target first.';return}
  to=4
 }
 if(to<4)resetTarget()
 
 step=to;mode=step?'play':'intro';tx=ty=0
 previousEnd=[0,endAt(t,1)-14,endAt(t,1),t.order-7,t.order,t.order][step]
 progress=motion&&step?0:1;playing=motion&&step>0;hover=null
 update();tick(step);body()
}
function customise(){mode='style';step=0;playing=false;tx=ty=0;update();body();tick(2)}
function next(){if(step===5){answers=[];resetTarget()}go((step+1)%6)}
function back(){go(Math.max(0,step-1))}

function finish(){progress=1;playing=false;body();dirty=true;tick(7)}
function run(cmd){
 switch(cmd){
 case 'start':answers=[];resetTarget();go(1);break
 case 'next':next();break
 case 'desk':case 'done':go(0);break
 case 'style':customise();break
 case 'check':
  if(step!==4||rr===null||submitted)return
  submitted=true;dirty=true;tick(rr===planRatio?7:-3);body()
  $('#live').textContent=$('.explain').textContent
  break
 case 'retry':resetTarget();go(4);break
 case 'again':go(step);break
 case 'join':join();break
 case 'expand':expand();break
 case 'finish':finish();break
 case 'pause':
  if(progress>=1){progress=0;playing=true;body()}else{playing=!playing;$('#pause').textContent=playing?'Pause':'Play'}
  break
 case 'reset':theme=0;document.body.dataset.theme=0;showPlant=showMug=true;rain=false;weather();style=false;motion=!reduced.matches;update();body();break
 }
}
$('#settings').onclick=()=>mode==='style'?go(0):customise()
$('#brand').onclick=()=>go(0)
const returnPath='/'
$('#home').href=returnPath
const prevPage=document.referrer?new URL(document.referrer):null
if(prevPage?.origin===location.origin && prevPage.pathname===returnPath && history.length>1){
 document.addEventListener('click',e=>{
  if(e.target.closest('#home,[data-return]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault();history.back()
  }
 })
}
$('#next').onclick=next;$('#back').onclick=back
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.act)run(d.act)
 if(d.step!=null)go(+d.step)
 if(d.pick!=null){
  answers[step]=+d.pick
  all('[data-pick]').forEach(el=>{el.classList.toggle('selected',el===b);el.setAttribute('aria-pressed',el===b)})
  $('#feedback').innerHTML=feedback();tick(data().correct===answers[step]?7:-3)
  if(card.scrollHeight>card.clientHeight)card.scrollTo({top:card.scrollHeight,behavior:motion?'smooth':'instant'})
 }
 if(d.themeid!=null){
  theme=+d.themeid;document.body.dataset.theme=theme
  all('[data-themeid]').forEach(el=>el.setAttribute('aria-pressed',el===b));tick(theme*3);update()
 }
 if(d.toggle){
  const on=b.getAttribute('aria-pressed')!=='true'
  if(d.toggle==='rain'){rain=on;weather()}
  if(d.toggle==='style')style=on
  if(d.toggle==='plant')showPlant=on
  if(d.toggle==='mug')showMug=on
  if(d.toggle==='motion')motion=on
  propsUntil=performance.now()+820;b.setAttribute('aria-pressed',on);tick(3);update()
 }
})
document.addEventListener('input',e=>{
 let item=e.target
 if(item.id==='ratio'){$('[data-act="check"]').disabled=false;rr=+item.value;$('#out').value=rr+':1';$('#tip').textContent=tip();tick(rr);dirty=true}
 if(item.id==='scrub'){
  const prev=progress>=1;progress=+item.value/1000;playing=false;dirty=true
  $('#pause').textContent=progress===1?'Replay':'Play'
  if(prev!==(progress>=1))card.innerHTML='<div class="article">'+banner(tradeName())+(progress>=1?exitText():playback())+'</div>'
 }
})
document.addEventListener('click',e=>{
 if(e.target.id==='ratio'&&rr===null)e.target.dispatchEvent(new Event('input',{bubbles:true}))
})
window.addEventListener('keydown',e=>{
 if(modal.open||e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight')next()
 if(e.key==='ArrowLeft')back()
 if(e.key==='Escape')go(0)
})
let swipe
window.addEventListener('touchstart',e=>{swipe=e.target.closest('input,dialog,button,a')?null:e.touches[0]},{passive:true})
window.addEventListener('touchend',e=>{if(!swipe||modal.open)return;let p=e.changedTouches[0];if(Math.abs(swipe.clientX-p.clientX)>Math.max(68,Math.abs(swipe.clientY-p.clientY)*2))swipe.clientX>p.clientX?next():back();swipe=null},{passive:true})
function changeTarget(e){
 const r=$('#inspect').getBoundingClientRect()
 const scale=screen.bounds
 if(!scale)return
 let price=scale.max-(((e.clientY-r.top)*800/r.height-125)/563)*(scale.max-scale.min)
 let value=Math.min(6,Math.max(1,Math.round(10*(t.entry-price)/(t.stop-t.entry))/10))
 if(rr!==value){$('#ratio').value=value;$('#ratio').dispatchEvent(new Event('input',{bubbles:true}))}
}
$('#inspect').onpointerdown=e=>{
 if(step!==4||submitted)return
 e.currentTarget.setPointerCapture(e.pointerId);changeTarget(e)
}
$('#inspect').onpointermove=e=>{if(step===4&&!submitted&&e.currentTarget.hasPointerCapture(e.pointerId))changeTarget(e)}
$('#inspect').onclick=e=>{if(step!==4||submitted)expand();else if(!e.detail)$('#ratio').focus()}
function expand(){
 if(!step){go(1);return}
 $('#info').innerHTML='<div class="meta">'+tradeName()+'</div><div id="chartFull"></div><p class="note">Reconstructed from George’s Pepperstone US500 charts on TradingView. Intermediate candles are approximate. <a target="_blank" href="'+pdf+'#page=8">Read the entry rules</a></p>'
 $('#chartFull').append(screen);modal.classList.add('large');modal.showModal()
}
modal.addEventListener('close',()=>{modal.classList.remove('large');if(!room)readout.prepend(screen);else screen.remove()})
function cross(e){if(!step||step===4)return;let r=e.currentTarget.getBoundingClientRect();hover=(e.clientX-r.left)/r.width;dirty=true}
for(let el of [screen,$('#inspect')]){
 el.addEventListener('pointermove',cross);el.addEventListener('pointerleave',()=>{hover=null;dirty=true})
}
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&motion){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}})
if(!document.fullscreenEnabled)$('#fullscreen').hidden=true
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#fullscreen').hidden=true}}
document.addEventListener('fullscreenchange',()=>$('#fullscreen').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen'))
window.addEventListener('resize',()=>{dirty=true})
function fallback(){
 room=null;document.body.classList.add('fallback');readout.prepend(screen);dirty=true
 all('[data-toggle="plant"],[data-toggle="mug"]').forEach(el=>el.hidden=true)
}
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden)return
 let dt=Math.min(150,now-renderTime)
 const moving=now<propsUntil||arrival>.001||Math.abs(zoom-(step?1:0))>.0005||Math.abs(pan-tx)>.004||Math.abs(tilt-ty)>.004||Math.abs(focusDesk-(mode==='style'?1:0))>.002
 if(dt<(moving||playing?15:motion&&!step?42:motion&&step<=3?66:9999)&&!dirty)return
 renderTime=now;elapsed+=motion?dt:0
 const ease=motion?1-Math.exp(-dt/148):1
 arrival=motion?arrival*Math.exp(-dt/410):0
 if(arrival<.001)arrival=0
 pan+=(tx-pan)*ease;tilt+=(ty-tilt)*ease;zoom+=((step?1:0)-zoom)*ease;focusDesk+=((mode==='style'?1:0)-focusDesk)*ease
 if(playing&&!modal.open){
  progress=Math.min(1,progress+dt/(step===5?7300:step===4?120:1700))
  if(step===5)$('#scrub').value=progress*1000
  if(progress>=1){playing=false;if(step===5)finish()}
  dirty=true
 }
 const last=step===5?t.order+(t.bars.length-1-t.order)*progress:step?previousEnd+(endAt(t,step)-previousEnd)*progress:endAt(t,0)
 let redraw=dirty||changed||(!step&&motion)||((step===2||step===3)&&motion)
 if(redraw)chart(t,step,last,rr,elapsed,hover,style,submitted)
 if(room){
  const rect=room({zoom,pan,tilt,time:elapsed,theme,showMug,showPlant,dirty:redraw,viewDesk:focusDesk,arrival,motion})
  vapor.style.left=rect.cupX*100+'%';vapor.style.top=rect.cupY*100+'%';vapor.style.opacity=showMug?Math.max(0,1-zoom*4):0
  readout.style.cssText='left:'+rect.x*100+'%;top:'+rect.y*100+'%;width:'+rect.width*100+'%'
 }
 sky.style.transform='translate3d('+(-pan*.52)+'%,'+(-tilt*.46)+'%,0) scale('+(1+zoom*.15)+')'
 dirty=false;changed=false
}
go(0)
function hardware(){
 if(location.search.includes('lite'))return false
 let c=$('#room'),gl=c.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 if(!gl)return false
 let debug=gl.getExtension('WEBGL_debug_renderer_info')
 return !debug||!/swiftshader|llvmpipe|software renderer|softpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))||location.search.includes('webgl')
}
async function lightweight(){
 try{room=(await import('./lite.js')).lite();$('#room').hidden=true;update()}
 catch{fallback()}
}
try{
 if(hardware()){
  let factory=await import('./room.js')
  room=factory.room($('#room'))
  $('#room').addEventListener('webglcontextlost',lightweight)
 }else await lightweight()
}catch{await lightweight()}
requestAnimationFrame(frame)
