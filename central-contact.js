(() => {
 const form=document.getElementById('central-contact-form');if(!form)return;
 const select=document.getElementById('inquiry-select');
 function choose(value){if([...select.options].some(o=>o.value===value)){select.value=value}}
 choose(new URLSearchParams(location.search).get('inquiry'));
 for(const link of document.querySelectorAll('[data-inquiry]'))link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();choose(link.dataset.inquiry);history.replaceState(null,'','/?inquiry='+encodeURIComponent(link.dataset.inquiry)+'#contact');document.getElementById('contact').scrollIntoView({behavior:'smooth'});select.focus({preventScroll:true})});
 form.addEventListener('submit',e=>{e.preventDefault();const fields=new FormData(form),subject=select.options[select.selectedIndex].textContent,body=['お名前：'+fields.get('name'),'メールアドレス：'+fields.get('email'),'対象国：'+(fields.get('country')||'総合・未定'),'用件：'+subject,'','お問い合わせ内容：',fields.get('message')].join('\n');
 const to='info@hungarystudy.org';
 if(e.submitter?.value==='mailto')location.href='mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 else window.open('https://mail.google.com/mail/?'+new URLSearchParams({view:'cm',fs:'1',to,su:subject,body}).toString(),'_blank','noopener,noreferrer');
 });
})();
