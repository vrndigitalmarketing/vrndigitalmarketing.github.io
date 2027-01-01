/* ===== Digital Marketing department (performance marketing) ===== */
D.dm=D.dm||[];D.dmlog=D.dmlog||[];D.dmph=D.dmph||[];
const dmPhone=c=>((D.dmph.find(x=>x.id===c.id)||{}).phone)||c.phone||'';
let dmSel='',dmOpen='',dmYm='',dmNew=false;
const DM_ADS=[
['s1',1,'Send onboarding form + kickoff call','Form answers and call notes'],
['s2',2,'Get access: Meta Business Manager, ad account, Page, Instagram, Google','Which access was received'],
['s3',2,'Fix the 4 numbers: break-even ROAS, max CPA/CPL, test budget','Numbers saved in the client card'],
['s4',2,'Signed agreement: scope, fee, notice period, ad spend paid by client','Agreement photo or link'],
['s5',3,'Tracking audit: Pixel + CAPI, GA4 events, test lead or order','OK / Fix / Missing notes'],
['s6',4,'Account + creative audit: last 90 days, top 5 and bottom 5 ads','Audit notes'],
['s7',5,'Landing page + funnel audit: mobile speed, form, WhatsApp, offer','Checklist notes'],
['s8',5,'Audit report: top 5 problems with impact, owner and date','Report link or photo'],
['s9',6,'Plan: 90-day goal, monthly budget, KPI; client approval in writing','Approval screenshot'],
['s10',7,'Choose 3–5 ad angles + creative brief to the designer','Brief sent (use “Brief to designer”)'],
['s11',9,'Creatives ready: 1 Reel, 1 static, 1 testimonial per angle','Creative links'],
['s12',9,'Campaign setup: 1 testing + 1 scaling campaign, naming rule, exclusions','Campaign names'],
['s13',10,'Launch: check links, UTM, forms; ad review in 2–4 hours; “live” message to client','Live screenshot'],
['s14',13,'Day-3 check: pause ads with 2× target CPA spend and 0 results','What was paused'],
['s15',17,'First 7-day review: winning and losing angles, next test','Review notes'],
['s16',30,'First monthly report sent to the client','Report sent']];
const DM_ORG=[
['o1',1,'Send onboarding form + kickoff call','Form answers and call notes'],
['o2',2,'Get access: Facebook Page, Instagram, WhatsApp Business','Which access was received'],
['o3',2,'Signed agreement: scope, fee, notice period','Agreement photo or link'],
['o4',3,'Page audit: bio, highlights, posts, reviews, Google Business','Audit notes'],
['o5',4,'Content calendar for the month (12 posts + 4 reels)','Calendar link'],
['o6',5,'Creative brief to the designer for the first 2 weeks','Brief sent (use “Brief to designer”)'],
['o7',7,'Posting starts; captions and hashtags ready','First post link'],
['o8',14,'2-week check: reach, best posts, next ideas','Notes'],
['o9',30,'First monthly page report sent to the client','Report sent']];
/* ---------- Tracking checklist (owner rule, 29 Dec 2026: no ads without tracking) ---------- */
const TRK_WEB=[
['w1','Meta Pixel created in the CLIENT’s own Business portfolio (not VRN’s)','Pixel ID'],
['w2','VRN has Partner access to the client’s Pixel, ad account and Page','Screenshot of Partner access'],
['w3','Pixel code is on every page of the client’s website','Page where it was checked'],
['w4','Google Analytics (GA4) created in the client’s Google account + tag on the website','Measurement / tag ID'],
['w5','Website domain verified in the client’s Business portfolio','Screenshot: Verified'],
['w6','Client’s ad account verified (advertiser verification)','Screenshot or note'],
['w7','Conversion event chosen (Lead / Contact / Purchase) and tracked on clicks or form','Event name'],
['w8','Test done: event seen in Meta Events Manager (Test events) and in GA4 Realtime','Screenshot of the test']];
const TRK_NOWEB=[
['n1','VRN has Partner access to the client’s Page, Instagram and ad account','Screenshot of Partner access'],
['n2','Client’s ad account verified (advertiser verification)','Screenshot or note'],
['n3','Ad type chosen: Click-to-WhatsApp (chats counted by Meta) or Instant Form (leads counted by Meta)','Which type'],
['n4','WhatsApp Business number connected to the Facebook Page (for Click-to-WhatsApp)','Number connected / not needed'],
['n5','Test done: a test chat or test form reached the client and shows in Meta','Screenshot of the test'],
['n6','Lead follow-up set: every lead is noted in Work App → Leads and the client confirms sales','Who notes the leads']];
const trkNeed=c=>!dmOrg(c);
const trkList=c=>c.web==='yes'?TRK_WEB:c.web==='no'?TRK_NOWEB:[];
const trkOk=c=>!trkNeed(c)||(!!c.web&&trkList(c).every(x=>(c.trk||{})[x[0]]));
const trkCount=c=>trkList(c).filter(x=>(c.trk||{})[x[0]]).length;
async function trkStep(cid,k){const c=D.dm.find(x=>x.id===cid);if(!c)return;const p=val('tp_'+k).trim(),u=await dmUp('tf_'+k);if(!p&&!u)return say('Add proof: a note or a file');
  const t=Object.assign({},c.trk||{});t[k]={d:today(),by:me,p:p,u:u};dmOpen='trk';await save('dm',cid,{trk:t},1);say('Checked ✔');render()}
function trkUndo(cid,k){if(!owner)return;const c=D.dm.find(x=>x.id===cid);const t=Object.assign({},c.trk||{});delete t[k];dmOpen='trk';save('dm',cid,{trk:t},1);render()}
function trkWeb(cid,v){dmOpen='trk';save('dm',cid,{web:v},1);render()}
function trkSec(c){const T=c.trk||{},L=trkList(c),ok=trkOk(c);
  let h=`<div class="card" style="background:${ok?'var(--grs)':'var(--bads)'};margin:8px 0"><b>${ok?'✅ Tracking ready – ads can start':'🔒 Ads cannot start yet'}</b><div class="mu">VRN rule: no ads without tracking. Every client’s Pixel, ad account and data stay in the client’s own name; VRN only gets Partner access.</div></div>`;
  h+=`<div class="row"><span class="mu">Does the client have a website?</span><button class="${c.web==='yes'?'':'s'}" onclick="trkWeb('${c.id}','yes')">🌐 Yes, website</button><button class="${c.web==='no'?'':'s'}" onclick="trkWeb('${c.id}','no')">📱 No website</button></div>`;
  if(!c.web)return h+'<p class="mu">Choose one to see the checklist.</p>';
  h+=`<p class="mu">${c.web==='yes'?'Website client: Pixel + GA4 + domain + ad account, then a test.':'No website: use Click-to-WhatsApp or Instant Form ads, which Meta counts itself. No Pixel or GA4 needed.'}</p>`;
  return h+L.map(x=>{const d=T[x[0]];return `<div style="border-top:1px solid var(--bd);padding:10px 0"><span class="tag ${d?'ok':'wr'}">${d?'✔':'To do'}</span> <b>${esc(x[1])}</b>${d?`<div class="mu">✔ ${esc(d.d)} by ${esc(dmName(d.by))}${d.p?' · '+esc(d.p):''}${d.u?` · <a href="${esc(d.u)}" target="_blank" rel="noopener">proof</a>`:''}${owner?` · <a href="#" onclick="trkUndo('${c.id}','${x[0]}');return false">undo</a>`:''}</div>`:`<div class="row"><input id="tp_${x[0]}" placeholder="Proof: ${esc(x[2])}"><label class="btn s" style="flex:0 0 auto">📎<input type="file" id="tf_${x[0]}" accept="image/*,application/pdf" style="display:none"></label><button onclick="trkStep('${c.id}','${x[0]}')">Done</button></div>`}</div>`}).join('')}
const DM_FEST=[[1,14,'Uttarayan'],[1,26,'Republic Day'],[2,14,'Valentine’s Day'],[3,8,'Women’s Day'],[8,15,'Independence Day'],[12,25,'Christmas'],[1,1,'New Year']];
const dmOrg=c=>c.type==='org';
const dmSteps=c=>dmOrg(c)?DM_ORG:DM_ADS;
const dmDay=c=>c.start?Math.floor((Date.parse(today())-Date.parse(c.start))/864e5)+1:0;
const dmDate=(c,d)=>{const x=new Date(Date.parse(c.start)+(d-1)*864e5);return x.toISOString().slice(0,10)};
const dmName=id=>((D.staff.find(s=>s.id===id)||{}).name)||(id===me&&owner?'Owner':'—');
const dmMine=c=>owner||c.assignee===me;
const dmLogs=(cid,k)=>D.dmlog.filter(l=>l.cid===cid&&(!k||l.kind===k));
const n0=v=>Number(v)||0;
const dmWork=d=>new Date(Date.parse(d)).getUTCDay()!==0;
function dmNums(c){const m=n0(c.margin)/100,out={};
  if(m>0)out.be=+(1/m).toFixed(2);
  if(c.type==='ecom'&&m>0)out.max=Math.round(n0(c.aov)*m);
  else if(c.type!=='org'&&m>0&&n0(c.close)>0)out.max=Math.round(n0(c.value)*m*n0(c.close)/100);
  if(n0(c.maxCpa))out.max=n0(c.maxCpa);
  if(out.max)out.test=Math.round(out.max*50/30);return out}
function dmMonth(c,ym){const L=dmLogs(c.id).filter(l=>(l.date||'').slice(0,7)===ym),dl=L.filter(l=>l.kind==='daily'),wk=L.filter(l=>l.kind==='weekly');
  const s=(a,k)=>a.reduce((t,l)=>t+n0(l[k]),0);
  const spend=dl.length?s(dl,'spend'):s(wk,'spend'),res=dl.length?s(dl,'res'):s(wk,'res');
  return{spend,res,rev:s(wk,'rev'),qual:s(wk,'qual'),sales:s(wk,'sales'),mins:s(dl,'mins')+s(L.filter(l=>l.kind==='change'),'mins'),posts:s(wk,'posts'),reels:s(wk,'reels'),reach:s(wk,'reach'),fol:s(wk,'fol'),newCre:s(wk,'newCre'),clicks:s(wk,'clicks'),ctr:(()=>{const x=wk.filter(w=>n0(w.ctr));return x.length?(x.reduce((t,w)=>t+n0(w.ctr),0)/x.length).toFixed(2):''})(),vis:s(wk,'vis'),pix:s(wk,'pix'),wa:s(wk,'wa'),chat:s(wk,'chat'),form:s(wk,'form'),logs:dl.length}}
function dmResult(c){const t=today(),ym=t.slice(0,7),M=dmMonth(c,ym),dom=+t.slice(8),dim=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();
  if(dmOrg(c)){const plan=16,done=M.posts+M.reels,exp=plan*dom/dim;if(!done&&dom<5)return{p:null,txt:'No data yet'};const p=Math.round(100*done/Math.max(1,exp));return{p,col:p>=80?'ok':p<50?'bad':'wr',txt:done+' of '+plan+' posts/reels'}}
  const g=n0(c.goal);if(!g)return{p:null,txt:'Set a monthly goal'};
  if(!M.res&&!M.spend)return{p:null,txt:'No data yet'};
  const exp=g*dom/dim,p=Math.round(100*M.res/Math.max(.01,exp)),N=dmNums(c),cpa=M.res?M.spend/M.res:null,over=N.max&&cpa&&cpa>N.max;
  return{p,col:(p>=80&&!over)?'ok':(p<50||over)?'bad':'wr',txt:M.res+' of '+g+' '+(c.unit||'results')+(cpa?' · cost '+money(Math.round(cpa))+' each':'')+(over?' (above max '+money(N.max)+')':'')}}
function dmFocus(c){const t=today(),d0=c.start>addDays(-13)?c.start:addDays(-13);if(!c.start||c.start>t)return{p:null};
  const days=[];for(let x=Date.parse(d0);x<=Date.parse(t);x+=864e5){const d=new Date(x).toISOString().slice(0,10);if(dmWork(d))days.push(d)}
  const logged=new Set(dmLogs(c.id,'daily').map(l=>l.date)),parts=[];
  const past=days.filter(d=>d<t);if(past.length)parts.push([.5,past.filter(d=>logged.has(d)).length/past.length]);
  const n=dmDay(c),due=dmSteps(c).filter(s=>s[1]<n);if(due.length){const st=c.steps||{};parts.push([.3,due.filter(s=>st[s[0]]&&st[s[0]].d<=addDaysFrom(dmDate(c,s[1]),1)).length/due.length])}
  const fr=days.filter(d=>new Date(Date.parse(d)).getUTCDay()===5&&d<t);if(fr.length){const W=dmLogs(c.id,'weekly');parts.push([.2,fr.filter(f=>W.some(w=>w.date>=addDaysFrom(f,-4)&&w.date<=addDaysFrom(f,2))).length/fr.length])}
  if(!parts.length)return{p:null};const wt=parts.reduce((a,b)=>a+b[0],0),p=Math.round(100*parts.reduce((a,b)=>a+b[0]*b[1],0)/wt);return{p,col:p>=90?'ok':p<60?'bad':'wr'}}
function addDaysFrom(d,n){return new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10)}
function dmAlerts(c){const t=today(),A=[],n=dmDay(c);if(c.status==='paused'||!c.start||c.start>t)return A;
  if(trkNeed(c)&&!trkOk(c))A.push(['bad','Tracking checklist not complete ('+(c.web?trkCount(c)+'/'+trkList(c).length:'website yes/no not chosen')+'). Ads must not run.']);
  const st=c.steps||{},od=dmSteps(c).filter(s=>!st[s[0]]&&dmDate(c,s[1])<t);if(od.length)A.push(['bad',od.length+' step'+(od.length>1?'s':'')+' overdue. First: Day '+od[0][1]+' – '+od[0][2]]);
  const D2=[];for(let i=1,k=0;k<2&&i<10;i++){const d=addDays(-i);if(d<c.start)break;if(dmWork(d)){D2.push(d);k++}}
  if(D2.length===2&&!dmLogs(c.id,'daily').some(l=>D2.includes(l.date)||l.date===t))A.push(['bad','No daily log for 2 working days']);
  const lastFri=(()=>{for(let i=1;i<8;i++){const d=addDays(-i);if(new Date(Date.parse(d)).getUTCDay()===5)return d}})();
  if(lastFri&&lastFri>=addDaysFrom(c.start,6)&&!dmLogs(c.id,'weekly').some(w=>w.date>=addDaysFrom(lastFri,-4)&&w.date<=addDaysFrom(lastFri,2)))A.push(['wr','Weekly update not sent for the week of '+lastFri]);
  const pm=addDaysFrom(t.slice(0,7)+'-01',-1).slice(0,7);if(+t.slice(8)>=4&&c.start<=pm+'-15'&&!dmLogs(c.id,'monthly').some(m=>m.ym===pm))A.push(['wr','Monthly report for '+pm+' not made']);
  if(!dmOrg(c)){const N=dmNums(c),L3=dmLogs(c.id,'daily').filter(l=>l.date>=addDays(-3));const sp=L3.reduce((a,l)=>a+n0(l.spend),0),rs=L3.reduce((a,l)=>a+n0(l.res),0);
    if(N.max&&sp>2*N.max&&!rs)A.push(['bad','Rule: '+money(sp)+' spent in 3 days with 0 results. Pause the losing ads.']);
    const W=dmLogs(c.id,'weekly').sort((a,b)=>a.date<b.date?1:-1).slice(0,2),wg=n0(c.goal)/4.3;if(wg&&W.length===2&&W.every(w=>n0(w.res)<wg/2))A.push(['bad','Results under 50% of goal for 2 weeks in a row'])}
  return A}
const pill=(x,lab)=>x&&x.p!=null?`<span class="tag ${x.col}">${lab} ${x.p}%</span>`:`<span class="tag">${lab} –</span>`;
function dmFest(){const t=today(),y=+t.slice(0,4),out=[];DM_FEST.forEach(f=>{[y,y+1].forEach(yy=>{const d=yy+'-'+String(f[0]).padStart(2,'0')+'-'+String(f[1]).padStart(2,'0');const k=(Date.parse(d)-Date.parse(t))/864e5;if(k>=0&&k<=28)out.push(f[2]+' on '+d+' ('+Math.round(k)+' days): prepare creatives and audiences now')})});return out}
function waLink(ph,txt){let d=owner?String(ph||'').replace(/\D/g,''):'';if(d.length===10)d='91'+d;return 'https://wa.me/'+(d.length>=11?d:'')+'?text='+encodeURIComponent(txt)}

/* ---------- main tab ---------- */
function dmTab(){const L=D.dm.filter(dmMine).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  if(dmSel){const c=D.dm.find(x=>x.id===dmSel);if(c&&dmMine(c))return dmClient(c);dmSel=''}
  const al=[];L.forEach(c=>dmAlerts(c).forEach(a=>al.push([a[0],c.name+': '+a[1]])));
  let h=`<div class="card"><b>Digital Marketing</b><div class="mu">Every client: Onboard → Audit → Plan → Launch → Optimise (weekly) → Report (monthly).</div></div>`;
  const fe=dmFest();if(fe.length)h+=`<div class="card"><b>📅 Festival coming</b>${fe.map(x=>`<div class="mu">• ${esc(x)}</div>`).join('')}</div>`;
  h+=`<div class="card"><b>⚠️ Needs attention (${al.length})</b>${al.length?al.slice(0,30).map(a=>`<div style="margin-top:6px"><span class="tag ${a[0]}">!</span> ${esc(a[1])}</div>`).join(''):'<p class="mu">All good.</p>'}</div>`;
  if(owner)h+=dmNew?dmForm(null):`<button class="big" onclick="dmNew=true;render()">+ New client account</button>`;
  h+=L.length?L.map(c=>{const r=dmResult(c),f=dmFocus(c),M=dmMonth(c,today().slice(0,7)),n=dmDay(c);
    return `<div class="card" onclick="dmSel='${c.id}';dmOpen='';render();window.scrollTo(0,0)" style="cursor:pointer"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(c.name)}</b><span class="tag ${c.status==='paused'?'wr':''}">${c.status==='paused'?'Paused':n>0?'Day '+n:'Starts '+esc(c.start||'-')}</span></div>
    <div class="mu">${esc(c.plan||'')} · ${dmOrg(c)?'Posts & reels':c.type==='ecom'?'E-commerce':c.type==='local'?'Local store':'Lead generation'} · ${esc(dmName(c.assignee))}</div>
    <div class="row" style="gap:6px">${pill(r,'Result')}${pill(f,'Focus')}<span class="tag">${M.mins} min this month</span>${trkNeed(c)?`<span class="tag ${trkOk(c)?'ok':'bad'}">${trkOk(c)?'Tracking ✔':'Tracking 🔒'}</span>`:''}</div><div class="mu" style="margin-top:4px">${esc(r.txt||'')}</div></div>`}).join(''):'<p class="mu">No client accounts yet.'+(owner?' Add one above.':' The owner will assign clients to you.')+'</p>';
  return h}
function dmToday(){const L=D.dm.filter(c=>c.assignee===me&&c.status!=='paused'),t=today();let h='';
  const due=[];L.forEach(c=>{const st=c.steps||{},n=dmDay(c);dmSteps(c).forEach(s=>{if(!st[s[0]]&&s[1]<=n)due.push([c,s])})});
  const nolog=L.filter(c=>c.start<=t&&!dmLogs(c.id,'daily').some(l=>l.date===t));
  h+=`<div class="card"><b>📋 Steps due today (${due.length})</b>${due.length?due.map(([c,s])=>`<div style="margin-top:6px"><span class="tag ${dmDate(c,s[1])<t?'bad':'wr'}">Day ${s[1]}</span> <b>${esc(c.name)}</b>: ${esc(s[2])}</div>`).join(''):'<p class="mu">Nothing due.</p>'}<button class="big" onclick="go('u')">Open my clients</button></div>`;
  h+=`<div class="card"><b>📝 Daily log not filled today (${nolog.length})</b>${nolog.map(c=>`<div class="mu">• ${esc(c.name)}</div>`).join('')||'<p class="mu">All logs done ✔</p>'}</div>`;
  const al=[];L.forEach(c=>dmAlerts(c).forEach(a=>al.push([a[0],c.name+': '+a[1]])));if(al.length)h+=`<div class="card"><b>⚠️ Alerts</b>${al.map(a=>`<div style="margin-top:6px"><span class="tag ${a[0]}">!</span> ${esc(a[1])}</div>`).join('')}</div>`;
  return h}

/* ---------- client account form ---------- */
function dmForm(c){c=c||{};const sel=(id,opts,v)=>`<select id="${id}">${opts.map(o=>`<option value="${o[0]}"${o[0]===v?' selected':''}>${o[1]}</option>`).join('')}</select>`;
  const staff=D.staff.filter(s=>s.role==='dm'||s.role==='service');const i=(id,ph,v,t)=>`<label class="mu" style="flex:1;min-width:140px">${ph}<input id="${id}"${t?` type="${t}"`:''} value="${esc(v==null?'':v)}"></label>`;
  return `<div class="card"><b>${c.id?'Edit client account':'New client account'}</b>
  <div class="row">${i('dn','Client / business name',c.name)}${i('dp','Client WhatsApp number (owner only)',c.id?dmPhone(c):'','tel')}</div>
  <div class="row"><label class="mu">Plan${sel('dpl',[['Starter','Starter (posts & reels)'],['Growth','Growth'],['Branding + Marketing','Branding + Marketing'],['Ads Starter','Ads Starter (ads only)'],['Ads Pro','Ads Pro (ads only)'],['Ads Scale','Ads Scale (ads only)'],['Custom','Custom']],c.plan||'Growth')}</label><label class="mu">Business type${sel('dty',[['lead','Lead generation'],['ecom','E-commerce'],['local','Local store'],['org','No ads: posts & reels only']],c.type||'lead')}</label></div>
  <div class="row"><label class="mu">Digital marketer${sel('das',[['','Not assigned']].concat(staff.map(s=>[s.id,s.name])),c.assignee||'')}</label>${i('dst','Day 1 (start date)',c.start||today(),'date')}</div>
  <div class="row">${i('dfb','Facebook page link',c.fb)}${i('dig','Instagram link',c.ig)}</div>
  <div class="row"><label class="mu">Client has a website?${sel('dweb',[['','Choose'],['yes','Yes, website'],['no','No website']],c.web||'')}</label>${i('dwu','Website link (if yes)',c.site)}</div>
  <div class="row"><label class="mu"><input type="checkbox" id="dma"${c.meta?' checked':''}> Page access received in Meta Business Suite</label></div>
  <div class="row">${i('dg','Monthly goal (number)',c.goal,'number')}${i('du','Goal unit (leads, sales, calls…)',c.unit||'leads')}${i('db','Monthly ad budget ₹',c.budget,'number')}</div>
  <p class="mu" style="margin-top:10px"><b>The 4 numbers</b> (from the first meeting)</p>
  <div class="row">${i('dmg','Gross margin %',c.margin,'number')}${i('dav','Average order value ₹ (e-com)',c.aov,'number')}${i('dvl','Customer value ₹ (leads)',c.value,'number')}${i('dcl','Lead → customer %',c.close,'number')}</div>
  <div class="row">${i('dmx','Max cost per result ₹ (optional, overrides)',c.maxCpa,'number')}</div>
  <div class="row"><button onclick="dmSave('${c.id||''}')">Save</button><button class="s" onclick="dmNew=false;dmOpen='';render()">Cancel</button></div></div>`}
function dmSave(id){const nm=val('dn').trim();if(!nm)return say('Enter the client name');const as=val('das');
  const ph=val('dp');const o={name:nm,plan:val('dpl'),type:val('dty'),assignee:as,assigneeName:as?dmName(as):'',start:val('dst')||today(),goal:n0(val('dg')),unit:val('du')||'leads',budget:n0(val('db')),margin:n0(val('dmg')),aov:n0(val('dav')),value:n0(val('dvl')),close:n0(val('dcl')),maxCpa:n0(val('dmx')),fb:val('dfb').trim(),ig:val('dig').trim(),web:val('dweb'),site:val('dwu').trim(),meta:!!($('dma')||{}).checked};
  if((o.fb&&!/^https?:\/\//i.test(o.fb))||(o.ig&&!/^https?:\/\//i.test(o.ig)))return say('Page links must start with https://');
  const nid=id||uid();if(id){save('dm',id,o,true)}else{o.steps={};o.status='active';o.created=Date.now();save('dm',nid,o)}
  if(owner)save('dmph',nid,{phone:ph});
  dmNew=false;dmOpen='';say('Saved ✔');render()}

/* ---------- one client ---------- */
function dmClient(c){const n=dmDay(c),r=dmResult(c),f=dmFocus(c),N=dmNums(c),st=c.steps||{},t=today(),ym=t.slice(0,7),M=dmMonth(c,ym);
  const sec=(k,title,body)=>`<details class="card" ${dmOpen===k?'open':''} ontoggle="if(this.open)dmOpen='${k}'"><summary><b>${title}</b></summary>${body}</details>`;
  let h=`<button class="s noprint" onclick="dmSel='';render()">← All clients</button><div class="card" style="margin-top:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:17px">${esc(c.name)}</b><span class="tag">${n>0?'Day '+n:'Starts '+esc(c.start)}</span></div>
  <div class="mu">${esc(c.plan||'')} · ${esc(dmName(c.assignee))} · Goal: ${n0(c.goal)||'-'} ${esc(c.unit||'')} / month · Budget ${money(c.budget)}</div>
  <div class="row" style="gap:6px">${pill(r,'Result')}${pill(f,'Focus')}<span class="tag">${M.mins} min this month</span></div><div class="mu" style="margin-top:4px">${esc(r.txt||'')}</div>
  ${dmOrg(c)?'':`<div class="kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:10px"><div class="kpi"><b>${N.be||'-'}</b><span class="mu">Break-even ROAS</span></div><div class="kpi"><b>${N.max?money(N.max):'-'}</b><span class="mu">Max cost per ${c.type==='ecom'?'order':'lead'}</span></div><div class="kpi"><b>${N.test?money(N.test):'-'}</b><span class="mu">Test budget / day</span></div><div class="kpi"><b>${M.res?money(Math.round(M.spend/M.res)):'-'}</b><span class="mu">Cost per result (month)</span></div></div>`}
  <div class="row" style="gap:6px">${c.fb?`<a class="btn s" target="_blank" rel="noopener" href="${esc(c.fb)}" onclick="typeof dwOpen==='function'&&dwOpen('${c.id}','fb')">📘 Facebook page</a>`:''}${c.ig?`<a class="btn s" target="_blank" rel="noopener" href="${esc(c.ig)}" onclick="typeof dwOpen==='function'&&dwOpen('${c.id}','ig')">📸 Instagram</a>`:''}<a class="btn s" target="_blank" rel="noopener" href="https://business.facebook.com/latest/home" onclick="typeof dwOpen==='function'&&dwOpen('${c.id}','mbs')">Meta Business Suite</a><span class="tag ${c.meta?'ok':'wr'}" style="align-self:center">${c.meta?'Meta access ✔':'Meta access not received'}</span></div>
  ${dmAlerts(c).map(a=>`<div style="margin-top:6px"><span class="tag ${a[0]}">!</span> ${esc(a[1])}</div>`).join('')}
  ${owner?`<div class="row"><button class="s" onclick="dmOpen='edit';render()">Edit account</button><button class="s" onclick="save('dm','${c.id}',{status:'${c.status==='paused'?'active':'paused'}'},1)">${c.status==='paused'?'Resume':'Pause'}</button></div>`:''}</div>`;
  if(dmOpen==='edit'&&owner)h+=dmForm(c);
  if(trkNeed(c))h+=sec('trk','🎯 Tracking checklist ('+(c.web?trkCount(c)+'/'+trkList(c).length:'choose')+')'+(trkOk(c)?' ✅':' 🔒'),trkSec(c));
  /* steps */
  h+=sec('steps','✅ Day-wise steps ('+Object.keys(st).length+'/'+dmSteps(c).length+')',dmSteps(c).map(s=>{const done=st[s[0]],dd=dmDate(c,s[1]),cls=done?'ok':dd<t?'bad':dd===t?'wr':'';
    return `<div style="border-top:1px solid var(--bd);padding:10px 0"><span class="tag ${cls}">Day ${s[1]} · ${dd}</span> <b>${esc(s[2])}</b>${done?`<div class="mu">✔ Done ${esc(done.d)} by ${esc(dmName(done.by))}${done.p?' · '+esc(done.p):''}${done.u?` · <a href="${esc(done.u)}" target="_blank" rel="noopener">proof</a>`:''}</div>`:`<div class="row"><input id="sp_${s[0]}" placeholder="Proof: ${esc(s[3])}"><label class="btn s" style="flex:0 0 auto">📎<input type="file" id="sf_${s[0]}" accept="image/*,application/pdf" style="display:none"></label><button onclick="dmStep('${c.id}','${s[0]}')">Mark done</button></div>`}</div>`}).join(''));
  /* daily log */
  const DL=dmLogs(c.id,'daily').sort((a,b)=>a.date<b.date?1:-1);
  h+=sec('daily','📝 Daily log'+(DL.some(l=>l.date===t)?' ✔ today':' (not filled today)'),`<p class="mu">Open the account every working day, check it, and write it here.</p>
   ${dmOrg(c)?`<div class="row"><input id="ld_mins" type="number" placeholder="Minutes spent"><input id="ld_note" placeholder="What you did today"></div>`:`<div class="row"><input id="ld_spend" type="number" placeholder="Today’s spend ₹"><input id="ld_res" type="number" placeholder="Today’s results (${esc(c.unit||'leads')})"><input id="ld_mins" type="number" placeholder="Minutes spent"></div>
   <div class="mu" style="margin-top:8px"><label><input type="checkbox" id="ld_rej" style="width:auto"> An ad was rejected</label> &nbsp; <label><input type="checkbox" id="ld_pay" style="width:auto"> Payment / account problem</label> &nbsp; <label><input type="checkbox" id="ld_lq" style="width:auto"> Leads reached the client and were called</label></div>
   <div class="row"><input id="ld_note" placeholder="Note (optional)"></div>`}
   <div class="row"><button onclick="dmDaily('${c.id}')">Save today’s log</button></div>
   ${DL.slice(0,10).map(l=>`<div class="mu" style="margin-top:6px">${esc(l.date)} · ${dmOrg(c)?'':money(l.spend)+' · '+n0(l.res)+' '+esc(c.unit||'')+' · '}${n0(l.mins)} min${l.rej?' · ad rejected':''}${l.pay?' · payment issue':''}${l.note?' · '+esc(l.note):''} · ${esc(dmName(l.by))}</div>`).join('')}`);
  /* change log */
  const CL=dmLogs(c.id,'change').sort((a,b)=>a.created<b.created?1:-1);
  h+=sec('change','🔁 Change log ('+CL.length+')',`<p class="mu">Every change in the account: what changed and why.</p><div class="row"><input id="lc_what" placeholder="What changed (e.g. paused ad set B)"><input id="lc_why" placeholder="Why (e.g. ₹1,400 spent, 0 leads)"><input id="lc_mins" type="number" placeholder="Minutes"></div><div class="row"><button onclick="dmChange('${c.id}')">Save change</button></div>
   ${CL.slice(0,15).map(l=>`<div class="mu" style="margin-top:6px">${esc(l.date)} · <b>${esc(l.what)}</b> · ${esc(l.why)} · ${esc(dmName(l.by))}</div>`).join('')}`);
  /* weekly */
  const WL=dmLogs(c.id,'weekly').sort((a,b)=>a.date<b.date?1:-1);
  h+=sec('weekly','📊 Weekly update (Friday)',`<p class="mu">Numbers for the last 7 days + 5 lines for the client. Upload an Ads Manager screenshot as proof.</p>
   ${dmOrg(c)?`<div class="row"><input id="lw_posts" type="number" placeholder="Posts published"><input id="lw_reels" type="number" placeholder="Reels published"><input id="lw_reach" type="number" placeholder="Reach"><input id="lw_fol" type="number" placeholder="New followers"></div>`:`<div class="row"><input id="lw_spend" type="number" placeholder="Spend ₹ (7 days)"><input id="lw_res" type="number" placeholder="Results"><input id="lw_rev" type="number" placeholder="Revenue ₹ (if known)"></div>
   <div class="row">${c.web==='yes'?'<input id="lw_vis" type="number" placeholder="Website visitors (GA4)"><input id="lw_pix" type="number" placeholder="Tracked leads (Pixel: Lead/Contact)"><input id="lw_wa" type="number" placeholder="WhatsApp clicks on website">':'<input id="lw_chat" type="number" placeholder="WhatsApp chats started (Meta)"><input id="lw_form" type="number" placeholder="Instant Form leads (Meta)">'}</div>
   <div class="row"><input id="lw_ctr" type="number" step="0.01" placeholder="CTR %"><input id="lw_clicks" type="number" placeholder="Link clicks"><input id="lw_qual" type="number" placeholder="Good-quality leads"><input id="lw_sales" type="number" placeholder="Sales from leads"><input id="lw_newCre" type="number" placeholder="New creatives tested"></div>`}
   <div class="row"><input id="lw_w" placeholder="What worked"><input id="lw_c" placeholder="What we changed"></div><div class="row"><input id="lw_n" placeholder="What we test next week"><input id="lw_need" placeholder="What we need from the client"></div>
   <div class="row"><label class="btn s">📎 Ads Manager screenshot<input type="file" id="lw_shot" accept="image/*" style="display:none"></label><button onclick="dmWeekly('${c.id}')">Save weekly update</button></div>
   ${WL.slice(0,6).map(w=>`<div style="border-top:1px solid var(--bd);padding:8px 0"><b>${esc(w.date)}</b> <span class="tag ${w.sent?'ok':'wr'}">${w.sent?'Sent':'Not sent'}</span><div class="mu">${dmOrg(c)?n0(w.posts)+' posts · '+n0(w.reels)+' reels · reach '+n0(w.reach):money(w.spend)+' · '+n0(w.res)+' results · CTR '+(w.ctr||'-')+'%'}${w.shot?` · <a href="${esc(w.shot)}" target="_blank" rel="noopener">screenshot</a>`:''}</div>${dmDiag(c,w)}<div class="row"><a class="wa" target="_blank" rel="noopener" href="${esc(waLink(dmPhone(c),dmWeekMsg(c,w)))}" onclick="save('dmlog','${w.id}',{sent:true},1)">Send to client on WhatsApp</a>${owner?'':'<span class="mu" style="align-self:center">WhatsApp opens; choose the client’s chat.</span>'}</div></div>`).join('')}`);
  /* monthly */
  h+=sec('monthly','📄 Monthly report',dmMonthly(c));
  /* brief */
  h+=sec('brief','🎨 Brief to designer',`<p class="mu">Creates a task for the Graphic Design team.</p><div class="row"><input id="bf_t" placeholder="What to make (e.g. 3 static ads, angle: price)"><input id="bf_d" type="date" value="${addDays(2)}"></div><div class="row"><input id="bf_x" placeholder="Details: offer, size, language, reference"><button onclick="dmBrief('${c.id}')">Send to designer</button></div>`);
  return h}
function dmDiag(c,w){if(dmOrg(c))return '';const ctr=n0(w.ctr),cl=n0(w.clicks),res=n0(w.res);let m='';
  if(ctr&&ctr<0.8)m='CTR is under 0.8%: the creative is the problem. Change the hook and the first 3 seconds.';
  else if(ctr>=0.8&&cl&&res/cl<0.05)m='CTR is fine but few clicks become results: the landing page, form or offer is the problem.';
  else if(n0(w.qual)&&res&&n0(w.qual)/res<0.4)m='Many leads, few good ones: add a qualifying question to the form and check the client’s follow-up.';
  return m?`<div class="mu" style="margin-top:4px">💡 ${esc(m)}</div>`:''}
function dmWeekMsg(c,w){if(dmOrg(c))return `Hello ${c.name} 🙏\nWeekly update from VRN Digital Marketing (${w.date})\n\n📱 ${n0(w.posts)} posts + ${n0(w.reels)} reels published · Reach ${n0(w.reach)} · New followers ${n0(w.fol)}\n✅ What worked: ${w.w||'-'}\n🔁 What we changed: ${w.c||'-'}\n🧪 Next week: ${w.n||'-'}\n🙏 Need from you: ${w.need||'-'}`;
  const cpa=n0(w.res)?Math.round(n0(w.spend)/n0(w.res)):0;return `Hello ${c.name} 🙏\nWeekly ads update from VRN Digital Marketing (${w.date})\n\n💰 Spend: ${money(w.spend)}\n🎯 Results: ${n0(w.res)} ${c.unit||'leads'}${cpa?' · '+money(cpa)+' each':''}\n${n0(w.rev)?'📈 Revenue: '+money(w.rev)+' (ROAS '+(n0(w.rev)/Math.max(1,n0(w.spend))).toFixed(1)+')\n':''}✅ What worked: ${w.w||'-'}\n🔁 What we changed: ${w.c||'-'}\n🧪 Next week: ${w.n||'-'}\n🙏 Need from you: ${w.need||'-'}`}
async function dmUp(id){const f=$(id)&&$(id).files[0];if(!f||!assets)return '';try{const u=await assets.upload(f);return u.url||''}catch(e){say('Upload failed');return ''}}
async function dmStep(cid,sid){const c=D.dm.find(x=>x.id===cid);if(!c)return;if(['s12','s13','s14','s15'].includes(sid)&&!trkOk(c)){dmOpen='trk';render();return say('🔒 Finish the Tracking checklist first. No ads without tracking.')}const p=val('sp_'+sid).trim(),u=await dmUp('sf_'+sid);if(!p&&!u)return say('Add proof: a note or a file');
  const st=Object.assign({},c.steps||{});st[sid]={d:today(),by:me,p:p,u:u};dmOpen='steps';await save('dm',cid,{steps:st},1);say('Step done ✔');render()}
function dmDaily(cid){const c=D.dm.find(x=>x.id===cid);const id=cid+'_'+today()+'_'+me;
  const o={cid,kind:'daily',date:today(),by:me,mins:n0(val('ld_mins')),note:val('ld_note'),created:Date.now()};
  if(!dmOrg(c)){o.spend=n0(val('ld_spend'));o.res=n0(val('ld_res'));o.rej=!!($('ld_rej')||{}).checked;o.pay=!!($('ld_pay')||{}).checked;o.lq=!!($('ld_lq')||{}).checked;if(val('ld_spend')===''&&val('ld_res')==='')return say('Enter today’s spend and results (0 if none)')}
  dmOpen='daily';save('dmlog',id,o);say('Daily log saved ✔');render()}
function dmChange(cid){const w=val('lc_what').trim();if(!w)return say('Write what changed');dmOpen='change';save('dmlog',uid(),{cid,kind:'change',date:today(),by:me,what:w,why:val('lc_why'),mins:n0(val('lc_mins')),created:Date.now()});say('Change saved ✔');render()}
async function dmWeekly(cid){const c=D.dm.find(x=>x.id===cid),o={cid,kind:'weekly',date:today(),by:me,w:val('lw_w'),c:val('lw_c'),n:val('lw_n'),need:val('lw_need'),created:Date.now(),sent:false};
  (dmOrg(c)?['posts','reels','reach','fol']:['spend','res','rev','ctr','clicks','qual','sales','newCre','vis','pix','wa','chat','form']).forEach(k=>o[k]=n0(val('lw_'+k)));
  if(!dmOrg(c)&&!o.spend&&!o.res)return say('Enter the week’s spend and results');
  o.shot=await dmUp('lw_shot');if(!dmOrg(c)&&!o.shot)say('Tip: add an Ads Manager screenshot as proof');
  dmOpen='weekly';await save('dmlog',cid+'_w_'+today(),o);render()}
function dmBrief(cid){const c=D.dm.find(x=>x.id===cid),t=val('bf_t').trim();if(!t)return say('Write what to make');
  save('tasks',uid(),{title:c.name+' · Ad creative: '+t,desc:val('bf_x'),estMin:60,due:val('bf_d')||addDays(2),status:'todo',assignee:'',assigneeName:'',internal:true,product:'Creative brief',created:Date.now()});
  const st=Object.assign({},c.steps||{});const k=dmOrg(c)?'o6':'s10';if(!st[k]){st[k]={d:today(),by:me,p:'Brief: '+t,u:''};save('dm',cid,{steps:st},1)}
  dmOpen='brief';say('Sent to the Graphic Design team ✔');render()}
function dmMonthly(c){const ym=dmYm||addDaysFrom(today().slice(0,7)+'-01',-1).slice(0,7),M=dmMonth(c,ym),pm=addDaysFrom(ym+'-01',-1).slice(0,7),P=dmMonth(c,pm),R=dmLogs(c.id,'monthly').find(m=>m.ym===ym)||{},org=dmOrg(c);
  const ch=(a,b)=>b?((a-b)/b*100).toFixed(0)+'%':'-',cpa=x=>x.res?Math.round(x.spend/x.res):0,mon=x=>x?money(x):'-',v=x=>(x===undefined||x===null||x==='')?'-':x;
  const tbl=(head,rows)=>`<table class="ft"><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((x,i)=>i===0?`<th>${esc(x)}</th>`:`<td>${esc(v(x))}</td>`).join('')}</tr>`).join('')}</table>`;
  const sec=(n,t)=>`<h3 class="dh" style="font-size:15px;margin-top:16px;break-after:avoid;page-break-after:avoid;display:flex;gap:8px;align-items:center"><span style="background:#2C8542;color:#fff;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:12px">${n}</span>${t}</h3>`;
  const kpi=(t,a,b)=>`<div style="flex:1;min-width:120px;border:1px solid #dbe1ea;border-top:4px solid #1C397F;border-radius:10px;padding:8px"><div style="font-size:11px;color:#666">${esc(t)}</div><div style="font-size:20px;font-weight:700">${esc(v(a))}</div><div style="font-size:10.5px;color:#666">Last month: ${esc(v(b))}</div></div>`;
  const inp=(id,ph,val,type)=>`<input id="mr_${id}"${type?` type="${type}"`:''} placeholder="${esc(ph)}" value="${esc(val||'')}">`;
  let n=1,h='';
  h+=`<div class="row noprint"><input type="month" value="${ym}" onchange="dmYm=this.value;dmOpen='monthly';render()"></div>
   <p class="mu noprint">Fill the boxes once a month (numbers from Ads Manager, Google Business Profile, Instagram/Facebook insights and Looker Studio). Weekly numbers fill in by themselves.</p>
   <div class="row noprint">${inp('sum','Summary in 1 sentence (goal vs result, why)',R.sum)}</div>
   ${org?'':`<div class="row noprint">${inp('best','Best ad (name / creative)',R.best)}${inp('total','Client’s total sales ₹ (for MER)',R.total,'number')}</div>`}
   <div class="row noprint">${inp('igp','Instagram posts + reels',R.igp,'number')}${inp('igr','Instagram reach',R.igr,'number')}${inp('igf','Instagram new followers',R.igf,'number')}</div>
   <div class="row noprint">${inp('fbp','Facebook posts + reels',R.fbp,'number')}${inp('fbr','Facebook reach',R.fbr,'number')}${inp('fbf','Facebook new followers',R.fbf,'number')}</div>
   <div class="row noprint">${inp('topp','Top post of the month',R.topp)}</div>
   <div class="row noprint">${inp('gcall','Google calls',R.gcall,'number')}${inp('gdir','Direction requests',R.gdir,'number')}${inp('gview','Profile views',R.gview,'number')}${inp('grev','New reviews / rating',R.grev)}</div>
   <div class="row noprint">${inp('kw','Top Google search words (comma separated)',R.kw)}</div>
   <div class="row noprint"><textarea id="mr_done" placeholder="Work done this month (one per line)">${esc(R.done||'')}</textarea></div>
   <div class="row noprint">${inp('top','What worked',R.top)}${inp('no','What to improve',R.no)}</div>
   <div class="row noprint"><textarea id="mr_next" placeholder="Plan for next month (one per line)">${esc(R.next||'')}</textarea>${inp('need','What we need from the client',R.need)}</div>
   <div class="row noprint">${inp('link','Live report link (Looker Studio)',R.link)}${inp('rdate','Review call date',R.rdate,'date')}</div>
   <div class="row noprint"><button class="s" id="mr_ai" onclick="dmAI('${c.id}','${ym}')">✨ Write with VRN AI</button><button onclick="dmMSave('${c.id}','${ym}')">Save report</button>${owner&&R.ym?`<button class="s" onclick="save('dmlog','${c.id}_m_${ym}',{approved:true},1)">${R.approved?'Approved ✔':'Approve'}</button>`:''}<button class="s" onclick="window.print()">Print / save PDF</button>${R.ym?`<a class="wa" target="_blank" rel="noopener" href="${esc(waLink(dmPhone(c),'Hello '+c.name+' 🙏\nYour monthly report for '+ym+' from VRN Digital Marketing:\n\n'+(R.sum||'')+(R.link?'\n\nLive report: '+R.link:'')+'\n\nWe are sending the full report PDF here.'))}">WhatsApp</a>`:''}</div>`;
  const goalLine=org?`${M.posts+M.reels} of 16 posts/reels published`:`${M.res} of ${n0(c.goal)||'-'} ${esc(c.unit||'results')} (goal)`;
  h+=`<div class="paper" style="margin-top:12px">${lh()}<h2 class="dh">Monthly Marketing Report</h2>
   <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:8px 0">${[['Client / Business',c.name],['Month',ym],['Plan',c.plan||'-'],['Prepared by',c.assignee&&D.staff.find(x=>x.id===c.assignee)?dmName(c.assignee):'VRN team']].map(x=>`<div style="background:#F3F5F9;border-radius:8px;padding:6px 10px"><div style="font-size:10.5px;color:#666">${x[0]}</div><b>${esc(x[1])}</b></div>`).join('')}</div>
   <p><b>Result:</b> ${goalLine}${R.sum?' — '+esc(R.sum):''}</p>`;
  if(!org){const leads=M.res||(M.chat+M.form)||M.pix;
   h+=sec(n++,'Results at a glance')+`<div style="display:flex;gap:8px;flex-wrap:wrap">${kpi('Ad spend',mon(M.spend),mon(P.spend))}${kpi('Leads / '+(c.unit||'results'),leads,P.res||(P.chat+P.form)||P.pix)}${kpi('Cost per lead',cpa(M)?money(cpa(M)):'-',cpa(P)?money(cpa(P)):'-')}${kpi('Sales confirmed by you',M.sales,P.sales)}</div>`;
   h+=sec(n++,'Ads results')+tbl(['Result','This month','Last month','Change'],[['People reached',M.reach,P.reach,ch(M.reach,P.reach)],['Clicks',M.clicks,P.clicks,ch(M.clicks,P.clicks)],['CTR (click rate %)',M.ctr,P.ctr,''],[c.unit||'Results',M.res,P.res,ch(M.res,P.res)],['Good-quality leads',M.qual,P.qual,ch(M.qual,P.qual)],['Revenue',mon(M.rev),mon(P.rev),ch(M.rev,P.rev)],['ROAS',M.spend&&M.rev?(M.rev/M.spend).toFixed(1):'-',P.spend&&P.rev?(P.rev/P.spend).toFixed(1):'-',''],['MER (total sales ÷ ad spend)',R.total&&M.spend?(R.total/M.spend).toFixed(1):'-','','']])+(R.best?`<p><b>Best ad:</b> ${esc(R.best)}</p>`:'');
   h+=sec(n++,'Tracking report')+tbl(['Tracked result','This month','Last month'],(c.web==='yes'?[['Website visitors (Google Analytics)',M.vis,P.vis],['Tracked leads (Meta Pixel)',M.pix,P.pix],['WhatsApp / call clicks on the website',M.wa,P.wa],['Cost per tracked lead',M.pix?money(Math.round(M.spend/M.pix)):'-',P.pix?money(Math.round(P.spend/P.pix)):'-']]:[['WhatsApp chats started (Meta)',M.chat,P.chat],['Instant Form leads (Meta)',M.form,P.form],['Cost per chat / lead',(M.chat+M.form)?money(Math.round(M.spend/(M.chat+M.form))):'-',(P.chat+P.form)?money(Math.round(P.spend/(P.chat+P.form))):'-']]).concat([['Sales from leads (client confirmed)',M.sales,P.sales]]))+`<p class="mu">Tracking: ${trkOk(c)?'complete ✔':'not complete – numbers that are not tracked show as "-"'} · ${c.web==='yes'?'Meta Pixel + Google Analytics':'Meta counts chats and form leads'}</p>`}
  h+=sec(n++,'Social media')+tbl(['Platform','Posts / Reels','Reach','New followers'],[['Instagram',R.igp||(org?M.posts+M.reels:''),R.igr||(org?M.reach:''),R.igf||(org?M.fol:'')],['Facebook',R.fbp,R.fbr,R.fbf]])+(R.topp?`<p><b>Top post:</b> ${esc(R.topp)}</p>`:'');
  const kws=(R.kw||'').split(',').map(x=>x.trim()).filter(Boolean);
  h+=sec(n++,'Google (Business Profile & Search)')+tbl(['Google Business Profile','This month'],[['Calls from Google',R.gcall],['Direction requests',R.gdir],['Profile views',R.gview],['New reviews / rating',R.grev]])+(kws.length?`<p><b>Top Google search words:</b> ${kws.map((k,i)=>(i+1)+'. '+esc(k)).join(' &nbsp; ')}</p>`:'');
  const lines=t=>(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
  h+=sec(n++,'Work done this month')+(lines(R.done).length?`<ul>${lines(R.done).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>-</p>');
  h+=sec(n++,'What we learned')+`<p><b style="color:#2C8542">What worked:</b> ${esc(R.top||'-')}</p><p><b style="color:#b45309">What to improve:</b> ${esc(R.no||'-')}</p>`;
  h+=sec(n++,'Plan for next month')+(lines(R.next).length?`<ul>${lines(R.next).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>-</p>')+`<p><b>What we need from you:</b> ${esc(R.need||'-')}</p>`;
  h+=sec(n++,'Your live report & next review')+`<p><b>Live report:</b> ${R.link?`<a href="${esc(R.link)}" target="_blank" rel="noopener">${esc(R.link)}</a>`:'-'} &nbsp; · &nbsp; <b>Review call:</b> ${esc(R.rdate||'-')}</p>`;
  h+=`<div style="background:#E6F2EA;border-left:4px solid #2C8542;border-radius:8px;padding:8px 12px;font-size:12px;margin-top:12px"><b>Our promise:</b> every number in this report comes from Meta Ads Manager, Google Analytics, Google Business Profile or your own confirmed sales. We never show made-up results. Your Pixel, ad account and Google Analytics stay in your own name; VRN only has partner access.</div>
   <div class="pf">VRN Digital Marketing | Monthly Marketing Report | WhatsApp +91 83068 95861${R.approved?' | Approved':''}</div></div>`;
  return h}
function dmMSave(cid,ym){save('dmlog',cid+'_m_'+ym,{cid,kind:'monthly',ym,date:today(),by:me,sum:val('mr_sum'),top:val('mr_top'),no:val('mr_no'),next:val('mr_next'),need:val('mr_need'),total:n0(val('mr_total')),best:val('mr_best'),done:val('mr_done'),kw:val('mr_kw'),link:val('mr_link'),rdate:val('mr_rdate'),topp:val('mr_topp'),gcall:val('mr_gcall'),gdir:val('mr_gdir'),gview:val('mr_gview'),grev:val('mr_grev'),igp:val('mr_igp'),igr:val('mr_igr'),igf:val('mr_igf'),fbp:val('mr_fbp'),fbr:val('mr_fbr'),fbf:val('mr_fbf'),approved:false,created:Date.now()});
  const c=D.dm.find(x=>x.id===cid),k=dmOrg(c)?'o9':'s16',st=Object.assign({},c.steps||{});if(!st[k]){st[k]={d:today(),by:me,p:'Report '+ym,u:''};save('dm',cid,{steps:st},1)}
  dmOpen='monthly';say('Report saved ✔');render()}

/* ---------- reports tab ---------- */
function dmReports(){const ym=today().slice(0,7);const L=D.dm.filter(dmMine);
  const by={};L.forEach(c=>{const k=c.assignee||'-';(by[k]=by[k]||[]).push(c)});
  let h=`<div class="card"><b>Digital Marketing · ${ym}</b><p class="mu">Work and results per client this month.</p></div>`;
  Object.keys(by).forEach(k=>{const cs=by[k],fs=cs.map(dmFocus).filter(x=>x.p!=null),af=fs.length?Math.round(fs.reduce((a,b)=>a+b.p,0)/fs.length):null;
    h+=`<div class="card"><b>${esc(dmName(k))}</b> <span class="tag ${af==null?'':af>=90?'ok':af<60?'bad':'wr'}">Focus ${af==null?'–':af+'%'}</span>
    <table class="ft" style="margin-top:8px"><tr><th>Client</th><th>Result</th><th>Focus</th><th>Minutes</th><th>Daily logs</th></tr>${cs.map(c=>{const M=dmMonth(c,ym),r=dmResult(c),f=dmFocus(c);return `<tr><td>${esc(c.name)}</td><td>${r.p==null?'–':r.p+'%'}</td><td>${f.p==null?'–':f.p+'%'}</td><td>${M.mins}</td><td>${M.logs}</td></tr>`}).join('')}</table></div>`});
  return L.length?h:h+'<p class="mu">No client accounts yet.</p>'}
try{Object.assign(GU,{"Digital Marketing":"ડિજિટલ માર્કેટિંગ","DM reports":"DM રિપોર્ટ","My clients":"મારા ક્લાયન્ટ","+ New client account":"+ નવું ક્લાયન્ટ એકાઉન્ટ","All good.":"બધું બરાબર."})}catch(e){}

async function dmAI(cid,ym){const c=D.dm.find(x=>x.id===cid);if(!c||typeof VRN==='undefined'||!VRN.ask)return say('VRN AI is not available');
  const b=$('mr_ai');if(b){b.disabled=true;b.textContent='VRN AI is writing…'}
  const M=dmMonth(c,ym),pm=addDaysFrom(ym+'-01',-1).slice(0,7),P=dmMonth(c,pm),N=dmNums(c);
  const W=dmLogs(c.id,'weekly').filter(w=>(w.date||'').slice(0,7)===ym).map(w=>`${w.date}: spend ${n0(w.spend)}, results ${n0(w.res)}, CTR ${w.ctr||'-'}%, good leads ${n0(w.qual)}, sales ${n0(w.sales)}, posts ${n0(w.posts)}, reels ${n0(w.reels)}, reach ${n0(w.reach)}. Worked: ${w.w||'-'}. Changed: ${w.c||'-'}. Next: ${w.n||'-'}. Need: ${w.need||'-'}`).join('\n');
  const CH=dmLogs(c.id,'change').filter(l=>(l.date||'').slice(0,7)===ym).map(l=>`${l.date}: ${l.what} (${l.why||''})`).join('\n');
  const prompt=`You write the monthly marketing report for a client of VRN Digital Marketing (Surat). Use ONLY the numbers below, never invent numbers. Simple English a business owner understands.
Client: ${c.name}. Plan: ${c.plan}. Type: ${c.type}. Monthly goal: ${n0(c.goal)} ${c.unit||'results'}. Ad budget: ₹${n0(c.budget)}. Max cost per result: ${N.max?'₹'+N.max:'not set'}.
This month (${ym}): spend ₹${M.spend}, results ${M.res}, good leads ${M.qual}, sales ${M.sales}, revenue ₹${M.rev}, posts ${M.posts}, reels ${M.reels}, reach ${M.reach}, new followers ${M.fol}, new creatives tested ${M.newCre}. Tracking: ${c.web==='yes'?'website visitors '+M.vis+', Pixel tracked leads '+M.pix+', WhatsApp clicks '+M.wa:'WhatsApp chats '+M.chat+', Instant Form leads '+M.form}.
Last month (${pm}): spend ₹${P.spend}, results ${P.res}, good leads ${P.qual}, sales ${P.sales}, posts ${P.posts}, reels ${P.reels}.
Weekly notes:\n${W||'none'}\nChanges made:\n${CH||'none'}
Return ONLY JSON with these keys, each one short (1-2 sentences): {"sum":"goal vs result and why","top":"top creatives and lessons","no":"what did not work and why","next":"next month plan and budget","need":"what we need from the client"}`;
  try{let t=await VRN.ask(prompt);t=t.replace(/```(json)?/g,'');const a=t.indexOf('{'),z=t.lastIndexOf('}');const j=JSON.parse(t.slice(a,z+1));
    [['sum','mr_sum'],['top','mr_top'],['no','mr_no'],['next','mr_next'],['need','mr_need']].forEach(([k,id])=>{if(j[k]&&$(id))$(id).value=j[k]});say('Draft ready. Check it, then press Save report.')}
  catch(e){say(e.message||'VRN AI could not write the report')}
  if(b){b.disabled=false;b.textContent='✨ Write with VRN AI'}}
