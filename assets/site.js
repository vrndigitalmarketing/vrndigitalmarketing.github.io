(function(){
var WA='918306895861',d=document;
var hd=d.getElementById('hd');function sc(){hd&&hd.classList.toggle('sc',window.scrollY>8)}window.addEventListener('scroll',sc,{passive:true});sc();
var b=d.getElementById('burger'),mm=d.getElementById('mm');
function menu(o){mm.hidden=!o;b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu');d.documentElement.style.overflow=o?'hidden':''}
if(b){b.addEventListener('click',function(){menu(mm.hidden)});mm.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!mm.hidden)menu(false)})}
var rv=d.querySelectorAll('.reveal');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(e){io.observe(e)})}else rv.forEach(function(e){e.classList.add('in')});
setTimeout(function(){rv.forEach(function(e){e.classList.add('in')})},2500);
/* lightbox */
var lb=d.getElementById('lb'),li=d.getElementById('lbi'),lc=d.getElementById('lbc'),set=[],k=0,last=null;
function lbShow(){var t=set[k];li.src=t.dataset.lb;li.alt=t.querySelector('img').alt;lc.textContent=(k+1)+' / '+set.length}
function lbOpen(t){var g=t.parentElement;set=[].slice.call(g.querySelectorAll('[data-lb]'));k=set.indexOf(t);last=t;lbShow();lb.hidden=false;d.documentElement.style.overflow='hidden';d.getElementById('lbx').focus()}
function lbClose(){lb.hidden=true;d.documentElement.style.overflow='';last&&last.focus()}
d.querySelectorAll('[data-lb]').forEach(function(t){t.addEventListener('click',function(){lbOpen(t)})});
if(lb){d.getElementById('lbx').onclick=lbClose;d.getElementById('lbp').onclick=function(){k=(k-1+set.length)%set.length;lbShow()};d.getElementById('lbq').onclick=function(){k=(k+1)%set.length;lbShow()};
lb.addEventListener('click',function(e){if(e.target===lb)lbClose()});d.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')lbClose();if(e.key==='ArrowLeft')d.getElementById('lbp').click();if(e.key==='ArrowRight')d.getElementById('lbq').click()})}
/* whatsapp forms */
d.querySelectorAll('form[data-title]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var lines=[f.dataset.title];
[].slice.call(f.elements).forEach(function(el){if(el.name&&el.value.trim())lines.push(el.name+': '+el.value.trim())});
var u='https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\n'));var w=window.open(u,'_blank');if(!w)location.href=u})});
/* plan finder */
var fq=d.getElementById('fq');
if(fq){var R={starter:['Starter','₹8,999 / month','Regular posts, reels and a WhatsApp catalogue to keep your pages active.','starter'],growth:['Growth','₹14,999 / month','Everything in Starter plus Meta Ads, Google My Business and WhatsApp marketing for more enquiries.','growth'],branding:['Branding + Marketing','₹21,999 / month','A complete brand kit, landing page and full marketing for a strong launch.','branding'],logo:['Logo combo (one-time)','Ask for price','3 logo designs, a visiting card and a letterhead. No monthly plan needed.','']};
fq.addEventListener('change',function(){var n=(fq.querySelector('[name=need]:checked')||{}).value,bd=+((fq.querySelector('[name=bud]:checked')||{}).value||0);if(!n||!bd)return;
var p=n==='logo'?(bd===3?'branding':'logo'):n==='social'?(bd===1?'starter':'growth'):n==='ads'?(bd===3?'branding':'growth'):(bd===3?'branding':'growth');var r=R[p];
var box=d.getElementById('fres');box.innerHTML='';var h=d.createElement('h3');h.textContent='We suggest: '+r[0];var p1=d.createElement('p');p1.textContent=r[1]+'. '+r[2];
var a=d.createElement('a');a.className='btn light';a.target='_blank';a.rel='noopener';a.href='https://wa.me/'+WA+'?text='+encodeURIComponent('Hello VRN Digital Marketing, the plan finder suggested '+r[0]+' for me. Please share details.');a.textContent='Ask about '+r[0];box.append(h,p1,a)})}
})();
