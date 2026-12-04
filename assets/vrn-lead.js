/* VRN: send website / Marketing Score enquiries straight into the Work App leads, read the Result Wall */
(function(){
  var U='https://ejnumnurgwfwdysanakt.supabase.co',K='sb_publishable_nwl7X4c8ChAQUXD9rjhv-Q_gPIBAu_E';
  function rpc(fn,body){return fetch(U+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:JSON.stringify(body||{})})}
  window.vrnLead=function(name,phone,note,src){
    var ph=String(phone||'').replace(/\D/g,'').slice(-10),nm=String(name||'').trim();
    if(nm==='-')nm='';if(ph.length!==10)return;
    try{rpc('web_enquiry',{p_name:nm||'Website visitor',p_phone:ph,p_note:String(note||'').slice(0,600),p_src:src||'Website'}).catch(function(){})}catch(e){}
  };
  window.vrnResults=function(){return rpc('public_results').then(function(r){return r.ok?r.json():[]}).catch(function(){return[]})};
  window.vrnCaption=function(b){return fetch(U+'/functions/v1/VRN-CAPTION',{method:'POST',headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:JSON.stringify(b)}).then(function(r){return r.json()})};
})();
