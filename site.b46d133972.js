(() => {
  'use strict';
  // Preserve the existing checkout tracking parameters, including arbitrary query keys.
  const trackingKeys = new Set(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid','src','sck']);
  const originalParams = new URLSearchParams(window.location.search);
  document.querySelectorAll('a[href^="https://pay.lowify.com.br/checkout"]').forEach(link => {
    const url = new URL(link.href);
    originalParams.forEach((value,key) => {
      if (trackingKeys.has(key.toLowerCase()) || !url.searchParams.has(key)) url.searchParams.set(key,value);
    });
    link.href = url.toString();
  });

  // Self-contained HTML version: resolve local image assets from the included, unique data map.
  const embedded = document.getElementById('embedded-images');
  if (embedded) {
    const data = JSON.parse(embedded.textContent);
    document.querySelectorAll('img[data-embedded-src]').forEach(image => {
      const url = data[image.dataset.embeddedSrc];
      if (url) image.src = url;
    });
  }

  // FAQ works natively without JavaScript. Preserve the original one-open-at-a-time behavior.
  const questions = [...document.querySelectorAll('details[name="faq"]')];
  questions.forEach(detail => detail.addEventListener('toggle',() => {
    if (detail.open) questions.forEach(other => { if(other !== detail && other.open) other.open=false; });
  }));

  // The complete-kit upgrade uses the same three checkout URLs and fallback basic link.
  const popup = document.querySelector('#upsell');
  const dialog = popup.querySelector('[role="dialog"]');
  const notice = document.querySelector('#sample-notification');
  let previousFocus;
  let oldOverflow;
  const close = () => {
    if (popup.hidden) return;
    popup.hidden = true;
    document.body.style.overflow = oldOverflow || '';
    previousFocus?.focus({preventScroll:true});
  };
  document.querySelectorAll('[data-open-upsell]').forEach(link => link.addEventListener('click',event => {
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0) return;
    event.preventDefault();
    previousFocus = document.activeElement;
    oldOverflow = document.body.style.overflow;
    notice.hidden = true;
    popup.hidden = false;
    document.body.style.overflow = 'hidden';
    dialog.scrollTop = 0;
    dialog.querySelector('button').focus({preventScroll:true});
  }));
  popup.querySelectorAll('[data-close-upsell]').forEach(button => button.addEventListener('click',close));
  document.addEventListener('keydown',event => {
    if(popup.hidden) return;
    if(event.key==='Escape') close();
    if(event.key==='Tab'){
      const focusable=[...dialog.querySelectorAll('a[href],button:not([disabled])')];
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });

  // Compositor-only animation runs only while its carousel is near the viewport.
  const rails=document.querySelectorAll('.carousel-rail');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(items => {
      items.forEach(({target,isIntersecting})=>target.classList.toggle('carousel-active',isIntersecting));
    },{rootMargin:'100px'});
    rails.forEach(rail=>observer.observe(rail));
  } else rails.forEach(rail=>rail.classList.add('carousel-active'));

  // Illustrative notifications remain explicitly marked as fictitious.
  const examples = [["Maria A.","São Paulo, SP","Premium"],["Patrícia R.","Recife, PE","Básico"],["Ana L.","Belo Horizonte, MG","Premium"],["Carlos M.","Curitiba, PR","Premium"],["Fernanda S.","Salvador, BA","Básico"],["Juliana C.","Fortaleza, CE","Premium"],["Sandra P.","Rio de Janeiro, RJ","Premium"],["Roberto F.","Natal, RN","Básico"]];
  const nameLine=notice.querySelector('[data-notice-name]'),placeLine=notice.querySelector('[data-notice-location]');
  let index=0;
  function showExample(){
    if(!document.hidden && popup.hidden){
      const [name,location,plan]=examples[index];
      nameLine.textContent=name+' comprou o '+plan;
      placeLine.textContent='📍 '+location;
      notice.hidden=false;
      index=(index+1)%examples.length;
    }
    window.setTimeout(()=>{
      notice.hidden=true;
      window.setTimeout(showExample,6000+Math.random()*6000);
    },5000);
  }
  if(examples.length) window.setTimeout(showExample,2000);
})();
