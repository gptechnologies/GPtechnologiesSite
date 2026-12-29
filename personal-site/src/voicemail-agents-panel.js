/* GPTechnologies — Voicemail Agents motion panel.
   Dependency-free custom element. Call animation is illustrative only. */
(() => {
  if (customElements.get('voicemail-agents-panel')) return;
  const TEMPLATE = `<div id="gpt-voice-motion">
  <div class="voice-panel" aria-label="Voicemail Agents product gallery animation">
    <canvas class="voice-glass" role="img" aria-label="A sculptural glass soundwave carries a call from incoming to answered, followed by a meeting booking and confirmation."></canvas>
    <div class="voice-shade"></div>
    <div class="voice-copy">
      <h3>Voicemail Agents</h3>
      <p>Replace voicemail with an AI agent that answers client questions, books meetings, schedules follow-ups, and sends confirmations.</p>
    </div>
    <div class="voice-example">
      <div class="voice-state-icon">
        <span data-icon="0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3v6h6M22 3l-6 6"/><path d="M21 16.5v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 4.6 3h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2L8.2 11a14 14 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2-.6l3 .5a2 2 0 0 1 1.7 2.1z"/></svg></span>
        <span data-icon="1" hidden><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3a6 6 0 0 1 5 5M16 7a2 2 0 0 1 1 1"/><path d="M20 16.5v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 3.6 3h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2L7.2 11a14 14 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2-.6l3 .5a2 2 0 0 1 1.7 2.1z"/></svg></span>
        <span data-icon="2" hidden><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5 2 2 4-4"/></svg></span>
        <span data-icon="3" hidden><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 12 4 4 9-9m-3 9 2 2 7-7"/></svg></span>
      </div>
      <div class="voice-state-text">
        <div class="voice-meta">EXAMPLE CALL</div>
        <div class="voice-state">Incoming call</div>
        <div class="voice-detail">Your customer is calling</div>
      </div>
    </div>
    <div class="voice-sequence" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
  </div>
</div>
<style>

#gpt-voice-motion { font-family: DM, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; width:100%; }
#gpt-voice-motion * { box-sizing:border-box; }
#gpt-voice-motion .voice-panel { position:relative; overflow:hidden; background:#101318; color:#f5f5f7; border:1px solid #ffffff12; border-radius:5px; isolation:isolate; width:100%; aspect-ratio:3/1; min-height:310px; }
#gpt-voice-motion .voice-glass { position:absolute; display:block; inset:0; width:100%; height:100%; }
#gpt-voice-motion .voice-shade { position:absolute; inset:0; pointer-events:none; background:linear-gradient(180deg, rgba(8,10,15,.08), rgba(8,10,15,.22) 37%, rgba(8,10,15,0) 65%, rgba(6,9,13,.14)); }
#gpt-voice-motion .voice-copy { position:absolute; z-index:2; top:14%; left:6%; right:6%; text-align:center; text-shadow:0 2px 24px #080a10af; }
#gpt-voice-motion .voice-copy h3 { margin:0; font-weight:700; font-size:clamp(32px,6.3vw,65px);font-size:clamp(26px,6.3cqi,85px); letter-spacing:-.055em; line-height:1.05; color:#f8f8fa; }
#gpt-voice-motion .voice-copy p { font-size:clamp(12px,1.65vw,15.5px);font-size:clamp(12px,1.65cqi,17px); font-weight:450; line-height:1.55; margin:12px auto 0; max-width:700px; color:#f0f0f1dd; }
#gpt-voice-motion .voice-example { position:absolute; z-index:3; right:3.4%; bottom:8%; width:clamp(205px,27%,270px); display:flex; gap:12px; align-items:center; padding:12px 15px; min-height:70px; border:1px solid #dce6eb24; border-radius:11px; background:linear-gradient(120deg,#20282de8,#11171ce8); box-shadow:0 12px 32px #0005, inset 0 1px 0 #fff0; backdrop-filter:blur(15px); transition:border-color .55s,background .55s,box-shadow .55s,transform .55s; color:#dfe5e7; }
#gpt-voice-motion .voice-example.success { border-color:#8ee3ba61; background:linear-gradient(125deg,#19352fe8,#101a1ce8); box-shadow:0 12px 36px #0005,0 0 28px #83e7c41c; }
#gpt-voice-motion .voice-state-icon { width:34px; height:34px; flex:0 0 34px; border-radius:50%; background:#ffffff12; color:#d5e1e1; display:grid; place-items:center; transition:color .4s,background .4s; }
#gpt-voice-motion .voice-example.success .voice-state-icon { color:#a1efd1; background:#91ebc91d; }
#gpt-voice-motion .voice-state-icon span { display:grid; place-items:center; }
#gpt-voice-motion .voice-state-icon span[hidden]{display:none;}
#gpt-voice-motion .voice-state-icon svg { width:18px; height:18px; }
#gpt-voice-motion .voice-state-text{min-width:0}
#gpt-voice-motion .voice-meta{font-size:9px;letter-spacing:.08em;font-weight:550;color:#a5b0b4;margin-bottom:4px}
#gpt-voice-motion .voice-state{font-size:15px;line-height:1.2;font-weight:600;letter-spacing:-.025em;color:#f7f7f8}
#gpt-voice-motion .voice-detail{font-size:11px;line-height:1.4;margin-top:4px;color:#c3cbce;}
#gpt-voice-motion .voice-sequence {position:absolute;left:4%;bottom:10%;display:flex;gap:5px;z-index:2}
#gpt-voice-motion .voice-sequence span{width:19px;height:2px;border-radius:10px;background:#d4e6e92e;transition:background .55s,box-shadow .55s;}
#gpt-voice-motion .voice-sequence span.done{background:#8ee3ba;box-shadow:0 0 8px #8ee3ba55}
#gpt-voice-motion .voice-panel:hover .voice-example{transform:translateY(-2px)}
@container (max-width:380px){
  #gpt-voice-motion .voice-sequence{display:none}
}
@container (max-width:600px){
  #gpt-voice-motion .voice-panel{aspect-ratio:1.65/1;min-height:310px;}
  #gpt-voice-motion .voice-copy{top:12%;left:7%;right:7%}
  #gpt-voice-motion .voice-copy p{font-size:12px;line-height:1.5;margin-top:10px}
  #gpt-voice-motion .voice-example{right:5%;bottom:7%;min-height:61px;padding:9px 11px;width:193px;gap:9px}
  #gpt-voice-motion .voice-state{font-size:13px}
  #gpt-voice-motion .voice-detail{font-size:10.5px}
  #gpt-voice-motion .voice-state-icon{width:30px;height:30px;flex-basis:30px}
  #gpt-voice-motion .voice-sequence{left:5%;bottom:9%}
  #gpt-voice-motion .voice-sequence span{width:13px}
}
@media(prefers-reduced-motion:reduce){#gpt-voice-motion .voice-example{transition:none}}

:host {display:block; width:100%; container-type:inline-size; font-family:inherit;}
:host([hidden]){display:none}
#gpt-voice-motion [hidden]{display:none!important}

</style>`;
  class VoicemailAgentsPanel extends HTMLElement {
    constructor() { super(); this.attachShadow({ mode: 'open' }); }
    connectedCallback() {
      if (this._voiceCleanup) return;
      this.shadowRoot.innerHTML = TEMPLATE;
const root=this.shadowRoot.getElementById('gpt-voice-motion');
 const panel=root.querySelector('.voice-panel'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const abort=new AbortController(), signal=abort.signal;
 const box=root.querySelector('.voice-example'), stateText=root.querySelector('.voice-state'), detailText=root.querySelector('.voice-detail');
 const indicators=Array.from(root.querySelectorAll('.voice-sequence span')), icons=Array.from(root.querySelectorAll('[data-icon]'));
 const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stages=[
   ['Incoming call','Your customer is calling'],
   ['AI answered','Helping your customer'],
   ['Meeting booked','Tuesday · 10:00 AM'],
   ['Confirmation sent','Customer and business notified']
 ];
 const LOOP=12;
 let w=1,h=1,dpr=1,elapsed=motionPreference.matches?9:(this.elapsed || 0),last=null,stage=-1,hoverX=0,hoverY=0,targetX=0,targetY=0,frame=0,visible=true;
 function resize(){
   const b=canvas.getBoundingClientRect();w=b.width;h=b.height;dpr=Math.min(2,window.devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   draw(elapsed);
 }
 const smooth=(a,b,x)=>{let v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
 function stateFor(t){return t<2?0:t<6.1?1:t<8.6?2:3}
 function updateStage(s){
   if(s===stage)return;const previous=stage;stage=s;
   stateText.textContent=stages[s][0];
   detailText.textContent=stages[s][1];
   box.classList.toggle('success',s>=1);
   indicators.forEach((el,i)=>el.classList.toggle('done',i<=s));
   icons.forEach((el,i)=>el.hidden=i!==s);
   if(previous!==-1&&!motionPreference.matches&&box.animate)box.animate([{opacity:.60,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});
 }
 function line(points){
   ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
 }
 function ribbon(t,id,amp,pulse,level,reflection=false){
   const N=155, center=h*(.69+id*.018), px=hoverX*w*.018,py=hoverY*h*.025;
   const a=[],b=[], mid=[];
   for(let j=0;j<=N;j++){
     const u=j/N*1.16-.08;
     const x=u*w+px*(id+1)/3;
     const env=.60+.40*Math.pow(Math.sin(Math.PI*Math.max(0,Math.min(1,u))),2);
     const phase=id*.72+t*(Math.PI*2/LOOP);
     const voice= Math.sin(u*2.6*Math.PI+phase)*.78+Math.sin(u*5.3*Math.PI+phase)*.22;
     const activity = .028*h * amp * Math.sin(u*29+phase*3.0)*Math.exp(-Math.pow((u-pulse)/.24,2));
     const cy=center + h*(.17+.025*id)*env*voice + activity + py;
     const band=(.044+.038*(.5+.5*Math.cos(u*2*Math.PI+id))+.015*id)*h;
     const top=cy-band*(.55+.22*Math.sin(u*5+phase));
     const bot=cy+band*(.75+.16*Math.cos(u*6+phase));
     a.push([x,reflection?h*.95+(h*.82-top)*.38:top]);
     b.push([x,reflection?h*.95+(h*.82-bot)*.38:bot]);
     mid.push([x,reflection?h*.95+(h*.82-cy)*.38:cy]);
   }
   ctx.save();
   ctx.globalAlpha=reflection?.11:1;
   const fill=ctx.createLinearGradient(0,0,w,0);
   fill.addColorStop(0,'rgba(159,111,141,.25)');
   fill.addColorStop(.19,'rgba(201,155,180,.19)');
   fill.addColorStop(.43,'rgba(163,183,190,.11)');
   fill.addColorStop(.69,'rgba(109,153,156,.18)');
   fill.addColorStop(1,'rgba(101,171,147,.24)');
   line(a);
   for(let j=N;j>=0;j--)ctx.lineTo(b[j][0],b[j][1]);
   ctx.closePath();ctx.fillStyle=fill;ctx.fill();
   // Layer very thin refracted lines across the width of the sculptural glass.
   for(let k=1;k<=8;k++){
     const ratio=k/9, points=a.map((p,j)=>[p[0],p[1]*(1-ratio)+b[j][1]*ratio]);
     line(points);
     ctx.strokeStyle='rgba(205,214,221,'+(.012+(8-k)*.004)+')';
     ctx.lineWidth=.6;
     ctx.stroke();
   }
   const edge=ctx.createLinearGradient(0,0,w,0);
   edge.addColorStop(0,'rgba(219,165,194,.52)');
   edge.addColorStop(.30,'rgba(237,220,237,.56)');
   edge.addColorStop(.52,'rgba(165,205,207,.36)');
   edge.addColorStop(.78,'rgba(183,219,204,.62)');
   edge.addColorStop(1,'rgba(148,201,180,.45)');
   line(a);ctx.strokeStyle=edge;ctx.lineWidth=id===1?1.5:1.05;ctx.stroke();
   line(b);ctx.strokeStyle='rgba(195,217,209,.18)';ctx.lineWidth=.75;ctx.stroke();
   // Moving highlight, not a full neon border: like light travelling through glass.
   if(!reflection){
     const active=ctx.createLinearGradient(0,0,w,0);
     for(let k=0;k<=40;k++){
       const f=k/40, a1=Math.exp(-Math.pow((f-pulse)/.085,2))*level;
       active.addColorStop(f,'rgba(172,255,220,'+(Math.min(.95,a1*.95))+')');
     }
     line(a);ctx.strokeStyle=active;ctx.lineWidth=1.8;ctx.shadowColor='rgba(134,250,204,.55)';ctx.shadowBlur=9;ctx.stroke();ctx.shadowBlur=0;
   }
   ctx.restore();
 }
 function draw(t){
   if(!ctx||w<2||h<2)return;
   t=t%LOOP; const s=stateFor(t);
   updateStage(s);
   hoverX+=(targetX-hoverX)*.035;hoverY+=(targetY-hoverY)*.035;
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   let bg=ctx.createLinearGradient(0,0,w,h);
   bg.addColorStop(0,'#30232e');bg.addColorStop(.38,'#15171e');bg.addColorStop(.76,'#11191d');bg.addColorStop(1,'#263831');
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   let vignette=ctx.createRadialGradient(w*.5,h*.45,w*.04,w*.5,h*.45,w*.72);
   vignette.addColorStop(0,'rgba(5,8,12,.35)');vignette.addColorStop(1,'rgba(4,6,10,.55)');
   ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
   const amp=s===0?.24+.18*Math.sin(t*6)**2:s===1?.75+.24*Math.sin(t*3.1)**2:.13;
   const pulse=s===0?.035+.08*t:s===1?.12+.74*(t-2)/4.1:s===2?.86+(t-6.1)*.035:1.04;
   const level=s===0?.48:s===1?1:s===2?.85:.18;
   // Low-key studio floor and soft reflected glass.
   let floor=ctx.createLinearGradient(0,h*.78,0,h);
   floor.addColorStop(0,'rgba(9,11,15,0)');floor.addColorStop(1,'rgba(9,11,15,.68)');
   ctx.fillStyle=floor;ctx.fillRect(0,h*.75,w,h*.25);
   for(let i=2;i>=0;i--)ribbon(t,i,amp,pulse,level,true);
   for(let i=2;i>=0;i--)ribbon(t,i,amp,pulse,level,false);
   // Gentle light bloom travels along the call path.
   if(s<3){
      const x=Math.max(0,Math.min(w,pulse*w)), y=h*.73;
      let glow=ctx.createRadialGradient(x,y,0,x,y,h*.37);
      glow.addColorStop(0,'rgba(118,222,186,'+(.095*level)+')');glow.addColorStop(1,'rgba(118,222,186,0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   }
   let fade=ctx.createLinearGradient(0,0,0,h*.61);
   fade.addColorStop(0,'rgba(10,12,17,.26)');fade.addColorStop(.52,'rgba(10,12,17,.39)');fade.addColorStop(1,'rgba(10,12,17,0)');
   ctx.fillStyle=fade;ctx.fillRect(0,0,w,h*.61);
 }

 const tick = (time) => {
   frame=0;
   if(motionPreference.matches||!visible||document.hidden){last=null;return;}
   if(last!==null)elapsed=(elapsed+Math.min((time-last)/1000,.1))%LOOP;
   last=time;
   this.elapsed=elapsed;
   draw(elapsed);
   frame=requestAnimationFrame(tick);
 }
 function syncAnimation(){
   if(!motionPreference.matches&&visible&&!document.hidden){
     if(!frame){last=null;frame=requestAnimationFrame(tick);}
   }else{
     if(frame)cancelAnimationFrame(frame);
     frame=0;last=null;
   }
 }
 panel.addEventListener('pointermove',e=>{
   if(motionPreference.matches)return;
   const r=panel.getBoundingClientRect();targetX=(e.clientX-r.left)/r.width-.5;targetY=(e.clientY-r.top)/r.height-.5;
 },{signal});
 panel.addEventListener('pointerleave',()=>{targetX=targetY=0;},{signal});
 document.addEventListener('visibilitychange',syncAnimation,{signal});
 motionPreference.addEventListener('change',e=>{if(e.matches){elapsed=9;draw(elapsed);}syncAnimation();},{signal});
 const onResize=new ResizeObserver(resize);
 onResize.observe(canvas);
 const onIntersection=new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting;
   syncAnimation();
 },{threshold:0.02});
 onIntersection.observe(panel);
 resize();syncAnimation();
 this._voiceCleanup=()=>{
   abort.abort();onResize.disconnect();onIntersection.disconnect();
   if(frame)cancelAnimationFrame(frame);
   frame=0;last=null;
 };

    }
    disconnectedCallback() {
      if (this._voiceCleanup) this._voiceCleanup();
      this._voiceCleanup = null;
    }
  }
  customElements.define('voicemail-agents-panel', VoicemailAgentsPanel);
})();
