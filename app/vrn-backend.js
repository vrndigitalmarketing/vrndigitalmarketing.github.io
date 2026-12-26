/* VRN backend: Supabase-powered replacement for the db / user / assets / downloads capabilities */
const VRN=(()=>{
const URL_='https://ejnumnurgwfwdysanakt.supabase.co',KEY='sb_publishable_nwl7X4c8ChAQUXD9rjhv-Q_gPIBAu_E',OWNER='vrninfo7@gmail.com';
const sb=supabase.createClient(URL_,KEY,{auth:{persistSession:true,autoRefreshToken:true}});
let uidv=null,emailv='',isOwn=false;
const cache=new Map();/* path -> data (null = deleted) */
let last='1970-01-01T00:00:00Z',subs=[],polling=null,fetching=null,again=false;
const parent=p=>p.split('/').slice(0,-1).join('/');
const docSnap=p=>{const d=cache.get(p);return{exists:d!=null,id:p.split('/').pop(),data:()=>d}};
const colSnap=c=>{const docs=[];cache.forEach((d,p)=>{if(d!=null&&parent(p)===c)docs.push({id:p.split('/').pop(),data:()=>d})});return{docs,size:docs.length,empty:!docs.length}};
function notify(paths){subs.forEach(s=>{if(paths&&!paths.some(p=>s.doc?p===s.path:parent(p)===s.path))return;try{s.cb(s.doc?docSnap(s.path):colSnap(s.path))}catch(e){console.error(e)}})}
async function pull(){if(fetching){again=true;return fetching}
 fetching=(async()=>{const ch=[];for(let k=0;k<50;k++){const{data,error}=await sb.from('docs').select('path,data,deleted,updated_at').gt('updated_at',last).order('updated_at',{ascending:true}).limit(500);if(error){console.warn(error);break}
  data.forEach(r=>{cache.set(r.path,r.deleted?null:r.data);ch.push(r.path);if(r.updated_at>last)last=r.updated_at});if(data.length<500)break}
  if(ch.length)notify(ch)})();
 try{await fetching}finally{fetching=null;if(again){again=false;pull()}}}
/* images as data URLs go to Storage, the doc keeps the link */
async function slim(o){if(!o||typeof o!=='object')return o;const out=Array.isArray(o)?[]:{};for(const k of Object.keys(o)){const v=o[k];
 if(typeof v==='string'&&v.startsWith('data:image/')&&v.length>3000){try{const b=await (await fetch(v)).blob();out[k]=await put(b,(k||'img')+'.'+(b.type.split('/')[1]||'jpg'))}catch(e){out[k]=v}}
 else if(v&&typeof v==='object')out[k]=await slim(v);else out[k]=v}return out}
async function put(blob,name){const safe=String(name||'file').replace(/[^\w.\-]+/g,'_').slice(-80);const path=uidv+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+'_'+safe;
 const{error}=await sb.storage.from('vrn').upload(path,blob,{contentType:blob.type||'application/octet-stream',upsert:false});if(error)throw error;return sb.storage.from('vrn').getPublicUrl(path).data.publicUrl}
function ref(path){const p=path.replace(/^\/+|\/+$/g,'');const seg=p.split('/');
 if(seg.length%2===0){/* document */return{
  id:seg[seg.length-1],path:p,
  collection:n=>ref(p+'/'+n),
  async set(o){o=await slim(o);cache.set(p,o);notify([p]);const{error}=await sb.from('docs').upsert({path:p,col:parent(p),id:seg[seg.length-1],data:o,deleted:false});if(error){pull();throw error}},
  async update(o){o=await slim(o);const cur=cache.get(p)||{};cache.set(p,Object.assign({},cur,o));notify([p]);const{error}=await sb.rpc('merge_doc',{p_path:p,p_col:parent(p),p_id:seg[seg.length-1],p_patch:o});if(error){pull();throw error}},
  async delete(){cache.set(p,null);notify([p]);const{error}=await sb.from('docs').upsert({path:p,col:parent(p),id:seg[seg.length-1],data:null,deleted:true});if(error){pull();throw error}},
  async get(){await pull();return docSnap(p)},
  onSnapshot(cb,err){const s={doc:true,path:p,cb};subs.push(s);setTimeout(()=>{try{cb(docSnap(p))}catch(e){}},0);return()=>{subs=subs.filter(x=>x!==s)}}}}
 return{/* collection */path:p,
  doc:id=>ref(p+'/'+(id||Date.now().toString(36)+Math.random().toString(36).slice(2,8))),
  async get(){await pull();return colSnap(p)},
  onSnapshot(cb,err){const s={doc:false,path:p,cb};subs.push(s);setTimeout(()=>{try{cb(colSnap(p))}catch(e){}},0);return()=>{subs=subs.filter(x=>x!==s)}}}}
const db={collection:c=>ref(c),doc:p=>ref(p)};
const assets={async upload(file){const url=await put(file,file.name);return{id:'',url}}};
const dl={async save({filename,data}){const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename||'file';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
function live(){try{sb.channel('docs-live').on('postgres_changes',{event:'*',schema:'public',table:'docs'},()=>pull()).subscribe()}catch(e){}
 clearInterval(polling);polling=setInterval(()=>{if(!document.hidden)pull()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()})}
/* ---------- sign-in screen ---------- */
const css=`.vauth{min-height:100vh;display:grid;place-items:center;padding:24px;background:linear-gradient(160deg,#F2F4F8,#E8EDF8)}.vbox{width:min(400px,100%);background:#fff;border-radius:20px;padding:28px 24px;box-shadow:0 20px 50px rgba(28,57,127,.12);font:14.5px/1.55 Poppins,system-ui,sans-serif;color:#23263A}.vbox img{height:56px;display:block;margin:0 auto 10px}.vbox h1{font-size:20px;text-align:center;color:#1C397F;margin:4px 0 2px}.vbox p.s{text-align:center;color:#677089;margin:0 0 18px;font-size:13px}.vbox label{display:block;font-size:13px;font-weight:600;margin:12px 0 6px}.vbox input{width:100%;box-sizing:border-box;border:1px solid #DBE1EA;border-radius:12px;padding:12px 14px;font:inherit;font-size:16px}.vbox button.m{width:100%;margin-top:18px;border:0;border-radius:12px;background:#1C397F;color:#fff;font:600 15px Poppins,sans-serif;padding:14px;cursor:pointer}.vbox button.l{background:none;border:0;color:#1C397F;font:600 13px Poppins,sans-serif;margin-top:14px;cursor:pointer;width:100%}.vbox .er{color:#B42F27;font-size:13px;margin-top:10px;text-align:center}.vbox .ok{background:#E6F3EA;color:#1f6b33;border-radius:12px;padding:12px;font-size:13.5px;margin-top:12px;text-align:center}
.vmenu{position:fixed;right:14px;bottom:86px;z-index:8;width:48px;height:48px;border-radius:50%;border:0;background:#1C397F;color:#fff;box-shadow:0 8px 20px rgba(28,57,127,.3);font-size:20px;cursor:pointer}@media(min-width:900px){.vmenu{bottom:20px}}.vsheet{position:fixed;inset:0;z-index:20;background:rgba(10,20,46,.45);display:grid;place-items:end center}.vsheet>div{background:#fff;width:min(520px,100%);max-height:85vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px;font:14.5px/1.5 Poppins,system-ui,sans-serif}@media(min-width:700px){.vsheet{place-items:center}.vsheet>div{border-radius:20px}}.vsheet h3{margin:0 0 4px;color:#1C397F}.vsheet .row{display:flex;align-items:center;gap:8px;border:1px solid #E2E6EE;border-radius:12px;padding:10px 12px;margin:8px 0}.vsheet .row span{flex:1;overflow:hidden;text-overflow:ellipsis}.vsheet button{width:auto;min-height:0;margin:0;color:#1C397F;border:1px solid #DBE1EA;background:#fff;border-radius:10px;padding:8px 12px;font:600 13px Poppins,sans-serif;cursor:pointer}.vsheet button.p{background:#1C397F;color:#fff!important;border-color:#1C397F}.vsheet button.g{background:#2C8542;color:#fff!important;border-color:#2C8542}.vsheet .mu{color:#677089;font-size:13px}.vdot{position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#E0482F;border:2px solid #fff}`;
function style(){if(document.getElementById('vcss'))return;const s=document.createElement('style');s.id='vcss';s.textContent=css;document.head.appendChild(s)}
const logo=()=>typeof LOGO!=='undefined'?LOGO:'';
function screen(html){style();const a=document.getElementById('app');document.querySelector('.shell')&&(document.querySelector('.shell').style.display='none');let w=document.getElementById('vauth');if(!w){w=document.createElement('div');w.id='vauth';document.body.prepend(w)}w.innerHTML=`<div class="vauth"><div class="vbox"><img src="${logo()}" alt="VRN Digital Marketing"><h1>VRN WORK APP</h1>${html}</div></div>`;return w}
function hideScreen(){const w=document.getElementById('vauth');if(w)w.remove();const s=document.querySelector('.shell');if(s)s.style.display=''}
function loginForm(mode,msg){const up=mode==='up';const w=screen(`<p class="s">${up?'Create your employee login':'Sign in to continue'}</p>
 <form id="vf"><label>Email</label><input id="ve" type="email" autocomplete="email" required><label>Password</label><input id="vp" type="password" autocomplete="${up?'new-password':'current-password'}" minlength="6" required>
 ${up?'<label>Confirm password</label><input id="vp2" type="password" autocomplete="new-password" minlength="6" required>':''}
 <button class="m" type="submit">${up?'Create login':'Sign in'}</button><div class="er" id="ver">${msg||''}</div></form>
 <button class="l" id="vsw">${up?'Already have a login? Sign in':'New employee? Create your login'}</button>`);
 w.querySelector('#vsw').onclick=()=>loginForm(up?'in':'up');
 w.querySelector('#vf').onsubmit=async e=>{e.preventDefault();const em=w.querySelector('#ve').value.trim().toLowerCase(),pw=w.querySelector('#vp').value,er=w.querySelector('#ver'),bt=w.querySelector('button.m');er.textContent='';
  if(up&&pw!==w.querySelector('#vp2').value){er.textContent='Passwords do not match';return}bt.disabled=true;bt.textContent='Please wait…';
  const r=up?await sb.auth.signUp({email:em,password:pw}):await sb.auth.signInWithPassword({email:em,password:pw});
  bt.disabled=false;bt.textContent=up?'Create login':'Sign in';
  if(r.error){er.textContent=/Invalid login/i.test(r.error.message)?'Wrong email or password':/registered/i.test(r.error.message)?'This email already has a login. Please sign in.':/confirm/i.test(r.error.message)?'Email not confirmed yet. Please ask the owner.':r.error.message;return}
  if(up&&!r.data.session){er.textContent='Login created. Please sign in.';loginForm('in','Login created. Please sign in.');return}
  start()}}
async function waitScreen(){const w=screen(`<div class="ok">Your login <b>${emailv}</b> is created ✔<br>The owner needs to approve it before you can open the app.</div><button class="m" id="vre">Check again</button><button class="l" id="vlo">Sign out</button>`);
 w.querySelector('#vre').onclick=()=>start();w.querySelector('#vlo').onclick=logout}
async function logout(){await sb.auth.signOut();location.reload()}
/* ---------- owner menu: approvals, team logins, backup ---------- */
let pendN=0;
async function ownerMenu(){const{data}=await sb.from('members').select('*').order('created_at',{ascending:false});const ms=(data||[]).filter(m=>m.email!==OWNER);
 const pend=ms.filter(m=>!m.approved),ok=ms.filter(m=>m.approved);const d=document.createElement('div');d.className='vsheet';d.onclick=e=>{if(e.target===d)d.remove()};
 d.innerHTML=`<div><h3>Team logins</h3><p class="mu">New employees create a login on the sign-in page. Approve only people you know.</p>
 <b>Waiting for approval (${pend.length})</b>${pend.map(m=>`<div class="row"><span>${m.email}</span><button class="g" data-ap="${m.uid}">Approve</button><button data-rm="${m.uid}">Reject</button></div>`).join('')||'<p class="mu">No one is waiting.</p>'}
 <b>Approved (${ok.length})</b>${ok.map(m=>`<div class="row"><span>${m.email}</span><button data-off="${m.uid}">Remove access</button></div>`).join('')||'<p class="mu">No approved employees yet.</p>'}
 <hr style="border:0;border-top:1px solid #E2E6EE;margin:16px 0"><h3>Client Portal</h3><p class="mu">Give a client login access to vrndigitalmarketing.com/portal. They see only their own posts, reports and pending payment.</p><button class="p" id="vcp">🔐 Client access</button>
 <hr style="border:0;border-top:1px solid #E2E6EE;margin:16px 0"><h3>Backup</h3><p class="mu">Download all app data as one file. Keep it safe on your phone or Google Drive. Do this once a month.</p><button class="p" id="vbk">Download backup</button>
 <hr style="border:0;border-top:1px solid #E2E6EE;margin:16px 0"><p class="mu">Signed in as ${emailv}</p><button class="p" id="vpw">🔑 Change my password</button> <button id="vlo2">Sign out</button> <button id="vcl">Close</button></div>`;
 document.body.appendChild(d);
 d.querySelectorAll('[data-ap]').forEach(b=>b.onclick=async()=>{await sb.from('members').update({approved:true}).eq('uid',b.dataset.ap);d.remove();ownerMenu();checkPend()});
 d.querySelectorAll('[data-off]').forEach(b=>b.onclick=async()=>{if(b.dataset.c){await sb.from('members').update({approved:false}).eq('uid',b.dataset.off);d.remove();ownerMenu()}else{b.dataset.c=1;b.textContent='Tap again to remove'}});
 d.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{await sb.from('members').delete().eq('uid',b.dataset.rm);d.remove();ownerMenu();checkPend()});
 d.querySelector('#vbk').onclick=backup;d.querySelector('#vcp').onclick=()=>{d.remove();portalSheet()};d.querySelector('#vpw').onclick=()=>{d.remove();pwSheet()};d.querySelector('#vlo2').onclick=logout;d.querySelector('#vcl').onclick=()=>d.remove()}
function pwSheet(){const d=document.createElement('div');d.className='vsheet';d.onclick=e=>{if(e.target===d)d.remove()};
 d.innerHTML=`<div><h3>Change password</h3><p class="mu">Login: ${emailv}</p><input id="vn1" type="password" placeholder="New password (at least 8 characters)" autocomplete="new-password" style="width:100%;box-sizing:border-box;padding:12px;margin:6px 0;border:1px solid #d5dbe8;border-radius:10px;font-size:16px"><input id="vn2" type="password" placeholder="New password again" autocomplete="new-password" style="width:100%;box-sizing:border-box;padding:12px;margin:6px 0;border:1px solid #d5dbe8;border-radius:10px;font-size:16px"><div class="er" id="vpe" style="color:#c62828;min-height:18px"></div><button class="p" id="vps">Save new password</button> <button id="vpc">Cancel</button></div>`;
 document.body.appendChild(d);d.querySelector('#vpc').onclick=()=>d.remove();
 d.querySelector('#vps').onclick=async()=>{const a=d.querySelector('#vn1').value,b=d.querySelector('#vn2').value,e=d.querySelector('#vpe');
  if(a.length<8){e.textContent='Use at least 8 characters';return}if(a!==b){e.textContent='The two passwords do not match';return}
  const btn=d.querySelector('#vps');btn.disabled=true;btn.textContent='Saving…';const r=await sb.auth.updateUser({password:a});btn.disabled=false;btn.textContent='Save new password';
  if(r.error){e.textContent=/same/i.test(r.error.message)?'New password must be different from the old one':r.error.message;return}
  d.querySelector('div').innerHTML='<h3>Password changed ✔</h3><p class="mu">Use the new password next time you sign in, in the Work app and in VRN AI.</p><button class="p" onclick="this.closest(\'.vsheet\').remove()">OK</button>'}}
async function backup(){await pull();const all={};cache.forEach((v,p)=>{if(v!=null)all[p]=v});const blob=new Blob([JSON.stringify({app:'VRN WORK APP',exported:new Date().toISOString(),docs:all},null,1)],{type:'application/json'});dl.save({filename:'VRN-backup-'+new Date().toISOString().slice(0,10)+'.json',data:blob})}
async function checkPend(){if(!isOwn)return;const{data}=await sb.from('members').select('uid,email').eq('approved',false);pendN=(data||[]).filter(m=>m.email!==OWNER).length;const b=document.getElementById('vmb');if(b)b.innerHTML='👥'+(pendN?'<span class="vdot"></span>':'')}
function menuBtn(){style();const b=document.createElement('button');b.className='vmenu';b.id='vmb';b.setAttribute('aria-label',isOwn?'Team logins and backup':'Account');b.innerHTML=isOwn?'👥':'⎋';b.onclick=()=>isOwn?ownerMenu():(confirmOut());document.body.appendChild(b);if(isOwn){checkPend();setInterval(checkPend,60000)}}
function confirmOut(){const d=document.createElement('div');d.className='vsheet';d.onclick=e=>{if(e.target===d)d.remove()};d.innerHTML=`<div><h3>Account</h3><p class="mu">Signed in as ${emailv}</p><button class="p" id="vlo3">Sign out</button> <button id="vcl3">Close</button></div>`;document.body.appendChild(d);d.querySelector('#vlo3').onclick=logout;d.querySelector('#vcl3').onclick=()=>d.remove()}

/* ---------- Client Portal access (owner only) ---------- */
const pesc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function portalSheet(edit){await pull();const{data,error}=await sb.from('portal_access').select('*').order('created_at',{ascending:false});const fbq=await sb.from('portal_feedback').select('*').order('at',{ascending:false}).limit(30);const FB=fbq.error?[]:(fbq.data||[]);
 const d=document.createElement('div');d.className='vsheet';d.onclick=e=>{if(e.target===d)d.remove()};
 if(error){d.innerHTML=`<div><h3>Client Portal</h3><p class="mu">The portal is not set up in the database yet. Run the Client Portal SQL in Supabase first.</p><button id="vx">Close</button></div>`;document.body.appendChild(d);d.querySelector('#vx').onclick=()=>d.remove();return}
 const ords=[],dms=[];cache.forEach((v,p)=>{if(v==null)return;const c=parent(p),id=p.split('/').pop();if((c==='orders'||c==='jobs')&&!ords.some(o=>o.id===id))ords.push({id,t:(v.client||'')+' · '+(v.product||'')+(v.business?' ('+v.business+')':'')});if(c==='dm')dms.push({id,t:v.name||id})});
 ords.sort((a,b)=>a.t.localeCompare(b.t));dms.sort((a,b)=>a.t.localeCompare(b.t));
 const rows=data||[],e=edit?rows.find(r=>r.email===edit):null,on=(arr,id)=>e&&(arr||[]).includes(id)?'checked':'';
 const inp='width:100%;box-sizing:border-box;padding:11px;margin:4px 0;border:1px solid #d5dbe8;border-radius:10px;font-size:16px';
 const box='max-height:180px;overflow:auto;border:1px solid #E2E6EE;border-radius:10px;padding:6px 10px;margin:4px 0 10px';
 d.innerHTML=`<div><h3>Client Portal access</h3><p class="mu">Link: <b>vrndigitalmarketing.com/portal</b> — client logs in with email code. Weekly reports show after “Send to client”; monthly reports after you approve.</p>
 ${rows.map(r=>`<div class="row"><span><b>${pesc(r.name)}</b><br><small class="mu">${pesc(r.email)} · ${r.order_ids.length} order(s)${r.active?'':' · OFF'}</small></span><button data-ed="${pesc(r.email)}">Edit</button><button data-tg="${pesc(r.email)}">${r.active?'Turn off':'Turn on'}</button></div>`).join('')||'<p class="mu">No client has access yet.</p>'}
 ${FB.length?`<hr style="border:0;border-top:1px solid #E2E6EE;margin:14px 0"><b>Client replies on posts</b>${FB.map(f=>`<div class="row"><span><b style="color:${f.status==='approved'?'#2C8542':'#B4561E'}">${f.status==='approved'?'✔ Approved':'✎ Change asked'}</b> · ${pesc((rows.find(r=>r.email===f.email)||{}).name||f.email)}<br><small class="mu">${pesc(f.title||'')}${f.note?' — '+pesc(f.note):''} · ${new Date(f.at).toLocaleDateString('en-IN')}</small></span></div>`).join('')}`:''}
 <hr style="border:0;border-top:1px solid #E2E6EE;margin:14px 0"><b>${e?'Edit access':'Give access to a client'}</b>
 <input id="pn" placeholder="Client name" style="${inp}" value="${pesc(e?e.name:'')}"><input id="pe" type="email" placeholder="Client email" style="${inp}" value="${pesc(e?e.email:'')}" ${e?'readonly':''}>
 <p class="mu" style="margin:8px 0 0">Orders this client can see (payments, work, posts):</p><div style="${box}">${ords.map(o=>`<label style="display:flex;gap:8px;align-items:center;font-size:13.5px;margin:6px 0"><input type="checkbox" class="po" value="${pesc(o.id)}" ${on(e&&e.order_ids,o.id)} style="width:auto">${pesc(o.t)}</label>`).join('')||'<p class="mu">No orders yet.</p>'}</div>
 <p class="mu" style="margin:0">Digital marketing client card (for reports):</p><div style="${box}">${dms.map(o=>`<label style="display:flex;gap:8px;align-items:center;font-size:13.5px;margin:6px 0"><input type="checkbox" class="pd" value="${pesc(o.id)}" ${on(e&&e.dm_ids,o.id)} style="width:auto">${pesc(o.t)}</label>`).join('')||'<p class="mu">No digital marketing clients yet.</p>'}</div>
 <div class="er" id="per" style="color:#c62828;min-height:18px"></div><button class="p" id="psv">${e?'Save changes':'Give access'}</button> ${e?'<button id="pdl">Remove</button> ':''}<button id="pcl">Close</button></div>`;
 document.body.appendChild(d);const q=s=>d.querySelector(s);q('#pcl').onclick=()=>d.remove();
 d.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{d.remove();portalSheet(b.dataset.ed)});
 d.querySelectorAll('[data-tg]').forEach(b=>b.onclick=async()=>{const r=rows.find(x=>x.email===b.dataset.tg);await sb.from('portal_access').update({active:!r.active}).eq('email',r.email);d.remove();portalSheet()});
 if(e)q('#pdl').onclick=async()=>{if(!q('#pdl').dataset.c){q('#pdl').dataset.c=1;q('#pdl').textContent='Tap again to remove';return}await sb.from('portal_access').delete().eq('email',e.email);d.remove();portalSheet()};
 q('#psv').onclick=async()=>{const name=q('#pn').value.trim(),em=q('#pe').value.trim().toLowerCase(),er=q('#per');
  if(!name)return er.textContent='Enter the client name';if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return er.textContent='Enter a correct email';if(em===OWNER)return er.textContent='This is the owner email';
  const o=[...d.querySelectorAll('.po:checked')].map(x=>x.value),m=[...d.querySelectorAll('.pd:checked')].map(x=>x.value);
  const r=await sb.from('portal_access').upsert({email:em,name,order_ids:o,dm_ids:m,active:e?e.active:true});if(r.error)return er.textContent=r.error.message;
  d.remove();portalSheet()}}
/* ---------- start ---------- */
let ready=null,booted=false;
async function start(){const{data:{session}}=await sb.auth.getSession();if(!session)return loginForm('in');
 uidv=session.user.id;emailv=(session.user.email||'').toLowerCase();isOwn=emailv===OWNER;
 if(!isOwn){const{data}=await sb.from('members').select('approved').eq('uid',uidv).maybeSingle();if(!data||!data.approved)return waitScreen()}
 hideScreen();if(booted)return;booted=true;await pull();live();menuBtn();ready&&ready()}
function boot(){return new Promise(r=>{ready=r;start().catch(e=>loginForm('in','Could not connect. Check the internet and try again.'))})}
const user={id:async()=>uidv,isOwner:()=>isOwn};
async function ask(text){const {data}=await sb.auth.getSession();if(!data||!data.session)throw new Error('Please sign in again');
  const r=await fetch(URL_+'/functions/v1/VRN-AI',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({contents:[{role:'user',parts:[{text}]}]})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error==='daily_limit'?'Your VRN AI questions for today are finished':d.error==='ai_busy'?'VRN AI is busy, try again in a few minutes':'VRN AI error');
  try{sb.from('ai_log').insert({q:'(work app) '+text.split('\n')[0].slice(0,200)}).then(()=>{},()=>{})}catch(e){}return d.text||''}
return{boot,db,user,assets,dl,ask,pwSheet}})();
