/* VRN website tracking: Meta Pixel (+ GA4 when an ID is set). One file for all public pages. */
(function(){
  var PIXEL='1800133943810216';
  var GA='';  /* GA4 Measurement ID, e.g. G-XXXXXXXXXX (add when ready) */
  /* Meta Pixel base code */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init',PIXEL);fbq('track','PageView');
  /* GA4 */
  if(GA){var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.appendChild(g);
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA);}
  var GAMAP={Contact:'contact',Lead:'generate_lead',ViewContent:'view_item'};
  window.vrnTrack=function(ev,p){p=p||{};try{fbq('track',ev,p)}catch(e){}try{if(window.gtag)gtag('event',GAMAP[ev]||ev,p)}catch(e){}};
  /* Plans page */
  if(/\/pricing(\.html)?$/.test(location.pathname))vrnTrack('ViewContent',{content_name:'Plans & Pricing'});
  /* WhatsApp and call clicks */
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
    if(/wa\.me|api\.whatsapp\.com|whatsapp:/i.test(h))vrnTrack('Contact',{method:'whatsapp',content_name:location.pathname});
    else if(/^tel:/i.test(h))vrnTrack('Contact',{method:'call',content_name:location.pathname});
  },true);
})();
