/* ===== Social media posting tracker for monthly plans ===== */
const isSocial=t=>t&&t.kind==='quota'&&/post|reel/i.test(t.label||t.title||'');
const postedN=t=>(t.log||[]).filter(l=>l.posted).length;
const canPost=()=>owner||role==='service'||role==='dm';
const lastPost=t=>Math.max(0,...(t.log||[]).filter(l=>l.posted).map(l=>l.posted.at));
const dago=ms=>ms?Math.floor((Date.now()-ms)/864e5):null;
function socialBlk(t){if(!isSocial(t))return '';const L=t.log||[],p=postedN(t),n=L.length;
  const waiting=L.map((l,i)=>[l,i]).filter(([l])=>!l.posted);
  return `<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:#eef2f9"><b>📤 Posted on Instagram/Facebook: ${p}/${t.total}</b>${n>p?` <span class="tag wr">${n-p} made, not posted</span>`:''}
${L.filter(l=>l.posted).slice(-3).map(l=>`<div class="mu">✅ ${new Date(l.posted.at).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})} · ${esc(l.posted.name||'')}${l.posted.link?` · <a href="${esc(l.posted.link)}" target="_blank" rel="noopener">see post</a>`:''}</div>`).join('')}
${canPost()?waiting.slice(0,4).map(([l,i])=>`<div class="row" style="margin-top:6px"><span class="mu" style="align-self:center">Made ${new Date(l.at).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}</span><input id="pl_${t.id}_${i}" placeholder="Post link (Instagram/Facebook)"><button class="g" onclick="markPosted('${t.id}',${i})">Mark posted</button></div>`).join(''):''}</div>`}
async function markPosted(id,i){const t=task(id);if(!t||!canPost())return;const link=(val('pl_'+id+'_'+i)||'').trim();
  if(link&&!/^https?:\/\//i.test(link))return say('The link must start with https://');
  const lg=(t.log||[]).map((l,k)=>k===i?Object.assign({},l,{posted:{at:Date.now(),by:me,name:owner?'Owner':myName(),link}}):l);
  await save('tasks',id,{log:lg},1);say('Marked as posted ✔');render()}
/* current month social tasks of each monthly order */
function socialRows(){const T=D.tasks.filter(t=>isSocial(t)&&vis(t)),by={};
  T.forEach(t=>{const k=t.orderId;if(!by[k]||(t.month||0)>(by[k][0].month||0))by[k]=T.filter(x=>x.orderId===k&&(x.month||0)===(t.month||0))});
  return Object.keys(by).map(k=>{const ts=by[k],o=D.orders.find(x=>x.id===k)||{};
    const tot=ts.reduce((a,t)=>a+t.total,0),made=ts.reduce((a,t)=>a+(t.count||0),0),post=ts.reduce((a,t)=>a+postedN(t),0),beh=ts.reduce((a,t)=>a+qSched(t).behind,0),last=Math.max(0,...ts.map(lastPost));
    const nx=ts.map(t=>qSched(t).next).filter(Boolean).sort()[0]||'',done=ts.every(t=>t.status==='done')&&post>=tot;
    const flags=[];if(beh)flags.push(['bad',beh+' behind schedule']);if(made>post)flags.push(['wr',(made-post)+' made but not posted']);if(!done&&made&&dago(last)!==null&&dago(last)>=3)flags.push(['bad','No post for '+dago(last)+' days']);if(!done&&!last&&made)flags.push(['bad','Nothing posted yet']);
    return {k,o,ts,tot,made,post,beh,last,nx,done,flags,name:o.client||(ts[0].code||'')+' · '+(ts[0].product||''),month:(ts[0].month||0)+1}}).filter(r=>!(r.o&&r.o.cancelled)).sort((a,b)=>b.flags.length-a.flags.length)}
function progMsg(o){const mo=(o.months||1)-1,ts=D.tasks.filter(t=>t.orderId===o.id&&(t.month||0)===mo&&t.kind==='quota');
  const lines=ts.map(t=>{const n=t.count||0,p=isSocial(t)?postedN(t):null;return `• ${t.label}: ${n}/${t.total} ready${p!==null?', '+p+' posted':''}, ${Math.max(0,t.total-n)} remaining`});
  const nx=ts.map(t=>qSched(t).next).filter(Boolean).sort()[0];
  return `Hello *${o.client}* 🙏\n\n📅 Your monthly plan update (month ${mo+1}) from VRN Digital Marketing:\n\n${lines.join('\n')}${nx?`\n\n⏭ Next post: ${dmy(nx)}`:''}\n\nPlease send any photos, offers or festival ideas you want us to post. Thank you! 🙌`}
function sentProg(id){save('orders',id,{progSent:today()},1)}
function socialTab(){const R=socialRows(),al=R.filter(r=>r.flags.length);
  let h=`<div class="card"><b>📱 Social media posting</b><div class="mu">Every monthly client: posts made, posted on Instagram/Facebook, and what is late. ${canPost()?'After posting, open the task and tap “Mark posted” with the post link.':''}</div></div>`;
  h+=`<div class="card"><b>⚠️ Needs attention (${al.length})</b>${al.length?al.map(r=>`<div style="margin-top:6px"><b>${esc(r.name)}</b> ${r.flags.map(f=>`<span class="tag ${f[0]}">${esc(f[1])}</span>`).join(' ')}</div>`).join(''):'<p class="mu">All clients are on schedule ✔</p>'}</div>`;
  h+=R.length?R.map(r=>{const pc=r.tot?Math.round(r.post*100/r.tot):0,o=r.o,stale=!o.progSent||o.progSent<addDays(-7);
    return `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(r.name)}</b><span class="tag ${r.done?'ok':r.flags.length?'bad':''}">Month ${r.month}</span></div>
<div class="mu">Made <b>${r.made}/${r.tot}</b> · Posted <b>${r.post}/${r.tot}</b>${r.last?' · Last post '+(dago(r.last)===0?'today':dago(r.last)+' days ago'):''}${r.nx?' · Next due '+dmy(r.nx):''}</div>
<div style="background:#e5e9f0;border-radius:99px;height:8px;margin:6px 0"><div style="width:${pc}%;background:var(--gr);height:8px;border-radius:99px"></div></div>
${r.ts.map(t=>`<div class="mu">• ${esc(t.label||t.title)}: ${t.count||0} made, ${postedN(t)} posted of ${t.total}</div>`).join('')}
${canSell()&&o.id&&o.phone?`<div class="row"><a class="wa" target="_blank" rel="noopener" href="${wa(o.phone,progMsg(o))}" onclick="sentProg('${o.id}')">Send progress to client</a>${stale?'<span class="tag wr" style="align-self:center">Not sent in 7 days</span>':`<span class="mu" style="align-self:center">Sent ${dmy(o.progSent)}</span>`}</div>`:''}</div>`}).join(''):'<p class="mu">No monthly plan clients yet.</p>';
  return h}
try{Object.assign(GU,{"Social posting":"સોશિયલ પોસ્ટિંગ","Mark posted":"પોસ્ટ થઈ ગઈ","Send progress to client":"ક્લાયન્ટને પ્રગતિ મોકલો"})}catch(e){}
