import {people,sites,site,slots,resources,projects,plan,hold,terms,free,floor,available,findings,recommendation,incoming} from './world.js'
import {ic,portrait} from './ink.js'
export const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const btn=(action,inner,cls='',title='',disabled=false)=>'<button type="button" data-act="'+action+'" class="'+cls+'"'+(title?' title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+(disabled?' disabled':'')+'>'+inner+'</button>'
const names={meal:'bowl',cpu:'chip',power:'bolt',grain:'grain'},keys=Object.keys(names)
const key=k=>'<kbd>'+k+'</kbd>',h=x=>'<h3>'+x+'</h3>',p=(x,c='')=>'<p class="'+c+'">'+x+'</p>',tag=x=>'<span class="tag">'+x+'</span>'
const row=(a,b,c='')=>'<div class="row '+c+'">'+a+b+'</div>'
const hint=(k,v)=>'<span>'+key(k)+v+'</span>'
const amount=(k,v,plus=false)=>'<span class="amount '+(v<0?'neg':'')+'">'+ic(names[k],17)+(v>0&&plus?'+':'')+v+' '+resources[k][1]+'</span>'
export const deltas=(d,plus=true)=>keys.filter(k=>d[k]).map(k=>amount(k,d[k],plus)).join('')
const costOf=(t,extra='')=>'<div class="cost">'+deltas(t.cost,false)+(Object.keys(t.cost).length&&(Object.keys(t.gain).length||extra)?ic('arrow',16):'')+deltas(t.gain)+extra+'</div>'
const projectCost=t=>costOf(t,t.id==='water'?'':'<span class="amount">'+ic('music',16)+(t.id==='both'?'半':'一')+'首歌</span>')
const idline=i=>'<b>'+people[i].name+'</b><small>'+people[i].type+' · '+people[i].role+'</small>'
const quote=(i,words)=>'<div class="quote">'+portrait(i)+'<div>'+idline(i)+p(words)+'</div></div>'
const link=(a,txt)=>btn(a,txt+ic('forward',16),'text')
const iconBtn=(a,ico,label)=>btn(a,ic(ico,21),'round',label)
const main=(a,txt,off=false)=>btn(a,txt,'primary',false,off)
const head=(over,title,body='',icon='')=>'<div class="sheetTitle"><div class="over">'+icon+over+'</div><h2 id="sheetHeading">'+title+'</h2></div>'+body
const nextTime=s=>['进入午后','进入傍晚','过夜结算'][s.slot]
const ledgerLink=()=>link('ledger','公共账簿')
const issueTitle=s=>s.phase==='appeal'?s.issue==='consent'?'苇舟能拒绝夜班吗？':'复核「'+plan(s.proposal).name+'」':s.phase==='open'?'余电该用在哪里？':s.phase==='reserved'?'执行「'+plan(s.proposal).name+'」':'今日决议已落实'
const status=s=>({open:'待表决',reserved:'已预留',appeal:'待裁决',done:'已执行'})[s.phase]
const note=s=>s.songs>0?btn('music',ic('music')+'听一听村里的歌','minor'):''
export function bar(s,u){
 const bank=keys.map(k=>'<span class="token">'+ic(names[k],24)+'<span>'+resources[k][0]+'</span><b data-res="'+k+'">'+s.balance[k]+'</b></span>').join('')
 const menu='<header><div class="brand glass">'+ic('logo',39)+'<strong>溪谷村</strong><i></i><span class="day">'+ic(s.slot===2?'moon':'sun',19)+'第 '+s.day+' 日 · '+slots[s.slot]+'</span></div>'+
 btn('ledger',bank+'<i></i>'+ic('book',21),'bank glass','查看公共账簿 B')+
 '<div class="topRight">'+iconBtn('help','help','玩法与按键 H')+btn('next',nextTime(s)+ic('next',18),'advance')+'</div></header>'
 const j=s.job,last=s.last
 let task=btn('council','<span class="emblem">'+ic(s.phase==='appeal'?'scale':'fire',30)+'</span><span class="notice"><small>火塘议事 <i></i> '+status(s)+'</small><strong>'+issueTitle(s)+'</strong></span>'+ic('forward',18),'task glass')
 if(j?.stage==='active'){
   task='<div class="task glass work"><div><strong>'+(j.partner?'与'+people[j.partner].name+' · ':'')+site(j.key).verb+'</strong><small id="progressText">正前往约定地点</small><div class="meter"><i></i></div></div>'+btn('leave:'+j.id,'退出 '+key('X'),'tiny')+'</div>'
 }else if(u.feedback&&last){
   task='<div class="result glass">'+row('<strong>'+ic('check')+site(last.key).verb+'</strong>',btn('dismiss',ic('close',17),'xsmall','收起回顾'))+'<div class="cost">'+(deltas(s.book[0].delta)||'共同度过了一段时间')+'</div>'+
   (last.partner?p(people[last.partner].name+'的约定已完成。你达到了自己的目的吗？')+'<div class="choices">'+['已达成','部分达成','未达成'].map(f=>btn('reflect:'+last.id+':'+f,f,'tiny')).join('')+'</div>':'')+'</div>'
 }
 const offer=incoming(s)
 const inbox=offer?btn('invitation',portrait(offer.from,36)+'<span><b>'+people[offer.from].name+'的邀请</b><small>'+site(offer.key).verb+'</small></span>'+ic('forward',16),'glass inbox'):''
 const helper=inbox+'<div class="guides">'+hint('WASD','移动')+hint('E','互动')+hint('C','议事')+hint('Q',s.solo?'恢复邀约':'独处')+'</div>'
 return menu+'<footer>'+task+(j?'':helper)+'<div class="tools"><div class="zoom">'+iconBtn('in','plus','拉近')+iconBtn('center','frame',u.follow?'全村视角 F':'跟随视角 F')+iconBtn('out','minus','拉远')+'</div><div class="links">'+iconBtn('audio',u.audio?'sound':'mute',u.audio?'关闭声音':'开启声音')+btn('sites',ic('pin')+'地点','place')+btn('people',ic('people')+'村民','place')+'</div></div></footer>'+(s.solo?'<div class="alone">正在独处 · 按 Q 恢复邀约</div>':'')
}
function account(s){
 const body=keys.map(k=>'<tr><th>'+ic(names[k])+resources[k][0]+'</th><td>'+s.balance[k]+'</td><td>'+floor[k]+'</td><td>'+(hold(s)[k]||0)+'</td><td>'+free(s,k)+'</td></tr>').join('')
 const log=s.book.map(e=>'<li><small>第 '+e.day+' 日 · '+slots[e.slot]+'</small>'+p(esc(e.msg))+'<div class="cost">'+deltas(e.delta)+'</div></li>').join('')
 return head('共同储备','公共账簿',p('四位人类每晚各领一份餐。三位机器人各领一度电和一算时。拒绝劳动、独处或申诉都不会影响配给。')+
 '<table><thead><tr><th>资源</th><th>总量</th><th>保底</th><th>预留</th><th>可用</th></tr></thead><tbody>'+body+'</tbody></table>'+
 p('可用量已扣除保底和提案预留。清晨收一袋杂粮，果园、水轮和备用机组只补足缺口。','muted')+
 row('<span>歌谣修复量　<b>'+s.songs+' 首</b></span>',note(s))+row(h('最近收支'),link('records','裁决记录'))+'<ol>'+log+'</ol>',ic('book'))
}
function timePane(s){
 const night=s.slot===2,frozen=s.phase==='reserved'||s.phase==='appeal'
 return head('第 '+s.day+' 日 · '+slots[s.slot],nextTime(s),p(night?'入夜后统一发放配给，清晨再补足下一晚的最低需求。未通过的日间提案不会自动执行。':'所有地点进入下一时段，居民可以重新安排劳动。只有过夜才会发放晚间配给。')+
 (night?'<div class="box">'+h('今晚发放')+deltas({meal:-4,power:-3,cpu:-3})+'</div>':'')+
 (night&&frozen?p('火塘还有未处理的决议或申诉，先完成这次议事。','attention')+main('council','前往火塘'):main('advance',night?'发放配给，迎接清晨':'确认'+nextTime(s)))+ledgerLink(),ic(s.slot===2?'moon':'sun'))
}
function residents(s){
 return head('共同生活 · 7 位居民','村里的伙伴',p('选择一位居民，了解对方的意愿，或邀请对方一起活动。')+
 people.map((a,i)=>btn('person:'+i,portrait(i)+'<span>'+idline(i)+'</span><em>'+(i===0?'你':s.worked.includes(i)?'休息中':i===2&&s.slot===2?'河边散步':a.role)+'</em>'+ic('forward',16),'entry')).join('')+
 btn('solo',s.solo?'恢复邀约　Q':'进入独处　Q','minor'),ic('people'))
}
function person(s,i){
 const a=people[i]
 let body=portrait(i,78)+p('「'+a.goal+'」','spoken')
 if(!i){
   body+=p('你是村里四位表决者之一。你能提出议案、质疑已经通过的提案，也可以不参加任何劳动。')+main('solo',s.solo?'恢复邀约　Q':'进入独处　Q')
   if(s.last?.partner)body+=h('上一次约定')+p(site(s.last.key).verb+' · '+people[s.last.partner].name+'的判断为「'+s.last.theirs+'」，你的判断为「'+(s.last.mine||'未填写')+'」。')
 }else{
   if(i>=4)body+=btn('council',i===4?'听取协调建议':'参加火塘议事','minor')
   const opts=sites.filter(b=>b.id!=='ring'&&(b.id==='walk'||b.idc===i))
   body+=h('向'+a.name+'发出邀请')+opts.map(b=>choice(s,b,i,true)).join('')
 }
 return head(a.type+' · '+a.role,a.name,body+link('people','所有村民'),ic(a.type==='机器人'?'chip':'person'))
}
function choice(s,b,i,compact=false){
 const t=terms(s,b.id,i),who=i?'邀请'+people[i].name:'自己'+(b.id==='goat'?'喂羊':'完成')
 const caption=compact?b.verb:who
 return btn('invite:'+b.id+':'+(i??''),'<span>'+row('<b>'+caption+'</b>','<small>'+(i===3&&b.id==='lab'?'对方希望缩短时间':t.seconds+' 秒')+'</small>')+costOf(t,b.id==='goat'?tag('下次收成 +1'):'')+(t.reason?p(t.reason,'refusal'):'')+'</span>'+(t.reason?ic('lock',17):ic('forward',17)),'option','',!!t.reason)
}
function locations(s){
 return head('步行可达','村中地点',p('选择地点可以查看活动和消耗。确认后才会动身。')+sites.map(b=>btn(b.id==='ring'?'council':'site:'+b.id,ic(b.icon,28)+'<span><b>'+b.name+'</b><small>'+(b.verb||'表决、申诉和裁决')+'</small></span><em>'+(s.used.includes(b.id)?'已完成':'')+'</em>'+ic('forward',16),'entry')).join(''),ic('pin'))
}
function location(s,id){
 const b=site(id)
 const t=(b.id==='lab'?'开机要先有可支配的电。':b.id==='kitchen'?'三袋谷物可以煮一锅粥。':b.id==='mill'?'今天的水流'+(s.day%2?'充沛。':'偏弱，少发一度电。'):b.id==='field'&&s.compost?'羊粪已经堆肥，下一次收成多一袋。':'')
 return head('村中地点 · '+b.verb,b.name,p(b.desc)+(t?p(t,'muted'):'')+h('选择活动方式')+
 (b.idc?quote(b.idc,people[b.idc].goal)+choice(s,b,b.idc):'')+
 (!['walk','feast'].includes(id)?choice(s,b,null):'')+
 (id==='kitchen'?link('site:feast','邀请麦穗一起用餐'):id==='goat'?link('site:field','查看梯田'):id==='mill'?link('site:walk','去河边散步'):id==='lab'?note(s):'')+
 row(link('sites','所有地点'),ledgerLink()),ic(b.icon,23))
}
function offer(s){
 const j=s.job,b=site(j.key),i=j.partner
 return head(i?'双方确认 · '+b.name:'个人活动 · '+b.name,b.verb,(i?quote(i,j.rev===2?'我愿意合作，但希望把四秒改成两秒，余下的时间我要整理旧歌。':'我愿意和你一起'+b.verb.replace('一起','')+'。我们都到了再开始。'):p(b.desc))+
 '<div class="box">'+row('<b>约定时长</b>',tag(j.seconds+' 秒'))+costOf(j,j.key==='goat'?tag('堆肥生效'):'')+'</div>'+
 p('抵达后开始计时。完成时统一记账，中途可按 X 退出，不会扣除资源。','muted')+
 main('accept:'+j.id+':'+j.rev,j.rev===2?'接受两秒的约定':i?'确认，一起出发':'确认出发')+btn('leave:'+j.id,'这次先不去','minor'),ic(b.icon,24))
}
function invitation(s){
 const invite=incoming(s),b=site(invite.key)
 return head('私人邀约 · '+b.name,people[invite.from].name+'的邀请',quote(invite.from,invite.text)+p(b.desc)+p('你可以谢绝。答复不会写进公共账簿，也不会影响任何配给。','muted')+
 main('invite:'+b.id+':'+invite.from,'查看具体约定')+btn('decline:'+b.id+':'+invite.from,'这次我想自己安排','minor'),ic('person'))
}
const cases={consent:'劳动同意',rotation:'分配轮换',reserve:'最低配给'}
const verdictBox=v=>'<div class="judgement">'+tag('第 '+v.day+' 日 · '+cases[v.issue])+p(esc(v.text))+'</div>'
function records(s){
 return head('独立裁决会','裁决记录',p('陶青与镜湖分席审查。协调者和提案表决者不兼任裁决席。这里保留最近十二次裁决。')+
 (s.record.length?s.record.map(v=>'<details><summary>'+verdictBox(v)+'</summary>'+quote(5,esc(v.opinions[0]))+quote(6,esc(v.opinions[1]))+'</details>').join(''):p('尚无已宣读的裁决。','muted'))+link('council','返回火塘'),ic('scale'))
}
function votes(b){
 return '<div class="box votes">'+row('<b>'+plan(b.id).name+'</b>',tag(b.votes.filter(v=>v.yes).length+' / 4 赞成 · '+(b.pass?'通过':'未通过')))+b.votes.map(v=>'<div class="ballot">'+portrait(v.who,32)+'<div><b>'+people[v.who].name+'</b>'+p(esc(v.why))+'</div><strong class="'+(v.yes?'':'no')+'">'+(v.yes?'赞成':'反对')+'</strong></div>').join('')+'</div>'
}
function council(s,u){
 const phase=s.phase,pj=plan(s.proposal)
 let body='',top='议事火塘',title=issueTitle(s)
 if(phase==='appeal'){
   const f=findings(s)
   top='独立裁决会 · '+cases[s.issue]+'争议'
   if(!u.review){
     body=f.forced?p('灌溉排班里写进了苇舟的名字。它拒绝了夜班并提出申诉，排班已暂停。','spoken')+
       quote(1,'水渠需要照看。错过这次灌溉，明天煮粥的谷物可能不够。')+
       quote(2,'白天我愿意修水轮。可这个夜班我没有答应。今晚，我想在河边散步。')+
       quote(4,'我先暂停排班。由两位独立裁决员核对同意记录和公共储备。'):
       p('已暂停执行，预留仍然有效。裁决会将核查配给底线与最近的分配记录。')+
       '<div class="box">'+projectCost(pj)+p('近两晚 · '+prior(s))+'</div>'
     body+=main('review','查看两席审查意见　'+ic('arrow',18))
   }else{
     title='两席审查意见'
     body=quote(5,f.opinions[0])+quote(6,f.opinions[1])+
       '<div class="judgement"><b>裁决结果</b>'+p(f.text)+'</div>'+
       main('rule','宣读并落实裁决')+link('council','返回听证')
   }
 }else if(phase==='open'){
   const [recommended,why]=recommendation(s)
   const id=u.selected||recommended,t=plan(id)
   const eligible=available(s,id)&&s.blocked!==id
   body=(s.ballot?votes(s.ballot):s.verdict?verdictBox(s.verdict):'')+
     quote(4,why+' 我只提出建议，不参与表决。')+
     row(h('选择提案'),'<span class="available">可用 '+amount('power',free(s,'power'))+amount('cpu',free(s,'cpu'))+'</span>')+
     projects.map(b=>btn('select:'+b.id,ic(b.icon,24)+'<span><b>'+b.name+'</b>'+projectCost(b)+'</span>'+(s.blocked===b.id?tag('轮换'):!available(s,b.id)?tag('不足'):id===b.id?ic('check'):b.id===recommended?tag('建议'):''),'entry proposal '+(id===b.id?'picked':''))).join('')+
     p(t.desc)+p('仅调度设备。两位人类和两位机器人各一票，至少三票赞成才会预留资源。','muted')+
     (eligible?'<div class="choices">'+btn('vote:'+id+':no','我投反对','minor')+main('vote:'+id+':yes','我投赞成')+'</div>':p(s.blocked===id?'本晚按轮换规则暂停这一方案。':'余量不足。可以先去水轮坊发电或去工坊补充算力。','attention')+link('sites','去补充资源'))
 }else if(phase==='reserved'){
   top='火塘议事 · 已通过'
   body=(s.verdict&&s.verdict.issue!=='consent'?verdictBox(s.verdict):'')+votes(s.ballot)+projectCost(pj)+
    p('资源已预留，尚未扣除。执行后将按决议入账。')+main('execute:'+pj.id,'按表决结果执行')+
    (!s.appealed?h('对决议有异议？')+p('执行前可申请一次复核，两席将一起核查底线和轮换。近两晚 · '+prior(s),'muted')+
    '<div class="choices">'+btn('appeal:reserve','复核配给','minor')+btn('appeal:rotation','复核轮换','minor')+'</div>':'')
 }else{
   top='火塘议事 · 今日已结束'
   body='<div class="box">'+h(pj.name)+projectCost(pj)+p(pj.desc)+'</div>'+note(s)+votes(s.ballot)+p('本日不再分配新的公共项目。明天清晨会重新开放提案。')
 }
 return head(top,title,body+row(ledgerLink(),link('records','裁决记录')),ic(phase==='appeal'?'scale':'fire',22))
}
function prior(s){return s.history.slice(0,2).map(k=>plan(k)?.name||'未分配').join('、')||'还没有分配记录'}
function help(u){
 return head('绿洲 · 共生实验','在溪谷村生活',p('戴青色帽带的阿禾是你。可以点地面行走，点居民交谈，点地点查看活动。所有活动都要由你确认。')+
 h('先从一件小事开始')+p('去火塘听苇舟申诉，再决定余电用来灌田还是修歌。也可以先喂羊、收谷、煮粥。想做计算，就先让水轮发电。')+
 '<div class="box commands">'+[['WASD','移动'],['E','就近互动'],['C','火塘议事'],['B','公共账簿'],['Q','独处或恢复'],['X','退出活动'],['F','跟随或全景'],['N','切换时段'],['M','地点一览'],['H','玩法说明'],['Esc','关闭面板'],['滚轮','拉近或拉远']].map(k=>hint(...k)).join('')+'</div>'+
 p('每处活动每时段一次。每位伙伴每时段只接一次劳动，散步和聚餐另计。按右上方按钮推进时间。')+
 p('这是离线规则模拟。餐食、电力和算时是村内计量单位。机器人按本地规则回应。'+(u.saved?'当前浏览器会自动保存结算结果，重开会取消未完成的活动。':'当前浏览器无法保存，关页后进度会丢失。'),'muted')+
 (u.reset?p('会清除本浏览器中溪谷村的进度，无法恢复。','attention')+btn('confirmReset','确认重新开始','minor warning'):btn('reset','重新开始本村','minor')),ic('help'))
}
export function sheet(s,u){
 let inner=''
 const k=u.param
 switch(u.page){
 case 'ledger':inner=account(s);break
 case 'people':inner=residents(s);break
 case 'sites':inner=locations(s);break
 case 'site':inner=location(s,k);break
 case 'person':inner=person(s,+k);break
 case 'offer':inner=offer(s);break
 case 'invitation':inner=invitation(s);break
 case 'council':inner=council(s,u);break
 case 'records':inner=records(s);break
 case 'next':inner=timePane(s);break
 case 'help':inner=help(u);break
 default:return ''
 }
 return '<div class="paper" role="dialog" aria-modal="true" aria-labelledby="sheetHeading">'+btn('close',ic('close',20),'close','关闭 Esc')+'<div class="scroll">'+inner+'</div></div>'
}
