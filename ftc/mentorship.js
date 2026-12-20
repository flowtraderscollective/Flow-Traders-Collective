// Load once with defer. Use data-ftc-mentorship on a link or button.
(() => {
 if (document.getElementById('ftc-membership')) return
 const template=document.createElement('template')
 template.innerHTML=`<dialog id="ftc-membership" aria-labelledby="ftc-membership-title"><button type="button" autofocus class="dismiss" aria-label="Close"><svg aria-hidden="true" class="i close" viewBox="0 0 24 24"><path d="M5 5l14 14m0-14L5 19"/></svg></button>
<div class="meta">Flow Traders Collective</div><h2 id="ftc-membership-title">One plan,<br>everything included.</h2>
<p>Learn a price action strategy you can practise across markets, including forex and gold. No upsells, no signal tiers. Your price is locked in for as long as you stay.</p>
<ul><li>Two live Zoom calls a week, Tue &amp; Thu at 6pm UK</li><li>Daily prep on the Nasdaq 100, S&amp;P 500 and DAX</li><li>Strategy course, trade reviews and call recordings</li><li>Private Discord community and Q&amp;A</li></ul>
<a class="primary" data-checkout href="https://www.launchpass.com/flow-traders-collective/discord-b" target="_blank" rel="noopener">Join for €150/month <svg aria-hidden="true" class="i up" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
<p class="note">Auto-renews monthly through LaunchPass. Cancel anytime.</p><p class="note">For education only. Trading carries a high risk of loss. These examples do not predict your results.</p>
<div class="footlinks"><a class="ftc-guide" href="/the-basics-of-the-ftc-strategy.pdf">Free guide</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/risk-disclosure">Risk disclosure</a><a href="mailto:toskovcapital@gmail.com">Contact</a></div></dialog>`
 const popup=template.content.firstElementChild
 document.body.append(popup)
 document.addEventListener('click', event => {
   const trigger=event.target.closest('[data-ftc-mentorship]')
   if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
   event.preventDefault()
   if (popup.open) return
   trigger.focus({preventScroll:true})
   popup.showModal()
   popup.scrollTop=0
 })
 popup.querySelector('.dismiss').onclick=()=>popup.close()
 popup.addEventListener('click',event=>{
   if (event.target!==popup) return
   const r=popup.getBoundingClientRect()
   if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) popup.close()
 })
 popup.querySelector('.ftc-guide').onclick=event=>{
   const trigger=[...document.querySelectorAll('[data-open-guide]')].find(el=>el.getClientRects().length)
   if(!trigger) return
   event.preventDefault()
   event.stopPropagation()
   popup.close()
   trigger.click()
 }
})()
