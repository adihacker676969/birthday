const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
// Minimal shared controls: chapter navigation is presented by the illustrated signboards,
// not a crowded top-corner menu. Keep the optional music control available discreetly.
function mountNav(){const host=$('[data-nav]');if(!host)return;host.innerHTML=`<div class="music-dock"><button class="music-btn" id="music-toggle" type="button" aria-label="Play or pause birthday music">♫ Music</button><audio id="birthday-audio" loop preload="none" src="assets/birthday-music.mp3"></audio><span id="music-status" class="music-status" aria-live="polite"></span></div>`}
mountNav();
// Clickable signboard mascots at the bottom of the welcome and countdown chapters.
$$('[data-mascot-next]').forEach(link=>link.addEventListener('click',e=>{
 e.preventDefault();if(link.classList.contains('is-leaving'))return;
 link.classList.add('is-leaving');document.body.classList.add('chapter-leaving');
 const target=link.getAttribute('href');setTimeout(()=>{location.href=target;},360);
}));

// Password gate — playful entry, not secure authentication.
if($('.keypad')){
 if(sessionStorage.getItem('hjPortalEntered')==='yes'){
  sessionStorage.removeItem('hjPortalEntered');
  const arrival=document.createElement('div');
  arrival.className='portal-arrival-flash';
  document.body.append(arrival);
  requestAnimationFrame(()=>arrival.classList.add('is-fading'));
  setTimeout(()=>arrival.remove(),1050);
 }
 let code='',unlocking=false;const out=$('.code-display');function draw(){out.innerHTML=[0,1,2,3].map(i=>`<span class=\"digit\">${code[i]?'●':''}</span>`).join('')}function add(n){if(unlocking)return;if(code.length<4){code+=n;draw()}if(code.length===4)setTimeout(check,180)}function showBirthdayReveal(){const scene=document.createElement('div');scene.className='birthday-reveal';scene.innerHTML=`<div class=\"reveal-vignette\"></div><div class=\"cake-stage\"><div class=\"cake-halo\"></div><div class=\"cake-3d\" aria-label=\"Glowing birthday cake\">🎂</div><div class=\"cake-spark cake-spark-one\">✦</div><div class=\"cake-spark cake-spark-two\">✧</div><div class=\"cake-spark cake-spark-three\">✦</div></div><div class=\"surprise-copy\"><span>A MOMENT MADE FOR YOU</span><strong>A LITTLE SURPRISE FOR YOU</strong></div>`;document.body.append(scene);requestAnimationFrame(()=>scene.classList.add('reveal-active'));setTimeout(()=>{scene.classList.add('reveal-exit');setTimeout(()=>location.href='welcome.html',850)},3900)}function check(){if(unlocking)return;if(code==='0912'){unlocking=true;sessionStorage.setItem('hjUnlocked','yes');document.body.classList.add('gate-unlocking');setTimeout(showBirthdayReveal,650)}else{$('.error').textContent='Oops! That is not the birthday code. Try again!';$('.lock-card').animate([{transform:'translateX(0)'},{transform:'translateX(-9px)'},{transform:'translateX(9px)'},{transform:'translateX(0)'}],360);code='';draw()}}$$('[data-key]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.key)));$('#clear')?.addEventListener('click',()=>{if(unlocking)return;code='';draw();$('.error').textContent=''});$('#back')?.addEventListener('click',()=>{if(unlocking)return;code=code.slice(0,-1);draw()});document.addEventListener('keydown',e=>{if(unlocking)return;if(/^\d$/.test(e.key))add(e.key);if(e.key==='Backspace'){code=code.slice(0,-1);draw()}if(e.key==='Enter'&&code.length===4)check()});draw()}
// Birthday countdown to midnight IST on 9 December 2026.
if($('#timer')){const target=new Date('2026-12-09T00:00:00+05:30').getTime();function tick(){let d=Math.max(0,target-Date.now());const vals=[Math.floor(d/86400000),Math.floor(d/3600000)%24,Math.floor(d/60000)%60,Math.floor(d/1000)%60];['days','hours','minutes','seconds'].forEach((k,i)=>{const el=$(`[data-${k}]`);if(el)el.textContent=String(vals[i]).padStart(2,'0')});if(d===0)$('#countdown-title').textContent='IT’S HJ DAY!'}tick();setInterval(tick,1000);const cake=$('#cake-intro');setTimeout(()=>cake?.remove(),2300);function confetti(){for(let i=0;i<18;i++){const p=document.createElement('i');p.className='confetti';p.style.left=Math.random()*100+'%';p.style.background=['#d5a64d','#d98da2','#8fb6a0','#e9c982'][i%4];p.style.animationDelay=Math.random()*.8+'s';$('.countdown-stage').append(p);setTimeout(()=>p.remove(),5000)}}function burst(){const f=document.createElement('i');f.className='firework';f.style.left=(18+Math.random()*64)+'%';f.style.top=(18+Math.random()*45)+'%';$('.countdown-stage').append(f);setTimeout(()=>f.remove(),1400)}setTimeout(confetti,700);setTimeout(burst,900);setTimeout(burst,1550);setInterval(()=>{confetti();burst();setTimeout(burst,500)},10000)}
// Photo placeholder click-to-zoom, supports user-added images.
$$('[data-photo]').forEach(card=>card.addEventListener('click',()=>{const img=$('img',card);if(!img)return;const modal=$('#photo-modal');if(!modal)return;$('#modal-img').src=img.src;modal.classList.add('open')}));$('#modal-close')?.addEventListener('click',()=>$('#photo-modal').classList.remove('open'));$('#photo-modal')?.addEventListener('click',e=>{if(e.target.id==='photo-modal')e.currentTarget.classList.remove('open')});
// Secret letter: lightweight paragraph typewriter, winged envelope flight, and scroll-safe reveal.
if($('#envelope')){
 const env=$('#envelope'),paper=$('#letter-paper'),hint=$('#letter-hint');let opened=false,typingTimer=null;
 function startTyping(){
  if(!paper||paper.dataset.typed==='yes')return;paper.dataset.typed='yes';
  const paragraphs=$$('.letter-body p',paper);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){paragraphs.forEach(p=>p.style.visibility='visible');return;}
  const originals=paragraphs.map(p=>p.textContent);
  paragraphs.forEach(p=>{p.textContent='';p.classList.add('typing-line');});
  let pi=0,ci=0;
  typingTimer=setInterval(()=>{
   if(pi>=paragraphs.length){clearInterval(typingTimer);return;}
   const p=paragraphs[pi],full=originals[pi];
   ci=Math.min(ci+1,full.length);p.textContent=full.slice(0,ci);
   if(ci>=full.length){p.classList.remove('typing-line');pi++;ci=0;}
  },38);
 }
 function openLetter(){if(opened)return;opened=true;env.classList.add('open');hint.textContent='A little note, from me to you ❤️';
  // Let the flap open first, then bring the letter forward while the winged envelope flies away.
  setTimeout(()=>{paper.classList.add('visible');env.classList.add('fly-away');paper.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(startTyping,420);},1050);
 }
 env.addEventListener('click',openLetter);env.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openLetter();}});
 // Gentle paper tilt without replacing the reveal transform or affecting layout.
 paper.addEventListener('pointermove',e=>{if(innerWidth<800||!paper.classList.contains('visible'))return;const r=paper.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;paper.style.setProperty('--tilt-x',`${-y*1.1}deg`);paper.style.setProperty('--tilt-y',`${x*1.4}deg`);});
 paper.addEventListener('pointerleave',()=>{paper.style.setProperty('--tilt-x','0deg');paper.style.setProperty('--tilt-y','0deg');});
}
// Personalised friendship quiz.
const quiz=[{q:'What is HJ’s legendary life philosophy?',a:['Joy in your heart and CHATAK in your mind','Sleep first, think later','No badminton, no life'],c:0,why:'The one and only: JOY × CHATAK!'}, {q:'Where did this friendship begin?',a:['At the library','Playing badminton near the G8 building','During a group project'],c:1,why:'The badminton court was the beginning!'}, {q:'Which month is HJ’s birthday month?',a:['November','January','December'],c:2,why:'December — the birthday month!'}, {q:'What has this friendship included?',a:['Only serious conversations','Highs, lows, laughter and a little chaos','A perfectly peaceful year'],c:1,why:'A proper friendship roller coaster.'}];if($('#quiz-box')){let qi=0,score=0;function render(){const q=quiz[qi];$('#quiz-progress').textContent=`Question ${qi+1} of ${quiz.length}`;$('#quiz-question').textContent=q.q;$('#quiz-choices').innerHTML=q.a.map((a,i)=>`<button class="choice" data-answer="${i}">${a}</button>`).join('');$('.feedback').textContent='';$$('[data-answer]').forEach(b=>b.onclick=()=>{const ok=+b.dataset.answer===q.c;if(ok)score++;$('.feedback').textContent=(ok?'Correct! ':'Not quite! ')+q.why;$$('[data-answer]').forEach(x=>x.disabled=true);$('#quiz-next').hidden=false})}render();$('#quiz-next').onclick=()=>{qi++;if(qi<quiz.length)render();else{$('#quiz-box').innerHTML=`<div class="center"><div style="font-size:3rem">🎉</div><h2 style="font:600 2rem Playfair Display">You scored ${score}/${quiz.length}!</h2><p class="muted">Whether you got every answer right or not, you are officially part of the HJ chaos archive.</p><button class="btn" onclick="location.reload()">Play again</button></div>`}}}
// Gift reveal.
$('#gift-open')?.addEventListener('click',()=>{$('#gift-reveal').classList.add('show');$('#gift-open').textContent='🎁 Opened!'});
// Audio is optional; add assets/birthday-music.mp3 when supplied. User starts playback.
const audio=$('#birthday-audio');const musicBtn=$('#music-toggle');musicBtn?.addEventListener('click',async()=>{if(!audio)return;const isPill=musicBtn.classList.contains('door-music-pill');if(audio.paused){try{await audio.play();if(isPill){musicBtn.classList.add('is-playing');musicBtn.setAttribute('aria-pressed','true');}else{musicBtn.textContent='♫ Pause music';}$('#music-status').textContent=isPill?'':'Music is playing.';}catch(e){$('#music-status').textContent='Add your music file at assets/birthday-music.mp3 first.'}}else{audio.pause();if(isPill){musicBtn.classList.remove('is-playing');musicBtn.setAttribute('aria-pressed','false');}else{musicBtn.textContent='♫ Play music';}$('#music-status').textContent=isPill?'':'Music paused.';}});
// Stable custom cursor: coordinates are assigned to fixed-position elements directly,
// so scrolling does not desynchronise the pointer from the visible cursor.
if(window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.body.classList.add('custom-cursor-active');
 const core=document.createElement('div'),aura=document.createElement('div');
 core.className='cursor-core';aura.className='cursor-aura';
 core.setAttribute('aria-hidden','true');aura.setAttribute('aria-hidden','true');document.body.append(core,aura);
 let tx=innerWidth/2,ty=innerHeight/2,ax=tx,ay=ty,raf=0;
 function move(e){tx=e.clientX;ty=e.clientY;core.style.left=tx+'px';core.style.top=ty+'px';if(!raf)raf=requestAnimationFrame(follow);}
 function follow(){ax+=(tx-ax)*.22;ay+=(ty-ay)*.22;aura.style.left=ax+'px';aura.style.top=ay+'px';if(Math.abs(tx-ax)+Math.abs(ty-ay)>.25)raf=requestAnimationFrame(follow);else raf=0;}
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerdown',()=>document.body.classList.add('cursor-pressed'));
 document.addEventListener('pointerup',()=>document.body.classList.remove('cursor-pressed'));
 document.addEventListener('pointerover',e=>{if(e.target.closest('a,button,[role="button"],input,textarea,select,.polaroid'))document.body.classList.add('cursor-hover');});
 document.addEventListener('pointerout',e=>{if(e.target.closest('a,button,[role="button"],input,textarea,select,.polaroid')&&!e.relatedTarget?.closest('a,button,[role="button"],input,textarea,select,.polaroid'))document.body.classList.remove('cursor-hover');});
}

// Welcome page only: gentle pointer-driven 3D card tilt and layered depth.
if(document.body.classList.contains('welcome-3d')){
 const card=$('.welcome-card');
 if(card && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  let frame=0;
  card.addEventListener('pointermove',e=>{
   const r=card.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5;
   if(frame)cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{card.style.transform=`perspective(1250px) rotateX(${-ny*5}deg) rotateY(${nx*6}deg) translateY(-3px)`;});
  });
  card.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);card.style.transition='transform .55s cubic-bezier(.2,.75,.25,1), box-shadow .35s';card.style.transform='perspective(1250px) rotateX(0) rotateY(0) translateY(0)';setTimeout(()=>card.style.transition='',560);});
 }
}
