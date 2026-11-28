// Nyhetskloden: ui.js (3.11). Nedtrekksmenyer, flyttbare paneler, filter, tidslinje-knapp, hurtigsøk (Ctrl+K) og sted først i sakene.

// ---------- sted først: sakens sted, ellers landet til kilden ----------
let N2A2=null;
function nameToA2(n){if(!n)return null;if(!N2A2){N2A2={USA:'US',Storbritannia:'GB','Sør-Korea':'KR',Russland:'RU'};
    for(const a2 of Object.keys(A2ID)){N2A2[cname(a2)]=a2;const m=CMETA[A2ID[a2]];if(m&&m.nb)N2A2[m.nb]=a2}}
  return N2A2[n]||null}
// landet til en kilde, fra tabellen over kilder i plus.js
function srcA2(src){const i=typeof SRC_INFO==='object'&&(SRC_INFO[OUTLET(src)]||SRC_INFO[src]);return i?nameToA2(i[2]):null}
// stedslinja i lista: [sted, land, fraKilde]
function placeLine(e){
  if(e.lat!=null){const cc=ccOf(e),land=cc?cname(cc):'';const p=e.place||land;return[p,land&&land!==p?land:'',false]}
  const cc=srcA2(e.src||(e.srcs&&e.srcs[0]));return cc?['',cname(cc),true]:['','',false]}

// ---------- nedtrekksmenyer ----------
const DD=[['scopeBtn','scope'],['periodBtn','period']];
function ddClose(except){for(const[b,m]of DD)if(m!==except){$(m).hidden=true;$(b).setAttribute('aria-expanded','false')}
  if(except!=='layers')$('layers').open=false;if(except!=='filter'){$('filterPop').hidden=true;$('filterBtn').setAttribute('aria-expanded','false')}
  if(except!=='cmore'){$('cMoreMenu').hidden=true;$('cMore').setAttribute('aria-expanded','false')}}
for(const[b,m]of DD){$(b).onclick=e=>{e.stopPropagation();const open=$(m).hidden;ddClose(m);$(m).hidden=!open;$(b).setAttribute('aria-expanded',String(open));
    if(open){const cur=$(m).querySelector('[aria-pressed="true"]')||$(m).querySelector('button');if(cur)cur.focus()}};
  $(m).addEventListener('click',()=>{$(m).hidden=true;$(b).setAttribute('aria-expanded','false');$(b).focus()});
  $(m).addEventListener('keydown',e=>{const bs=[...$(m).querySelectorAll('button')],i=bs.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length];n.focus()}
    if(e.key==='Escape'){e.stopPropagation();ddClose();$(b).focus()}})}
$('layers').addEventListener('toggle',()=>{if($('layers').open)ddClose('layers')});
document.addEventListener('click',e=>{if(e.target.closest('.dd,#filterPop,#filterBtn,.cmw'))return;ddClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(document.querySelector('.ddm:not([hidden])')||$('layers').open||!$('filterPop').hidden))ddClose()},true);
// knappeteksten følger valget
const _segUI=segUI;segUI=function(){_segUI();const lbl=(m,l)=>{const b=$(m).querySelector('[aria-pressed="true"]');if(b)$(l).textContent=b.textContent};lbl('scope','scopeLbl');lbl('period','periodLbl');
  for(const x of $('ftabs').children)x.setAttribute('aria-pressed',x.dataset.t===S.tab);filterBadge()};

// ---------- filter (flere faner, kategorier og kildeliste) ----------
function filterBadge(){let n=0;if(['threads','watch','saved','queue'].includes(S.tab))n++;if(!allOn())n++;if(SRCSEL)n++;$('filterN').hidden=!n;$('filterN').textContent=n;$('filterBtn').classList.toggle('on',!!n)}
$('filterBtn').onclick=e=>{e.stopPropagation();const open=$('filterPop').hidden;ddClose('filter');$('filterPop').hidden=!open;$('filterBtn').setAttribute('aria-expanded',String(open))};
$('ftabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;S.tab=S.tab===b.dataset.t?'all':b.dataset.t;refresh()});
$('filterReset').onclick=()=>{S.cats=new Set(KEYS);store.set('nk-cats',[...S.cats]);SRCSEL='';store.set('nk-srclist','');srcListSetup();if(['threads','watch','saved','queue'].includes(S.tab))S.tab='all';refresh()};
$('filterDone').onclick=()=>ddClose();

// ---------- «flere valg» i saken ----------
$('cMore').onclick=e=>{e.stopPropagation();const open=$('cMoreMenu').hidden;ddClose('cmore');$('cMoreMenu').hidden=!open;$('cMore').setAttribute('aria-expanded',String(open))};
$('cMoreMenu').addEventListener('click',()=>{$('cMoreMenu').hidden=true;$('cMore').setAttribute('aria-expanded','false')});

// ---------- mest omtalt: åpnes når musa er over (eller med tastatur/klikk) ----------
const LG=$('legend');LG.querySelector('.lgb').onclick=()=>{const o=!LG.classList.contains('open');LG.classList.toggle('open',o);LG.querySelector('.lgb').setAttribute('aria-expanded',String(o))};
LG.addEventListener('mouseenter',()=>LG.querySelector('.lgb').setAttribute('aria-expanded','true'));
LG.addEventListener('mouseleave',()=>{if(!LG.classList.contains('open'))LG.querySelector('.lgb').setAttribute('aria-expanded','false')});

// ---------- flyttbare bokser (mest omtalt og nyhetspanelet). Plassen huskes. ----------
const POS=store.get('nk-pos',{});
function place(el,key){const p=POS[key];if(!p)return;const r=el.parentElement.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
  const x=Math.min(Math.max(0,p.x),Math.max(0,r.width-w)),y=Math.min(Math.max(0,p.y),Math.max(0,r.height-Math.min(h,120)));
  el.style.left=x+'px';el.style.top=y+'px';el.style.right='auto';el.style.bottom='auto'}
function draggable(el,handle,key){handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;e.preventDefault();
    const r=el.getBoundingClientRect(),pr=el.parentElement.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;el.classList.add('dragging');handle.setPointerCapture(e.pointerId);
    const mv=ev=>{const x=Math.min(Math.max(0,ev.clientX-pr.left-dx),pr.width-r.width),y=Math.min(Math.max(0,ev.clientY-pr.top-dy),pr.height-40);
      el.style.left=x+'px';el.style.top=y+'px';el.style.right='auto';el.style.bottom='auto'};
    const up=()=>{handle.removeEventListener('pointermove',mv);handle.removeEventListener('pointerup',up);el.classList.remove('dragging');
      POS[key]={x:parseFloat(el.style.left)||0,y:parseFloat(el.style.top)||0};store.set('nk-pos',POS);sideOpenPos()};
    handle.addEventListener('pointermove',mv);handle.addEventListener('pointerup',up)});
  handle.addEventListener('dblclick',()=>{delete POS[key];store.set('nk-pos',POS);el.style.left=el.style.top=el.style.right=el.style.bottom='';sideOpenPos()})}
draggable(LG,LG.querySelector('.grip'),'legend');draggable($('side'),$('sideDrag'),'side');
addEventListener('resize',()=>{place(LG,'legend');place($('side'),'side');sideOpenPos()});
setTimeout(()=>{place(LG,'legend');place($('side'),'side');sideOpenPos()},0);

// ---------- vis og skjul nyhetspanelet ----------
let PANEL=store.get('nk-panel',true);
function sideOpenPos(){const s=$('side'),o=$('sideOpen');const r=s.getBoundingClientRect(),pr=s.parentElement.getBoundingClientRect();
  if(r.width){o.style.left=(r.right-pr.left-o.offsetWidth-6)+'px';o.style.top=(r.top-pr.top+6)+'px'}}
function setPanel(on){if(!on)sideOpenPos();PANEL=on;store.set('nk-panel',on);document.body.classList.toggle('nopanel',!on);$('sideOpen').hidden=on;
  if(on){$('side').classList.remove('shut');requestAnimationFrame(sideOpenPos)}else $('side').classList.add('shut');
  (on?$('sideX'):$('sideOpen')).focus({preventScroll:true})}
$('sideX').onclick=()=>setPanel(false);$('sideOpen').onclick=()=>setPanel(true);
if(!PANEL){document.body.classList.add('nopanel');$('side').classList.add('shut');$('sideOpen').hidden=false}

// ---------- tidslinjen bak klokkeknappen ----------
let TLO=store.get('nk-tl-open',false);
function setTlOpen(on){TLO=on;store.set('nk-tl-open',on);document.body.classList.toggle('tlopen',on);$('tlToggle').setAttribute('aria-pressed',String(on))}
$('tlToggle').onclick=()=>setTlOpen(!TLO);setTlOpen(TLO);
$('tlPlay').addEventListener('click',()=>{if(!TLO)setTlOpen(true)},true);
const _applyUI=applyUI;applyUI=function(){_applyUI();$('tlToggle').hidden=!UI.timeline};

// ---------- hurtigtaster: T tidslinje, H panel, Ctrl+K søk, Ctrl+, innstillinger ----------
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();return}
  if((e.ctrlKey||e.metaKey)&&e.key===','){e.preventDefault();if(!$('setBtn').hidden)openSettings();return}
  if(e.target.closest&&e.target.closest('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase();if(k==='t'&&UI.timeline){e.preventDefault();setTlOpen(!TLO)}else if(k==='h'){e.preventDefault();setPanel(!PANEL)}});

// ---------- hurtigsøk (Ctrl+K): saker, steder, aksjer og innstillinger ----------
const PAL=document.createElement('dialog');PAL.id='pal';PAL.className='pal';PAL.setAttribute('aria-label','Hurtigsøk');
PAL.innerHTML='<label class="palq"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg><input id="palQ" type="search" placeholder="Søk etter saker, steder, aksjer og innstillinger" aria-label="Hurtigsøk" autocomplete="off" role="combobox" aria-controls="palL" aria-expanded="true"><kbd>Esc</kbd></label><ul id="palL" role="listbox"></ul><div class="palf"><span>↑↓ flytt</span><span>Enter åpne</span><span class="sp"></span><span>Søket tåler skrivefeil</span></div>';
document.body.append(PAL);
let PALI=[],PALS=0,palT=null;
const PAL_SET=[['Generelt','general'],['Utseende og tema','look'],['Varsler','notify'],['Kategorier','cats'],['Skjulte ord og kilder','hidden'],['Ord og steder jeg følger','watch'],['Kart og visning','map'],['Marked og portefølje','market'],['Vær og hjemsted','home'],['Kilder og kildelister','sources'],['Oppdateringer','updates'],['Data og personvern','data']];
function openPalette(){ddClose();if(PAL.open)return;$('palQ').value='';palRender();PAL.showModal();$('palQ').focus()}
function palRender(){const q=$('palQ').value.trim(),L=$('palL');L.textContent='';PALI=[];
  const grp=t=>{const h=document.createElement('li');h.className='palg';h.setAttribute('role','presentation');h.textContent=t;L.append(h)};
  const add=(kind,txt,sub,act)=>{const li=document.createElement('li');li.className='pali';li.setAttribute('role','option');li.id='pal'+PALI.length;
    const ic=document.createElement('span');ic.className='palic k-'+kind;const tx=document.createElement('span');tx.className='palt';const a=document.createElement('span');a.textContent=txt;const b=document.createElement('small');b.textContent=sub||'';tx.append(a,b);li.append(ic,tx);
    li.onclick=()=>{PAL.close();act()};li.onmousemove=()=>{if(PALS!==PALI.indexOf(li)){PALS=PALI.indexOf(li);palSel()}};PALI.push(li);L.append(li)};
  const ql=q.toLowerCase(),hit=t=>!q||t.toLowerCase().includes(ql)||FUZZY.match(q,t);
  const ev=(q?EVENTS.filter(e=>hit(e.title+' '+(e.place||''))):view()).slice(0,6);
  if(ev.length){grp(q?'Saker':'Siste saker');for(const e of ev){const[p,l]=placeLine(e);add('ev',e.title,[p,l].filter(Boolean).join(', ')+(p||l?', ':'')+when(e),()=>{setPanel(true);select(e.id,true)})}}
  if(q.length>=2){const seen=new Set(),pl=[];for(const e of EVENTS){const cc=ccOf(e);if(cc&&!seen.has(cc)&&hit(cname(cc))){seen.add(cc);pl.push(cc)}}
    if(pl.length){grp('Land');for(const cc of pl.slice(0,4)){const n=base().filter(e=>ccOf(e)===cc).length;add('pl',cname(cc),n+(n===1?' sak':' saker'),()=>setCountry(cc))}}}
  const st=PAL_SET.filter(([n])=>q&&hit(n)).slice(0,3);if(st.length){grp('Innstillinger');for(const[n,id]of st)add('set',n,'Innstillinger',()=>openSettings(id))}
  if(q.length>=2&&F.market){clearTimeout(palT);palT=setTimeout(async()=>{let r=[];try{r=await (await fetch('/api/msearch?q='+encodeURIComponent(q))).json()}catch(e){}
      if($('palQ').value.trim()!==q||!Array.isArray(r)||!r.length)return;const nn=document.getElementById('palNone');if(nn)nn.remove();grp('Marked');for(const x of r.slice(0,3))add('mk',x.name,x.sym+', '+x.exch,()=>{setPanel(true);setSide('market');openDetail(x.sym)})},250)}
  if(!PALI.length&&q){const li=document.createElement('li');li.className='palnone';li.id='palNone';li.textContent='Ingen treff for «'+q+'».';L.append(li)}
  PALS=0;palSel()}
function palSel(){PALI.forEach((x,i)=>x.setAttribute('aria-selected',String(i===PALS)));const c=PALI[PALS];$('palQ').setAttribute('aria-activedescendant',c?c.id:'');if(c)c.scrollIntoView({block:'nearest'})}
$('palQ').addEventListener('input',palRender);
$('palQ').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();PAL.close();return}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!PALI.length)return;PALS=(PALS+(e.key==='ArrowDown'?1:-1)+PALI.length)%PALI.length;palSel()}
  else if(e.key==='Enter'){e.preventDefault();const c=PALI[PALS];if(c)c.click()}});
PAL.addEventListener('click',e=>{if(e.target===PAL)PAL.close()});
document.querySelector('.nsearch kbd').onclick=e=>{e.preventDefault();openPalette()};
