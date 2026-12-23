(() => {
 function reveal(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}const target=document.getElementById(id);if(!target)return;let p=target;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}if(id.startsWith('operator-')||id.startsWith('operators-'))requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
 reveal();window.addEventListener('hashchange',reveal);
})();
