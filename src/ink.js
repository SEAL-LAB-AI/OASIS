// A small, locally drawn set of signs for the valley.
import {people} from './world.js'
const outline={
  close:'M6 6l12 12M18 6 6 18',arrow:'M4 12h15m-6-6 6 6-6 6',back:'M20 12H5m6-6-6 6 6 6',
  forward:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  list:'M8 5h12M8 12h12M8 19h12M3 5h.3M3 12h.3M3 19h.3',
  home:'M3 11l9-8 9 8m-16-1v10h14V10M10 20v-6h4v6',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9.5 9a2.6 2.4 0 1 1 4.3 1.9Q12 12 12 13.6M12 16.7v.2',
  person:'M15.8 7.6a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0M4.8 20a7.2 6 0 0 1 14.4 0',
  people:'M13 8a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0M3 19a6.6 5.6 0 0 1 13.2 0M16 5q5 3 0 6M17.7 14q3.5.8 3.5 5',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  lock:'M5 10h14v10H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v2',
  pin:'M19 10q0 5-7 11-7-6-7-11a7 7 0 1 1 14 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  scale:'M12 3v17m-5 0h10M3 6l9-1 9 1M5 6l-3.5 8h7L5 6m14 0-3.5 8h7L19 6M1.5 14q3.5 5 7 0m7 0q3.5 5 7 0',
  music:'M9 16V6l11-3v12M9 16a3.5 2.6 0 1 1-7 2 3.5 2.6 0 1 1 7-2M20 15a3.5 2.6 0 1 1-7 1 3.5 2.6 0 1 1 7-1',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12',
  frame:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  next:'M4 6l8 6-8 6zM13 6l8 6-8 6z',
  check:'M4 12l5 5L20 6',moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14z',walk:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M6 12l2-4 5-1 3 5 4 1m-7-6-2 7 5 3 1 5m-6-8-2 4-5 2',
}
const signs={
  logo:'<circle cx="12" cy="12" r="11.5" fill="#205c4d"/><circle fill="#ffcc66" cx="13" cy="7" r="3"/><path fill="#fff6da" d="m2 15 6-9 5 7 3-4 6 7H2Z"/><path d="M4 16c5-3 10 3 16-1M7 19q4-1 8 0" stroke="#73c19a" stroke-width="1.5" fill="none"/>',
  sun:'<circle r="5" cx="12" cy="12" fill="#ffbc45" stroke="#d4892a"/><path stroke="#df9124" stroke-width="2" d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  fire:'<path d="M4 15C4 10 10 9 10 2q6 3 6 10l3-4c5 9 0 14-7 14a8 8 0 0 1-8-7" fill="#f87a37" stroke="#a64923" stroke-width="1.2"/><path fill="#ffdb76" d="M8 17c0-3 4-4 4-7 5 6 5 11 0 11a4 4 0 0 1-4-4"/>',
  bowl:'<path d="M4 13C1 10 5 7 7 8q1-4 5-2 5-2 6 3 4 0 3 4Z" stroke="#b17946" fill="#fffbe1"/><path d="M8 4l1-2m4 1 1-2" stroke="#bc8a5e"/><path fill="#d97043" stroke="#a34e32" stroke-width="1.1" d="M2 12h20q-1 6-6 7v2H8v-2q-5-1-6-7Z"/><path d="M6 14.5h12" stroke="#ffdb96" stroke-width="1.6"/>',
  bolt:'<path fill="#ffca48" stroke="#bf731c" stroke-width="1.2" d="M14 1 3 14h8l-1 9 11-14h-8Z"/>',
  chip:'<path stroke="#348575" stroke-width="1.8" d="M8 2v20m4-20v20m4-20v20M2 8h20M2 12h20M2 16h20"/><rect x="5" y="5" width="14" height="14" rx="3" fill="#47ad99" stroke="#1b6c63"/><rect fill="#c5f6ca" x="9" y="9" width="6" height="6" rx="1"/>',
  grain:'<path stroke="#a07230" stroke-width="1.6" d="M3 22 18 6"/><g fill="#ecae37" stroke="#b7721e" stroke-width="1.1"><path d="M16 8q-2-5 6-6-1 7-6 6Zm-2 2Q8 8 12 2q4 4 2 8Zm-4 4Q4 12 8 6q4 4 2 8Zm-4 4Q0 16 4 10q4 4 2 8Zm8-8q4-3 8 1-6 5-8-1Zm-4 4q4-3 8 1-6 5-8-1Zm-4 4q4-3 8 1-6 5-8-1Z"/></g>',
  leaf:'<path fill="#91c967" stroke="#407655" stroke-width="1.3" d="M5 19Q-1 7 21 3 19 24 5 19Z"/><path stroke="#407655" stroke-width="1.8" d="m3 21 12-11"/>',
}
export const ic=(k,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">'+(signs[k]||'<path d="'+outline[k]+'" stroke="currentColor" stroke-width="1.82"/>')+'</svg>'
export function portrait(i,size=42){
 const p=people[i],c='#'+p.hue.toString(16).padStart(6,'0'),hair=i===4?'#efdbb8':'#63412d'
 return '<svg aria-hidden="true" viewBox="0 0 48 48" width="'+size+'" height="'+size+'"><circle cx="24" cy="24" r="23" fill="'+c+'" opacity=".15"/><path fill="'+c+'" d="M9 41Q23 17 39 41q-15 12-30 0Z"/>'+
 (p.type==='人类'?'<circle cx="24" cy="23" r="14" fill="#f6c18c"/><path fill="'+hair+'" d="M9 24Q6 5 24 5t14 20l-5-8q-11 6-19 1z"/><path d="M18 24v2m12-2v2" stroke="#442b23" stroke-width="3" stroke-linecap="round"/><path d="M21 31q3 2 6 0" stroke="#9c5d46" fill="none"/>'+(i<2?'<path fill="#efb853" d="M4 18Q12 14 14 8q10-9 20 0 3 7 10 10q-20 6-40 0"/><path stroke="'+c+'" stroke-width="3" d="M12 13q12 4 24 0" fill="none"/>':''):'<path stroke="#2f5052" stroke-width="2" d="M24 12V6"/><circle fill="'+c+'" r="3" cx="24" cy="5"/><rect fill="'+c+'" x="4" y="18" width="40" height="11" rx="5"/><rect x="8" y="10" width="32" height="25" rx="11" fill="#fffdf1" stroke="'+c+'"/><rect x="11" y="15" width="26" height="16" rx="7" fill="#223e47"/><path stroke-linecap="round" stroke-width="3" stroke="#8ff8df" d="M17 21v4m14-4v4"/>')+'</svg>'
}
