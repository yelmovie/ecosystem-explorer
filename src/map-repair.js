// Map restoration is a separate reward interaction, never a learning assessment.
const web=name=>new URL(`../assets/web/${name}.webp`,import.meta.url).href,signArt=`<img src="${web('protect-sign')}" alt="" draggable="false">`;
const art=name=>new URL(`../assets/learning-v2/${name}.webp`,import.meta.url).href;
// Inline marks instead of emoji glyphs: same drawing on every tablet and whiteboard.
const mark={leaf:'<svg class="repair-mark" viewBox="0 0 24 24" aria-hidden="true">\
<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14m0 0 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
bin:'<svg class="repair-mark" viewBox="0 0 24 24" aria-hidden="true">\
<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
check:'<svg class="repair-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
export function mountRepair(host,{state,save,kind,available,preview=false,sound=()=>{}}) {
 if(preview)state={...state,mapRepairs:[...(state.mapRepairs||[])]};
 const panel=document.createElement('details'); panel.className='map-repair';
 panel.innerHTML=`<summary>${mark.leaf}<span>지도 복구 작업대</span></summary><div class="repair-body"><h3></h3><label>복구할 구역 <select aria-label="복구할 구역"></select></label><div class="repair-work"></div><p class="repair-status" role="status" aria-live="polite"></p></div>`;
 host.append(panel);
 if(!document.getElementById('map-repair-style')){const style=document.createElement('style');style.id='map-repair-style';style.textContent=`
 .map-repair{position:fixed;right:16px;top:85px;z-index:40;width:min(350px,calc(100vw - 32px));max-height:65dvh;overflow:auto;background:var(--paper,#fffef7);color:var(--ink,#203f34);border:2px \
solid #d8c78f;border-radius:20px;box-shadow:0 10px 26px #254b3526;font:16px/1.5 var(--font,system-ui)}.map-repair summary{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;\
min-height:48px;background:var(--paper,#fffef7);padding:10px 14px;cursor:pointer;font-weight:800}.repair-mark{width:22px;height:22px;flex:0 0 22px;color:var(--forest,#175c47)}button \
.repair-mark{vertical-align:-5px;margin-right:6px}.repair-body{padding:0 16px 16px}.repair-body h3{font-size:20px;margin:6px 0}.repair-body button,.repair-body select{min-height:48px;padding:8px;\
border:2px solid #b9c7a6;border-radius:12px;background:#fff;color:var(--ink,#203f34);font:inherit;cursor:pointer}.repair-body button:disabled{opacity:.55;cursor:default}.repair-body \
button[aria-pressed=true]{background:#e3eecb;outline:3px solid var(--forest,#175c47)}.repair-body input{width:100%;min-height:48px;accent-color:var(--forest,#175c47)}.repair-work{display:grid;\
gap:10px;margin-top:12px}.repair-scene{height:116px;border-radius:16px;background:center/cover;display:flex;align-items:flex-end;justify-content:flex-start;padding:10px;overflow:hidden}.repair-scene \
b{display:inline-flex;align-items:center;gap:4px;padding:4px 10px 4px 6px;border-radius:999px;background:var(--paper,#fffef7);color:var(--forest,#175c47);\
font-size:15px}.repair-status{font-weight:700;margin-bottom:0}.repair-landscape{height:145px;position:relative;background:center/cover;border-radius:14px;\
overflow:hidden}.repair-placed{position:absolute;inset:0}.repair-token{position:absolute;display:grid;place-items:center;width:54px;height:54px;background:#fffef7e6;border:3px solid \
var(--forest,#175c47);border-radius:12px;color:var(--forest,#175c47);box-shadow:0 5px 0 #24503f}.repair-token img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 2px #fffef7) drop-shadow(0 2px 2px #24503f80)}.repair-landscape button.repair-token{width:66px;height:66px;padding:2px;background:none;border-color:#0000;box-shadow:none}.repair-landscape button.repair-token[aria-pressed=true]{background:#fffef7e6;border-color:#175c47}.repair-planted{position:absolute;left:36%;bottom:6px;width:96px}.repair-planted img{display:block;width:100%;filter:drop-shadow(0 3px 3px #24503f80)}.repair-sign:not([hidden]){display:flex;align-items:center;justify-content:center;gap:8px}.repair-sign img{width:44px;height:44px;object-fit:contain}.repair-body \
:focus-visible{outline:3px solid #d99416;outline-offset:2px}@media(max-height:500px){.map-repair{top:60px;max-height:calc(100dvh - 102px)}body:has(.map-repair[open]) .map-next-card{visibility:hidden}}`;
 document.head.append(style);}
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){panel.open=false;panel.querySelector('summary').focus();}});
 const select=panel.querySelector('select'),work=panel.querySelector('.repair-work'),status=panel.querySelector('.repair-status');
 panel.querySelector('h3').textContent='서식처를 깨끗하게 지켜 줘';
 if(!available.length){select.disabled=true;work.textContent='구역의 탐구를 마치면 여기서 직접 복구할 수 있어.';return;}
 available.forEach(x=>select.add(new Option(x.label,String(x.id))));
 function finish(){sound('success');const id=Number(select.value);if(!(state.mapRepairs||[]).includes(id))state.mapRepairs=[...(state.mapRepairs||[]),id];if(!preview)save();
 status.textContent=preview?'시연 복구 완료! 학생 기록은 바뀌지 않아.':'복구 완료! 쓰레기가 사라지고 보호 표지가 선 물가는 생물이 살 곳을 지켜.';panel.querySelector('summary span').textContent='지도 복구 · '+state.mapRepairs.length+'곳 완료';
 work.querySelectorAll('button,input').forEach(x=>{x.disabled=true;if(x.tagName==='BUTTON')x.hidden=true;});
 const back=document.createElement('button');back.textContent='지도 계속 보기';back.onclick=()=>{panel.open=false;panel.querySelector('summary').focus();};work.append(back);status.scrollIntoView({block:'nearest'});}
 function render(){status.textContent='';work.replaceChildren();if((state.mapRepairs||[]).includes(Number(select.value))){
 work.innerHTML=`<div class="repair-scene" style="background-image:url('${art('river-protect')}')"><b>${mark.check}복구한 구역</b></div>`;status.textContent='이 구역은 직접 복구했어. 다른 구역도 살펴봐.';return;}

 for(const src of [art('river-protect'),web('protect-sign')])new Image().src=src; // ready before they are shown
 let selected=null;const placed=new Set(),names=[['bottle','물병'],['can','깡통'],['bag','비닐봉지']]; // the same drawings as the litter of p09
 work.innerHTML=`<div class="repair-landscape" role="img" aria-label="쓰레기가 남은 서식처" style="background-image:url('${art('river-before')}')"><div class="repair-placed"></div></div><p>그림 속 쓰레기를 고른 뒤 수거함을 눌러 옮겨.</p><button class="repair-bin">${mark.bin}수거함 · 0/3</button>`;
 const scene=work.querySelector('.repair-placed'),bin=work.querySelector('.repair-bin');
 names.forEach(([file,name],i)=>{const item=document.createElement('button');item.className='repair-token';item.setAttribute('aria-label',name+' 선택');item.setAttribute('aria-pressed','false');
 item.innerHTML=`<img src="${web('restore-'+file)}" alt="" draggable="false">`;item.style.left=(8+i*30)+'%';item.style.bottom=(12+i*12)+'px';item.onclick=()=>{selected=i;
 scene.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===item)));status.textContent=name+' 선택. 수거함으로 옮겨.';sound('tap');};scene.append(item);});
 bin.onclick=()=>{if(selected===null){status.textContent='먼저 그림 속 쓰레기를 골라.';return;}const item=scene.children[selected];placed.add(selected);item.disabled=true;item.setAttribute('aria-pressed','false');
 item.style.left='80%';item.style.bottom='0';item.style.transform='scale(.45)';item.style.opacity='.35';selected=null;bin.innerHTML=mark.bin+'수거함 · '+placed.size+'/3';status.textContent='쓰레기를 수거함에 옮겼어.';sound('connect');
 if(placed.size===3){bin.disabled=true;const sign=document.createElement('button');sign.className='repair-sign';sign.innerHTML=signArt+'보호 표지를 서식처에 세우기';sign.onclick=()=>{
 work.querySelector('.repair-landscape').style.backgroundImage=`url('${art('river-protect')}')`;scene.innerHTML=`<span class="repair-planted">${signArt}</span>`;finish();};work.querySelector('p').remove();bin.replaceWith(sign);sign.focus({preventScroll:true}); // what is done makes room for what comes next
 status.textContent='깨끗해졌어! 마지막으로 보호 표지를 세워.';status.scrollIntoView({block:'nearest'});}};

 }
 select.onchange=render;render();
}
