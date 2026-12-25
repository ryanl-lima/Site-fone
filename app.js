import {BANDS,PRESETS,clamp,fmt} from './presets.js';
import * as eq from './audio.js';
const $=id=>document.getElementById(id),audio=$('audio');
const DEF={preset:'Normal',custom:[0,0,0,0,0],hz:BANDS.map(b=>b[1]),amount:100,vol:70,bal:0,on:true,cyan:false,calm:false,repeat:0};
let s=structuredClone(DEF),files=[],cur=-1,url;
try{Object.assign(s,JSON.parse(localStorage.tat||'{}'))}catch{}
if(!PRESETS[s.preset])s.preset='Normal';
const save=()=>{try{localStorage.tat=JSON.stringify(s)}catch{}};
function fail(e){const t=e?.message||String(e);$('msg').textContent=t;$('msg').hidden=false;$('errors').append(Object.assign(document.createElement('li'),{textContent:t}))}
addEventListener('error',e=>fail(e.message));addEventListener('unhandledrejection',e=>fail(e.reason));
const base=()=>s.preset==='Personalizado'?s.custom:PRESETS[s.preset];
const gains=()=>base().map(g=>s.on?g*s.amount/100:0);
function update(){
  const db=eq.apply(gains(),s.hz,s.vol/100);
  audio.volume=eq.ready()?1:s.vol/100;
  eq.balance(s.bal);
  const c=$('curve'),x=c.getContext('2d');x.clearRect(0,0,600,180);
  x.strokeStyle='#ffffff30';x.beginPath();x.moveTo(0,90);x.lineTo(600,90);x.stroke();
  x.strokeStyle=s.cyan?'#22d3ee':'#3b82f6';x.lineWidth=3;x.beginPath();
  (db||[]).forEach((v,i)=>x[i?'lineTo':'moveTo'](i*600/199,90-v*6));x.stroke();x.lineWidth=1;
  document.documentElement.classList.toggle('cyan',s.cyan);document.documentElement.classList.toggle('calm',s.calm);
  $('summary').textContent=`Perfil: ${s.preset}. Equalizador: ${!s.on?'desligado':eq.ready()?'processando este player':'aguardando a primeira reprodução'}.`;
  save();
}
function draw(){
  $('preset').value=s.preset;$('on').checked=s.on;$('amount').value=s.amount;$('vol').value=s.vol;$('bal').value=s.bal;$('cyan').checked=s.cyan;$('calm').checked=s.calm;
  $('repeat').textContent='Repetir: '+['não','uma','todas'][s.repeat];
  $('bands').replaceChildren(...BANDS.map((_,i)=>{
    const d=document.createElement('div');d.className='band';
    d.innerHTML=`<input type="number" min="20" max="20000" aria-label="Frequência em Hz"><input type="range" min="-12" max="12" step="0.5" aria-label="Ganho em dB"><output></output>`;
    const [f,g,o]=d.children;f.value=s.hz[i];g.value=base()[i];o.textContent=base()[i]+' dB';
    f.onchange=()=>{f.value=s.hz[i]=clamp(f.value,20,20000);update()};
    g.oninput=()=>{if(s.preset!=='Personalizado'){s.custom=[...base()];s.preset='Personalizado';$('preset').value=s.preset}s.custom[i]=+g.value;o.textContent=g.value+' dB';update()};
    return d}));
  update();
}
$('preset').append(...Object.keys(PRESETS).map(n=>new Option(n)));
$('preset').onchange=e=>{s.preset=e.target.value;draw()};
for(const id of ['on','cyan','calm'])$(id).onchange=e=>{s[id]=e.target.checked;update()};
for(const id of ['amount','vol','bal'])$(id).oninput=e=>{s[id]=+e.target.value;update()};
$('reset').onclick=()=>{Object.assign(s,{preset:'Normal',custom:[0,0,0,0,0],hz:[...DEF.hz],amount:100,on:true});draw()};
$('wipe').onclick=()=>{s=structuredClone(DEF);draw()};
async function play(){
  if(cur<0)return fail('Escolha um arquivo de áudio primeiro.');
  try{await eq.init(audio)}catch(e){fail(e)}
  update();try{await audio.play()}catch(e){fail('Não foi possível tocar: '+e.message)}
}
function load(i,go){
  if(!files[i])return;cur=i;URL.revokeObjectURL(url);url=URL.createObjectURL(files[i]);audio.src=url;$('track').textContent=files[i].name;
  if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:files[i].name});
  if(go)play();
}
const step=(d,go=!audio.paused)=>files.length&&load((cur+d+files.length)%files.length,go);
const skip=d=>{if(Number.isFinite(audio.duration))audio.currentTime=clamp(audio.currentTime+d,0,audio.duration)};
$('file').onchange=e=>{
  const ok=[...e.target.files].filter(f=>f.type.startsWith('audio/')||/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name));
  if(!ok.length)return fail('Nenhum arquivo de áudio válido.');
  $('msg').hidden=true;files=ok;
  $('list').replaceChildren(...files.map((f,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=f.name;b.onclick=()=>load(i,true);li.append(b);return li}));
  load(0);
};
$('play').onclick=()=>audio.paused?play():audio.pause();
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('back').onclick=()=>skip(-10);$('fwd').onclick=()=>skip(10);
$('repeat').onclick=()=>{s.repeat=(s.repeat+1)%3;draw()};
$('seek').oninput=e=>{if(audio.duration)audio.currentTime=e.target.value/1000*audio.duration};
audio.ontimeupdate=audio.onloadedmetadata=()=>{$('seek').value=audio.duration?audio.currentTime/audio.duration*1000:0;$('time').textContent=`${fmt(audio.currentTime)} / ${fmt(audio.duration)}`};
audio.onplay=()=>{$('play').textContent='Pausar';$('state').textContent='Tocando'};
audio.onpause=()=>{$('play').textContent='Tocar';$('state').textContent='Pausado'};
audio.onended=()=>{if(s.repeat===1)play();else if(cur<files.length-1||s.repeat===2)step(1,true)};
audio.onerror=()=>fail('Arquivo não suportado ou corrompido.');
if('mediaSession'in navigator)for(const [a,f] of Object.entries({play,pause:()=>audio.pause(),previoustrack:()=>step(-1),nexttrack:()=>step(1),seekbackward:()=>skip(-10),seekforward:()=>skip(10)}))try{navigator.mediaSession.setActionHandler(a,f)}catch{}
$('ble').onclick=async()=>{
  const out=$('bleOut');
  if(!navigator.bluetooth)return out.textContent='Web Bluetooth indisponível neste navegador.';
  try{
    const d=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:['battery_service']});
    const g=await d.gatt.connect(),c=await(await g.getPrimaryService('battery_service')).getCharacteristic('battery_level');
    out.textContent=`Bateria informada por “${d.name||'sem nome'}”: ${(await c.readValue()).getUint8(0)}%`;g.disconnect();
  }catch(e){out.textContent='Sem leitura de bateria por BLE. '+e.message}
};
$('run').onclick=()=>$('checks').replaceChildren(...[
  ['HTTPS ou localhost',isSecureContext,'publique no GitHub Pages'],
  ['Web Audio',!!(window.AudioContext||window.webkitAudioContext),'atualize o Chrome'],
  ['Controles de mídia','mediaSession'in navigator,'use os botões do player'],
  ['Service worker','serviceWorker'in navigator,'sem modo offline'],
  ['Web Bluetooth','bluetooth'in navigator,'pareie pelo Android']
].map(([n,ok,fix])=>Object.assign(document.createElement('li'),{textContent:`${n}: ${ok?'disponível':'indisponível, '+fix}`})));
for(const [id,side] of [['tone'],['toneL',0],['toneR',1]])$(id).onclick=async()=>{try{await eq.init(audio);update();eq.tone(side)}catch(e){fail(e)}};
$('serial').onclick=async()=>{
  const out=$('bleOut');
  if(!navigator.serial)return out.textContent='Web Serial indisponível. Atualize o Chrome.';
  try{const p=await navigator.serial.requestPort();out.textContent=`Porta selecionada, serviço ${p.getInfo().bluetoothServiceClassId||'não informado'}. Anote e envie. Nenhum comando foi enviado.`}
  catch(e){out.textContent='Nenhuma porta selecionada. Se o fone não apareceu na lista, o Chrome não achou um canal serial nele.'}
};
function route(){const id=$(location.hash.slice(1))?location.hash.slice(1):'painel';document.querySelectorAll('section').forEach(x=>x.hidden=x.id!==id);document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',route);route();draw();
navigator.serviceWorker?.register('sw.js').catch(fail);
