(()=>{'use strict';
const main=document.querySelector('main');if(!main)return;
document.documentElement.classList.add('bs-fit');
let frame=0;
function fit(){frame=0;
// Do not move the form under the user while the software keyboard is open.
if(document.activeElement?.matches('input,textarea'))return;
const vv=window.visualViewport;
const w=vv?vv.width:innerWidth,h=vv?vv.height:innerHeight;
const landscape=w>h;
const base=Math.max(w,landscape?700:360);
main.style.width=Math.min(base,1200)+'px';
main.style.setProperty('--fit-cols',landscape?'10':w>=600?'10':'8');
main.style.transform='translateX(-50%)';
const safeTop=parseFloat(getComputedStyle(main).top)||0;
const probe=document.createElement('div');probe.style.cssText='position:fixed;padding-bottom:env(safe-area-inset-bottom);visibility:hidden';document.body.append(probe);
const bottom=parseFloat(getComputedStyle(probe).paddingBottom)||0;probe.remove();
const scale=Math.min(1,(w-4)/main.offsetWidth,Math.max(1,h-safeTop-bottom-6)/main.scrollHeight);
main.style.transform='translateX(-50%) scale('+scale+')';
document.body.style.height=Math.ceil(main.scrollHeight*scale+safeTop+bottom)+'px';
}
function queue(){if(!frame)frame=requestAnimationFrame(fit)}
new MutationObserver(queue).observe(main,{childList:true,subtree:true,characterData:true});
addEventListener('resize',queue);addEventListener('orientationchange',queue);
window.visualViewport?.addEventListener('resize',queue);
main.addEventListener('focusout',queue);main.addEventListener('change',queue);
document.fonts?.ready.then(queue);queue();
})();