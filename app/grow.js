/* ===== AI Writer (proposal, report, client reply, follow-up) + Result Wall ===== */
D.results=D.results||[];
const AIW_FACTS=`VRN Digital Marketing, Surat. WhatsApp +91 83068 95861, vrndigitalmarketing.com, Instagram @vrndigitalmarketing. Founder Rahul Variya. 1000+ branding clients, 50+ digital marketing clients.
Monthly plans (ad budget separate, paid by client to Meta/Google; taxes extra; work starts after advance):
Starter ₹8,999/month: Instagram + Facebook management, 12 graphic posts, 4 reels, WhatsApp catalogue setup, captions + hashtags, monthly report.
Growth ₹14,999/month (most popular): everything in Starter + Meta Ads management, Google My Business setup, WhatsApp marketing, weekly call support, lead reports.
Branding + Marketing ₹21,999/month: everything in Growth + complete branding kit, 1 landing page, priority support.
One-time: Logo ₹1,499; Logo + stationery combo ₹1,999; Business post ₹499; Festival post package ₹1,999; Google My Business setup ₹1,499; Meta Ads setup ₹1,999; Landing page ₹4,999; Reel edit ₹599. SEO: Google Business Profile Setup ₹2,999 one-time (audit, profile setup/verification, photos, services, description, review QR); Local SEO Basic ₹4,999/month (4 Google profile posts, review replies, 2 free listings, monthly SEO report; minimum 3 months); Local SEO + Website ₹8,999/month (Basic + website SEO titles/sitemap/Search Console, 2 SEO blogs, monthly Search Console report). No guarantee of #1 rank; results usually show in 2–3 months.`;
let aiwK='reply',aiwOut='',aiwBusy=false;
const AIW={
  proposal:{t:'📄 Proposal',who:['owner','sales'],f:[['Client name','an'],['Business type and city','ab'],['What the client needs','aneed','ta'],['Plan to offer','aplan','sel',['Starter ₹8,999','Growth ₹14,999','Branding + Marketing ₹21,999','One-time work (write below)']]],
    p:v=>`Write a short, professional WhatsApp proposal from VRN Digital Marketing to ${v.an} (${v.ab}). Client needs: ${v.aneed}. Offer this: ${v.aplan}. Use only the exact prices and inclusions below; never invent a discount. Structure: greeting, 1 line about their business goal, what we will do (bullets), price, next step (advance payment and start date), contact. Under 170 words.\n\n${AIW_FACTS}`},
  report:{t:'📊 Monthly report',who:['owner','dm'],f:[['Client name','an'],['Month','amon'],['Numbers (reach, followers, posts, enquiries, ad spend, leads…)','anum','ta'],['Good things / problems / next month plan','anote','ta']],
    p:v=>`Write a clear monthly social media report message for our client ${v.an} for ${v.amon}, from VRN Digital Marketing. Use ONLY these numbers, do not invent any: ${v.anum}. Notes: ${v.anote}. Format for WhatsApp: short greeting, "This month's results" with bullets and emojis, what worked, what we will improve next month, thank you line. Under 180 words.`},
  reply:{t:'💬 Client reply',who:['owner','sales','dm','service'],f:[['Client’s message (paste)','amsg','ta'],['What you want to say / facts','afact','ta'],['Tone','atone','sel',['Polite and helpful','Sorry – we made a delay','Firm but polite (scope / extra work)','Payment reminder','Thank you']]],
    p:v=>`Write a WhatsApp reply from VRN Digital Marketing to this client message: "${v.amsg}". What we want to say: ${v.afact}. Tone: ${v.atone}. Be short (under 90 words), respectful, clear next step. Do not promise anything that is not in the facts.`},
  followup:{t:'📞 Lead follow-up',who:['owner','sales'],f:[['Lead name and business','an'],['What happened last time','alast','ta'],['Follow-up number','afn','sel',['1st follow-up','2nd follow-up','Last follow-up']]],
    p:v=>`Write a short WhatsApp follow-up message from VRN Digital Marketing to ${v.an}. Last time: ${v.alast}. This is the ${v.afn}. Friendly, not pushy, give one useful reason to reply (for example a free Marketing Score at vrndigitalmarketing.com/score or a free sample post). Under 70 words.`}};
function aiwTab(){const ks=Object.keys(AIW).filter(k=>AIW[k].who.includes(role));if(!ks.includes(aiwK))aiwK=ks[0];const a=AIW[aiwK];
  let h=`<div class="card"><b>✍️ AI Writer</b><div class="mu">Fill 2–3 lines and VRN AI writes the message for you. Always read it once before sending.</div><div class="row" style="flex-wrap:wrap">${ks.map(k=>`<button class="${k===aiwK?'':'g'}" onclick="aiwK='${k}';aiwOut='';render()">${AIW[k].t}</button>`).join('')}</div></div>`;
  h+=`<div class="card"><b>${a.t}</b>${a.f.map(f=>`<label class="mu" style="display:block;margin-top:10px">${f[0]}</label>${f[2]==='ta'?`<textarea id="${f[1]}" rows="3"></textarea>`:f[2]==='sel'?`<select id="${f[1]}">${f[3].map(o=>`<option>${o}</option>`).join('')}</select>`:`<input id="${f[1]}">`}`).join('')}
<label class="mu" style="display:block;margin-top:10px">Language</label><select id="alang"><option>English</option><option>Gujarati</option><option>Hinglish</option><option>Hindi</option></select>
<button class="big" onclick="aiwGo()" ${aiwBusy?'disabled':''}>${aiwBusy?'Writing…':'✨ Write with VRN AI'}</button></div>`;
  if(aiwOut)h+=`<div class="card hl"><b>Ready message</b><textarea id="aiwo" rows="10" style="width:100%;margin-top:8px">${esc(aiwOut)}</textarea><div class="row"><button onclick="aiwCopy()">📋 Copy</button><a class="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(aiwOut)}">Send on WhatsApp</a><button class="g" onclick="aiwGo()">↻ Write again</button></div></div>`;
  return h}
async function aiwGo(){const a=AIW[aiwK],v={};a.f.forEach(f=>v[f[1]]=(val(f[1])||'').trim()||'-');const lg=val('alang')||'English';
  if(a.f.filter(f=>f[2]!=='sel').every(f=>v[f[1]]==='-'))return say('Fill at least one box');
  aiwBusy=true;render();
  try{aiwOut=(await VRN.ask(a.p(v)+`\n\nWrite it in ${lg}${lg==='Gujarati'?' (Gujarati script)':lg==='Hindi'?' (Devanagari script)':''}. Return only the message text, no notes.`)).trim()}catch(e){say(e.message||'VRN AI error')}
  aiwBusy=false;render();setTimeout(()=>{const o=$('aiwo');if(o)o.scrollIntoView({block:'center',behavior:'smooth'})},50)}
function aiwCopy(){const t=($('aiwo')||{}).value||aiwOut;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say('Copied ✔'),()=>say('Select the text and copy'))}

/* Result Wall – owner adds real client results; ticked ones show on the website */
function resTab(){if(!owner)return '<p class="mu">Only the owner can manage the Result Wall.</p>';const R=D.results.slice().sort((a,b)=>(b.at||0)-(a.at||0));
  let h=`<div class="card"><b>🏆 Result Wall (website)</b><div class="mu">Add real results of your clients. Results with “Show on website” ticked appear on vrndigitalmarketing.com automatically. Only add numbers that are true and that the client has agreed to share.</div></div>
<div class="card"><b>+ Add a result</b><div class="row"><input id="rs_b" placeholder="Business name *"><input id="rs_t" placeholder="Business type (e.g. Salon)"></div><div class="row"><input id="rs_c" placeholder="City"><input id="rs_m" type="number" placeholder="In how many months"></div>
<div class="row"><input id="rs_w" placeholder="What we did (e.g. 12 posts + Meta ads)"></div>
<div class="row"><input id="rs_l1" placeholder="Result 1 (e.g. Instagram followers)"><input id="rs_b1" placeholder="Before"><input id="rs_a1" placeholder="After"></div>
<div class="row"><input id="rs_l2" placeholder="Result 2 (e.g. Enquiries per month)"><input id="rs_b2" placeholder="Before"><input id="rs_a2" placeholder="After"></div>
<div class="row"><input id="rs_q" placeholder="Client’s words (optional, only what they really said)"></div><div class="row"><input id="rs_i" placeholder="Photo link (optional, https://…)"></div>
<div class="row"><label class="mu"><input type="checkbox" id="rs_ok"> The client agreed to show this on our website</label></div><div class="row"><button onclick="resAdd()">Save result</button></div></div>`;
  h+=R.length?R.map(r=>`<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(r.biz)}</b><span class="tag ${r.show?'ok':''}">${r.show?'On website':'Hidden'}</span></div><div class="mu">${esc([r.type,r.city].filter(Boolean).join(' · '))}${r.months?' · '+r.months+' month(s)':''}</div>${r.what?`<div class="mu">${esc(r.what)}</div>`:''}
${[[r.l1,r.b1,r.a1],[r.l2,r.b2,r.a2]].filter(x=>x[0]).map(x=>`<div class="li"><span>${esc(x[0])}</span><b class="ok">${esc(x[1]||0)} → ${esc(x[2]||'')}</b></div>`).join('')}${r.quote?`<div class="mu"><i>“${esc(r.quote)}”</i></div>`:''}
<div class="row"><button class="g" onclick="save('results','${r.id}',{show:${!r.show}},1)">${r.show?'Hide from website':'Show on website'}</button><button class="del" onclick="if(confirm('Delete this result?'))db.collection('results').doc('${r.id}').delete()">Delete</button></div></div>`).join(''):'<p class="mu">No results added yet.</p>';
  return h}
function resAdd(){const b=val('rs_b').trim(),i=val('rs_i').trim();if(!b)return say('Write the business name');if(!val('rs_l1').trim()||!val('rs_a1').trim())return say('Add at least Result 1 with the “after” number');
  if(i&&!/^https:\/\//i.test(i))return say('Photo link must start with https://');const ok=!!($('rs_ok')||{}).checked;
  save('results',uid(),{biz:b,type:val('rs_t').trim(),city:val('rs_c').trim(),months:val('rs_m').trim(),what:val('rs_w').trim(),l1:val('rs_l1').trim(),b1:val('rs_b1').trim(),a1:val('rs_a1').trim(),l2:val('rs_l2').trim(),b2:val('rs_b2').trim(),a2:val('rs_a2').trim(),quote:val('rs_q').trim(),img:i,show:ok,at:Date.now()});
  ['rs_b','rs_t','rs_c','rs_m','rs_w','rs_l1','rs_b1','rs_a1','rs_l2','rs_b2','rs_a2','rs_q','rs_i'].forEach(k=>{if($(k))$(k).value=''});say(ok?'Saved – it will show on the website ✔':'Saved (hidden until the client agrees)')}
IC.i='<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>';IC.s='<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
try{QT.i=['AI Writer','#EAF0FB','#1C397F'];QT.s=['Result Wall','#FFF3E0','#C27803'];QR.owner=['o','m','e','p','u','s','i'];QR.dm=['m','j','u','b','w','i','n'];QR.sales=['m','j','l','o','y','f','i'];QR.service=['m','j','t','a','n','v','i']}catch(e){}
