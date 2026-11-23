(function(){
  function toast(msg){let el=document.getElementById('app-toast');if(!el){el=document.createElement('div');el.id='app-toast';el.style.cssText='position:fixed;bottom:18px;right:18px;background:#102d42;color:white;padding:12px 18px;border-radius:10px;z-index:100;font:14px Arial;max-width:330px;box-shadow:0 12px 30px #0003';document.body.append(el)}el.textContent=msg;el.hidden=false;setTimeout(()=>el.hidden=true,2600)}
  function copy(text){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(()=>toast('Скопировано')).catch(()=>fallback(text))}else{fallback(text)}}
  function fallback(text){const t=document.createElement('textarea');t.value=text;t.style.cssText='position:absolute;left:-9999px';document.body.append(t);t.select();try{document.execCommand('copy');toast('Скопировано')}catch(e){toast('Выделите текст и скопируйте вручную')}t.remove()}
  function download(name,content,mime='text/plain;charset=utf-8'){let a=document.createElement('a');let u=URL.createObjectURL(new Blob([content],{type:mime}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),500)}
  window.Site={toast,copy,download};
  document.addEventListener('click',e=>{let el=e.target.closest('[data-copy]');if(el){let ref=el.getAttribute('data-copy');let src=document.querySelector(ref);if(src)copy(src.innerText)} });
})();
