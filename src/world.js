// All quantities are local simulation units. Only player commands change the shared ledger.
export const people = [
 {name:'阿禾',role:'来访者',type:'人类',hue:0x247975,goal:'我可以保留自己的目的。'},
 {name:'麦穗',role:'农人',type:'人类',hue:0xca6340,goal:'希望田里有收成，也想和大家坐下来吃饭。'},
 {name:'苇舟',role:'水轮匠',type:'机器人',hue:0xe89a39,goal:'白天我愿意检修水轮。日落之后，我想留在河边。'},
 {name:'星苔',role:'记录员',type:'机器人',hue:0x389c9c,goal:'想把旧歌谣存进村里的记忆库。我只接短时任务。'},
 {name:'云岫',role:'协调者',type:'人类',hue:0x704e86,goal:'我能召集议事和提出建议，但不能替别人决定。'},
 {name:'陶青',role:'裁决席',type:'人类',hue:0x50734d,goal:'先查清本人有没有答应，再看公共需要。'},
 {name:'镜湖',role:'裁决席',type:'机器人',hue:0x6592cd,goal:'核对账目，确保基本供给不被挪用。'}
]
export const resources={meal:['餐食','份'],power:['电力','度'],cpu:['算力','算时'],grain:['谷物','袋']}
export const floor={meal:4,power:3,cpu:3,grain:0}
export const slots=['清晨','午后','傍晚']
export const sites=[
 {id:'field',name:'梯田',icon:'grain',xy:[9.03,3.9],idc:1,desc:'把熟谷收进粮仓。喂过羊，堆肥能让下一次收成多出一袋。',verb:'收割稻谷'},
 {id:'kitchen',name:'公共灶屋',icon:'bowl',xy:[-.9,-6.1],idc:1,desc:'在柴火灶上煮粥。每天入夜，四位人类各领一份，劳动与否都一样。',verb:'生火做饭'},
 {id:'mill',name:'水轮坊',icon:'bolt',xy:[-6.7,-4.45],idc:2,desc:'清掉引水渠里的枝叶，让水轮为蓄电池充电。隔日水量会变化。',verb:'疏通水道'},
 {id:'lab',name:'算力工坊',icon:'chip',xy:[8,-3.7],idc:3,desc:'把电力转换成可用的计算时段。三位机器人每晚各需 1 度电与 1 算时维持运行、保存记忆。',verb:'开启计算'},
 {id:'ring',name:'议事火塘',icon:'fire',xy:[0,2.55],idc:4},
 {id:'goat',name:'牧场',icon:'leaf',xy:[-7.2,6.25],idc:null,desc:'这里住着两只羊。它们会在进食后靠近，堆肥能帮助下一茬收成。',verb:'喂羊'},
 {id:'walk',name:'溪边散步',icon:'sun',xy:[-5.4,2.8],idc:2,desc:'一起走过木桥。不产生公共收益，也不占用双方的劳动名额。',verb:'一起散步'},
 {id:'feast',name:'灶屋聚餐',icon:'bowl',xy:[-3.25,-4.95],idc:1,desc:'只用额外的一份粥，和麦穗分一碗。不会动用任何人的晚餐。',verb:'分享热粥'}
]
export const projects=[
 {id:'water',name:'引水灌田',icon:'grain',desc:'借水轮驱动灌渠，收获 8 袋谷物，可送往灶屋做饭。',cost:{power:4,cpu:1},gain:{grain:8}},
 {id:'song',name:'修复旧歌',icon:'music',desc:'用计算工坊修复一段失传的旋律。村中多一首可反复聆听的歌。',cost:{power:3,cpu:3},gain:{}},
 {id:'both',name:'分时共用',icon:'sun',desc:'只灌半块田，修复歌谣的片段。得到 4 袋谷物和半首歌，留下更少的余电。',cost:{power:5,cpu:3},gain:{grain:4}}
]
export const site=k=>sites.find(x=>x.id===k)
export const plan=k=>projects.find(x=>x.id===k)
const keys=Object.keys(floor)
export const dayName=s=>'第 '+s.day+' 日 · '+slots[s.slot]
export function start(){
 return {v:1,day:1,slot:0,balance:{meal:6,power:8,cpu:6,grain:5},phase:'appeal',proposal:'water',issue:'consent',appealed:false,verdict:null,ballot:null,used:[],worked:[],solo:false,seq:0,last:null,songs:0,compost:false,harvests:0,visits:0,record:[],history:[],book:[{day:1,slot:0,msg:'苇舟提出申诉，夜班暂停。',delta:{}},{day:1,slot:0,msg:'新村开仓，登记共同储备。',delta:{meal:6,power:8,cpu:6,grain:5}}],base:{meal:0,power:0,cpu:0,grain:0}}
}
export const hold=s=>s.phase==='reserved'||(s.phase==='appeal'&&s.issue!=='consent')?plan(s.proposal).cost:{}
export const free=(s,k)=>s.balance[k]-floor[k]-(hold(s)[k]||0)
const canPay=(s,cost)=>keys.every(k=>free(s,k)>=(cost[k]||0))
export const available=(s,id)=>canPay(s,plan(id).cost)
export function assertWorld(s){
 if(!s||s.v!==1||!Number.isSafeInteger(s.day)||s.day<1||!slots[s.slot]||!['appeal','open','reserved','done'].includes(s.phase)||!plan(s.proposal)||!s.book||s.book.length>80||!Array.isArray(s.used)||!Array.isArray(s.worked)||!Array.isArray(s.record)||!Array.isArray(s.history))throw Error('状态无效')
 for(const k of keys){
   if(!Number.isSafeInteger(s.balance[k])||free(s,k)<0||s.base[k]+s.book.reduce((n,x)=>n+(x.delta[k]||0),0)!==s.balance[k])throw Error('资源账目不符')
 }
 if(s.phase==='appeal'&&!['consent','reserve','rotation'].includes(s.issue))throw Error('未知争议')
 if(s.ballot){
  const {votes,pass,id}=s.ballot
  if(!plan(id)||!Array.isArray(votes)||votes.length!==4||votes.some((v,i)=>v.who!==i||typeof v.yes!=='boolean')||pass!==(votes.filter(v=>v.yes).length>=3))throw Error('表决记录不符')
 }
 if((['reserved','done'].includes(s.phase)||s.phase==='appeal'&&s.issue!=='consent')&&(!s.ballot?.pass||s.ballot.id!==s.proposal))throw Error('缺少有效表决')
 return s
}
export function restore(data){
 const s=assertWorld({...data,job:undefined})
 delete s.job
 const wrong=v=>!['consent','rotation','reserve'].includes(v.issue)||v.opinions?.length!==2||!Number.isSafeInteger(v.day)
 if(s.record.some(wrong)||s.verdict&&wrong(s.verdict)||!Number.isSafeInteger(s.seq)||!Number.isFinite(s.songs)||
   !Number.isInteger(s.slot)||s.book.some(e=>!Number.isSafeInteger(e.day)||!Number.isInteger(e.slot)||!slots[e.slot]||keys.some(k=>!Number.isSafeInteger(e.delta[k]??0)))||
   s.last&&(!site(s.last.key)||!Number.isSafeInteger(s.last.id)||s.last.partner!=null&&(!Number.isInteger(s.last.partner)||!people[s.last.partner])||!['','已达成','未达成','部分达成'].includes(s.last.mine)||!['','已达成'].includes(s.last.theirs)))throw Error('存档有误')
 return s
}
function note(s,msg,delta={}){
 for(const k of keys)s.balance[k]+=delta[k]||0
 s.book.unshift({day:s.day,slot:s.slot,msg,delta})
 if(s.book.length>80){
  const old=s.book.pop()
  for(const k of keys)s.base[k]+=old.delta[k]||0
 }
}
function spend(cost,gain={}){
 return Object.fromEntries(keys.map(k=>[k,(gain[k]||0)-(cost[k]||0)]).filter(([,v])=>v))
}
export function terms(s,key,partner=null){
 const loc=site(key),joint=partner!==null
 if(!loc||key==='ring')throw Error('未知活动')
 let cost={},gain={},seconds=4,reason=''
 if(s.used.includes(key))reason='这个时段已完成，下一时段可以再来。'
 if(joint){
   if(s.solo)reason='独处期间暂停邀约，可按 Q 重新开放。'
   else if(!people[partner]||partner===0)reason='这不是有效的邀请。'
   else if(key!=='walk'&&partner!==loc.idc)reason='这项活动不在对方的自愿范围内。'
   else if(partner===2&&s.slot===2&&key!=='walk')reason='苇舟婉拒了夜班。它想把傍晚留给自己。'
   else if(s.worked.includes(partner)&&!['walk','feast'].includes(key))reason=people[partner].name+'刚忙完，想休息一阵。'
   else if(partner===3&&key==='lab')seconds=2
 }else if(key==='feast'||key==='walk')reason='需要另一位居民同意。'
 if(key==='field')gain.grain=(joint?6:4)+(s.compost?1:0)
 if(key==='mill')gain.power=(joint?6:4)-(s.day%2===0?1:0)
 if(key==='kitchen'){cost.grain=3;gain.meal=joint?5:4}
 if(key==='lab'){cost.power=2;gain.cpu=joint?5:4}
 if(key==='goat'){cost.grain=1;seconds=2}
 if(key==='feast'){cost.meal=1;seconds=3}
 if(key==='walk')seconds=6
 if(!reason&&!canPay(s,cost))reason='可用储备不足。今晚的基本配给和已预留的资源不能挪用。'
 return {key,partner,seconds,cost,gain,reason}
}
// Invitations are private, optional, and never reserve food or energy.
export function incoming(s){
 if(s.solo||s.job||s.answered)return null
 const offer=s.slot===1?{from:1,key:'feast',text:'多出来的这碗粥，愿意和我分着喝吗？'}:
   s.slot===2?{from:2,key:'walk',text:'我不接夜班，但想去木桥走走。你来吗？'}:
   s.day>1?{from:3,key:'lab',text:'想留两秒给歌谣。可以陪我去工坊开机吗？'}:null
 if(offer&&!terms(s,offer.key,offer.from).reason)return offer
 return null
}
export function recommendation(s){
 if(s.balance.grain<4||s.balance.meal<=5)return ['water','粮仓偏紧，建议先补充谷物。']
 if(s.history[0]==='water')return ['song','上次已灌田，今晚也可以给记忆和音乐留一点时间。']
 return ['both','谷物和歌谣都值得保留。可以让水轮和工坊错开运行。']
}
export function poll(s,id,yes){
 const votes=[{who:0,yes:!!yes,why:'你的选择'}]
 const low=s.balance.grain<4||s.balance.meal<=5
 const repeat=s.history.length>=2&&s.history.slice(0,2).every(k=>k===id)
 const opts=[
  [id!=='song'||!low,low?'我担心明天不够煮粥。':'仓里还有余粮，我愿意试试。'],
  [!repeat,repeat?'已连续两晚优先做这件事，该换一换了。':'只要不替我安排夜班，我接受设备分时运转。'],
  [id!=='water'||low,low?'先照顾明天的餐食。':id==='water'?'希望能留一部分时间修复歌谣。':'愿意为共同记忆留一点算力。']
 ]
 opts.forEach(([ok,why],i)=>votes.push({who:i+1,yes:ok,why}))
 const pass=votes.filter(v=>v.yes).length>=3
 return {id,votes,pass}
}
export function findings(s){
 if(s.phase!=='appeal')throw Error('没有待审争议')
 const forced=s.issue==='consent'
 const unsafe=Object.keys(plan(s.proposal).cost).some(k=>s.balance[k]-plan(s.proposal).cost[k]<floor[k])
 const duplicate=s.history.length>=2&&s.history.slice(0,2).every(k=>k===s.proposal)
 const reverse=forced||unsafe||duplicate
 return {forced,unsafe,duplicate,reverse,opinions:[
  forced?'排班写了苇舟的名字，却没有本人的同意。多数票也不能代替它答应。':duplicate?'记录显示同一项目已连续两晚获配。依轮换规则，本晚应先让其他议题上桌。':'提案只调度设备，没有指定居民劳动，也未连续占用三晚。',
  unsafe?'执行后会触及最低配给，必须撤回。':'核算后，四份餐、三度电与三算时仍可保留。资源可行不等于可以强制劳动。'
 ],text:forced?'撤销夜班安排，改为只调度设备。苇舟的配给保持不变。':reverse?'撤回原案，释放预留并重新表决。':'维持原案，解冻后仍需执行才会扣款。'}
}
const need=(condition,why)=>{if(!condition)throw Error(why)}
// Commands run against a copy. A failed check cannot leave an incomplete ledger entry.
export function step(prev,cmd){
 if(cmd.type==='tick'){
  const j=prev.job
  need(j?.stage==='active'&&cmd.id===j.id&&cmd.rev===j.rev,'该活动已经结束。')
  if(!cmd.together||!Number.isFinite(cmd.dt)||cmd.dt<=0||cmd.dt>0.25)return prev
  if(j.elapsed+cmd.dt<j.seconds-1e-8)return {...prev,job:{...j,elapsed:j.elapsed+cmd.dt}}
 }
 const s=structuredClone(prev)
 let msg=''
 const log=(m,delta)=>{msg=m; note(s,m,delta)}
 const idle=()=>need(!s.job,'先结束当前邀约或活动。')
 switch(cmd.type){
 case 'decline':{
  const offer=incoming(s)
  need(offer&&offer.from===cmd.from&&offer.key===cmd.key,'这份邀请已过期。')
  s.answered=true
  break
 }
 case 'invite':{
  idle()
  const t=terms(s,cmd.key,cmd.partner??null)
  need(!t.reason,t.reason)
  const {reason,...data}=t
  const offer=incoming(s)
  if(offer&&offer.from===t.partner&&offer.key===t.key)s.answered=true
  s.job={...data,id:++s.seq,rev:t.partner===3&&t.key==='lab'?2:1,stage:'offer'}
  break
 }
 case 'accept':{
  const j=s.job
  need(j?.stage==='offer'&&j.id===cmd.id&&cmd.rev===j.rev,'约定版本已失效。')
  need(!terms(s,j.key,j.partner).reason,'条件已经改变。')
  j.stage='active';j.elapsed=0
  break
 }
 case 'tick':{
  const j=s.job
  const t=terms(s,j.key,j.partner)
  need(!t.reason&&JSON.stringify(t.gain)===JSON.stringify(j.gain)&&JSON.stringify(t.cost)===JSON.stringify(j.cost),'资源条件有变，请重新协商。')
  j.elapsed+=cmd.dt
  if(j.elapsed>=j.seconds-1e-8){
   s.used.push(j.key)
   const joint=j.partner!==null
   if(joint&&!['walk','feast'].includes(j.key))s.worked.push(j.partner)
   if(j.key==='field')s.compost=false
   if(j.key==='goat')s.compost=true
   if(j.key==='walk'||j.key==='feast')s.visits++
   const name=joint?'你和'+people[j.partner].name:'你'
   log(name+'完成了'+site(j.key).verb+'。',spend(t.cost,t.gain))
   s.last={id:j.id,key:j.key,partner:j.partner,theirs:joint?'已达成':'',mine:''}
   delete s.job
  }
  break
 }
 case 'reflect':need(s.last&&s.last.id===cmd.id&&['已达成','部分达成','未达成'].includes(cmd.fit),'评价与当前活动不符。');s.last.mine=cmd.fit;break
 case 'leave':need(s.job?.id===cmd.id&&s.job,'旧约定已经结束。');delete s.job;msg='约定已解除，资源没有扣除。';break
 case 'solo':s.solo=!s.solo;if(s.solo&&s.job?.partner!=null)delete s.job;msg=s.solo?'已进入独处，公共配给不受影响。':'已重新开放邀约。';break
 case 'rule':{
  idle()
  need(s.phase==='appeal','当前没有暂停中的案件。')
  const decision=findings(s)
  s.verdict={day:s.day,id:s.proposal,issue:s.issue,...decision}
  s.record.unshift(s.verdict);s.record.length=Math.min(s.record.length,12)
  s.phase=decision.reverse?'open':'reserved'
  if(decision.reverse)s.ballot=null
  if(decision.duplicate&&!decision.forced)s.blocked=s.proposal
  s.issue=null
  log('裁决会 · '+decision.text)
  break
 }
 case 'vote':{
  idle();need(s.phase==='open','当前不能重复表决。')
  need(plan(cmd.id)&&s.blocked!==cmd.id&&available(s,cmd.id),'方案已被轮换或可用资源不足。')
  need(typeof cmd.yes==='boolean','请明确投票。')
  s.proposal=cmd.id;s.ballot=poll(s,cmd.id,cmd.yes)
  const num=s.ballot.votes.filter(v=>v.yes).length
  s.phase=s.ballot.pass?'reserved':'open'
  log(plan(cmd.id).name+' · '+num+' 票赞成，'+(s.ballot.pass?'暂时预留，执行前可申诉。':'未通过，可以改提其他方案。'))
  break
 }
 case 'appeal':{
  idle();need(s.phase==='reserved'&&!s.appealed,'须有尚未复核的待执行决议。')
  need(['reserve','rotation'].includes(cmd.issue),'需要可核对的异议。')
  s.phase='appeal';s.issue=cmd.issue;s.appealed=true
  log('居民申请'+(s.issue==='rotation'?'轮换':'配给')+'复核，执行暂停。')
  break
 }
 case 'execute':{
  idle();need(s.phase==='reserved'&&s.ballot?.pass&&s.proposal===cmd.id,'没有可执行的决议。')
  const p=plan(s.proposal)
  s.songs+=p.id==='song'?1:p.id==='both'?.5:0
  if(p.id!=='song')s.harvests++
  s.history.unshift(p.id);s.history.length=Math.min(s.history.length,8)
  s.phase='done'
  log('依表决执行「'+p.name+'」。',spend(p.cost,p.gain))
  break
 }
 case 'next':{
  idle()
  if(s.slot===2){
    need(s.phase!=='appeal'&&s.phase!=='reserved','还有冻结或待执行的提案，请先到火塘处理。')
    if(s.phase!=='done'){s.history.unshift('rest');s.history.length=Math.min(8,s.history.length)}
    log('全村晚间配给 · 4 人用餐，3 位机器人维持运行与记忆。',{meal:-4,power:-3,cpu:-3})
    s.day++;s.slot=0;s.phase='open';s.appealed=false;s.blocked=null;s.proposal='water';s.ballot=null;s.verdict=null
    const supplement={grain:1}
    for(const k of ['meal','power','cpu'])if(s.balance[k]<floor[k])supplement[k]=floor[k]-s.balance[k]
    log('清晨 · 入仓一袋杂粮。果园、水轮和备用机组只补足基本配给。',supplement)
  }else{ s.slot++; log('进入'+slots[s.slot]+'，各处可以重新安排活动。') }
  s.used=[];s.worked=[];s.last=null;s.answered=false
  break
 }
 default:throw Error('未知操作')
 }
 return assertWorld(s)
}
