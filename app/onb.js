/* VRN Work App – new employee onboarding: joining terms, office rules, agreement, digital signature */
const ONB_V=1;
let onbStep=-1,onbSigDirty=false;
const ONB_DOCS=[
 {k:'terms',t:'Joining Terms',tg:'જોડાવાની શરતો',p:[
  ['Office hours are 9:00 AM to 6:30 PM, Monday to Saturday.','ઓફિસ સમય સવારે 9:00 થી સાંજે 6:30, સોમવાર થી શનિવાર.'],
  ['Arriving after 9:05 AM is late. 3 late marks a month are waived; after that each late mark is a half-day deduction.','સવારે 9:05 પછી આવો તો મોડું ગણાશે. મહિનામાં 3 મોડા માફ; પછી દરેક મોડું = અડધો દિવસ કપાત.'],
  ['Leaving before 6:30 PM is a half-day deduction.','સાંજે 6:30 પહેલાં નીકળો તો અડધો દિવસ કપાત.'],
  ['Lunch is 1:00 to 1:30 PM (back by 1:35 PM). Other breaks total '+ALLOW+' minutes a day; extra time is deducted from salary.','લંચ 1:00 થી 1:30 (1:35 સુધીમાં પાછા). બીજા બ્રેક દિવસના કુલ '+ALLOW+' મિનિટ; વધારે સમય પગારમાંથી કપાશે.'],
  ['Attendance is marked only in the office, with a selfie and location, in this app. It counts once the owner approves it.','હાજરી ફક્ત ઓફિસમાંથી, આ app માં સેલ્ફી અને લોકેશન સાથે. માલિક મંજૂર કરે પછી જ ગણાશે.'],
  ['Sunday is paid, but if you are absent on the Saturday or Monday around it, that Sunday is unpaid. No leave on Saturdays or Mondays.','રવિવાર પગાર સાથે, પણ આગળ-પાછળના શનિ/સોમ ગેરહાજર હો તો એ રવિવારનો પગાર નહીં. શનિ/સોમ રજા નહીં.'],
  ['Leave must be asked in the Leave tab at least one day before, and counts only after the owner approves it.','રજા એક દિવસ પહેલાં app ના Leave માં માગવી; માલિક મંજૂર કરે પછી જ ગણાશે.'],
  ['Salary for each month is paid on the '+PAYDAY+'th of the following month. Designation, salary and joining date are as written in your appointment letter.','દરેક મહિનાનો પગાર આવતા મહિનાની '+PAYDAY+' તારીખે. હોદ્દો, પગાર અને જોડાવાની તારીખ તમારા appointment letter મુજબ.'],
  ['Notice period is 30 days, given in writing.','નોટિસ પીરિયડ 30 દિવસ, લેખિતમાં.']]},
 {k:'rules',t:'Office Rules & Code of Conduct',tg:'ઓફિસના નિયમો અને વર્તન',p:[
  ['Use polite, professional language with clients and colleagues.','ક્લાયન્ટ અને સાથીઓ સાથે નમ્ર અને વ્યાવસાયિક ભાષા વાપરવી.'],
  ['Talk to clients only through the company number or group given by the owner, never from your personal number.','ક્લાયન્ટ સાથે ફક્ત કંપનીના નંબર/ગ્રુપથી વાત કરવી, અંગત નંબરથી ક્યારેય નહીં.'],
  ['Keep personal mobile use to a minimum during office hours.','ઓફિસ સમયમાં અંગત મોબાઇલનો ઉપયોગ ઓછામાં ઓછો.'],
  ['Payments are taken only to the company UPI or bank. Never accept money in cash for yourself or on a personal number.','પેમેન્ટ ફક્ત કંપનીના UPI/બેંકમાં. અંગત નંબર પર કે રોકડ પોતાના માટે ક્યારેય ન લેવા.'],
  ['Check spelling, numbers, phone number and logo before sending any design or post to a client.','કોઈ પણ ડિઝાઇન/પોસ્ટ મોકલતાં પહેલાં જોડણી, આંકડા, ફોન નંબર અને લોગો તપાસવા.'],
  ['If work will be late, tell the owner and the client in advance.','કામ મોડું થવાનું હોય તો માલિક અને ક્લાયન્ટને પહેલાંથી જાણ કરવી.'],
  ['Finish your daily must-do work in the app on time. From 15 February 2027, each day with must-do work left undone is a half-day deduction.','app માં રોજનું ફરજિયાત કામ સમયસર પૂરું કરવું. 15 ફેબ્રુઆરી 2027 થી કામ બાકી રહે તે દરેક દિવસ = અડધો દિવસ કપાત.'],
  ['Save client files only in the app or the company Drive, never on personal accounts.','ક્લાયન્ટની ફાઇલો ફક્ત app અથવા કંપનીના Drive માં, અંગત account માં ક્યારેય નહીં.'],
  ['Keep the office clean and respect office property.','ઓફિસ સ્વચ્છ રાખવી અને ઓફિસની વસ્તુઓની કાળજી રાખવી.']]},
 {k:'agree',t:'Employee Agreement (Confidentiality)',tg:'કર્મચારી કરાર (ગુપ્તતા)',p:[
  ['I will keep all client information, prices, files, passwords and app data confidential, during and after my job, and will not share them with anyone outside the company.','ક્લાયન્ટની માહિતી, ભાવ, ફાઇલો, પાસવર્ડ અને app નો ડેટા નોકરી દરમિયાન અને પછી પણ ગુપ્ત રાખીશ; કંપની બહાર કોઈને નહીં આપું.'],
  ['All designs, posts, videos and other work I make for VRN or its clients belong to the company and the client.','VRN અથવા તેના ક્લાયન્ટ માટે બનાવેલી બધી ડિઝાઇન, પોસ્ટ, વીડિયો અને કામ કંપની અને ક્લાયન્ટની માલિકીનું છે.'],
  ['I will use client social media and other logins only for company work, and will not change their passwords without the owner’s approval.','ક્લાયન્ટના social media અને બીજા login ફક્ત કંપનીના કામ માટે વાપરીશ; માલિકની મંજૂરી વગર પાસવર્ડ નહીં બદલું.'],
  ['While I work here and for 6 months after leaving, I will not take VRN’s clients for my own work or pass them to another agency.','અહીં નોકરી દરમિયાન અને છોડ્યા પછી 6 મહિના સુધી VRN ના ક્લાયન્ટને મારા પોતાના કામ માટે નહીં લઉં કે બીજી એજન્સીને નહીં આપું.'],
  ['When I leave, I will hand over all files, logins and company property, and my app access will be closed.','નોકરી છોડું ત્યારે બધી ફાઇલો, login અને કંપનીની વસ્તુઓ સોંપી દઈશ; મારો app access બંધ થશે.'],
  ['I accept the salary deductions as per the joining terms and office rules.','જોડાવાની શરતો અને ઓફિસના નિયમો મુજબ પગાર કપાત મને મંજૂર છે.'],
  ['Serious misconduct, such as taking payments personally, leaking client data or fraud, can lead to immediate termination.','પેમેન્ટ પોતાના માટે લેવું, ક્લાયન્ટનો ડેટા બહાર આપવો કે છેતરપિંડી જેવી ગંભીર ભૂલ પર તરત નોકરીમાંથી છૂટા કરી શકાય.'],
  ['The details I gave are true. My digital signature in this app counts as my signature on these documents.','મેં આપેલી માહિતી સાચી છે. આ app માં મારી ડિજિટલ સહી આ દસ્તાવેજો પર મારી સહી ગણાશે.']]}];
function onbData(id){return (hrd(id||me).onb)||{}}
function onbNeed(){if(owner||!role||!D.hr.some(x=>x.id===me))return false;const o=onbData();return !(o.v>=ONB_V&&o.sig)}
function onbBar(){const L=['Details','Joining terms','Rules','Agreement','Signature'];return `<div class="onbbar">${L.map((l,i)=>`<div class="${i<onbStep+1?'d':''}${i===onbStep+1?' c':''}"><span>${i<onbStep+1?'✓':i+1}</span><small>${l}</small></div>`).join('')}</div>`}
function onbView(){const o=onbData();if(onbStep<0){let i=0;while(i<3&&o[ONB_DOCS[i].k])i++;onbStep=i}
 const css=`<style>.onbbar{display:flex;gap:4px;margin:4px 0 14px}.onbbar div{flex:1;text-align:center}.onbbar span{display:inline-flex;width:26px;height:26px;border-radius:50%;background:#E2E6EE;color:#677089;align-items:center;justify-content:center;font-weight:700;font-size:12px}.onbbar .d span{background:#2C8542;color:#fff}.onbbar .c span{background:#1C397F;color:#fff}.onbbar small{display:block;font-size:10px;color:#677089;margin-top:2px}.onbl{margin:0;padding:0;list-style:none;counter-reset:n}.onbl li{counter-increment:n;position:relative;padding:10px 0 10px 34px;border-bottom:1px solid #EEF1F6}.onbl li:before{content:counter(n);position:absolute;left:0;top:10px;width:24px;height:24px;border-radius:50%;background:#E6F2EA;color:#2C8542;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center}.onbl small{display:block;color:#4b5568;font-size:13px;margin-top:3px}.onbck{display:flex;gap:10px;align-items:flex-start;margin:14px 0;font-weight:600}.onbck input{width:22px!important;height:22px;flex:none;margin-top:2px}#sigc{width:100%;height:180px;border:2px dashed #9AA7BF;border-radius:12px;background:#fff;touch-action:none;display:block}</style>`;
 const hd=`<div class="hero"><b>Welcome to VRN Digital Marketing</b><div class="mu">Please read and accept each document, then sign at the end. / દરેક દસ્તાવેજ વાંચીને સ્વીકારો, છેલ્લે સહી કરો.</div></div>`;
 if(onbStep<3){const d=ONB_DOCS[onbStep];
  return css+hd+`<div class="card">${onbBar()}<h2 style="margin:0;color:#1C397F">${d.t}</h2><div class="mu" style="margin-bottom:6px">${d.tg}</div><ol class="onbl">${d.p.map(x=>`<li>${x[0]}<small>${x[1]}</small></li>`).join('')}</ol>
  <label class="onbck"><input type="checkbox" id="onbok" onchange="$('onbgo').disabled=!this.checked"> I have read and I agree to the ${d.t.toLowerCase()}. / મેં વાંચ્યું છે અને હું સંમત છું.</label>
  <div class="row"><button class="big s" id="onbgo" disabled onclick="onbAgree('${d.k}')">I agree – continue</button>${onbStep>0?`<button class="g" onclick="onbStep--;render()">Back</button>`:''}</div></div>`}
 const nm=(D.staff.find(s=>s.id===me)||{}).name||'';
 return css+hd+`<div class="card">${onbBar()}<h2 style="margin:0;color:#1C397F">Digital Signature</h2><div class="mu" style="margin-bottom:10px">ડિજિટલ સહી · Sign with your finger in the box below. / નીચેના box માં આંગળીથી સહી કરો.</div>
 <div class="mu" style="margin-bottom:8px">You are signing: Employee Details Form, Joining Terms, Office Rules and Employee Agreement.</div>
${hrd(me).photo?'':`<div style="margin-bottom:12px;padding:12px;border:1px solid #DBE1EA;border-radius:12px"><b>Your photo / તમારો ફોટો</b><div style="display:flex;gap:10px;align-items:center;margin-top:6px"><img id="ophv" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;display:none"><label style="display:inline-block;padding:9px 14px;border-radius:10px;border:1px solid #DBE1EA;cursor:pointer;font-size:13px">📷 Upload photo<input type="file" accept="image/*" style="display:none" onchange="pickPhoto(this,'ophv')"></label></div></div>`}
 <canvas id="sigc"></canvas><div class="row" style="margin-top:6px"><button class="g" onclick="onbClear()">Clear</button></div>
 <label class="mu" style="display:block;margin-top:10px">Full name (as signature) / પૂરું નામ<input id="onbnm" value="${esc(nm)}" autocomplete="off"></label>
 <div class="mu" style="margin-top:6px">Date: <b>${today()}</b></div>
 <label class="onbck"><input type="checkbox" id="onbok2"> I confirm that I have read and agree to all the documents above. / ઉપરના બધા દસ્તાવેજ વાંચીને હું સંમત છું.</label>
 <div class="row"><button class="big s" onclick="onbSign()">Sign and submit</button><button class="g" onclick="onbStep=2;render()">Back</button></div></div>`}
function onbAgree(k){if(!$('onbok').checked)return say('Please tick “I agree” first');const o=Object.assign({},onbData());o[k]=Date.now();save('hr',me,{onb:o},1);const h=D.hr.find(x=>x.id===me);if(h)h.onb=o;else D.hr.push({id:me,onb:o});onbStep++;scrollTo(0,0);render()}
function onbInit(){const c=$('sigc');if(!c)return;const r=c.getBoundingClientRect(),dp=window.devicePixelRatio||1;c.width=r.width*dp;c.height=r.height*dp;const x=c.getContext('2d');x.scale(dp,dp);x.lineWidth=2.4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#14214a';onbSigDirty=false;let dn=false;
 const pt=e=>{const b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 c.onpointerdown=e=>{dn=true;c.setPointerCapture(e.pointerId);const[a,b]=pt(e);x.beginPath();x.moveTo(a,b);x.lineTo(a+.1,b+.1);x.stroke()};
 c.onpointermove=e=>{if(!dn)return;const[a,b]=pt(e);x.lineTo(a,b);x.stroke();onbSigDirty=true};
 c.onpointerup=c.onpointercancel=()=>{dn=false}}
function onbClear(){const c=$('sigc');c.getContext('2d').clearRect(0,0,c.width,c.height);onbSigDirty=false}
function onbSign(){const n=val('onbnm').trim();if(!onbSigDirty)return say('Please sign in the box');if(!n)return say('Please write your full name');if(!$('onbok2').checked)return say('Please tick the confirmation');if(!hrd(me).photo&&!jPhoto)return say('Please upload your photo');
 const c=$('sigc'),t=document.createElement('canvas');t.width=480;t.height=Math.round(480*c.height/c.width);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
 const o=Object.assign({},onbData(),{v:ONB_V,sig:t.toDataURL('image/png'),signName:n,signedAt:Date.now()});const up={onb:o};if(!hrd(me).photo&&jPhoto)up.photo=jPhoto;save('hr',me,up,1);const h=D.hr.find(x=>x.id===me);if(h)Object.assign(h,up);
 say('Signed ✔ Welcome to the VRN team!');onbStep=-1;scrollTo(0,0);render()}
/* owner: signed copy */
function onbStatus(id){const o=onbData(id);return o.sig?`✅ Signed on ${new Date(o.signedAt).toLocaleDateString('en-GB')} by ${esc(o.signName||'')}`:o.terms?'⏳ Started, not signed yet':'⏳ Not signed yet'}
function onbDoc(id){const o=onbData(id),s=report(id,today().slice(0,7)).s,dt=t=>t?new Date(t).toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'-';
 return `<h2 class="dh">Employee Joining Documents</h2>${s.photo?`<img src="${esc(s.photo)}" style="width:90px;height:90px;object-fit:cover;border-radius:8px;float:right;border:1px solid #ccc">`:''}<p>Employee: <b>${esc(s.name||'')}</b> · ${esc(s.desig||'')}<br>Mobile: ${esc(s.phone||'-')} · Email: ${esc(s.email||'-')}</p>`+
 ONB_DOCS.map(d=>`<h3 style="margin:14px 0 4px">${d.t} <span style="font-weight:400;font-size:12px">(${d.tg})</span></h3><ol style="font-size:12.5px;margin:0;padding-left:20px">${d.p.map(x=>`<li>${x[0]}<br><span style="color:#555">${x[1]}</span></li>`).join('')}</ol><p style="font-size:12px;color:#2C8542">Accepted: ${dt(o[d.k])}</p>`).join('')+
 `<div style="display:flex;justify-content:space-between;gap:20px;margin-top:20px;align-items:flex-end"><div style="flex:1">${o.sig?`<img src="${o.sig}" style="max-width:220px;max-height:90px;display:block">`:''}<div style="border-top:1px solid #333;padding-top:4px;font-size:13px">Employee: ${esc(o.signName||'')} · Signed ${dt(o.signedAt)}</div></div><div style="flex:1"><div style="border-top:1px solid #333;padding-top:4px;font-size:13px">Owner signature & date</div></div></div>`}
