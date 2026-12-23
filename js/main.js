const $=s=>document.querySelector(s),root=document.documentElement;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const has=v=>Array.isArray(v)?v.length:!!v;
const link=(u,t,c='btn')=>u?`<a class="${c}" href="${esc(u)}"${/^http/.test(u)?' target="_blank" rel="noopener"':''}>${t}</a>`:'';
const chips=a=>has(a)?`<ul class="chips">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const sec=(id,title,body)=>`<section class="wrap" id="${id}"><h2>${title}</h2>${body}</section>`;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

let saved;try{saved=localStorage.getItem('theme')}catch(e){}
root.dataset.theme=saved||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
$('#theme').onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}};
const menu=o=>{$('#links').classList.toggle('open',o);$('#burger').setAttribute('aria-expanded',o)};
$('#burger').onclick=()=>menu(!$('#links').classList.contains('open'));
$('#links').onclick=e=>{if(e.target.closest('a'))menu(false)};
$('#top').onclick=()=>scrollTo(0,0);addEventListener('scroll',()=>$('#top').hidden=scrollY<500);

fetch('data/portfolio.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(render).catch(e=>{console.error(e);$('#main').innerHTML='<p class="wrap">The portfolio content could not load. Check that data/portfolio.json is valid JSON and that the page is served over http, not opened as a local file.</p>'});

function render(d){
 const social=`${link(d.github&&'https://github.com/'+d.github,'GitHub')}${link(d.linkedin,'LinkedIn')}${link(d.email&&'mailto:'+d.email,'Email')}`;
 const cv=c=>d.resume?`<a class="btn ${c}" href="${esc(d.resume)}" download>Download Résumé</a>`:'';
 document.title=`${d.name} | ${d.role}`;$('#logo').textContent=d.initials;$('#logo').setAttribute('aria-label','Home');
 let h=`<div class="wrap hero" id="home">${d.photo?`<img src="${esc(d.photo)}" alt="Portrait of ${esc(d.name)}">`:''}<div><h1>${esc(d.name)}</h1><p class="role" aria-label="${esc(d.role)}"><span id="type" aria-hidden="true"></span></p><p>${esc(d.value)}</p><div class="row">${has(d.projects)?link('#projects','View Projects','btn main'):link('#experience','View Experience','btn main')}${cv('')}</div><div class="row">${social}</div><p class="row badge">${esc(d.availability)}</p></div></div>`;
 if(!d.availability)h=h.replace('<p class="row badge"></p>','');
 if(has(d.projects))h+=sec('projects','Projects',`<div class="row" id="filters"></div><input id="q" type="search" aria-label="Search projects" placeholder="Search by title, stack or keyword"><div class="grid" id="cards"></div>`);
 if(d.about)h+=sec('about','About me',`<p>${esc(d.about)}</p>`);
 if(has(d.skills))h+=sec('skills','Technical skills',`<div class="grid">${d.skills.map(s=>`<div class="card"><h3>${esc(s.category)}</h3>${chips(s.items)}</div>`).join('')}</div>`);
 const c=d.capstone;
 if(c)h+=sec('capstone',esc(c.title),`<div class="card">${['problem','architecture','evaluation','contribution','limitations'].filter(k=>c[k]).map(k=>`<h3>${k[0].toUpperCase()+k.slice(1)}</h3><p>${esc(c[k])}</p>`).join('')}<div class="row">${link(c.demo,'Live Demo')}${link(c.repo,'GitHub')}</div></div>`);
 if(has(d.experience))h+=sec('experience','Experience',`<ol class="time">${d.experience.map(x=>`<li><h3>${esc(x.role)}</h3><p>${esc(x.org)} <small>${esc(x.period)}</small></p>${has(x.points)?`<ul class="pts">${x.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ol>`);
 if(has(d.education))h+=sec('education','Education',`<div class="grid">${d.education.map(e=>`<div class="card"><h3>${esc(e.degree)}</h3><p>${esc(e.school)}, ${esc(e.years)}</p><p class="mute">${esc(e.note)}</p></div>`).join('')}</div>`);
 if(has(d.certifications))h+=sec('certifications','Certifications',`<ul class="pts">${d.certifications.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
 if(has(d.blog))h+=sec('blog','Blog',`<div class="grid">${d.blog.map(b=>`<div class="card">${link(b.url,esc(b.title),'')}</div>`).join('')}</div>`);
 if(d.github)h+=`<section class="wrap" id="repos" hidden><h2>Latest on GitHub</h2><div class="grid"></div></section>`;
 h+=sec('contact','Contact',`<form id="form" novalidate><label>Name<input name="name" autocomplete="name"></label><label>Email<input name="email" type="email" autocomplete="email"></label><label>Message<textarea name="message" rows="5"></textarea></label><button class="btn main">Send message</button><p id="msg" role="status"></p></form>`);
 $('#main').innerHTML=h;
 $('#links').innerHTML=['home','about','skills','projects','capstone','experience','contact'].filter(i=>document.getElementById(i)).map(i=>`<li><a href="#${i}">${i[0].toUpperCase()+i.slice(1)}</a></li>`).join('')+`<li>${cv('main')}</li>`;
 $('footer').innerHTML=`<div class="row" style="justify-content:center">${social}</div><p>© ${new Date().getFullYear()} ${esc(d.name)}. Last updated ${esc(d.lastUpdated)}.</p>`;
 type(d.role);if(has(d.projects))projects(d.projects);form(d);repos(d.github);observe();
}
function type(t){const el=$('#type');if(still)return el.textContent=t;let i=0;const n=()=>{el.textContent=t.slice(0,++i);if(i<t.length)setTimeout(n,70)};n()}
function projects(list){
 let f='All';const domains=['All',...new Set(list.map(p=>p.domain).filter(Boolean))];
 $('#filters').innerHTML=domains.map(x=>`<button aria-pressed="${x===f}" class="${x===f?'on':''}">${esc(x)}</button>`).join('');
 const draw=()=>{const q=$('#q').value.toLowerCase();
  $('#cards').innerHTML=list.map((p,i)=>(f==='All'||p.domain===f)&&JSON.stringify(p).toLowerCase().includes(q)?`<article class="card">${p.image?`<img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}">`:''}<h3>${esc(p.title)}</h3><small>${esc(p.domain)}</small><p>${esc(p.problem)}</p><p>${esc(p.solution)}</p>${chips(p.stack)}<div class="row">${link(p.demo,'Live Demo')}${link(p.repo,'GitHub')}<button data-i="${i}">View Case Study</button></div></article>`:'').join('')||'<p>No projects match this search.</p>'};
 $('#filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;f=b.textContent;for(const x of $('#filters').children){x.className=x===b?'on':'';x.setAttribute('aria-pressed',x===b)}draw()};
 $('#q').oninput=draw;draw();
 $('#cards').onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;const p=list[i],m=$('#modal');
  m.innerHTML=`<h2 id="mt">${esc(p.title)}</h2>${['problem','solution','stack','evaluation','contribution','limitations'].filter(k=>has(p[k])).map(k=>`<h3>${k[0].toUpperCase()+k.slice(1)}</h3><p>${esc([].concat(p[k]).join(', '))}</p>`).join('')}<form method="dialog" class="row"><button>Close</button></form>`;m.showModal()};
}
function form(d){$('#form').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),out=$('#msg');
 if(!v.name.trim()||!/^\S+@\S+\.\S+$/.test(v.email)||!v.message.trim())return out.textContent='Enter your name, a valid email and a message.';
 if(d.formspree){try{const r=await fetch(d.formspree,{method:'POST',headers:{Accept:'application/json'},body:new FormData(f)});if(!r.ok)throw 0;f.reset();out.textContent='Message sent. Thank you.'}catch(x){out.textContent='The message was not sent. Please email '+d.email}}
 else{location.href=`mailto:${d.email}?subject=${encodeURIComponent('Portfolio enquiry from '+v.name)}&body=${encodeURIComponent(v.message+'\n\nReply to: '+v.email)}`;out.textContent='Your email app should open with the message. Press send there.'}}}
async function repos(u){if(!u)return;try{const r=await fetch(`https://api.github.com/users/${encodeURIComponent(u)}/repos?sort=updated&per_page=12`);if(!r.ok)return;
 const a=(await r.json()).filter(x=>!x.fork).slice(0,6);if(!a.length)return;
 $('#repos .grid').innerHTML=a.map(x=>`<div class="card"><h3>${link(x.html_url,esc(x.name),'')}</h3><p>${esc(x.description)}</p><small>★ ${x.stargazers_count} ${esc(x.language)}</small></div>`).join('');$('#repos').hidden=false}catch(e){}}
function observe(){
 const a=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('#links a[href^="#"]').forEach(l=>l.classList.toggle('on',l.hash==='#'+e.target.id))}),{rootMargin:'-30% 0px -60% 0px'});
 const r=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');r.unobserve(e.target)}}));
 document.querySelectorAll('#home,main section').forEach(s=>{a.observe(s);if(s.id!=='home'){s.classList.add('js-reveal');r.observe(s)}});
}
