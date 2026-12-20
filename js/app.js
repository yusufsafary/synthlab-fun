
function hashSeed(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function drawSeed(){
 const c=document.getElementById('seedCanvas');if(!c)return;
 const input=document.getElementById('seedInput');const label=document.getElementById('seedLabel');
 const raw=(input&&input.value.trim())||'7A3F';const seed=hashSeed(raw);const r=rng(seed);
 const ctx=c.getContext('2d');const W=c.width,H=c.height;
 ctx.fillStyle='#0a0518';ctx.fillRect(0,0,W,H);
 const cx=W*(.35+r()*.3),cy=H*(.35+r()*.3);
 for(let i=78;i>0;i--){const rad=i*9+r()*8;const hue=255+r()*70;
  ctx.beginPath();ctx.strokeStyle=`hsla(${hue},90%,${45+r()*30}%,${.25+r()*.6})`;ctx.lineWidth=1+r()*2.4;
  for(let a=0;a<=Math.PI*2+.1;a+=.06){const wob=1+.16*Math.sin(a*(3+Math.floor(r()*5))+i*.35);
   const x=cx+Math.cos(a)*rad*wob,y=cy+Math.sin(a)*rad*wob;a===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke()}
 ctx.strokeStyle='rgba(103,232,249,.9)';ctx.lineWidth=2.5;ctx.beginPath();
 for(let x=0;x<=W;x+=6){const y=cy+Math.sin(x*.02+seed%9)*70*Math.sin(x*.004+1);x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();
 for(let i=0;i<260;i++){ctx.fillStyle=`rgba(255,255,255,${r()*.85})`;ctx.fillRect(r()*W,r()*H,1.6,1.6)}
 ctx.fillStyle='rgba(242,236,255,.92)';ctx.font='700 22px monospace';ctx.fillText('SYNTHLAB · SEED '+raw.toUpperCase(),28,H-30);
 if(label)label.textContent='Seed '+raw.toUpperCase()+' · signal '+(55+r()*45).toFixed(1);
}
let audioCtx=null,oscNodes=[];
function playSeed(){
 const input=document.getElementById('seedInput');const raw=(input&&input.value.trim())||'7A3F';
 const seed=hashSeed(raw);const r=rng(seed);
 if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 audioCtx.resume();stopSeed();
 const master=audioCtx.createGain();master.gain.value=.16;master.connect(audioCtx.destination);oscNodes.push(master);
 const root=82.41*Math.pow(2,Math.floor(r()*5)/12);
 [1,1.5,2,3].forEach((m,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=i?'sine':'triangle';o.frequency.value=root*m;g.gain.value=.5/(i+1);
  o.connect(g);g.connect(master);o.start();oscNodes.push(o)});
 const scale=[0,3,5,7,10,12,15];
 for(let i=0;i<16;i++){const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type='sine';o.frequency.value=root*2*Math.pow(2,scale[Math.floor(r()*scale.length)]/12);
  const t=audioCtx.currentTime+i*.36;g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(.34,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.55);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+.6);oscNodes.push(o)}
 const btn=document.getElementById('playBtn');if(btn)btn.textContent='PLAYING · TAP STOP';
}
function stopSeed(){oscNodes.forEach(n=>{try{n.stop?n.stop():n.disconnect()}catch(e){}});oscNodes=[];
 const btn=document.getElementById('playBtn');if(btn)btn.textContent='PLAY SEED SOUND'}
document.addEventListener('DOMContentLoaded',()=>{drawSeed();
 const b=document.getElementById('seedBtn');if(b)b.addEventListener('click',drawSeed);
 const p=document.getElementById('playBtn');if(p)p.addEventListener('click',playSeed);
 const s=document.getElementById('stopBtn');if(s)s.addEventListener('click',stopSeed);
 const rnd=document.getElementById('randomBtn');if(rnd)rnd.addEventListener('click',()=>{
  document.getElementById('seedInput').value=Math.floor(Math.random()*65535).toString(16).toUpperCase().padStart(4,'0');drawSeed()});
});
