export const BANDS=[['lowshelf',60],['peaking',230],['peaking',910],['peaking',3600],['highshelf',10000]];
export const PRESETS={Normal:[0,0,0,0,0],'Bass Boost':[7,4,0,0,0],'Deep Bass':[10,3,-2,0,0],'Música':[4,1,-1,2,3],Voz:[-4,-1,4,3,-1],'Treble Boost':[0,0,0,4,7],Personalizado:[0,0,0,0,0]};
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0));
export const fmt=s=>Number.isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
