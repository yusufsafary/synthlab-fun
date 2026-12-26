
function hashSeed(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function drawSeed(){
 const c=document.getElementById('seedCanvas');if(!c)return;
 const input=document.getElementById('seedInput');const label=document.getElementById('seedLabel');
 const raw=(input&&input.value.trim())||'7A3F';const seed=hashSeed(raw);const r=rng(seed);
 const ctx=c.getContext('2d');const W=c.width,H=c.height;
 ctx.fillStyle='#0a0614';ctx.fillRect(0,0,W,H);
 const cx=W*(.35+r()*.3),cy=H*(.35+r()*.3);const fam=3+Math.floor(r()*5);
 for(let i=84;i>0;i--){const rad=i*9.5+r()*8;const hue=252+r()*72;
  ctx.beginPath();ctx.strokeStyle=`hsla(${hue},92%,${42+r()*34}%,${.22+r()*.62})`;ctx.lineWidth=.8+r()*2.6;
  for(let a=0;a<=Math.PI*2+.1;a+=.055){const wob=1+.17*Math.sin(a*fam+i*.35);
   const x=cx+Math.cos(a)*rad*wob,y=cy+Math.sin(a)*rad*wob;a===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke()}
 ctx.strokeStyle='rgba(125,232,247,.92)';ctx.lineWidth=2.6;ctx.beginPath();
 for(let x=0;x<=W;x+=6){const y=cy+Math.sin(x*.02+seed%9)*76*Math.sin(x*.004+1);x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();
 for(let i=0;i<300;i++){ctx.fillStyle=`rgba(243,236,221,${r()*.85})`;ctx.fillRect(r()*W,r()*H,1.7,1.7)}
 ctx.fillStyle='rgba(243,236,221,.94)';ctx.font='700 21px monospace';
 ctx.fillText('SYNTHLAB · STUDY · SEED '+raw.toUpperCase(),26,H-28);
 if(label)label.textContent='Study seed '+raw.toUpperCase()+' · resonance '+(55+r()*45).toFixed(1);
}
let audioCtx=null,oscNodes=[];
function playSeed(){
 const input=document.getElementById('seedInput');const raw=(input&&input.value.trim())||'7A3F';
 const seed=hashSeed(raw);const r=rng(seed);
 if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 audioCtx.resume();stopSeed(true);
 const master=audioCtx.createGain();master.gain.value=.15;master.connect(audioCtx.destination);oscNodes.push(master);
 const root=82.41*Math.pow(2,Math.floor(r()*5)/12);
 [1,1.5,2,3].forEach((m,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=i?'sine':'triangle';o.frequency.value=root*m;g.gain.value=.5/(i+1);
  o.connect(g);g.connect(master);o.start();oscNodes.push(o)});
 const scale=[0,3,5,7,10,12,15];
 for(let i=0;i<16;i++){const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type='sine';o.frequency.value=root*2*Math.pow(2,scale[Math.floor(r()*scale.length)]/12);
  const t=audioCtx.currentTime+i*.36;g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(.32,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.55);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+.6);oscNodes.push(o)}
 const btn=document.getElementById('playBtn');if(btn)btn.textContent='SOUNDING · TAP STOP';
}
function stopSeed(keep){oscNodes.forEach(n=>{try{n.stop?n.stop():n.disconnect()}catch(e){}});oscNodes=[];
 if(!keep){const btn=document.getElementById('playBtn');if(btn)btn.textContent='▶ PLAY STUDY'}}
function toggleHero(){
 const v=document.getElementById('heroVideo');const labels=document.querySelectorAll('.listen-label');
 if(!v){window.location.href='/sound';return}
 if(v.muted){v.muted=false;v.play();labels.forEach(l=>l.textContent='■ SILENCE MOVEMENT I')}
 else{v.muted=true;labels.forEach(l=>l.textContent='▶ LISTEN · MOVEMENT I')}
}
document.addEventListener('DOMContentLoaded',()=>{drawSeed();
 const b=document.getElementById('seedBtn');if(b)b.addEventListener('click',drawSeed);
 const p=document.getElementById('playBtn');if(p)p.addEventListener('click',playSeed);
 const s=document.getElementById('stopBtn');if(s)s.addEventListener('click',()=>stopSeed(false));
 const rnd=document.getElementById('randomBtn');if(rnd)rnd.addEventListener('click',()=>{
  document.getElementById('seedInput').value=Math.floor(Math.random()*65535).toString(16).toUpperCase().padStart(4,'0');drawSeed()});
 document.querySelectorAll('.listen-btn').forEach(x=>x.addEventListener('click',toggleHero));
});

document.querySelectorAll('.wl-form').forEach(function(form){
 form.addEventListener('submit',async function(ev){
  ev.preventDefault();
  const status=form.querySelector('.wl-status');
  const btn=form.querySelector('button[type=submit]');
  const wallet=form.wallet.value.trim();
  const x=form.x_handle.value.trim();
  status.className='wl-status';
  if(!/^0x[0-9a-fA-F]{40}$/.test(wallet)){status.textContent='Enter a valid EVM wallet address (0x plus 40 hex characters).';status.classList.add('err');return}
  btn.disabled=true;btn.textContent='RECORDING ENTRY';
  try{
   const r=await fetch('https://synthlab-wl.houseartbase.workers.dev/entry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({wallet:wallet,x_handle:x,company:form.company.value})});
   const d=await r.json().catch(function(){return{}});
   if(r.ok&&d.success){status.textContent=d.message||'Entry recorded. Welcome to a listening room.';form.wallet.value='';form.x_handle.value='';btn.textContent='ENTRY RECORDED'}
   else{status.textContent=d.message||'Entry failed. Please try again.';status.classList.add('err');btn.disabled=false;btn.textContent='JOIN WHITELIST'}
  }catch(e){status.textContent='Network error. Please try again.';status.classList.add('err');btn.disabled=false;btn.textContent='JOIN WHITELIST'}
 });
});
/* v5 claim countdown, checker, copy */
(function(){
 var start=new Date('2026-12-26T12:00:00Z').getTime();
 var end=new Date('2027-01-02T12:00:00Z').getTime();
 function pad(n){return String(n).padStart(2,'0')}
 function tick(){
  var now=Date.now();var label=document.getElementById('countLabel');
  var target=now<start?start:end;var diff=Math.max(0,target-now);
  var d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),
      m=Math.floor(diff%3600000/60000),sec=Math.floor(diff%60000/1000);
  var set=function(id,v){var e=document.getElementById(id);if(e)e.textContent=v};
  set('cdD',pad(d));set('cdH',pad(h));set('cdM',pad(m));set('cdS',pad(sec));
  if(label)label.textContent=now<start?'CLAIM OPENS IN':(now<end?'CLAIM LIVE · CLOSES IN':'CLAIM CLOSED');
  document.querySelectorAll('.claim-state').forEach(function(e){
   e.textContent=now<start?'OPENS 26 DEC 2026 · 12:00 UTC':(now<end?'CLAIM LIVE NOW':'CLAIM CLOSED 2 JAN 2027 · 12:00 UTC')});
 }
 tick();setInterval(tick,1000);
 var eligible=null;
 function loadEligible(){
  if(eligible)return Promise.resolve(eligible);
  return fetch('/data/eligible.json?v=7').then(function(r){if(!r.ok)throw new Error('load');return r.json()})
   .then(function(list){eligible=new Set(list.map(function(a){return a.toLowerCase()}));return eligible});
 }
 document.querySelectorAll('.check-form').forEach(function(form){
  form.addEventListener('submit',function(ev){
   ev.preventDefault();
   var input=form.querySelector('input[name=wallet]');
   var out=form.parentElement.querySelector('.check-result');
   var wallet=input.value.trim();
   out.className='check-result show';
   if(!/^0x[0-9a-fA-F]{40}$/.test(wallet)){
    out.classList.add('no');out.innerHTML='<b>Check address</b>Enter a valid EVM wallet: 0x plus 40 hex characters.';return}
   out.innerHTML='<b>Reading snapshot record</b>841 eligible wallets, one free claim each.';
   loadEligible().then(function(set){
    if(set.has(wallet.toLowerCase())){
     out.className='check-result show ok';
     out.innerHTML='<b>Eligible · 1 free</b>Wallet <span class="addr">'+wallet+'</span> holds a seat in Listening Room. Claim opens 26 Dec 2026, 12:00 UTC and closes 2 Jan 2027, 12:00 UTC on OpenSea.';
    }else{
     out.className='check-result show no';
     out.innerHTML='<b>Not in snapshot</b>Wallet <span class="addr">'+wallet+'</span> was not recorded among 841 eligible $SYNTH holders at snapshot block 64,768,968.';
    }
   }).catch(function(){
    out.className='check-result show no';
    out.innerHTML='<b>Record unavailable</b>Eligible list failed to load. Retry, or read <a href="/data/eligible.txt" style="text-decoration:underline">eligible.txt</a> directly.';
   });
  });
 });
 document.querySelectorAll('[data-copy]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var v=btn.getAttribute('data-copy');
   function done(){btn.textContent='COPIED';setTimeout(function(){btn.textContent='COPY'},1600)}
   if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(done).catch(done)}
   else{var t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove();done()}
  });
 });
})();
