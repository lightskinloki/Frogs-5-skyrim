'use strict';
(() => {
  const key = 'frogs5-giants-table-v2';
  const $ = id => document.getElementById(id);
  const defaults = () => ({notes:'',phase:1,pcTurns:0,avoidDeath:false,burn:false,actors:{
    giant:{hp:300,dr:14,conditions:''},hrodulf:{hp:200,dr:11,conditions:''},
    ...Object.fromEntries([1,2,3,4].map(n=>['picker'+n,{hp:70,dr:7,conditions:''}])),
    torsten:{hp:70,dr:7,conditions:''},runa:{hp:70,dr:7,conditions:''},hirt:{hp:42,dr:2,fp:20,temp:0,conditions:''}
  }});
  let state = defaults();
  try {
    const stored=JSON.parse(localStorage.getItem(key)||'null');
    if(stored){
      state.notes=typeof stored.notes==='string'?stored.notes:'';
      state.phase=stored.phase===2?2:1;state.pcTurns=stored.pcTurns===1?1:0;
      state.avoidDeath=stored.avoidDeath===true;state.burn=stored.burn===true;
      for(const [name,actor] of Object.entries(state.actors))for(const field of Object.keys(actor)){
        const value=stored.actors?.[name]?.[field];
        if(field==='conditions'){if(typeof value==='string')actor[field]=value}
        else if(Number.isFinite(value))actor[field]=field==='hp'?value:Math.max(0,field==='fp'?Math.min(20,value):value);
      }
    } else state.notes=localStorage.getItem('frogs5-whiterun-prologue-notes-v1')||'';
  } catch (_) { /* Export remains available without storage. */ }
  function save(){try{localStorage.setItem(key,JSON.stringify(state));$('save-status').textContent='Notes and combat saved in this browser.'}catch(_){$('save-status').textContent='Storage unavailable. Download notes + state before closing.'}}
  let toastTimer;
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,12000)}
  function checkResult(die,tn){
    if(die===1)return 'Natural 1 — critical success (attack damage ×2).';
    if(die===20)return 'Natural 20 — catastrophe.';
    if(die<tn)return 'Success.';
    if(die===tn)return 'Success with complication. A resistance still succeeds.';
    return 'Failure.';
  }
  function randomD20(){const a=new Uint32Array(1),limit=Math.floor(4294967296/20)*20;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%20+1}
  $('roll').onclick=()=>{
    const tn=Number($('roll-tn').value)+Number($('roll-difficulty').value),mode=$('roll-mode').value;
    const dice=[randomD20()];if(mode!=='normal')dice.push(randomD20());
    const die=mode==='advantage'?Math.min(...dice):mode==='disadvantage'?Math.max(...dice):dice[0];
    $('roll-result').textContent=`Dice: ${dice.join(', ')} → ${die}; adjusted own TN ${tn}. ${checkResult(die,tn)}`;
  };
  $('quick-roll').onclick=()=>{const die=randomD20();$('roll-result').textContent=`d20: ${die}${die===1?' — natural 1':die===20?' — natural 20':''}`};
  function checkHirt(){if(state.actors.hirt.hp<=0&&!state.avoidDeath){state.avoidDeath=true;state.actors.hirt.hp+=10;toast('Hirt: Avoid Death used; +10 true HP.'+(state.actors.hirt.hp<=0?' Still down: stabilize before the deadline.':''))}}
  function hurt(name,amount){
    if(!Number.isFinite(amount)||amount<0)return;
    const actor=state.actors[name];
    if(name==='hirt'){const absorbed=Math.min(actor.temp,amount);actor.temp-=absorbed;amount-=absorbed}
    actor.hp-=amount;
    if(name==='giant'&&state.phase===1&&actor.hp<=0){state.phase=2;actor.hp=300;actor.dr=Math.max(0,actor.dr-4);actor.conditions='';toast('PHASE 2: new 300 HP bar; overflow discarded, statuses cleared. DR base drops by 4, permanent Sunder retained. Standing stone: 32 damage / crit 64, ignores 2 DR. Area moves unchanged.')}
    else if(name==='giant'&&actor.hp<=0)toast('Guardian defeated. No further villain actions. Use the actual ending.');
    if(name==='hrodulf'&&actor.hp>0&&actor.hp<=66)toast('Hrodulf at or below 66 HP: make his split offer once. Pause for player response.');
    if(name==='hirt')checkHirt();
    render();save();
  }
  function render(){
    document.querySelectorAll('.tracker').forEach(card=>{
      const name=card.dataset.actor,actor=state.actors[name];
      card.querySelectorAll('[data-field]').forEach(input=>input.value=actor[input.dataset.field]);
      let status=actor.hp<=0?'DOWN — track the next-turn deadline.':'Standing.';
      if(name==='giant')status=actor.hp<=0?'DEFEATED.':`Phase ${state.phase}; ${state.phase===1?'26 damage / crit 52':'32 damage / crit 64, ignores 2 DR'}.`;
      if(name==='hrodulf'&&actor.hp>0&&actor.hp<=66)status+=' Split offer available.';
      if(name==='hirt')status+=` Total HP ${actor.hp+actor.temp}. ${actor.hp+actor.temp>=84?'OVERLOAD: +2 fire melee.':''} ${state.burn?'BURN: all rolls Disadvantage.':''}`;
      card.querySelector('.actor-status').textContent=status;
    });
    $('giant-phase').value=state.phase;
    $('villain-status').textContent=state.actors.giant.hp<=0?'Guardian defeated — counter inactive.':`${state.pcTurns}/2 PC turns since last Grief-Quake.`;
    document.querySelectorAll('.avoid-death').forEach(x=>x.checked=state.avoidDeath);
    document.querySelectorAll('.burn').forEach(x=>x.checked=state.burn);
  }
  document.querySelectorAll('.tracker').forEach(card=>{
    const name=card.dataset.actor;
    card.querySelectorAll('[data-field]').forEach(input=>input.addEventListener('change',()=>{
      const field=input.dataset.field;let value=field==='conditions'?input.value:Number(input.value);
      if(field!=='conditions'&&!Number.isFinite(value))return render();
      if(field==='dr'||field==='temp')value=Math.max(0,value);if(field==='fp')value=Math.min(20,Math.max(0,value));
      state.actors[name][field]=value;render();save();
    }));
    card.querySelectorAll('[data-action]').forEach(button=>button.onclick=()=>{
      const actor=state.actors[name],amount=Number(card.querySelector('.amount').value),action=button.dataset.action;
      if(!Number.isFinite(amount)||amount<0)return toast('Enter a non-negative amount.');
      if(action==='hurt')return hurt(name,amount);
      if(action==='heal'){if(name==='hirt')actor.temp+=amount;else actor.hp=Math.min(name==='giant'?300:name==='hrodulf'?200:70,actor.hp+amount)}
      if(action==='spend'){if(actor.fp<amount)return toast('Not enough FP. No resource spent.');actor.fp-=amount}
      if(action==='focus')actor.fp=Math.min(20,actor.fp+amount);
      if(action==='equilibrium'){actor.hp-=10;actor.fp=Math.min(20,actor.fp+20);checkHirt()}
      render();save();
    });
  });
  $('giant-phase').onchange=()=>{state.phase=Number($('giant-phase').value);render();save();toast('Manual phase correction. HP / DR were not reset; enter the actual values.')};
  $('pc-turn').onclick=()=>{
    if(state.actors.giant.hp<=0)return toast('Guardian defeated: no villain action.');
    state.pcTurns++;
    if(state.pcTurns===2){state.pcTurns=0;toast('GRIEF-QUAKE due: all within 20 feet, Hard Agility (−4), failure Prone +8 physical (DR applies). NPC turns do not count. Paralyzed blocks actions while effective.')}
    render();save();
  };
  $('counter-clear').onclick=()=>{state.pcTurns=0;render();save()};
  document.querySelectorAll('.avoid-death').forEach(x=>x.onchange=()=>{state.avoidDeath=x.checked;render();save()});
  document.querySelectorAll('.burn').forEach(x=>x.onchange=()=>{state.burn=x.checked;render();save()});
  $('notes').value=state.notes;$('notes').oninput=()=>{state.notes=$('notes').value;save()};
  $('expand').onclick=()=>document.querySelectorAll('main details').forEach(x=>x.open=true);
  $('collapse').onclick=()=>document.querySelectorAll('main details').forEach(x=>x.open=false);
  $('reset').onclick=()=>{if(confirm('Reset all encounter HP, DR, conditions and Hirt resources? Session notes will be kept.')){const notes=state.notes;state=defaults();state.notes=notes;render();save()}};
  $('export').onclick=()=>{const body='WHAT THE GIANTS GUARD — SESSION NOTES\n\n'+state.notes+'\n\nTABLE STATE\n'+JSON.stringify(state,null,2),url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='What-the-Giants-Guard-session.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  document.querySelectorAll('.copy-handout').forEach(button=>button.onclick=async()=>{const node=button.closest('.handout').querySelector('.handout-text');try{await navigator.clipboard.writeText(node.innerText);toast('Player handout copied.')}catch(_){const range=document.createRange();range.selectNodeContents(node);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);toast('Handout selected. Press Ctrl+C to copy.')}});
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)document.querySelectorAll('.nav-item').forEach(a=>{const active=a.hash==='#'+e.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})},{rootMargin:'-10% 0px -65% 0px'});document.querySelectorAll('section').forEach(x=>observer.observe(x))}
  window.addEventListener('beforeprint',()=>document.querySelectorAll('details').forEach(x=>{x.dataset.previous=x.open?'1':'0';x.open=true}));
  window.addEventListener('afterprint',()=>document.querySelectorAll('details').forEach(x=>x.open=x.dataset.previous==='1'));
  window.giantsConsole={checkResult,hurt,getState:()=>structuredClone(state)};
  render();save();
})();
