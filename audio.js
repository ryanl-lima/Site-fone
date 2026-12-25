import {BANDS} from './presets.js';
let ctx,filters,pre,vol,left,right,merge;
const freqs=Float32Array.from({length:200},(_,i)=>20*1000**(i/199));
export function init(el){
  if(ctx)return ctx.resume();
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)throw new Error('Web Audio indisponível: o player toca sem equalizador.');
  ctx=new C();
  filters=BANDS.map(([type,f])=>Object.assign(ctx.createBiquadFilter(),{type}));
  filters.forEach((n,i)=>{n.frequency.value=BANDS[i][1];n.Q.value=1});
  pre=ctx.createGain();vol=ctx.createGain();
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-1;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;
  [ctx.createMediaElementSource(el),pre,...filters,lim,vol].reduce((a,b)=>(a.connect(b),b));
  vol.channelCount=2;vol.channelCountMode='explicit';
  const split=ctx.createChannelSplitter(2);merge=ctx.createChannelMerger(2);left=ctx.createGain();right=ctx.createGain();
  vol.connect(split);split.connect(left,0);split.connect(right,1);left.connect(merge,0,0);right.connect(merge,0,1);merge.connect(ctx.destination);
  return ctx.resume();
}
export const ready=()=>!!ctx;
export function apply(gains,hz,volume){
  if(!ctx)return null;
  filters.forEach((f,i)=>{f.gain.value=gains[i];f.frequency.value=hz[i]});
  const total=new Float32Array(200).fill(1),m=new Float32Array(200),p=new Float32Array(200);
  filters.forEach(f=>{f.getFrequencyResponse(freqs,m,p);m.forEach((v,i)=>total[i]*=v)});
  const db=[...total].map(v=>20*Math.log10(v)),head=Math.max(0,...db);
  pre.gain.value=10**(-head/20);vol.gain.value=volume;
  return db;
}
export function balance(v){if(!ctx)return;left.gain.value=Math.min(1,1-v/100);right.gain.value=Math.min(1,1+v/100)}
export function tone(side){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440;g.gain.value=.1;o.connect(g);
  if(side===undefined)g.connect(vol);else g.connect(merge,0,side);
  o.start();o.stop(ctx.currentTime+.7)}
