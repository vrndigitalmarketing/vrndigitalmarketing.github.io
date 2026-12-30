/* ===== Daily must-do work: half-day rule, live owner alerts, client page links, VRN social ===== */
D.vrnsoc=D.vrnsoc||[];
const DW_FROM=()=>cfg().dwStart||'2026-12-04';
/* first month = warning only; half-day cut starts from this date */
const DW_CUT=()=>cfg().dwCut||'2027-02-15';
const dwT=()=>{const d=new Date();return pd(d.getHours())+':'+pd(d.getMinutes())};
const dwEnd=d=>new Date(d+'T23:59:59').getTime();
const dwStaff=sid=>Object.assign({},D.staff.find(x=>x.id===sid),typeof hrd==='function'?hrd(sid):{});

/* everything one employee must finish on date d: {k,t,done,by,go} */
function dwNeeds(sid,d){const L=[];
  /* client social pages (Digital Marketing accounts assigned to this person) */
  D.dm.filter(c=>c.assignee===sid&&c.status!=='paused'&&c.start&&c.start<=d&&new Date(d+'T00:00:00').getDay()!==0).forEach(c=>{
    const lg=D.dmlog.filter(l=>l.cid===c.id&&l.date===d);
    L.push({k:'op_'+c.id,t:c.name+': open the Facebook/Instagram page and check it',done:lg.some(l=>l.kind==='open'||l.kind==='daily'),by:'11:00',go:'u',cid:c.id});
    L.push({k:'lg_'+c.id,t:c.name+': fill the daily log',done:lg.some(l=>l.kind==='daily'),by:'18:00',go:'u',cid:c.id})});
  /* monthly plan posts/reels scheduled for this date */
  D.tasks.filter(t=>t.kind==='quota'&&t.assignee===sid&&t.status!=='done'&&t.total).forEach(t=>{const q=qSched(t);if(!q.dates.includes(d))return;
    const exp=q.dates.filter(x=>x<=d).length,made=(t.log||[]).filter(l=>l.at&&l.at<=dwEnd(d)).length;
    L.push({k:'q_'+t.id,t:(t.title||t.label||'Monthly plan')+': '+exp+' of '+t.total+' should be ready ('+made+' done)',done:made>=exp||(t.count||0)>=exp&&d===today(),by:'18:00',go:'t'})});
  /* tasks with this due date */
  D.tasks.filter(t=>t.kind!=='quota'&&t.assignee===sid&&t.due===d).forEach(t=>{const done=t.status==='done'&&(!t.doneAt||ds(new Date(t.doneAt))<=d);
    L.push({k:'t_'+t.id,t:'Task: '+(t.title||''),done,by:'18:30',go:'t'})});
  /* sales daily report */
  if((D.staff.find(x=>x.id===sid)||{}).role==='sales')L.push({k:'dr',t:'Daily sales report',done:!!drOf(sid,d),by:'18:00',go:'y'});
  return L}

/* dates in the month where the person was present but left must-do work undone → one half-day each */
function dwMiss(sid,ym,warn){const s=dwStaff(sid),T=today(),F=DW_FROM(),out=[];const[Y,M]=ym.split('-').map(Number),n=new Date(Y,M,0).getDate();
  for(let i=1;i<=n;i++){const d=ym+'-'+pd(i);if(d>=T)break;if(d<F||(s.join&&d<s.join))continue;if(!warn&&d<DW_CUT())continue;if(warn&&d>=DW_CUT())continue;
    if(new Date(Y,M-1,i).getDay()===0||hol(d)||!pres(sid,d))continue;
    if(dwNeeds(sid,d).some(x=>!x.done))out.push(d)}
  return out}
const _lw0=lateWork;
lateWork=function(sid,ym){return [...new Set(_lw0(sid,ym).concat(dwMiss(sid,ym)))].sort()};

/* employee: today's must-do card */
function dwCard(sid){const t=today(),L=dwNeeds(sid,t);if(!L.length)return '';const left=L.filter(x=>!x.done),now=dwT();
  return `<div class="card ${left.length?'hl':''}"><b>✅ Today’s must-do work (${L.length-left.length}/${L.length})</b><div class="mu">${today()<DW_CUT()?`Warning month: until ${dmy(DW_CUT())} missed work gives a warning only. From ${dmy(DW_CUT())} one half-day is cut for each day with work left undone.`:'If anything stays undone today, one half-day is cut from salary automatically.'} The owner gets an alert when a time is missed.</div>${(()=>{const w=dwMiss(sid,t.slice(0,7),1);return w.length?`<div class="bad" style="margin-top:6px">⚠ Warnings this month: ${w.length} (${w.map(x=>x.slice(8)).join(', ')})</div>`:''})()}
${L.map(x=>`<div class="li"><span>${x.done?'✔':x.by<now?'⛔':'⏳'} ${esc(x.t)}</span>${x.done?'<span class="tag ok">Done</span>':x.cid?dwOpenBtns(x.cid,x.k.startsWith('op_')):`<button onclick="go('${x.go}')">By ${x.by}</button>`}</div>`).join('')}</div>`}
function dwOpenBtns(cid,openOnly){const c=D.dm.find(x=>x.id===cid)||{},b=[];
  if(openOnly){if(c.fb)b.push(`<a class="btn s" target="_blank" rel="noopener" href="${esc(c.fb)}" onclick="dwOpen('${cid}','fb')">Facebook</a>`);
    if(c.ig)b.push(`<a class="btn s" target="_blank" rel="noopener" href="${esc(c.ig)}" onclick="dwOpen('${cid}','ig')">Instagram</a>`);
    b.push(`<a class="btn s" target="_blank" rel="noopener" href="https://business.facebook.com/latest/home" onclick="dwOpen('${cid}','mbs')">Meta Suite</a>`)}
  else b.push(`<button onclick="dmSel='${cid}';dmOpen='daily';go('u')">Fill log</button>`);
  return `<span style="display:flex;gap:4px;flex-wrap:wrap">${b.join('')}</span>`}
function dwOpen(cid,via){const t=today();save('dmlog',cid+'_'+t+'_'+me+'_open',{cid,kind:'open',date:t,by:me,via,at:Date.now(),created:Date.now()})}

/* owner: live alerts for today */
function dwAlerts(){const t=today(),now=dwT(),A=[];
  D.staff.forEach(s=>{const r=att(s.id,t);
    if(!r&&now>'09:30'&&new Date().getDay()!==0&&!hol(t)&&!(typeof lvOk==='function'&&lvOk(s.id,t)))A.push({k:s.id+'_att',s,t:'Attendance not marked yet'});
    if(!r)return;
    dwNeeds(s.id,t).filter(x=>!x.done&&x.by<now).forEach(x=>A.push({k:s.id+'_'+x.k,s,t:x.t+' (by '+x.by+')'}))});
  /* overdue tasks, one alert per employee */
  const od={};D.tasks.filter(x=>x.kind!=='quota'&&overdue(x)).forEach(x=>{const k=x.assignee||'none';(od[k]=od[k]||[]).push(x)});
  Object.keys(od).forEach(k=>{const s=D.staff.find(z=>z.id===k)||{id:k,name:k==='none'?'Not assigned':(od[k][0].assigneeName||'Team')};A.push({k:'od_'+k+'_'+t+'_'+od[k].length,s,t:od[k].length+' overdue task(s): '+od[k].slice(0,2).map(x=>x.title).join(', ')+(od[k].length>2?'…':'')})});
  /* digital marketing: serious client alerts (no daily log, tracking not done, etc.) */
  if(typeof dmAlerts==='function'&&D.dm)D.dm.forEach(c=>dmAlerts(c).filter(a=>a[0]==='bad').forEach((a,i)=>{const s=D.staff.find(z=>z.id===c.assignee)||{id:'dm',name:'Digital Marketing'};A.push({k:'dm_'+c.id+'_'+t+'_'+i,s,t:c.name+': '+a[1]})}));
  return A}
/* owner: all tasks of every employee in one place */
let OTF={st:'open',who:''};
function ownerTasks(){const T=today(),who=OTF.who,st=OTF.st;
  let L=D.tasks.filter(x=>(!who||(who==='none'?!x.assignee:x.assignee===who))&&(st==='all'||(st==='open'&&x.status!=='done')||(st==='late'&&overdue(x))||(st==='done'&&x.status==='done')||(st==='today'&&x.status!=='done'&&x.due===T)));
  L.sort((a,b)=>(a.status==='done')-(b.status==='done')||(String(a.due)<String(b.due)?-1:1));
  const cnt=f=>D.tasks.filter(f).length,staff=D.staff.filter(z=>z.role!=='sales'||D.tasks.some(x=>x.assignee===z.id));
  const per=D.staff.map(z=>{const m=D.tasks.filter(x=>x.assignee===z.id);return{z,open:m.filter(x=>x.status!=='done').length,late:m.filter(overdue).length,done:m.filter(x=>x.status==='done'&&x.doneAt&&ds(new Date(x.doneAt)).startsWith(T.slice(0,7))).length}}).filter(r=>r.open||r.late||r.done);
  const un=D.tasks.filter(x=>!x.assignee&&x.status!=='done').length;
  let h=`<div class="kpis"><div class="kpi"><b>${cnt(x=>x.status!=='done')}</b><span class="mu">Open tasks</span></div><div class="kpi"><b class="${cnt(overdue)?'bad':''}">${cnt(overdue)}</b><span class="mu">Overdue</span></div><div class="kpi"><b>${cnt(x=>x.status!=='done'&&x.due===T)}</b><span class="mu">Due today</span></div><div class="kpi"><b class="${un?'wr':''}">${un}</b><span class="mu">Not assigned yet</span></div></div>`;
  h+=`<div class="card"><b>👥 By employee (this month)</b>${per.length?per.map(r=>`<div class="li"><span><a href="#" onclick="OTF.who='${r.z.id}';render();return false">${esc(r.z.name)}</a></span><span><span class="tag">${r.open} open</span> <span class="tag ${r.late?'bad':'ok'}">${r.late} late</span> <span class="tag ok">${r.done} done</span></span></div>`).join(''):'<p class="mu">No tasks yet.</p>'}</div>`;
  h+=`<div class="row"><select onchange="OTF.st=this.value;render()">${[['open','Open (not done)'],['today','Due today'],['late','Overdue'],['done','Done'],['all','All']].map(o=>`<option value="${o[0]}"${st===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select><select onchange="OTF.who=this.value;render()"><option value="">All employees</option><option value="none"${who==='none'?' selected':''}>Not assigned</option>${D.staff.map(z=>`<option value="${z.id}"${who===z.id?' selected':''}>${esc(z.name)}</option>`).join('')}</select></div>`;
  h+=`<p class="mu">${L.length} task(s)</p>`+(L.length?L.slice(0,200).map(x=>{const o=(D.orders||[]).find(y=>y.id===x.orderId)||{};return `<div class="card"><b>${esc(x.title)}</b> <span class="tag ${x.status==='done'?'ok':overdue(x)?'bad':'wr'}">${ST[x.status]||x.status}${overdue(x)?' · Overdue':''}</span><div class="mu">${o.client||o.name?esc(o.client||o.name)+' · ':''}${esc(x.product||'')} · Due: ${esc(x.due||'-')} · ${x.assignee?esc(x.assigneeName||((D.staff.find(z=>z.id===x.assignee)||{}).name)||''):'<b class="wr">Not assigned</b>'}${x.status==='done'?' · Took '+(x.mins||'-')+' min':''}</div></div>`}).join(''):'<p class="mu">No tasks for this filter.</p>');
  return h}
function dwOwnerCard(){const A=dwAlerts(),on=typeof Notification!=='undefined'&&Notification.permission==='granted';
  return `<div class="card ${A.length?'hl':''}"><b>🚨 Live alerts today (${A.length})</b>${on?'':` <button class="s" onclick="dwAsk()">🔔 Turn on phone alerts</button>`}
${A.length?A.map(a=>{const x=dwStaff(a.s.id);return `<div class="li"><span><b>${esc(a.s.name||'')}</b>: ${esc(a.t)}</span>${x.phone?`<a class="wa" target="_blank" rel="noopener" href="${wa(x.phone,'Hello '+(a.s.name||'')+', this work is not done yet: '+a.t+'. Please finish it now. – VRN')}">WhatsApp</a>`:''}</div>`}).join(''):'<p class="mu ok">Everyone is on time ✔</p>'}
<div class="mu" style="margin-top:6px">Warning only until ${dmy(DW_CUT())}; half-day cut for missed daily work starts from ${dmy(DW_CUT())}.</div>${(()=>{const W=D.staff.map(s=>[s,dwMiss(s.id,today().slice(0,7),1)]).filter(x=>x[1].length);return W.length?`<div style="margin-top:8px"><b>Warnings this month</b>${W.map(x=>`<div class="mu">${esc(x[0].name||'')}: ${x[1].length} day(s) – ${x[1].map(d=>d.slice(8)).join(', ')}</div>`).join('')}</div>`:''})()}</div>`}
function dwAsk(){if(typeof Notification==='undefined')return say('This browser does not support alerts');Notification.requestPermission().then(()=>{render();dwPing()})}
function dwPing(){try{if(!owner||typeof Notification==='undefined'||Notification.permission!=='granted')return;
  const t=today(),key='vrn_dw_'+t;let seen=[];try{seen=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
  const nw=dwAlerts().filter(a=>!seen.includes(a.k));if(!nw.length)return;
  const body=nw.slice(0,4).map(a=>(a.s.name||'')+': '+a.t).join('\n')+(nw.length>4?'\n+'+(nw.length-4)+' more':'');
  const show=r=>r?r.showNotification('VRN: work not on time ('+nw.length+')',{body,icon:'icon-192.png',tag:'vrn-dw'}):new Notification('VRN: work not on time',{body});
  if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(show).catch(()=>show());else show();
  try{localStorage.setItem(key,JSON.stringify(seen.concat(nw.map(a=>a.k))))}catch(e){}}catch(e){}}
setInterval(dwPing,5*60*1000);setTimeout(dwPing,20000);

/* home: add the must-do card for staff and live alerts for the owner */
const _home0=home;
const QT={m:['Attendance','#E6F4EA','#2C8542'],j:['Team chat','#EAF0FB','#1C397F'],u:['Clients','#F3EAFB','#7B3FC4'],b:['VRN Social','#FDEBF1','#C2185B'],w:['Reports','#E7F6F8','#0E7C86'],v:['Leave','#FFF3E0','#C27803'],l:['Leads','#FDEBF1','#C2185B'],o:['Orders','#EAF0FB','#1C397F'],y:['Daily report','#E7F6F8','#0E7C86'],g:['Target','#F3EAFB','#7B3FC4'],f:['Meetings','#FFF3E0','#C27803'],t:['Designs','#F3EAFB','#7B3FC4'],a:['All tasks','#E7F6F8','#0E7C86'],n:['Social','#FDEBF1','#C2185B'],e:['Employees','#F3EAFB','#7B3FC4'],p:['Payroll','#E6F4EA','#2C8542'],c:['Clients','#E7F6F8','#0E7C86'],x:['CRM','#FFF3E0','#C27803']};
const QR={owner:['o','m','e','p','u','b','x'],dm:['m','j','u','b','w','v','n'],sales:['m','j','l','o','y','g','f'],service:['m','j','t','a','n','v','b']};
function vrnHero(){const hr=new Date().getHours(),gr=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening',em=hr<12?' ☀️':hr<17?' 🌤':' 🌙',t=today(),dn=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  const rl=role==='sales'?'Sales':role==='service'?'Graphic Design':role==='dm'?'Digital Marketing':'Owner · all departments';
  let st;
  if(role==='owner'){const pr=D.attendance.filter(a=>a.date===t&&a.ok!==false).length,ap=D.attendance.filter(a=>a.ok===false).length+(D.leaves||[]).filter(l=>l.st==='pending').length;
    st=[[pr+' / '+D.staff.length,'Present today'],[dwAlerts().length,'Live alerts'],[ap,'Need approval']]}
  else{const L=dwNeeds(me,t),r=att(me,t),w=dwMiss(me,t.slice(0,7),1).length;
    st=[[L.filter(x=>x.done).length+' / '+L.length,'Must-do done'],[r?(r.out?'Done':r.in):'—','Check-in'],[w,'Warnings']]}
  const nm=role==='owner'?'':', '+String(myName()).split(' ')[0];
  const tiles=(QR[role]||[]).map(k=>{const q=QT[k];return `<button onclick="go('${k}')"><i style="background:${q[1]};color:${q[2]}">${icon(k)}</i>${q[0]}</button>`}).join('')+`<a href="/ai/" target="_blank" rel="noopener"><i style="background:linear-gradient(135deg,#1C397F,#2C8542);color:#fff"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg></i>VRN AI</a>`;
  return `<div class="vh"><small>Welcome to VRN Work App</small><h1>${gr}${esc(nm)}${em}</h1><span class="chip">${rl}</span><div class="st">${st.map(x=>`<div><b>${esc(String(x[0]))}</b><span>${x[1]}</span></div>`).join('')}</div></div><div class="qt">${tiles}</div>`}
home=function(){const h=_home0();let top='';try{top=vrnHero()}catch(e){}if(role==='owner')return top+dwOwnerCard()+h;return top+(me&&role?dwCard(me):'')+h};

/* ===== VRN's own social media page ===== */
const VS_ST=[['idea','💡 Idea'],['design','🎨 Designing'],['sched','📅 Scheduled in Buffer'],['posted','✅ Posted']];
const VS_PL=[['ig','Instagram'],['fb','Facebook'],['li','LinkedIn']];
let vsYm='';
function vrnSocTab(){const ym=vsYm||today().slice(0,7),P=D.vrnsoc.filter(p=>p.id!=='_links'&&(p.date||'').startsWith(ym)).sort((a,b)=>a.date<b.date?-1:1),lk=D.vrnsoc.find(p=>p.id==='_links')||{};
  const cnt=k=>P.filter(p=>p.status===k).length,t=today(),next3=D.vrnsoc.filter(p=>p.date>=t&&p.date<=addDays(3)&&(p.status==='sched'||p.status==='posted')).length,late=P.filter(p=>p.date<t&&p.status!=='posted');
  let h=`<div class="card"><b>📣 VRN social media (our own page)</b><div class="mu">Plan VRN’s own Instagram, Facebook and LinkedIn posts here. Schedule them in Buffer, then mark them here.</div>
<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://publish.buffer.com">Open Buffer</a>${lk.ig?`<a class="btn s" target="_blank" rel="noopener" href="${esc(lk.ig)}">Instagram</a>`:''}${lk.fb?`<a class="btn s" target="_blank" rel="noopener" href="${esc(lk.fb)}">Facebook</a>`:''}${lk.li?`<a class="btn s" target="_blank" rel="noopener" href="${esc(lk.li)}">LinkedIn</a>`:''}</div>
${owner?`<details><summary class="mu">Edit VRN page links</summary><div class="row"><input id="vs_ig" placeholder="Instagram link" value="${esc(lk.ig||'')}"><input id="vs_fb" placeholder="Facebook link" value="${esc(lk.fb||'')}"><input id="vs_li" placeholder="LinkedIn link" value="${esc(lk.li||'')}"></div><div class="row"><button onclick="vsLinks()">Save links</button></div></details>`:''}</div>`;
  h+=`<div class="kpis"><div class="kpi"><b>${P.length}</b><span class="mu">Planned this month</span></div><div class="kpi"><b class="ok">${cnt('posted')}</b><span class="mu">Posted</span></div><div class="kpi"><b>${cnt('sched')}</b><span class="mu">Scheduled</span></div><div class="kpi"><b class="${late.length?'bad':''}">${late.length}</b><span class="mu">Date passed, not posted</span></div></div>`;
  if(!next3)h+=`<div class="card"><b class="bad">⚠ Nothing scheduled for the next 3 days</b><div class="mu">Add a post and schedule it in Buffer.</div></div>`;
  h+=`<div class="card"><b>+ Add a post plan</b><div class="row"><input id="vs_d" type="date" value="${t}"><select id="vs_st">${VS_ST.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')}</select></div>
<div class="row">${VS_PL.map(p=>`<label class="mu"><input type="checkbox" id="vs_p_${p[0]}" checked> ${p[1]}</label>`).join(' ')}</div>
<div class="row"><input id="vs_tp" placeholder="Topic (e.g. Free Marketing Score, client result, festival)"></div><div class="row"><textarea id="vs_cp" placeholder="Caption (optional – write it with VRN AI)"></textarea></div><div class="row"><button onclick="vsAdd()">Save</button><a class="btn s" href="/ai/" target="_blank" rel="noopener">🤖 Write caption with VRN AI</a></div></div>`;
  h+=`<div class="row"><input type="month" value="${ym}" onchange="vsYm=this.value;render()"></div>`;
  h+=P.length?P.map(p=>`<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${dmy(p.date)} · ${esc(p.topic||'')}</b><span class="tag ${p.status==='posted'?'ok':p.date<t?'bad':''}">${(VS_ST.find(s=>s[0]===p.status)||['',''])[1]}</span></div>
<div class="mu">${(p.plat||[]).map(k=>(VS_PL.find(x=>x[0]===k)||['',k])[1]).join(' · ')} · by ${esc(p.byName||'')}</div>${p.cap?`<div class="mu" style="white-space:pre-wrap;margin-top:4px">${esc(p.cap)}</div>`:''}${p.link?`<div><a href="${esc(p.link)}" target="_blank" rel="noopener">See post</a></div>`:''}
<div class="row"><select onchange="save('vrnsoc','${p.id}',{status:this.value},1)">${VS_ST.map(s=>`<option value="${s[0]}"${s[0]===p.status?' selected':''}>${s[1]}</option>`).join('')}</select><input id="vs_l_${p.id}" placeholder="Post link" value="${esc(p.link||'')}"><button class="g" onclick="vsLink('${p.id}')">Save link</button>${owner||p.by===me?`<button class="del" onclick="if(confirm('Delete this plan?'))db.collection('vrnsoc').doc('${p.id}').delete()">Delete</button>`:''}</div></div>`).join(''):'<p class="mu">No posts planned for this month yet.</p>';
  return h}
function vsAdd(){const tp=val('vs_tp').trim();if(!tp)return say('Write the topic');const pl=VS_PL.map(p=>p[0]).filter(k=>($('vs_p_'+k)||{}).checked);
  save('vrnsoc',uid(),{date:val('vs_d')||today(),status:val('vs_st'),plat:pl,topic:tp,cap:val('vs_cp').trim(),by:me,byName:owner?'Owner':myName(),at:Date.now()});$('vs_tp').value='';$('vs_cp').value='';say('Saved ✔')}
function vsLink(id){const l=val('vs_l_'+id).trim();if(l&&!/^https?:\/\//i.test(l))return say('The link must start with https://');save('vrnsoc',id,Object.assign({link:l},l?{status:'posted'}:{}),1);say('Saved ✔')}
function vsLinks(){save('vrnsoc','_links',{ig:val('vs_ig').trim(),fb:val('vs_fb').trim(),li:val('vs_li').trim()});say('Links saved ✔')}
(()=>{const st=document.createElement('style');st.textContent='a.btn{display:inline-block;text-decoration:none!important;background:var(--pr,#1b3a7a)!important;color:#fff!important;border-radius:11px;padding:8px 11px;font-weight:600;font-size:13px;text-align:center}a.btn.s{background:#fff!important;color:var(--pr,#1b3a7a)!important;border:1px solid #cfd6e4}button.del{background:#fff!important;color:#c62828!important;border:1px solid #f0c4c4}';document.head.appendChild(st)})();
IC.b='<path d="M3 11l14-6v14L3 13z"/><path d="M7 13v5a2 2 0 0 0 4 0v-4"/>';
try{Object.assign(GU,{"VRN Social":"VRN સોશિયલ","Today’s must-do work":"આજનું ફરજિયાત કામ","Live alerts today":"આજના લાઇવ એલર્ટ","Fill log":"લોગ ભરો"})}catch(e){}
