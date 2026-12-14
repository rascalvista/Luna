const main=document.querySelector('main'), letters=Object.keys(words).sort((a,b)=>a.localeCompare(b,'cs'))
const key='luna-pismenka-2.0', easy=['A','B','D','J','K','M','P','S','T','Z']
const fresh=()=>({on:easy.slice(),sound:true,labels:false,wake:false,auto:true,level:0,log:[],stats:{},count:0})
function read(){
 const s=fresh()
 try{
  const v=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(v.on)){
   const on=letters.filter(l=>v.on.includes(l))
   if(on.length>=2)s.on=on
  }
  for(const k of ['sound','labels','wake','auto'])if(typeof v[k]==='boolean')s[k]=v[k]
  if([2,3,4].includes(v.level))s.level=v.level
  if(Array.isArray(v.log))s.log=v.log.filter(x=>typeof x==='boolean').slice(-10)
  for(const l of letters){
   const t=v.stats?.[l]
   if(t&&[t.ok,t.help,t.last,t.retry].every(n=>Number.isSafeInteger(n)&&n>=0)&&Array.isArray(t.seen)){
    s.stats[l]={...t,seen:Object.keys(words[l]).filter(w=>t.seen.includes(w))}
    s.count+=t.ok+t.help
   }
  }
 }catch{}
 return s
}
let s=read(),id=0,timer,round,mode,step,lock,pending=false,update,saveError=false
const stat=l=>s.stats[l]??{ok:0,help:0,last:0,retry:0,seen:[]}
const learned=l=>stat(l).ok>=3&&stat(l).seen.length>=2
function save(){try{localStorage.setItem(key,JSON.stringify(s));saveError=false}catch{saveError=true}}
const synth=window.speechSynthesis
function speak(text){
 if(!s.sound||!synth||document.hidden)return
 const voice=synth.getVoices().find(v=>/^cs/i.test(v.lang))
 if(!voice)return
 synth.cancel()
 const u=new SpeechSynthesisUtterance(text)
 u.voice=voice;u.lang='cs-CZ';u.rate=.88;synth.speak(u)
}
async function wake(){
 const needed=()=>round&&s.wake&&!document.hidden
 if(!needed()){lock?.release();lock=null;return}
 if(lock||pending||!navigator.wakeLock)return
 pending=true
 try{
  const w=await navigator.wakeLock.request('screen')
  if(!needed())w.release()
  else{lock=w;w.onrelease=()=>{if(lock===w)lock=null}}
 }catch{}finally{pending=false}
}
document.onvisibilitychange=()=>{if(document.hidden)synth?.cancel();wake()}
function screen(name,html,r=null){
 id++;clearTimeout(timer);synth?.cancel();round=r
 main.className=name;main.innerHTML=html;wake();window.scrollTo(0,0)
}
const icons={
 home:'M2 11L12 2L22 11M5 9V21H10V14H14V21H19V9',
 settings:'M3 6H21M3 17H21M8 3V9M16 14V20',
 sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20',
 off:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
 book:'M12 7Q7 3 2 5V19Q7 17 12 21Q17 17 22 19V5Q17 3 12 7V21'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const pony='<img src="pony.svg" alt="Luna" draggable="false">'
const star='<span class="star">★</span>'
const back=`<button aria-label="Domů" onclick="home()">${icon('home')}</button>`
const gear=`<button aria-label="Pro rodiče" onclick="gate()">${icon('settings')}</button>`
const score=()=>`<span class="score">${star} ${s.count}</span>`
function home(){
 screen('home',`<header><button aria-label="Zvuk" aria-pressed="${s.sound}" onclick="s.sound=!s.sound;save();home();speak('Ahoj!')">${icon(s.sound?'sound':'off')}</button>${score()}${gear}</header>
 <div class="hero"><h1>${[...'Písmenka'].map((c,i)=>`<span style="color:${['#8052d8','#ed5294','#fa9435','#23adac','#5283eb'][i%5]}">${c}</span>`).join('')}</h1>
 <button class="luna" onclick="speak('Ahoj, jsem Luna! Pomoz mi vrátit písmenka do knížky. Červené auto hledá obrázky. Á a bé hledají písmenka. V knížce najdeš své hvězdičky.')">${pony}</button></div>
 <nav><button onclick="start(0)"><b><img alt="" src="${words.A.auto}"></b>Najdi obrázek</button>
 <button onclick="start(1)"><b>Ab</b>Najdi písmenko</button>
 <button onclick="book()"><b style="color:#994881">${icon('book').replace('<svg','<svg style="width:1.35em;fill:#fff6ce"')}</b>Moje knížka</button></nav>
 <footer>Písmenka 2.0.0 · ©Cambor 2026 AI · Twemoji CC BY 4.0${saveError?' · Ukládání selhalo':''}${update?'<button onclick="upgrade()">Aktualizovat</button>':''}</footer>`)
}
function gate(){
 const a=5+Math.floor(Math.random()*5)
 if(prompt('Pro rodiče · Kolik je '+a+' + 7?')===String(a+7))settings()
}
function settings(){
 screen('settings',`<header>${back}Pro rodiče${score()}</header><section class="panel">
 ${Object.entries({sound:'Zvuk',labels:'Názvy obrázků',auto:'Automaticky dál',wake:'Neuspávat při hře'}).map(([k,v])=>`<label class="row">${v}<input type="checkbox" ${s[k]?'checked':''} onchange="s.${k}=this.checked;save()"></label>`).join('')}
 <p>Řeč využívá systémový český hlas, který může vyžadovat internet. ${synth?.getVoices().some(v=>/^cs/i.test(v.lang))?'':'Český hlas teď není dostupný.'} Neuspávání závisí na podpoře zařízení.</p>
 <label class="row">Možnosti<select onchange="s.level=+this.value;save()">${[0,2,3,4].map(n=>`<option value="${n}" ${n===s.level?'selected':''}>${n||'Automaticky'}</option>`).join('')}</select></label>
 <h3>Skupiny písmen</h3><p>Vyberte alespoň dvě. Počet možností se přizpůsobí výběru. C a Ch oddělujeme, lze-li to.</p>
 <button onclick="s.on=easy.slice();save();settings()">Začátek</button> <button onclick="s.on=letters.slice();save();settings()">Všechny</button>
 <div class="chips">${letters.map(l=>`<button aria-pressed="${s.on.includes(l)}" onclick="toggle(this,'${l}')">${l}</button>`).join('')}</div>
 <h3>Pokrok</h3><p>Samostatně / s pomocí · počet různých obrázků zvládnutých samostatně</p>
 ${letters.filter(l=>stat(l).last).map(l=>`<div>${l} &nbsp; ${stat(l).ok} / ${stat(l).help} · ${stat(l).seen.length}</div>`).join('')}
 <p><button onclick="if(confirm('Opravdu smazat všechny hvězdičky a pokrok?')){Object.assign(s,{stats:{},count:0,log:[]});save();settings()}">Smazat pokrok</button></p>
 <p>©Cambor 2026 AI · <a href="https://github.com/twitter/twemoji">Twemoji, Twitter a přispěvatelé</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Andika, SIL OFL</p>${back}</section>`)
}
function toggle(b,l){
 if(s.on.includes(l)){
  if(s.on.length<=2)return alert('Nechte zapnutá alespoň dvě písmenka.')
  s.on=s.on.filter(x=>x!==l)
 }else s.on.push(l)
 b.setAttribute('aria-pressed',s.on.includes(l));save()
}
function book(){
 screen('book',`<header>${back}Moje knížka${score()}</header><section class="panel"><img width="112" src="pony.svg" alt="Luna">
 <div class="chips">${letters.filter(l=>s.on.includes(l)).map(l=>`<button class="${stat(l).last?'lit':''}" onclick="speak('${NAME[l]}. ${Object.keys(words[l]).join('. ')}')">${l} ${l.toLowerCase()}<small>${learned(l)?'⭐':stat(l).last?'✓':'○'}</small></button>`).join('')}</div>
 <p>✓ Procvičeno &nbsp; ⭐ Třikrát bez pomoci se dvěma či více obrázky</p><button class="primary" onclick="start(0)">▶ Hrát</button></section>`)
 speak('Tady jsou naše písmenka. Klepni na některé.')
}
const pick=a=>a[Math.floor(Math.random()*a.length)]
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function makeRound(){
 const recent=s.log.filter(Boolean).length
 const n=s.level||(s.log.length===10&&recent>=9?4:s.log.length>=5&&s.log.slice(-5).filter(Boolean).length>=4?3:2)
 const pool=shuffle([...s.on]).sort((a,b)=>stat(a).last-stat(b).last)
 const due=pool.filter(l=>stat(l).retry&&stat(l).retry<=s.count)
 const l=(s.count%3===0&&due.length?due:pool)[0]
 const alternatives=pool.filter(x=>x!==l&&![l+x,x+l].includes('CCh'))
 const choices=shuffle([l,...shuffle(alternatives.length?alternatives:pool.filter(x=>x!==l)).slice(0,n-1)])
 const items=choices.map(x=>{
  const all=Object.keys(words[x]),other=all.filter(w=>w!==stat(x).word)
  return Object.freeze({l:x,w:pick(other.length?other:all)})
 })
 const target=items.find(i=>i.l===l)
 return Object.freeze({id:id+1,items:Object.freeze(items),target,mode,task:mode?'Které písmenko je první ve slově '+target.w+'?':'Najdi obrázek. Které slovo začíná na písmeno '+NAME[l]+'?'})
}
const display=({l,w},picture)=>picture?`<img draggable="false" alt="${w}" src="${words[l][w]}">${s.labels?'<small>'+w+'</small>':''}`:`<strong>${l} ${l.toLowerCase()}</strong>`
function start(m){mode=m;step=0;play()}
function play(){
 const r=makeRound(),n=r.items.length
 screen('play',`<header>${back}<span>${step+1} / 5</span>${score()}${gear}</header>
 <button class="guide">${pony}<span aria-live="polite">${mode?'Najdi písmenko':'Najdi obrázek'} ${icon('sound')}</span></button>
 <button class="target">${display(r.target,mode)}</button>
 <div style="--n:${n}" class="grid ${n===3?'three':''}">${r.items.map(i=>`<button class="answer">${display(i,!mode)}</button>`).join('')}</div>
 <div class="buttons"><button class="next primary" hidden>Další ➜</button></div>`,r)
 const guide=main.querySelector('.guide'),label=guide.querySelector('span'),next=main.querySelector('.next')
 const answers=[...main.querySelectorAll('.answer')]
 let helped=false,done=false
 guide.onclick=()=>{if(!done)speak(r.task)}
 main.querySelector('.target').onclick=()=>{if(!done)speak(r.mode?r.target.w:NAME[r.target.l])}
 function advance(){if(id===r.id&&done)++step===5?finish():play()}
 next.onclick=advance
 answers.forEach((b,j)=>b.onclick=()=>{
  if(done||id!==r.id||b.disabled)return
  const i=r.items[j]
  if(i!==r.target){
   helped=true;b.disabled=true;guide.className='guide try';label.textContent='Zkus to znovu'
   speak((r.mode?NAME[i.l]:i.w)+'. Zkus to znovu. '+r.task)
   return
  }
  done=true
  const t=stat(i.l)
  s.count++;t.last=s.count;t.word=i.w
  if(helped){t.help++;t.retry=s.count+2}
  else{t.ok++;t.retry=0;if(!t.seen.includes(i.w))t.seen.push(i.w)}
  s.stats[i.l]=t;s.log=[...s.log.slice(-9),!helped];save()
  answers.forEach(a=>a.disabled=true);b.classList.add('yes')
  main.querySelector('.score').outerHTML=score()
  guide.className='guide happy';label.textContent=helped?'Máme to! ★':'Skvěle! ★'
  speak(label.textContent.slice(0,-2)+' '+i.w+'. První písmeno je '+NAME[i.l]+'.')
  next.hidden=false;chime()
  if(s.auto)timer=setTimeout(advance,4800)
 })
 speak(r.task)
}
function finish(){
 screen('end',`<header>${back}${score()}</header><section><img class="party" src="pony.svg" alt="Luna"><h2>Pět hvězdiček!</h2><h2>${star.repeat(5)}</h2><button class="primary" onclick="start(mode)">▶ Ještě jednou</button> <button onclick="book()">${icon('book')} Knížka</button></section>`)
 speak('Pět hvězdiček! Děkuji za pomoc.')
}
home()
function upgrade(){update?.postMessage('activate')}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 let controlled=!!sw.controller
 sw.oncontrollerchange=()=>{if(controlled)location.reload();controlled=true}
 sw.register('./sw.js').then(reg=>{
  function offer(){if(reg.waiting&&sw.controller){update=reg.waiting;if(main.className==='home')home()}}
  offer()
  reg.onupdatefound=()=>{reg.installing.addEventListener('statechange',offer)}
 }).catch(()=>{})
}
let audio
function chime(){
 if(!s.sound)return
 try{
  audio??=new AudioContext()
  audio.resume()
  for(const [offset,hz] of [[0,660],[.11,880]]){
   const tone=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+offset
   tone.frequency.value=hz
   gain.gain.setValueAtTime(.055,time)
   gain.gain.exponentialRampToValueAtTime(.0001,time+.22)
   tone.connect(gain).connect(audio.destination)
   tone.start(time);tone.stop(time+.23)
  }
 }catch{}
}
