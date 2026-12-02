/* VRN AI backend: VRN login (Supabase) + Gemini through the VRN-AI edge function */
(function(){
const SB_URL='https://ejnumnurgwfwdysanakt.supabase.co',KEY='sb_publishable_nwl7X4c8ChAQUXD9rjhv-Q_gPIBAu_E',OWNER='vrninfo7@gmail.com',FN=SB_URL+'/functions/v1/VRN-AI';
const sb=supabase.createClient(SB_URL,KEY);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let user=null,isOwner=false,left=null;
const css=`.vg{position:fixed;inset:0;z-index:9999;background:linear-gradient(160deg,#0f1d40,#1b3a7a);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,system-ui,sans-serif}
.vg .bx{background:#fff;color:#1b2b55;border-radius:18px;padding:24px;width:100%;max-width:380px;box-shadow:0 20px 60px #0006}
.vg h1{margin:0 0 4px;font:700 22px Poppins,Inter,sans-serif;color:#1b3a7a}.vg p{margin:0 0 16px;color:#5a6785;font-size:14px;line-height:1.5}
.vg label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}.vg input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #d5dbe8;border-radius:10px;font-size:16px}
.vg button{width:100%;margin-top:16px;padding:13px;border:0;border-radius:10px;background:#1b3a7a;color:#fff;font-size:16px;font-weight:600}.vg button.s{background:#eef2f9;color:#1b3a7a;margin-top:8px}
.vg .er{color:#c62828;font-size:13px;min-height:18px;margin-top:8px}.vg .lg{display:flex;align-items:center;gap:10px;margin-bottom:14px}.vg .lg b{width:42px;height:42px;border-radius:12px;background:#1b3a7a;color:#fff;display:grid;place-items:center;font:800 15px Poppins,sans-serif}
.vleft{position:fixed;right:12px;top:58px;z-index:50;font:600 11px Inter,sans-serif;color:#5a6785;background:#ffffffd9;border-radius:99px;padding:3px 9px;pointer-events:none}
.vtab{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px}.vtab td,.vtab th{border-bottom:1px solid #e5e9f2;padding:7px 4px;text-align:left}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function gate(html){let g=document.getElementById('vgate');if(!g){g=document.createElement('div');g.id='vgate';g.className='vg';document.body.appendChild(g)}g.innerHTML=`<div class="bx"><div class="lg"><b>VRN</b><div><h1>VRN AI</h1></div></div>${html}</div>`;return g}
function closeGate(){const g=document.getElementById('vgate');if(g)g.remove()}
function loginView(err){gate(`<p>Sign in with your VRN WORK APP login.</p><form id="vf"><label>Email</label><input id="ve" type="email" autocomplete="username" required><label>Password</label><input id="vp" type="password" autocomplete="current-password" required><div class="er">${esc(err||'')}</div><button>Sign in</button></form><p style="margin:14px 0 0;font-size:13px">New employee? Create your login in <a href="../app/">VRN WORK APP</a> first. The owner approves it.</p>`);
  document.getElementById('vf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;b.textContent='Signing in…';
    const {error}=await sb.auth.signInWithPassword({email:document.getElementById('ve').value.trim(),password:document.getElementById('vp').value});
    if(error){loginView('Wrong email or password');return}check()}}
async function check(){const {data}=await sb.auth.getSession();const s=data&&data.session;if(!s){loginView();return false}
  user=s.user;isOwner=(user.email||'').toLowerCase()===OWNER;
  if(!isOwner){const {data:m}=await sb.from('members').select('approved').eq('uid',user.id).maybeSingle();
    if(!m||!m.approved){gate(`<p>Your login is waiting for owner approval. Please ask the owner to approve you in VRN WORK APP.</p><button id="vr">Check again</button><button class="s" id="vo">Sign out</button>`);
      document.getElementById('vr').onclick=check;document.getElementById('vo').onclick=async()=>{await sb.auth.signOut();loginView()};return false}}
  closeGate();addMenu();privacy();return true}
const ready=check();
function privacy(){try{if(localStorage.getItem('vrn_ai_priv'))return}catch(e){}
  gate(`<p><b>Before you start</b></p><p>VRN AI uses Google’s free AI. Google may read what you type to improve its AI.</p><p>Never type client phone numbers, bank details, passwords or private documents.</p><button id="vok">I understand</button>`);
  document.getElementById('vok').onclick=()=>{try{localStorage.setItem('vrn_ai_priv','1')}catch(e){}closeGate()}}
function addMenu(){if(document.getElementById('vrnTeam'))return;const set=document.getElementById('setBtn');if(!set)return;
  const mk=(id,label,fn)=>{const b=document.createElement('button');b.className='sitem';b.id=id;b.innerHTML=`<span class="em" style="font-size:16px">${label[0]}</span>${label[1]}`;b.onclick=fn;set.parentNode.insertBefore(b,set.nextSibling);return b};
  mk('vrnOut',['⎋','Sign out'],async()=>{await sb.auth.signOut();location.reload()});
  if(isOwner)mk('vrnTeam',['👥','Team AI limit'],teamView)}
async function teamView(){const d=new Date(Date.now()+330*60000).toISOString().slice(0,10);
  const [{data:sv},{data:us},{data:mem}]=await Promise.all([sb.from('ai_settings').select('daily_limit').eq('id',1).maybeSingle(),sb.from('ai_usage').select('uid,n').eq('day',d),sb.from('members').select('uid,email')]);
  const em={};(mem||[]).forEach(m=>em[m.uid]=m.email);const lim=sv?sv.daily_limit:40;
  const g=gate(`<p><b>Team AI limit</b></p><label>Questions per employee per day</label><input id="vl" type="number" min="1" value="${lim}"><button id="vs">Save limit</button>
   <p style="margin-top:16px"><b>Used today</b></p><table class="vtab"><tr><th>Employee</th><th>Used</th></tr>${(us||[]).sort((a,b)=>b.n-a.n).map(u=>`<tr><td>${esc(em[u.uid]||(u.uid===user.id?OWNER:'—'))}</td><td>${u.n}</td></tr>`).join('')||'<tr><td colspan="2">No one yet today</td></tr>'}</table>
   <button class="s" id="vc">Close</button>`);
  document.getElementById('vc').onclick=closeGate;
  document.getElementById('vs').onclick=async()=>{const v=Math.max(1,parseInt(document.getElementById('vl').value)||40);const {error}=await sb.from('ai_settings').update({daily_limit:v}).eq('id',1);document.getElementById('vs').textContent=error?'Error: '+error.message:'Saved ✔'}}
function badge(){let b=document.getElementById('vleft');if(left==null||isOwner){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='vleft';b.className='vleft';document.body.appendChild(b)}b.textContent=left+' questions left today'}
const b64=blob=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.onerror=j;f.readAsDataURL(blob)});
function err(msg){const e=new Error(msg);e.vrn=true;return e}
async function parts(text,images){const p=[{text:String(text||' ')}];for(const im of (images||[]).slice(0,4)){try{p.push({inline_data:{mime_type:im.type||'image/jpeg',data:await b64(im)}})}catch(e){}}return p}
async function call(contents,o){await ready;const {data}=await sb.auth.getSession();if(!data||!data.session){loginView();throw err('Please sign in again.')}
  let r;try{r=await fetch(FN,{method:'POST',signal:o&&o.signal,headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({contents})})}
  catch(e){if(e&&e.name==='AbortError')throw e;throw err('No internet connection. Please try again.')}
  const d=await r.json().catch(()=>({}));
  if(!r.ok){if(d.error==='daily_limit')throw err('Your questions for today are finished. New questions start tomorrow.');if(d.error==='not_approved')throw err('Your login is not approved yet. Ask the owner.');if(d.error==='ai_busy')throw err('AI is busy right now (free limit reached for the moment). Please try again in a few minutes.');if(r.status===401){loginView();throw err('Please sign in again.')}throw err('Something went wrong. Please try again.')}
  if(typeof d.left==='number'){left=d.left;badge()}return d.text||''}
const ai=async(msgs,o={})=>{const contents=[];for(const m of msgs){const t=typeof m.content==='string'?m.content:(Array.isArray(m.content)?m.content.map(x=>x.text||'').join('\n'):String(m.content));contents.push({role:m.role==='assistant'?'model':'user',parts:[{text:t||' '}]})}
  if(o.images&&o.images.length){for(let i=contents.length-1;i>=0;i--)if(contents[i].role==='user'){contents[i].parts=await parts(contents[i].parts[0].text,o.images);break}}
  const text=await call(contents,o);if(o.onText)try{o.onText({text})}catch(e){}return{text}};
ai.limits=async()=>({images:true});
ai.json=async(prompt,o={})=>{const t=(typeof prompt==='string'?prompt:JSON.stringify(prompt))+'\n\nReturn ONLY one valid JSON object. No markdown, no code fences, no explanation.';
  const text=await call([{role:'user',parts:await parts(t,o.images)}],o);let s=text.replace(/```(json)?/g,'').trim();const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a>=0&&b>a)s=s.slice(a,b+1);
  try{return JSON.parse(s)}catch(e){throw err('The AI answer was not complete. Please try again.')}};
const DL={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename||'vrn-file';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
let DIC=null;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const cb={p:[],f:[],s:[]};let rec=null;DIC={onPartial:f=>cb.p.push(f),onFinal:f=>cb.f.push(f),onState:f=>cb.s.push(f),
  start:async()=>{rec=new SR();rec.lang=/gu/i.test(navigator.language)?'gu-IN':'gu-IN';rec.interimResults=true;rec.continuous=true;
    rec.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)cb.f.forEach(f=>f({text:r[0].transcript}));else it+=r[0].transcript}cb.p.forEach(f=>f({text:it}))};
    rec.onend=()=>cb.s.forEach(f=>f({state:'idle'}));rec.onerror=()=>cb.s.forEach(f=>f({state:'idle'}));rec.start();cb.s.forEach(f=>f({state:'listening'}))},
  stop:async()=>{try{rec&&rec.stop()}catch(e){}}}}
let TTS=null;if(window.speechSynthesis){const cb=[];TTS={onState:f=>cb.push(f),stop:()=>{speechSynthesis.cancel();cb.forEach(f=>f({state:'idle'}))},
  speak:text=>new Promise(res=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text));u.lang=/[઀-૿]/.test(text)?'gu-IN':/[ऀ-ॿ]/.test(text)?'hi-IN':'en-IN';
    u.onend=u.onerror=()=>{cb.forEach(f=>f({state:'idle'}));res()};cb.forEach(f=>f({state:'speaking'}));speechSynthesis.speak(u)})}}
window.claude={use:async n=>({sample:ai,downloads:DL,dictation:DIC,tts:TTS})[n]||null};
})();
