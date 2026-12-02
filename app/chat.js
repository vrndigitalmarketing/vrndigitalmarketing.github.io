/* ===== Team chat: one group for owner, sales and service ===== */
D.chat=D.chat||[];
const CHAT_KEY='vrn_chat_seen';
const chatSeen=()=>{try{return +localStorage.getItem(CHAT_KEY)||0}catch(e){return 0}};
const chatNew=()=>{const s=chatSeen();return D.chat.filter(m=>m.at>s&&m.by!==me).length};
const chatRole=id=>{if(owner&&id===me)return 'Owner';const s=D.staff.find(x=>x.id===id);if(!s)return 'Owner';return s.role==='sales'?'Sales':s.role==='dm'?'Digital Marketing':'Graphic Design'};
function chatTab(){
  const L=D.chat.filter(m=>m.text||m.img).sort((a,b)=>a.at-b.at).slice(-200);
  try{localStorage.setItem(CHAT_KEY,String(Date.now()))}catch(e){}
  setTimeout(()=>{const b=$('chatbox');if(b)b.scrollTop=b.scrollHeight},30);
  let day='';
  const rows=L.map(m=>{const d=new Date(m.at),ds=d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}),mine=m.by===me;
    const sep=ds!==day?(day=ds,`<div class="mu" style="text-align:center;margin:10px 0 4px;font-size:12px">${ds}</div>`):'';
    return sep+`<div style="display:flex;justify-content:${mine?'flex-end':'flex-start'};margin:4px 0"><div style="max-width:82%;padding:8px 11px;border-radius:14px;${mine?'background:#1C397F;color:#fff;border-bottom-right-radius:4px':'background:#eef2f9;color:#1b2b55;border-bottom-left-radius:4px'}">
${mine?'':`<div style="font-size:12px;font-weight:700;color:#2C8542">${esc(m.byName||'')}${m.byName==='Owner'?'':` <span style="font-weight:500;color:#5a6785">· ${esc(chatRole(m.by))}</span>`}</div>`}
${m.img?`<a href="${esc(m.img)}" target="_blank" rel="noopener"><img src="${esc(m.img)}" style="max-width:100%;max-height:260px;border-radius:10px;margin:4px 0;display:block"></a>`:''}
${m.text?`<div style="white-space:pre-wrap;word-break:break-word;font-size:14px;line-height:1.45">${esc(m.text)}</div>`:''}
<div style="font-size:11px;opacity:.7;text-align:right;margin-top:2px">${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}${(mine||owner)?` · <a href="#" onclick="chatDel('${m.id}');return false" style="color:inherit">delete</a>`:''}</div></div></div>`}).join('');
  return `<div class="card"><b>💬 Team chat</b><div class="mu">Owner, sales and service team in one group. Do not share client phone numbers, payment details or passwords here.</div></div>
<div class="card" style="padding:8px"><div id="chatbox" style="height:min(60vh,520px);overflow:auto;padding:4px 6px">${rows||'<p class="mu" style="text-align:center;margin-top:40px">No messages yet. Say hello to the team 👋</p>'}</div>
<div style="display:flex;gap:6px;align-items:flex-end;margin-top:8px"><textarea id="chatin" rows="2" placeholder="Write a message…" style="flex:1;min-width:0;resize:vertical" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();chatSend()}"></textarea>
<label class="btn s" style="flex:0 0 auto;width:auto;padding:10px 12px;margin:0" title="Photo">📷<input type="file" id="chatimg" accept="image/*" style="display:none" onchange="chatSend()"></label><button style="flex:0 0 auto;width:auto;margin:0;padding:10px 16px" onclick="chatSend()">Send</button></div></div>`}
async function chatSend(){const t=($('chatin')||{}).value||'',f=$('chatimg')&&$('chatimg').files[0];if(!t.trim()&&!f)return;
  let img='';if(f){if(!assets)return say('Photo upload is not available');try{say('Uploading photo…');const u=await assets.upload(f);img=u.url||''}catch(e){return say('Photo upload failed')}}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  await save('chat',id,{text:t.trim().slice(0,2000),img,by:me,byName:owner?'Owner':myName(),at:Date.now()});
  if($('chatin'))$('chatin').value='';if($('chatimg'))$('chatimg').value='';render()}
function chatDel(id){const m=D.chat.find(x=>x.id===id);if(!m||!(owner||m.by===me))return;try{const r=db.collection('chat').doc(id).delete();r&&r.catch&&r.catch(()=>{})}catch(e){}render()}
