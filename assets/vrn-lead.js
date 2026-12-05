/* VRN: send website / Marketing Score enquiries straight into the Work App leads, read the Result Wall */
(function(){
  var U='https://ejnumnurgwfwdysanakt.supabase.co',K='sb_publishable_nwl7X4c8ChAQUXD9rjhv-Q_gPIBAu_E';
  function rpc(fn,body){return fetch(U+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:JSON.stringify(body||{})})}
  function toast(t,bad){try{var d=document.getElementById('vrnToast');if(!d){d=document.createElement('div');d.id='vrnToast';d.style.cssText='position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:99;padding:10px 16px;border-radius:12px;font:500 13px Poppins,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.18);max-width:90vw;text-align:center';document.body.appendChild(d)}
    d.style.background=bad?'#FDECEC':'#E8F5EC';d.style.color=bad?'#C62828':'#1B5E20';d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(function(){d.style.display='none'},6000)}catch(e){}}
  window.vrnLead=function(name,phone,note,src){
    var ph=String(phone||'').replace(/\D/g,'').slice(-10),nm=String(name||'').trim();
    if(nm==='-')nm='';if(ph.length!==10){toast('Please enter a 10-digit mobile number',1);return Promise.resolve(false)}
    return rpc('web_enquiry',{p_name:nm||'Website visitor',p_phone:ph,p_note:String(note||'').slice(0,600),p_src:src||'Website'})
      .then(function(r){if(r.ok){toast('✔ Enquiry received by VRN team');return true}return r.text().then(function(t){toast('⚠ Enquiry not saved ('+r.status+') '+String(t).slice(0,80),1);return false})})
      .catch(function(e){toast('⚠ Enquiry not saved: '+(e&&e.message||'network'),1);return false});
  };
  window.vrnThen=function(p,go){var done=false,f=function(){if(!done){done=true;go()}};Promise.resolve(p).then(f,f);setTimeout(f,3000)};
  window.vrnResults=function(){return rpc('public_results').then(function(r){return r.ok?r.json():[]}).catch(function(){return[]})};
  window.vrnCaption=function(b){return fetch(U+'/functions/v1/VRN-CAPTION',{method:'POST',headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:JSON.stringify(b)}).then(function(r){return r.json()})};
})();
