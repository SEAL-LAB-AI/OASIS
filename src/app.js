import {buildScene} from './scene.js'
import {people,site,start,restore,step,dayName,sites,incoming} from './world.js'
import {bar,sheet,btn} from './ui.js'
import {ic} from './ink.js'
const $=q=>document.querySelector(q),canvas=$('#village'),hud=$('#hud'),panel=$('#sheet'),pins=$('#overlay'),toast=$('#toast')
const saveKey='oasis-creek-v1'
let s=start(),u={page:'',param:'',selected:null,feedback:false,follow:false,review:false,reset:false,audio:false,saved:true}
let restored=false,corrupt=false
try{
 const old=localStorage.getItem(saveKey)
 if(old){
   try{
    s=restore(JSON.parse(old))
    restored=true
   }catch{s=start();corrupt=true}
 }
}catch{u.saved=false}
function save(){
 if(!u.saved||corrupt)return
 try{const {job,...data}=s;localStorage.setItem(saveKey,JSON.stringify(data))}
 catch{u.saved=false;notify('此浏览器未开放本地存储。进度只保留到关页。')}
}
let engine
try{engine=buildScene(canvas)}
catch(e){
 document.body.innerHTML='<main><b>溪谷村需要 WebGL 2</b><p>请在开启图形加速的新版 Safari 或 Chrome 中打开这个文件。</p></main>'
 throw e
}
const POI=[['mill',-7.4,-6.6,2.8],['kitchen',-.3,-7.15,2.9],['lab',9.5,-6.65,2.7],['field',12.1,2,2.05],['ring',0,1.12,2.15],['goat',-6.72,6.5,1.9]]
pins.innerHTML=POI.map(([id])=>btn(id==='ring'?'council':'site:'+id,ic(site(id).icon,18)+site(id).name,'pin '+id)).join('')+
 people.map((p,i)=>btn('person:'+i,'<span>'+p.name+' · '+(i?p.type:'你')+'</span>','resident '+(i?'':'me'),p.name+' · '+p.type)).join('')
const marks=[...pins.querySelectorAll('.pin')],avatars=[...pins.querySelectorAll('.resident')]
const lastPixels=new WeakMap()
function at(el,x,y){
 const p=Math.round(x)+'px,'+Math.round(y)+'px'
 if(lastPixels.get(el)===p)return
 lastPixels.set(el,p)
 el.style.transform='translate3d('+p+',0) translate(-50%,-100%)'
}
function reposition(){
 if(u.page)return
 const phone=innerWidth<740
 marks.forEach((el,i)=>{
   if(s.job)return
   const [id,x,z,h]=POI[i],[a,b]=engine.position(phone&&id==='field'?9.02:phone&&id==='lab'?8.33:x,z,h)
   const hide=a<24||a>innerWidth-24||b<(phone?140:117)||b>innerHeight-58
   if(el.hidden!==hide)el.hidden=hide
   if(!hide)at(el,a,b)
 })
 engine.actors.forEach((a,i)=>{
   if(s.job&&i!==0&&i!==s.job.partner)return
   const [x,y]=engine.position(a.x,a.z,a.g.position.y)
   at(avatars[i],x,y+4)
 })
 const height=Math.max(34,Math.min(174,innerWidth/engine.cameraWidth*1.7))
 if(Math.abs(prevSize-height)>1){pins.style.setProperty('--figure',Math.round(height)+'px');prevSize=height}
}
let prevSize=0,timer,refTimer,ac,channel
function notify(msg,delay=3200){
 clearTimeout(timer);toast.textContent=msg;toast.classList.add('live')
 timer=setTimeout(()=>toast.classList.remove('live'),delay)
}
function chime(tune=[0],time=.13){
 if(!u.audio)return
 try{
   ac??=new AudioContext()
   if(ac.state==='suspended')ac.resume()
   if(channel)channel.gain.setTargetAtTime(0,ac.currentTime,.03)
   channel=ac.createGain();channel.connect(ac.destination)
   tune.forEach((v,i)=>{
     const t=ac.currentTime+.01+i*time,o=ac.createOscillator(),g=ac.createGain()
     o.type='sine';o.frequency.value=392*2**(v/12)
     g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(.072,t+.03);g.gain.exponentialRampToValueAtTime(.00001,t+.93)
     o.connect(g);g.connect(channel);o.start(t);o.stop(t+1)
   })
 }catch{u.audio=false;notify('此浏览器没有可用的声音输出。')}
}
function refresh(){
 u.follow=engine.follow;hud.innerHTML=bar(s,u)
 marks.forEach((el,i)=>el.classList.toggle('used',s.used.includes(POI[i][0])||POI[i][0]==='ring'&&s.phase==='done'))
 avatars.forEach((el,i)=>el.classList.toggle('partner',s.job?.partner===i))
 document.body.classList.toggle('busy',!!s.job)
 document.body.classList.toggle('dusk',s.slot===2)
 document.body.classList.toggle('drawer',!!u.page)
 panel.innerHTML=sheet(s,u)
 hud.inert=pins.inert=!!u.page
 if(u.page)panel.querySelector('.close').focus({preventScroll:true})
}
const focusTargets={mill:[-8,-6.72],lab:[9,-6.28],kitchen:[-.3,-7.3],field:[11.3,3.55],goat:[-6.3,7.2],ring:[0,1.12]}
function view(page='',param='',extra={}){
 const wasMeeting=['council','records'].includes(u.page)
 u={...u,page,param,review:false,feedback:false,reset:false,selected:null,...extra}
 const isMeeting=['council','records'].includes(page)
 if(page&&!(isMeeting&&wasMeeting))engine.stop()
 if(isMeeting&&!wasMeeting){
   const me=engine.actors[0]
   if(Math.hypot(me.x,me.z-1.12)>4.7)engine.go(.2,5.16)
 }
 let focus=null
 if(page==='site'||page==='offer')focus=focusTargets[param]||site(param).xy
 if(page==='council'||page==='records')focus=focusTargets.ring
 if(page==='person'){
   const a=engine.actors[+param];focus=[a.x,a.z]
 }
 engine.focus(focus,!!page)
 refresh()
}
function act(type,params={}){
 s=step(s,{type,...params})
 if(type!=='invite'&&type!=='accept')save()
}
function close(){
 if(s.job?.stage==='offer')act('leave',{id:s.job.id})
 view()
}
function nearest(){
 const m=engine.actors[0]
 let best=3.6,action='sites'
 for(const b of sites.slice(0,6)){
   const d=Math.hypot(m.x-b.xy[0],m.z-b.xy[1])
   if(d<best){action=b.id==='ring'?'council':'site:'+b.id;best=d}
 }
 for(const a of engine.actors.slice(1)){
   const d=Math.hypot(m.x-a.x,m.z-a.z)
   if(d<best){action='person:'+a.i;best=d}
 }
 dispatch(action)
}
function dispatch(key){
 const [op,a,b]=key.split(':')
 try{
   if(s.job?.stage==='active'&&!['in','out','center','audio','leave','solo'].includes(op)){
     notify('先完成当前活动，或按 X 退出。');return
   }
   if(s.job?.stage==='offer'&&!['accept','leave','close','solo'].includes(op))return
   switch(op){
    case 'close':case 'dismiss':close();return
    case 'in':case 'out':engine.zoomBy(op==='in'?1.23:1/1.23);refresh();return
    case 'center':engine.follow?engine.overview():engine.followMe();refresh();return
    case 'audio':u.audio=!u.audio;if(!u.audio&&channel)channel.gain.setTargetAtTime(0,ac.currentTime,.03);chime([0,7]);refresh();return
    case 'music':{
     const song=[0,2,4,7,9,7,4,2,0,4,7,12,9,4,2,0]
     u.audio=true;chime(s.songs>=1?song:song.slice(0,8),.32)
     notify(s.songs>=1?'正在聆听《水轮边》':'正在聆听《水轮边》· 残篇')
     refresh();return
    }
    case 'people':case 'sites':case 'help':case 'person':case 'site':case 'council':case 'records':case 'next':case 'ledger':view(op,a);return
    case 'near':nearest();return
    case 'invitation':if(incoming(s))view('invitation');return
    case 'decline':act(op,{key:a,from:+b});view();notify('已婉拒，本时段不再打扰。');return
    case 'invite':act(op,{key:a,partner:b===''?null:+b});view('offer',a);return
    case 'accept':act(op,{id:+a,rev:+b});view();engine.bind(s.job);chime([0,4]);return
    case 'leave':act(op,{id:+a});engine.bind(null);view();notify('活动已取消，账目保持不变。');return
    case 'solo':{
      const joint=s.job?.partner!=null
      act(op);if(joint)engine.bind(null)
      if(s.job?.stage==='offer')view('offer',s.job.key);else view()
      notify(s.solo?'进入独处，仍可领取配给。':'已恢复邀约。');return
    }
    case 'reflect':act('reflect',{id:+a,fit:b});view();notify('你的感受已单独记录。');return
    case 'review':view('council','',{review:true});return
    case 'select':{
     const scroll=$('.scroll').scrollTop
     u.selected=a;refresh();$('.scroll').scrollTop=scroll;return
    }
    case 'rule':act(op);view('council');chime([4,2,0]);return
    case 'vote':act(op,{id:a,yes:b==='yes'});view('council','',{selected:a});return
    case 'appeal':act(op,{issue:a});view('council');return
    case 'execute':act(op,{id:a});view('council');chime([0,4,7]);return
    case 'advance':act('next');view();chime([0,7,4]);notify(dayName(s));return
    case 'reset':u.reset=true;refresh();$('.scroll').scrollTop=$('.scroll').scrollHeight;return
    case 'confirmReset':{
      if(u.page!=='help'||!u.reset)return
      corrupt=false;u.saved=true;s=start();save();engine.reset();view();notify('已回到第一天清晨。');return
    }
   }
 }catch(e){notify(e.message)}
}
document.addEventListener('click',e=>{
 const entry=e.target.closest('button[data-act]')
 if(entry){dispatch(entry.dataset.act);return}
 if(u.page){if(!e.target.closest('.paper'))close();return}
 if(e.target!==canvas||s.job)return
 const x=e.clientX,y=e.clientY
 for(const a of engine.animals){
   const [u,v]=engine.position(a.x,a.z,.4)
   if(Math.hypot(x-u,y-v)<Math.max(11,innerWidth/engine.cameraWidth*.52)){
     if(a.kind==='羊')view('site','goat')
     else notify(a.kind==='鸭'?'野鸭沿着溪流觅食。过河要走木桥。':'母鸡在灶屋边寻找散落的谷粒。')
     return
   }
 }
 for(const [id,X,Z,r] of [['mill',-8.36,-6.7,3.74],['kitchen',-.3,-7.9,3.4],['lab',9.75,-6.48,3.2],['field',12.43,3.7,3.24],['ring',0,1.12,1.1]]){
   const [u,v]=engine.position(X,Z,id==='field'?.45:id==='ring'?.86:2.2)
   if(Math.hypot(x-u,y-v)<innerWidth/engine.cameraWidth*r*.91){dispatch(id==='ring'?'council':'site:'+id);return}
 }
 const point=engine.point(x,y)
 if(point)engine.go(...point)
})
const movement=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright']
const actions={e:'near',q:'solo',f:'center',h:'help',b:'ledger',m:'sites',c:'council',n:'next','+':'in','=':'in','-':'out'}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 const k=e.key.toLowerCase()
 if(k==='escape'){if(u.page)close();else if(s.job)dispatch('leave:'+s.job.id);else{engine.stop();engine.overview();refresh()}return}
 if(k==='x'&&s.job){dispatch('leave:'+s.job.id);return}
 if(u.page)return
 if(movement.includes(k)){e.preventDefault();if(!s.job)engine.keys.add(k)}
 if(!e.repeat&&actions[k]){e.preventDefault();dispatch(actions[k])}
})
addEventListener('keyup',e=>engine.keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>engine.keys.clear())
addEventListener('resize',engine.resize)
canvas.addEventListener('wheel',e=>{
 e.preventDefault()
 if(!u.page){engine.zoomBy(Math.exp(-Math.max(-130,Math.min(130,e.deltaY))*.00165))}
},{passive:false})
let prev=0,lost=false
function work(dt){
 const j=s.job,together=engine.together
 if(together){
   try{s=step(s,{type:'tick',id:j.id,rev:j.rev,dt,together})}
   catch(e){act('leave',{id:j.id});engine.bind(null);view();notify(e.message);return}
 }
 if(!s.job){
    engine.bind(null);save();view('','',{feedback:true});chime([0,4,7])
    clearTimeout(refTimer);refTimer=setTimeout(()=>{if(u.feedback){u.feedback=false;refresh()}},j.partner?15000:5600)
    return
 }
 const label=$('#progressText'),bar=$('.meter i')
 if(label&&bar){
   const text=together?'进行中 · 剩余 '+Math.ceil(j.seconds-s.job.elapsed)+' 秒':j.partner?'等待双方到达':'正在前往'
   if(label.textContent!==text)label.textContent=text
   bar.style.transform='scaleX('+(s.job.elapsed/j.seconds)+')'
 }
}
function loop(now){
 requestAnimationFrame(loop)
 if(document.hidden||lost)return
 const dt=prev?Math.min(.2,(now-prev)/1000):1/60
 prev=now
 engine.draw(Math.min(.075,dt),s,u.page==='council'||u.page==='records')
 if(s.job?.stage==='active')work(dt)
 reposition()
}
document.addEventListener('visibilitychange',()=>{prev=0;engine.keys.clear()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;notify('图形上下文暂时中断，正在恢复。',8000)})
canvas.addEventListener('webglcontextrestored',()=>{engine.resize();lost=false;prev=0;notify('场景已恢复。')})
refresh()
requestAnimationFrame(loop)
if(corrupt){u.saved=false;notify('存档异常，已临时从第一天开始。可在帮助里重新开始。',7000)}
else if(restored)notify('欢迎回来 · '+dayName(s),2000)
else save()
