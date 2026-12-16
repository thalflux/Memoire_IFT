/* Mémoire IFT — logique de l'interface (serveur si disponible, sinon repli local) */
"use strict";

/* ---------- Données initiales (repli local si le serveur est injoignable) ---------- */
const COLORS = {
  "Meetup":"#173A6B","Formation":"#006A4E","Conférence":"#3E4A6B","Hackathon":"#8A2A3B","Atelier":"#0F4C5C","Rencontre":"#7A5C00"
};


/* Images locales (assets/) — à remplacer par les photos de l'Institut */
const IMAGES={
  "IFT-2026-014":"assets/hackathon.jpg","IFT-2026-009":"assets/musique.jpg",
  "IFT-2025-031":"assets/debat.jpg","IFT-2025-018":"assets/francophonie.jpg",
  "IFT-2024-042":"assets/cinema.jpg","IFT-2024-027":"assets/slam.jpg",
  "IFT-2024-011":"assets/photo.jpg","IFT-2023-036":"assets/litterature.jpg",
  "IFT-2023-019":"assets/jazz.jpg","IFT-2022-008":"assets/lecture.jpg"
};
const CAT_IMAGES={
  "Meetup":"assets/debat.jpg","Formation":"assets/jeunesse.jpg","Conférence":"assets/francophonie.jpg",
  "Hackathon":"assets/hackathon.jpg","Atelier":"assets/photo.jpg","Rencontre":"assets/musique.jpg"
};
const imgOf=a=>a.img||IMAGES[a.id]||CAT_IMAGES[a.cat]||CAT_IMAGES["Meetup"];

const SEED = [{"id": "IFT-2026-014", "title": "Hackathon IFT — Portail des communautés tech", "cat": "Hackathon", "date": "2026-12-19", "place": "Institut français du Togo, Lomé", "partner": "Les Pros de la Tech", "public": 120, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["hackathon", "jeunesse", "innovation"], "desc": "Finale du hackathon : les équipes présentent le portail de centralisation des communautés tech de Lomé, de leurs événements et des conventions.", "status": "pub"}, {"id": "IFT-2026-009", "title": "Meetup Python — Automatiser avec Python", "cat": "Meetup", "date": "2026-06-21", "place": "Institut français du Togo, Lomé", "partner": "Python Lomé", "public": 140, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["python", "meetup", "automatisation"], "desc": "Meetup mensuel : scripts d'automatisation, retours d'expérience et réseautage entre développeurs Python de Lomé.", "status": "pub"}, {"id": "IFT-2026-007", "title": "Atelier JavaScript — Premiers pas avec React", "cat": "Formation", "date": "2026-05-16", "place": "Institut français du Togo, Lomé", "partner": "JavaScript Lomé", "public": 85, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["javascript", "react", "atelier"], "desc": "Atelier pratique de trois heures : construire une première application React, déployée en fin de séance.", "status": "pub"}, {"id": "IFT-2025-031", "title": "Conférence Data et IA — L'IA au service du Togo", "cat": "Conférence", "date": "2025-11-08", "place": "Institut français du Togo, Lomé", "partner": "Data et IA Togo", "public": 260, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["data", "ia", "conférence"], "desc": "Conférence et table ronde sur les usages de l'intelligence artificielle dans l'éducation et l'administration togolaises.", "status": "pub"}, {"id": "IFT-2025-024", "title": "Formation cybersécurité — Hygiène numérique", "cat": "Formation", "date": "2025-09-20", "place": "Institut français du Togo, Lomé", "partner": "Cybersécurité Lomé", "public": 95, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["cybersécurité", "formation", "jeunesse"], "desc": "Formation d'une journée pour les jeunes : mots de passe, phishing, protection des données personnelles.", "status": "pub"}, {"id": "IFT-2025-018", "title": "Démo Robotique — Robots et capteurs", "cat": "Atelier", "date": "2025-07-12", "place": "Institut français du Togo, Lomé", "partner": "Robotique et IoT Lomé", "public": 70, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["robotique", "iot", "démo"], "desc": "Démonstrations de robots et d'objets connectés construits par les membres de la communauté.", "status": "pub"}, {"id": "IFT-2025-011", "title": "Women in Tech — Parcours de femmes développeuses", "cat": "Rencontre", "date": "2025-03-08", "place": "Institut français du Togo, Lomé", "partner": "Women in Tech Lomé", "public": 180, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["femmes", "tech", "témoignages"], "desc": "Témoignages et mentorat : des femmes togolaises racontent leur parcours dans les métiers du numérique.", "status": "pub"}, {"id": "IFT-2024-042", "title": "Meetup Les Pros de la Tech — Lancement du réseau", "cat": "Meetup", "date": "2024-10-05", "place": "Institut français du Togo, Lomé", "partner": "Les Pros de la Tech", "public": 210, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["meetup", "réseau", "communautés"], "desc": "Rencontre fondatrice du réseau des communautés tech hébergées à l'Institut, charte commune signée.", "status": "pub"}, {"id": "IFT-2024-027", "title": "Atelier Python — Analyse de données", "cat": "Formation", "date": "2024-06-15", "place": "Institut français du Togo, Lomé", "partner": "Python Lomé", "public": 60, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["python", "data", "pandas"], "desc": "Atelier pandas et visualisation pour débutants, jeux de données ouverts togolais.", "status": "pub"}, {"id": "IFT-2023-019", "title": "Conférence JavaScript — Le web moderne", "cat": "Conférence", "date": "2023-11-25", "place": "Institut français du Togo, Lomé", "partner": "JavaScript Lomé", "public": 150, "docs": ["Compte rendu.pdf", "Photos de l'événement", "Liste de présence (anonymisée)"], "tags": ["javascript", "web", "conférence"], "desc": "État de l'art du développement web moderne et retours de développeurs togolais en poste.", "status": "pub"}];

const PARTNERS = [{"name": "Les Pros de la Tech", "domain": "Communauté tech généraliste", "city": "Lomé", "since": 2021, "color": "#2456E6", "referent": "Référent LPT (exemple)", "membres": 850}, {"name": "Python Lomé", "domain": "Python et data", "city": "Lomé", "since": 2022, "color": "#173A6B", "referent": "Référente Python (exemple)", "membres": 420}, {"name": "JavaScript Lomé", "domain": "Web et JavaScript", "city": "Lomé", "since": 2022, "color": "#B45309", "referent": "Référent JS (exemple)", "membres": 510}, {"name": "Data et IA Togo", "domain": "Données et intelligence artificielle", "city": "Lomé", "since": 2023, "color": "#7C3AED", "referent": "Référente Data (exemple)", "membres": 365}, {"name": "Cybersécurité Lomé", "domain": "Sécurité informatique", "city": "Lomé", "since": 2023, "color": "#047857", "referent": "Référent Cyber (exemple)", "membres": 290}, {"name": "Robotique et IoT Lomé", "domain": "Robotique et objets connectés", "city": "Lomé", "since": 2024, "color": "#0E7490", "referent": "Référent IoT (exemple)", "membres": 180}, {"name": "Women in Tech Lomé", "domain": "Femmes dans la tech", "city": "Lomé", "since": 2022, "color": "#BE185D", "referent": "Référente WiT (exemple)", "membres": 340}];

const TIMELINE = [
  {year:"2012",count:"Premières fiches",text:"L'Institut commence à numériser affiches et programmes. Le fonds naît."},
  {year:"2016",count:"Partenaires",text:"Les communautés partenaires entrent dans l'archive avec leurs propres fiches."},
  {year:"2020",count:"Saison en ligne",text:"Concerts et débats diffusés en direct : les captations rejoignent l'archive."},
  {year:"2024",count:"Fonds enrichi",text:"Photos, affiches et comptes rendus enrichissent le fonds."},
  {year:"2026",count:"Mémoire IFT",text:"Tout est centralisé et cherchable, avec synchronisation Notion possible."}
];

/* ---------- État ---------- */
let archives = loadArchives();
let queue = loadQueue();
const state = {query:"",cat:"Toutes",year:"",sort:"recent",view:"grid",partner:"",expanded:false};

function loadArchives(){
  try{const raw=localStorage.getItem("memoire-ift-archives");if(raw)return JSON.parse(raw);}catch(e){}
  return structuredClone(SEED);
}
function loadQueue(){
  try{const raw=localStorage.getItem("memoire-ift-queue");if(raw)return JSON.parse(raw);}catch(e){}
  return [{id:"IFT-2026-015",title:"Atelier podcast — Voix de la médiathèque",cat:"Numérique",date:"2026-12-06",place:"Médiathèque",partner:"Les Pros de la Tech",public:28,docs:["Fiche atelier.pdf"],tags:["podcast","jeunesse"],desc:"Initiation au podcast pour les jeunes usagers de la médiathèque.",status:"wait"}];
}
function save(){
  try{
    localStorage.setItem("memoire-ift-archives",JSON.stringify(archives));
    localStorage.setItem("memoire-ift-queue",JSON.stringify(queue));
  }catch(e){}
}

/* ---------- Utilitaires ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const fmtDate=iso=>{const d=new Date(iso+"T12:00:00");return isNaN(d)?iso:d.toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});};
const yearOf=a=>String(a.date).slice(0,4);
let toastTimer;
function toast(msg){
  const t=$("#toast");t.textContent=msg;t.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3400);
}
function posterWord(a){
  const map={"Meetup":"Meetup","Formation":"Formation","Conférence":"Conférence","Hackathon":"Hackathon","Atelier":"Atelier","Rencontre":"Rencontre"};
  return map[a.cat]||a.cat;
}
function posterHTML(a){
  return `<div class="poster" style="background:${COLORS[a.cat]||"#173A6B"}">
    <img class="poster-img" src="${imgOf(a)}" alt="" loading="lazy" data-fallback>
    <div class="p-top"><span>${esc(a.cat)}</span><span>${esc(a.id)}</span></div>
    <div class="p-word">${esc(posterWord(a))}</div>
    <div class="p-date">${esc(fmtDate(a.date))} · ${esc(a.place||"Lomé")}</div>
  </div>`;
}

/* ---------- Registre + stats ---------- */
function renderRegister(){
  if(!$("#registerList"))return;
  $("#registerDate").textContent=new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"});
  const last=[...archives].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  $("#registerList").innerHTML=last.map(a=>`
    <li data-open="${esc(a.id)}" tabindex="0" role="button" aria-label="Ouvrir ${esc(a.title)}">
      <span class="ref">${esc(a.id.replace("IFT-",""))}</span>
      <span class="t">${esc(a.title)}<small>${esc(a.partner||"Institut français du Togo")}</small></span>
      <span class="d">${esc(yearOf(a))}</span>
    </li>`).join("");
}
function liveStats(){
  const v={archives:archives.length,partners:PARTNERS.length,
    docs:archives.reduce((s,x)=>s+((x.docs||[]).length),0),cats:new Set(archives.map(x=>x.cat)).size};
  document.querySelectorAll("[data-stat]").forEach(el=>{el.dataset.count=v[el.dataset.stat]||0;});
}
function animateStats(){
  document.querySelectorAll("[data-count]").forEach(el=>{
    const target=+el.dataset.count,t0=performance.now(),dur=1300;
    const tick=t=>{const p=Math.min(1,(t-t0)/dur);el.textContent=Math.round(target*(1-Math.pow(1-p,3))).toLocaleString("fr-FR");if(p<1)requestAnimationFrame(tick);};
    requestAnimationFrame(tick);
  });
}

/* ---------- Archives : filtres + grille ---------- */
function renderChips(){
  const cats=["Toutes",...Object.keys(COLORS)];
  $("#catChips").innerHTML=cats.map(c=>`<button type="button" class="chip ${state.cat===c?"active":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
}
function renderYears(){
  const years=[...new Set(archives.map(yearOf))].sort().reverse();
  $("#yearSelect").innerHTML=`<option value="">Toutes</option>`+years.map(y=>`<option ${state.year===y?"selected":""}>${y}</option>`).join("");
}
function filtered(){
  const q=norm(state.query);
  let list=archives.filter(a=>{
    if(state.cat!=="Toutes"&&a.cat!==state.cat)return false;
    if(state.year&&yearOf(a)!==state.year)return false;
    if(state.partner&&a.partner!==state.partner)return false;
    if(q){
      const hay=norm([a.title,a.cat,a.partner,a.place,yearOf(a),(a.tags||[]).join(" "),a.desc].join(" "));
      if(!q.split(/\s+/).every(w=>hay.includes(w)))return false;
    }
    return true;
  });
  if(state.sort==="recent")list.sort((a,b)=>b.date.localeCompare(a.date));
  if(state.sort==="old")list.sort((a,b)=>a.date.localeCompare(b.date));
  if(state.sort==="az")list.sort((a,b)=>a.title.localeCompare(b.title,"fr"));
  return list;
}
function renderGrid(){
  const all=filtered();
  const noFilter=!state.query&&state.cat==="Toutes"&&!state.year&&!state.partner;
  const list=(noFilter&&!state.expanded)?all.slice(0,4):all;
  const grid=$("#archiveGrid");
  grid.className="grid"+(state.view==="list"?" list":"");
  const sideImgs=a=>{const own=imgOf(a);const pool=[...archives.filter(x=>x.id!==a.id&&x.cat===a.cat).map(imgOf),...Object.values(CAT_IMAGES)];return [...new Set(pool)].filter(s=>s!==own).slice(0,2);};
  const folderHTML=a=>{const [l,r]=sideImgs(a);return `
    <button type="button" class="card folder-card folder" data-open="${esc(a.id)}" aria-label="Ouvrir ${esc(a.title)}">
      <span class="folder-art">
        <span class="folder-back"></span>
        <img class="fo-card fo-l" src="${l}" alt="" loading="lazy">
        <img class="fo-card fo-m" src="${imgOf(a)}" alt="" loading="lazy" data-fallback>
        <img class="fo-card fo-r" src="${r}" alt="" loading="lazy">
        <span class="folder-glass"><span class="folder-go" aria-hidden="true">↗</span></span>
      </span>
      <strong class="folder-title">${esc(a.title)}</strong>
      <span class="folder-pill">${esc(a.cat)} · ${esc(yearOf(a))}</span>
    </button>`;};
  const blogHTML=list.map((a,i)=>`
    <button type="button" class="card blog-card ${i===0?"blog-featured":""}" data-open="${esc(a.id)}">
      <span class="blog-img"><img src="${imgOf(a)}" alt="" loading="lazy" data-fallback><span class="blog-chip">${esc(a.cat)}</span></span>
      <span class="card-body blog-body">
        ${i===0?`<span class="blog-chip inline">${esc(a.cat)}</span>`:""}
        <h3><span class="feat-word">${esc(a.title).split(" ")[0]}</span> ${esc(a.title).split(" ").slice(1).join(" ")}</h3>
        <span class="blog-meta">${esc(a.place||"Lomé")} · ${esc(fmtDate(a.date))}</span>
        <span class="blog-desc">${esc(a.desc||"")}</span>
        <span class="card-foot blog-foot"><span>● ${(a.docs||[]).length} documents · ${(a.public||0).toLocaleString("fr-FR")} pers.</span><span class="blog-by">avec ${esc(a.partner||"l'Institut")}</span></span>
      </span>
    </button>`).join("");

  grid.innerHTML=state.view==="list"?blogHTML:list.map(folderHTML).join("");
  $("#emptyState").hidden=list.length>0;
  const showBtn=$("#showAllArchives");
  if(showBtn){
    showBtn.hidden=!(noFilter&&all.length>4);
    showBtn.textContent=state.expanded?"Réduire la sélection":`Voir toutes les archives (${all.length})`;
  }
  const bits=[noFilter&&!state.expanded?`${list.length} archives sur ${all.length}`:`${list.length} archive${list.length>1?"s":""}`];
  if(state.partner)bits.push(`partenaire : ${state.partner}`);
  if(state.query)bits.push(`pour « ${state.query} »`);
  $("#resultCount").textContent=bits.join(" · ");
  $("#resetFilters").hidden=!(state.query||state.cat!=="Toutes"||state.year||state.partner);
}
function applySearch(q,scroll=true){
  state.query=q.trim();$("#heroInput").value=state.query;
  renderGrid();
  if(scroll)$("#archives").scrollIntoView({behavior:"smooth"});
}

/* ---------- Fiche détail (drawer) ---------- */
function openDrawer(id){
  const a=archives.find(x=>x.id===id)||queue.find(x=>x.id===id);
  if(!a)return;
  $("#drawerContent").innerHTML=`
    ${posterHTML(a)}
    <div class="drawer-body">
      <p class="num">Fiche ${esc(a.id)} · ${a.status==="wait"?"En validation":"Publiée"}</p>
      <h3>${esc(a.title)}</h3>
      <p class="desc">${esc(a.desc||"Fiche en cours de documentation.")}</p>
      <dl class="fact-grid">
        <div><dt>Date</dt><dd>${esc(fmtDate(a.date))}</dd></div>
        <div><dt>Lieu</dt><dd>${esc(a.place||"—")}</dd></div>
        <div><dt>Partenaire</dt><dd>${esc(a.partner||"—")}</dd></div>
        <div><dt>Public</dt><dd>${(a.public||0).toLocaleString("fr-FR")} personnes</dd></div>
      </dl>
      <div class="tags">${(a.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>
      <h4>Documents archivés</h4>
      <ul class="doc-list">${(a.docs||[]).map(d=>`<li><span>${esc(d)}</span><span class="mono">Notion ↗</span></li>`).join("")||"<li>Aucun document pour le moment.</li>"}</ul>
      <div class="drawer-actions">
        <button class="btn btn-blue" type="button" id="drawerExport">Exporter la fiche</button>
        <button class="btn btn-outline" type="button" id="drawerNotion">Copier le lien Notion</button>
      </div>
    </div>`;
  $("#drawer").classList.add("open");
  $("#drawer").setAttribute("aria-hidden","false");
  $("#scrim").hidden=false;
  document.body.style.overflow="hidden";
  $("#drawerExport").onclick=()=>download(`${a.id}.json`,JSON.stringify(a,null,2),"application/json");
  $("#drawerNotion").onclick=async()=>{
    const link=`https://notion.so/memoire-ift/${a.id.toLowerCase()}`;
    try{await navigator.clipboard.writeText(link);toast("Lien Notion copié : "+link);}
    catch(e){toast(link);}
  };
}
function closeDrawer(){
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden","true");
  $("#scrim").hidden=true;
  document.body.style.overflow="";
}

/* ---------- Partenaires ---------- */
/* Annuaire partenaires : carrousel 3D courbe + tuiles flottantes + bande logos */
const PARTNER_IMAGES={
  "Collectif Scènes de Lomé":"assets/musique.jpg","Association Ciné-Togo":"assets/cinema.jpg",
  "Collectif Slam Lomé":"assets/slam.jpg","Réseau des écoles partenaires":"assets/francophonie.jpg",
  "Université de Lomé":"assets/debat.jpg","Studio Kossi":"assets/photo.jpg",
  "Les Pros de la Tech":"assets/hackathon.jpg"
};

/* Vraies icones pictogrammes (style Lucide, SVG) par domaine partenaire */
const svgIcon=inner=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const PARTNER_ICONS={
  "Collectif Scènes de Lomé":svgIcon('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  "Association Ciné-Togo":svgIcon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>'),
  "Collectif Slam Lomé":svgIcon('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/>'),
  "Réseau des écoles partenaires":svgIcon('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.5"/><path d="M22 10v6"/>'),
  "Université de Lomé":svgIcon('<path d="M3 22h18M12 2 3 7h18l-9-5zM6 7v13M10 7v13M14 7v13M18 7v13M4 20h16"/>'),
  "Studio Kossi":svgIcon('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3.5"/>'),
  "Les Pros de la Tech":svgIcon('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>')
};
/* Logos des partenaires : marques pleines + mot-symbole. Pour mettre les vrais logos,
   ajouter un champ  logo:"assets/logos/nom.svg"  à un partenaire (PARTNERS) : il remplace la marque dessinée. */
const lg=b=>`<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">${b}</svg>`;
const PARTNER_LOGOS={
  "Collectif Scènes de Lomé":[lg('<rect x="3.5" y="12" width="4" height="8" rx="2"/><rect x="10" y="7" width="4" height="18" rx="2"/><rect x="16.5" y="3" width="4" height="26" rx="2"/><rect x="23" y="9" width="4" height="14" rx="2"/>'),"Scènes de Lomé"],
  "Association Ciné-Togo":[lg('<path fill-rule="evenodd" d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26zM16 5.9a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM16 20.9a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM8.5 13.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM23.5 13.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM16 13.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z"/>'),"ciné·togo"],
  "Collectif Slam Lomé":[lg('<path fill-rule="evenodd" d="M6 4h20a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H15l-6.5 5.5V23H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM9 10h14v2.3H9zM9 15h9v2.3H9z"/>'),"Slam Lomé"],
  "Réseau des écoles partenaires":[lg('<path d="M16 5 2 12l14 7 14-7z"/><path d="M8 16.5v5.2c0 1.9 3.6 3.8 8 3.8s8-1.9 8-3.8v-5.2L16 21z"/><rect x="28" y="13" width="2" height="9" rx="1"/>'),"Écoles partenaires"],
  "Université de Lomé":[lg('<path d="M16 3 2.5 10v2.5h27V10z"/><rect x="5" y="15" width="3.6" height="10"/><rect x="11" y="15" width="3.6" height="10"/><rect x="17.4" y="15" width="3.6" height="10"/><rect x="23.4" y="15" width="3.6" height="10"/><rect x="2.5" y="27" width="27" height="3" rx="1"/>'),"Université de Lomé"],
  "Studio Kossi":[lg('<path fill-rule="evenodd" d="M16 2.5a13.5 13.5 0 1 0 0 27 13.5 13.5 0 0 0 0-27zm0 4.2a9.3 9.3 0 1 1 0 18.6 9.3 9.3 0 0 1 0-18.6z"/><circle cx="16" cy="16" r="4.6"/>'),"Studio Kossi"],
  "Les Pros de la Tech":[lg('<path fill-rule="evenodd" d="M8 8h16v16H8zM12.5 12.5v7h7v-7z"/><rect x="11" y="3" width="2.4" height="4"/><rect x="18.6" y="3" width="2.4" height="4"/><rect x="11" y="25" width="2.4" height="4"/><rect x="18.6" y="25" width="2.4" height="4"/><rect x="3" y="11" width="4" height="2.4"/><rect x="3" y="18.6" width="4" height="2.4"/><rect x="25" y="11" width="4" height="2.4"/><rect x="25" y="18.6" width="4" height="2.4"/>'),"Pros de la Tech"]
};
const partnerIcon=p=>p.logo?`<img class="logo-img" src="${esc(p.logo)}" alt="">`:(PARTNER_LOGOS[p.name]||PARTNER_LOGOS["Collectif Scènes de Lomé"])[0];
const partnerShort=p=>(PARTNER_LOGOS[p.name]||[0,p.name])[1];
let partnerIndex=0;
const partnerInitials=p=>p.name.split(/\s+/).filter(w=>/[A-ZÀ-Þ]/.test(w[0])).slice(0,2).map(w=>w[0]).join("");
function renderPartners(){
  if(!$("#logoStrip"))return;
  $("#logoStrip").innerHTML=`<span class="logo-strip-label">Ils créent avec nous :</span>`+PARTNERS.map((p,i)=>
    `<button type="button" class="logo-word lw-${i} ${i===partnerIndex?"active":""}" data-stage-go="${i}" aria-label="${esc(p.name)}"><span class="logo-word-icon">${partnerIcon(p)}</span><span class="lw-text">${esc(partnerShort(p))}</span></button>`).join("");
  const facts=$("#stageFacts");
  if(facts)facts.innerHTML=[`${PARTNERS.length} communautés partenaires actives, de Lomé à tout le Togo.`,`${archives.length} événements archivés, avec leurs photos et leurs documents.`,`Une même mémoire partagée depuis ${Math.min(...PARTNERS.map(p=>p.since))}.`].map(t=>`<p>${t}</p>`).join("");
  const spots=[[7,6],[83,3],[0,48],[91,44],[13,84],[78,82],[19,27]];
  const pairs=[[0,2],[2,4],[1,3],[3,5]]; /* traits courbes entre logos voisins, dans les marges (comme Frame) */
  const lines=pairs.map(([p,q])=>{const A=[spots[p][0]+2.2,spots[p][1]+3],B=[spots[q][0]+2.2,spots[q][1]+3],left=A[0]<50,mx=left?Math.min(A[0],B[0])-5:Math.max(A[0],B[0])+5,my=(A[1]+B[1])/2;return `<path d="M${A[0]} ${A[1]} Q${mx} ${my} ${B[0]} ${B[1]}"/>`;}).join("");
  if($("#stageFloats"))$("#stageFloats").innerHTML=`<svg class="stage-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`+PARTNERS.map((p,i)=>{
    const n=archives.filter(a=>a.partner===p.name).length;
    return `<button type="button" class="float-tile ${i===partnerIndex?"active":""}" data-stage-go="${i}" style="left:${spots[i][0]}%;top:${spots[i][1]}%;--tilt:${[-6,5,-4,6,-5,4,-3][i]}deg;--c:${p.color};--d:${i*.7}s" aria-label="${esc(p.name)} : ${n} événement${n>1?"s":""}">
      <span class="float-logo">${partnerIcon(p)}</span>
      <span class="float-badge">${n||""}</span>
    </button>`;
  }).join("");
  layoutStage();
}
function layoutStage(){
  const total=PARTNERS.length;
  partnerIndex=((partnerIndex%total)+total)%total;
  const p=PARTNERS[partnerIndex],cap=$("#stageCaption"); if(!cap)return;
  const mine=archives.filter(a=>a.partner===p.name).sort((a,b)=>b.date.localeCompare(a.date));
  cap.innerHTML=`
    <span class="sp-logo" style="--c:${p.color}">${partnerIcon(p)}</span>
    <span class="sp-main">
      <span class="stage-num">#${String(partnerIndex+1).padStart(2,"0")} / ${String(total).padStart(2,"0")}</span>
      <strong>${esc(p.name)}</strong>
      <span class="sp-domain">${esc(p.domain)} · ${esc(p.city)}</span>
    </span>
    <span class="sp-meta">
      <span><b>Depuis</b>${p.since}</span>
      <span><b>Archivé</b>${mine.length} événement${mine.length>1?"s":""}</span>
      ${mine[0]?`<span><b>Dernier</b>${esc(mine[0].title)}</span>`:""}
    </span>`;
  document.querySelectorAll(".logo-word,.float-tile").forEach((el,i)=>el.classList.toggle("active",i%total===partnerIndex));
}
function goPartner(i){partnerIndex=i;layoutStage();}
function openPartnerArchives(){
  const p=PARTNERS[partnerIndex];
  state.partner=p.name;state.query="";$("#heroInput").value="";
  renderGrid();$("#archives").scrollIntoView({behavior:"smooth"});
  toast("Archives de "+p.name);
}
document.addEventListener("click",e=>{
  const card=e.target.closest("[data-stage]");
  if(card){const i=+card.dataset.stage;if(i===partnerIndex)openPartnerArchives();else goPartner(i);return;}
  const go=e.target.closest("[data-stage-go]");
  if(go){goPartner(+go.dataset.stageGo);return;}
});
const _sp=$("#stagePrev"),_sn=$("#stageNext"),_sc=$("#stageCta");
if(_sp)_sp.addEventListener("click",()=>goPartner(partnerIndex-1));
if(_sn)_sn.addEventListener("click",()=>goPartner(partnerIndex+1));
if(_sc)_sc.addEventListener("click",openPartnerArchives);

/* ---------- Chronologie ---------- */
function renderTimeline(){
  const icons=[
    '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    '<polygon points="6 3 20 12 6 21 6 3"/>',
    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>'
  ];
  const wave=`<svg class="tl-wave" viewBox="0 0 1200 430" preserveAspectRatio="none" aria-hidden="true">
    <path class="tl-wave-shadow" d="M-10 336 L120 336 C240 336,240 132,360 132 C480 132,480 336,600 336 C720 336,720 132,840 132 C960 132,960 336,1080 336 C1140 336,1180 312,1210 292"/>
    <path class="tl-wave-line" d="M-10 324 L120 324 C240 324,240 120,360 120 C480 120,480 324,600 324 C720 324,720 120,840 120 C960 120,960 324,1080 324 C1140 324,1180 300,1210 280"/>
  </svg>`;
  $("#timeline").innerHTML=wave+TIMELINE.map((t,i)=>`
    <div class="tl-item ${i%2?"up":"down"}">
      <span class="tl-ghost" aria-hidden="true">${i+1}</span>
      <div class="tl-text">
        <div class="tl-year">${t.year}</div>
        <div class="tl-count">${esc(t.count)}</div>
        <p>${esc(t.text)}</p>
      </div>
      <span class="tl-node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[i]}</svg></span>
    </div>`).join("")+'<i class="tl-dot" aria-hidden="true"></i>';
  requestAnimationFrame(drawTimeline);
}
/* La courbe se dessine au fil du défilement */
function drawTimeline(){
  const sec=$("#chronologie"),tl=$("#timeline"); if(!sec||!tl)return;
  const items=tl.querySelectorAll(".tl-item"),path=tl.querySelector(".tl-wave-line"),dot=tl.querySelector(".tl-dot");
  if(!path||!dot)return;
  const vh=innerHeight,calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(matchMedia("(max-width:820px)").matches){items.forEach(el=>el.classList.toggle("on",calm||el.getBoundingClientRect().top<vh*.85));return;}
  const r=sec.getBoundingClientRect();
  const pinned=matchMedia("(min-height:660px)").matches&&!calm;
  const raw=pinned?-r.top/Math.max(1,r.height-vh):(vh*.8-tl.getBoundingClientRect().top)/(vh*.6);
  const p=calm?1:Math.min(1,Math.max(0,.12+raw*1.05));
  tl.style.setProperty("--p",p);
  let lo=0,hi=path.getTotalLength();
  for(let k=0;k<18;k++){const m=(lo+hi)/2;path.getPointAtLength(m).x<p*1200?lo=m:hi=m;}
  const pt=path.getPointAtLength(lo);
  dot.style.left=pt.x/12+"%";dot.style.top=pt.y/4.3+"%";dot.style.opacity=p>=1?0:1;
  items.forEach((el,i)=>el.classList.toggle("on",p>=.08+.2*i));
}
addEventListener("scroll",()=>requestAnimationFrame(drawTimeline),{passive:true});
addEventListener("resize",drawTimeline);

/* ---------- Assistant IA (local, sourcé) ---------- */
function answerQuestion(qRaw){
  const q=norm(qRaw);
  const stop=new Set(["quels","quel","quelle","quelles","les","des","de","du","la","le","en","a","au","aux","et","ont","ete","archives","archive","evenements","evenement","partenaires","partenaire","travaillent","sur","que","s","est","il","passe","combien","total","montre","moi","cherche","trouve"]);
  const words=q.split(/[^a-z0-9]+/).filter(w=>w&&!stop.has(w));
  if(/combien/.test(q)){
    return {text:`L'archive compte ${archives.length} fiches publiées, ${queue.length} en validation, et ${PARTNERS.length} communautés partenaires référencées.`,sources:[]};
  }
  const scored=archives.map(a=>{
    const hay=norm([a.title,a.cat,a.partner,a.place,yearOf(a),(a.tags||[]).join(" "),a.desc].join(" "));
    return {a,score:words.filter(w=>hay.includes(w)).length};
  }).filter(x=>x.score>0).sort((x,y)=>y.score-x.score||y.a.date.localeCompare(x.a.date));
  if(!scored.length){
    return {text:"Je n'ai trouvé aucune fiche correspondante. Essayez un mot-clé comme « musique », « slam », « cinéma » ou une année comme 2024. Vous pouvez aussi déposer cette archive si elle n'existe pas encore.",sources:[]};
  }
  const top=scored.slice(0,4).map(x=>x.a);
  const totalPublic=top.reduce((s,a)=>s+(a.public||0),0);
  const lines=top.map(a=>`• ${a.title} (${fmtDate(a.date)}, ${a.place}) — avec ${a.partner}.`).join("\n");
  return {
    text:`J'ai trouvé ${scored.length} fiche${scored.length>1?"s":""} correspondante${scored.length>1?"s":""}, pour environ ${totalPublic.toLocaleString("fr-FR")} personnes touchées sur les principales :\n${lines}`,
    sources:top
  };
}
function ask(q){
  if(!q.trim())return;
  const chat=$("#chat");
  chat.insertAdjacentHTML("beforeend",`<div class="msg msg-user"><span class="msg-who">Vous</span><p>${esc(q)}</p></div>`);
  const {text,sources}=answerQuestion(q);
  const src=sources.length?`<div class="sources">Sources : ${sources.map(a=>`<button type="button" data-open="${esc(a.id)}">${esc(a.id)}</button>`).join("")}</div>`:"";
  chat.insertAdjacentHTML("beforeend",`<div class="msg msg-ai"><span class="msg-who">Assistant Mémoire IFT</span><p>${esc(text).replace(/\n/g,"<br>")}</p>${src}</div>`);
}

/* ---------- Validation + Notion + exports ---------- */

/* ---------- Dashboard admin ---------- */
function renderDashboard(){
  const stats=$("#dashStats"); if(!stats) return;
  const docs=archives.reduce((t,a)=>t+(a.docs||[]).length,0);
  const cards=[
    [archives.length,"Archives publiées","#2563EB",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>`],
    [queue.length,"En attente de validation","#B45309",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`],
    [PARTNERS.length,"Communautés partenaires","#047857",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>`],
    [docs,"Documents liés","#7C3AED",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/></svg>`]
  ];
  stats.innerHTML=cards.map(([n,l,c,i])=>`<div class="dash-stat"><span class="dash-stat-ico" style="background:${c}1a;color:${c}">${i}</span><div><strong>${n}</strong><small>${l}</small></div></div>`).join("");
  const qc=$("#dashQueueCount"); if(qc) qc.textContent=queue.length?`(${queue.length})`:"";
  const years={}; archives.forEach(a=>{const y=String(a.date).slice(0,4);years[y]=(years[y]||0)+1;});
  const ys=Object.keys(years).sort(); const max=Math.max(1,...Object.values(years));
  $("#dashChart").innerHTML=ys.map(y=>`<div class="dash-bar-wrap"><span>${years[y]}</span><div class="dash-bar" style="height:${Math.max(14,years[y]/max*100)}%"></div><small>${y}</small></div>`).join("");
  const q=($("#dashSearch")?.value||"").toLowerCase();
  const recent=[...archives].sort((a,b)=>String(b.date).localeCompare(String(a.date)))
    .filter(a=>!q||(a.title+" "+a.partner+" "+a.cat).toLowerCase().includes(q)).slice(0,5);
  $("#dashRecent").innerHTML=recent.length?`<div class="dash-recent-grid">${recent.map(a=>`
    <button type="button" class="dash-card" data-open="${esc(a.id)}">
      <span class="dash-card-img"><img src="${imgOf(a)}" alt="" loading="lazy" data-fallback><span class="dash-chip dash-card-chip">${esc(a.cat)}</span></span>
      <span class="dash-card-body">
        <strong>${esc(a.title)}</strong>
        <small class="dash-card-meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>${esc(fmtDate(a.date))}</small>
        <small class="dash-card-meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>${esc(a.place||"IFT Lomé")}</small>
        <span class="dash-card-foot"><span>${esc(a.partner||"")}</span><span class="dash-card-arrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span></span>
      </span>
    </button>`).join("")}</div>`:`<p class="queue-empty">Aucune archive ne correspond.</p>`;
  $("#dashPartners").innerHTML=PARTNERS.map(pt=>{
    const n=archives.filter(a=>a.partner===pt.name).length;
    return `<div class="dash-partner"><span class="dash-partner-ico">${partnerIcon(pt)}</span><span class="dash-row-main"><strong>${esc(pt.name)}</strong><small>${esc(pt.domain||"")} · ${esc(pt.city||"")}</small></span><span class="dash-chip">${n} archive${n>1?"s":""}</span></div>`;
  }).join("");
  $("#dashSidePartners").innerHTML=PARTNERS.slice(0,3).map(pt=>`<div class="dash-side-partner"><span class="dash-partner-ico">${partnerIcon(pt)}</span><span><strong>${esc(pt.name)}</strong><small>${esc(pt.domain||"")}</small></span></div>`).join("");
  renderFolders();
}
/* Vues du dashboard : chaque entree du menu affiche sa propre vue */
const DASH_VIEWS={dashboard:null,queue:"queuePanel",recent:"recentPanel",folders:"foldersPanel",subs:"subsPanel",notion:"notionPanel",partners:"partnersPanel",conventions:"conventionsPanel",bilan:"bilanPanel",journal:"journalPanel"};
function showDashView(view){
  document.querySelectorAll("[data-dash-view]").forEach(b=>b.classList.toggle("active",b.dataset.dashView===view));
  const only=DASH_VIEWS[view];
  ["queuePanel","recentPanel","statsPanel","notionPanel","partnersPanel","foldersPanel","subsPanel","conventionsPanel","bilanPanel","journalPanel"].forEach(id=>{
    const el=document.getElementById(id); if(el)el.classList.toggle("dash-view-hidden",Boolean(only)&&id!==only);
  });
  const hero=document.querySelector(".dash-hero"),stats=document.getElementById("dashStats");
  if(hero)hero.classList.toggle("dash-view-hidden",Boolean(only));
  if(stats)stats.classList.toggle("dash-view-hidden",Boolean(only));
  const fp=document.getElementById("foldersPanel"),grid=document.querySelector(".dash-grid");
  if(fp)fp.classList.toggle("dash-view-hidden",view!=="folders");
  if(grid)grid.classList.toggle("dash-view-hidden",view==="folders"||view==="subs");
  const sp=document.getElementById("subsPanel"); if(sp)sp.classList.toggle("dash-view-hidden",view!=="subs");
  if(view==="subs")renderSubs();
  document.querySelector(".dash-main")?.scrollTo({top:0});
}
document.addEventListener("click",e=>{
  const go=e.target.closest("[data-dash-view]");
  if(go)showDashView(go.dataset.dashView);
});
$("#dashSearch")?.addEventListener("input",renderDashboard);

/* ---------- Dossiers : vue type Drive (catégories / années / partenaires) ---------- */
const FOLDER={group:"cat",open:null,expanded:new Set()};
const GROUPS={cat:["Catégories",x=>x.cat||"Sans catégorie"],year:["Années",x=>String(x.date).slice(0,4)],partner:["Partenaires",x=>x.partner||"Sans partenaire"]};
const EXT_COLOR={pdf:"#DC2626",pptx:"#EA580C",ppt:"#EA580C",docx:"#2563EB",doc:"#2563EB",xlsx:"#16A34A",xls:"#16A34A",jpg:"#7C3AED",jpeg:"#7C3AED",png:"#7C3AED",mp4:"#DB2777",mp3:"#0891B2",zip:"#6B7280"};
const initials=n=>String(n).split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
function renderFolders(){
  const box=$("#foldersView"); if(!box)return;
  const [gLabel,keyOf]=GROUPS[FOLDER.group];
  const q=($("#dashSearch")?.value||"").toLowerCase();
  const base=archives.filter(x=>!q||(x.title+" "+x.partner+" "+x.cat+" "+x.id+" "+(x.tags||[]).join(" ")).toLowerCase().includes(q));
  const map=new Map(); base.forEach(x=>{const k=keyOf(x);if(!map.has(k))map.set(k,[]);map.get(k).push(x);});
  if(FOLDER.open&&!map.has(FOLDER.open))FOLDER.open=null;
  const folders=[...map.entries()].map(([name,items])=>({name,n:items.length,
    last:items.map(x=>x.date).sort().pop(),docs:items.reduce((s,x)=>s+(x.docs||[]).length,0),
    partners:[...new Set(items.map(x=>x.partner).filter(Boolean))].slice(0,3)}))
    .sort((x,y)=>FOLDER.group==="year"?y.name.localeCompare(x.name):String(y.last).localeCompare(String(x.last)));
  const files=(FOLDER.open?map.get(FOLDER.open):base).slice().sort((x,y)=>String(y.date).localeCompare(String(x.date)));
  const seg=Object.entries(GROUPS).map(([k,[l]])=>`<button type="button" class="${FOLDER.group===k?"on":""}" data-fgroup="${k}">${l}</button>`).join("");
  const crumb=`<span class="fold-crumb"><button type="button" data-fclear>Archives</button> › ${esc(gLabel)}${FOLDER.open?` › <strong>${esc(FOLDER.open)}</strong>`:""}</span>`;
  const cards=folders.map(f=>`<button type="button" class="fold${FOLDER.open===f.name?" on":""}" data-folder="${esc(f.name)}">
    <span class="fold-top"><span>Dossier</span><span class="fold-av">${f.partners.map(p=>`<i title="${esc(p)}">${esc(initials(p))}</i>`).join("")}</span></span>
    <span class="fold-name">${esc(f.name)}</span>
    <small>${f.n} archive${f.n>1?"s":""} · ${f.docs} document${f.docs>1?"s":""}</small>
    <small>Dernière modification : ${esc(fmtDate(f.last))}</small></button>`).join("");
  const rows=files.map(x=>{
    const open=FOLDER.expanded.has(x.id),nd=(x.docs||[]).length,col=COLORS[x.cat]||"#173A6B";
    const docs=open?`<div class="fdocs">${nd?(x.docs).map(d=>{const m=String(d).match(/\.([a-z0-9]{2,4})$/i),e=m?m[1].toLowerCase():"";
      return `<span class="fdoc"><span class="fico" style="background:${EXT_COLOR[e]||"#64748B"}">${esc(e||"•")}</span>${esc(d)}</span>`;}).join(""):`<span class="fdoc">Aucun document rattaché</span>`}</div>`:"";
    return `<div class="frow"><button type="button" class="fname" data-open="${esc(x.id)}"><span class="fico" style="background:${col}">${esc((x.cat||"?")[0])}</span><span><b>${esc(x.title)}</b><em>${esc(x.id)} · ${esc(x.cat)}</em></span></button>
      <span>${esc(x.partner||"—")}</span><span>${esc(fmtDate(x.date))}</span><span>${nd} doc${nd>1?"s":""}</span>
      <span class="fact"><button type="button" data-ftoggle="${esc(x.id)}" aria-expanded="${open}">${open?"Masquer":"Documents"}</button><button type="button" class="danger" data-fdel="${esc(x.id)}">Supprimer</button></span></div>${docs}`;}).join("");
  box.innerHTML=`<div class="fold-bar">${crumb}<span class="fold-seg" role="group" aria-label="Regrouper par">${seg}</span></div>
    <p class="fold-label">${FOLDER.open?"Dossier sélectionné":"Dossiers"} · ${folders.length}</p>
    ${folders.length?`<div class="fold-grid">${cards}</div>`:`<p class="queue-empty">Aucune archive ne correspond.</p>`}
    <p class="fold-label">${FOLDER.open?esc(FOLDER.open):"Toutes les archives"} · ${files.length}</p>
    <div class="ftable"><div class="frow head"><span>Nom</span><span>Partenaire</span><span>Date</span><span>Taille</span><span></span></div>${rows||`<p class="queue-empty">Aucune archive.</p>`}</div>`;
}
async function renderSubs(){
  const box=$("#subsView"); if(!box)return;
  if(!API||!adminToken){box.innerHTML='<p class="queue-empty">La liste des abonnés n\'est disponible qu\'avec le serveur, une fois connecté.</p>';return;}
  box.innerHTML='<p class="queue-empty">Chargement…</p>';
  try{
    const l=(await apiFetch("/api/admin/subscribers")).slice().reverse();
    box.innerHTML=`<div class="fold-bar"><span class="fold-crumb">Abonnés à la newsletter · ${l.length}</span><button type="button" class="btn btn-blue" data-export-subs>Exporter en CSV</button></div>`+
      (l.length?`<div class="ftable"><div class="frow head subs"><span>Email</span><span>Inscrit le</span></div>${l.map(s=>`<div class="frow subs"><span>${esc(s.email)}</span><span>${esc(new Date(s.date).toLocaleString("fr-FR",{dateStyle:"medium",timeStyle:"short"}))}</span></div>`).join("")}</div>`:'<p class="queue-empty">Aucun abonné pour l\'instant.</p>');
  }catch(e){box.innerHTML=`<p class="queue-empty">Chargement impossible : ${esc(e.message)}</p>`;}
}
async function deleteArchive(id){
  const x=archives.find(y=>y.id===id); if(!x)return;
  if(!confirm(`Supprimer définitivement « ${x.title} » ?\nCette action est irréversible.`))return;
  if(API&&adminToken){
    try{await apiFetch(`/api/admin/archives/${encodeURIComponent(id)}/delete`,{method:"POST",body:"{}"});}
    catch(e){toast("Suppression impossible : "+e.message);return;}
  }
  archives=archives.filter(y=>y.id!==id); FOLDER.expanded.delete(id); save(); refreshAll();
  toast("Archive supprimée : "+x.title);
}
document.addEventListener("click",e=>{
  const t=e.target,g=t.closest("[data-fgroup]");
  if(g){FOLDER.group=g.dataset.fgroup;FOLDER.open=null;renderFolders();return;}
  if(t.closest("[data-fclear]")){FOLDER.open=null;renderFolders();return;}
  const f=t.closest("[data-folder]");
  if(f){FOLDER.open=FOLDER.open===f.dataset.folder?null:f.dataset.folder;renderFolders();return;}
  const tg=t.closest("[data-ftoggle]");
  if(tg){const id=tg.dataset.ftoggle;FOLDER.expanded.has(id)?FOLDER.expanded.delete(id):FOLDER.expanded.add(id);renderFolders();return;}
  const d=t.closest("[data-fdel]"); if(d)deleteArchive(d.dataset.fdel);
});

function renderQueue(){renderDashboard();
  $("#queueBadge").textContent=`${queue.length} en attente`;
  $("#queueList").innerHTML=queue.length?queue.map(a=>`
    <div class="queue-item">
      <div><div class="q-title">${esc(a.title)}</div><div class="q-meta">${esc(a.id)} · ${esc(a.cat)} · ${esc(fmtDate(a.date))} · ${esc(a.partner||"—")}</div></div>
      <div class="queue-actions">
        <button type="button" class="approve" data-approve="${esc(a.id)}">Publier</button>
        <button type="button" class="reject" data-reject="${esc(a.id)}">Refuser</button>
      </div>
    </div>`).join("")
    :`<p class="queue-empty">Aucune archive en attente de validation.</p>`;
}
const NOTION={configured:null,last:""};
function renderSync(){
  const t=$("#notionToggle"),off=NOTION.configured===false;
  if(t&&off){t.checked=false;t.disabled=true;}
  const on=Boolean(t&&t.checked)&&!off;
  const pill=$("#syncPill");
  pill.classList.toggle("off",!on);
  pill.innerHTML=`<span class="dot"></span> ${off?"Notion non configuré":on?"Notion actif":"Notion en pause"}`;
  const docs=archives.reduce((s,x)=>s+(x.docs||[]).length,0);
  $("#syncLines").innerHTML=`
    <li><span>Connexion Notion</span><strong>${off?"Non configurée":on?"Active":"En pause"}</strong></li>
    <li><span>Fiches publiées</span><strong>${archives.length}</strong></li>
    <li><span>Documents liés</span><strong>${docs}</strong></li>
    <li><span>Dernière synchronisation</span><strong>${esc(NOTION.last||"—")}</strong></li>`;
}
function showAdminUser(){
  const u=sessionStorage.getItem("memoire-ift-user")||"";
  const n=$("#adminUser"),av=$("#adminAvatar");
  if(n)n.textContent=u||"Référent archives";
  if(av)av.textContent=u?u.slice(0,2).toUpperCase():"IFT";
}
async function showSubsCount(){
  const b=$("#exportSubsBtn"); if(!b||!API||!adminToken)return;
  try{const l=await apiFetch("/api/admin/subscribers");b.textContent=`Exporter les emails (${l.length})`;}catch(e){}
}
function download(name,content,type){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement("a");a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),800);
}
function exportCsv(){
  const head="reference;titre;categorie;date;lieu;partenaire;public;mots-cles";
  const rows=archives.map(a=>[a.id,a.title,a.cat,a.date,a.place,a.partner,a.public,(a.tags||[]).join(", ")]
    .map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(";"));
  download("memoire-ift-archives.csv","\uFEFF"+[head,...rows].join("\n"),"text/csv;charset=utf-8");
  toast("Export CSV téléchargé ("+archives.length+" fiches).");
}

/* ---------- Ajout d'archive ---------- */
function openAdd(){$("#addModal").hidden=false;document.body.style.overflow="hidden";}
function closeAdd(){$("#addModal").hidden=true;document.body.style.overflow="";}
function submitAdd(e){
  e.preventDefault();
  const f=new FormData(e.target);
  const date=f.get("date")||new Date().toISOString().slice(0,10);
  const item={
    id:`IFT-${date.slice(0,4)}-${String(archives.length+queue.length+1).padStart(3,"0")}`,
    title:String(f.get("title")).trim(),
    cat:String(f.get("category")),
    date,place:String(f.get("place")||"IFT Lomé").trim(),
    partner:String(f.get("partner")||"Institut français du Togo").trim(),
    public:0,docs:["Fiche déposée en ligne"],
    tags:String(f.get("tags")||"").split(",").map(t=>t.trim()).filter(Boolean),
    desc:String(f.get("desc")||"").trim(),status:"wait"
  };
  apiDeposit(item);
  e.target.reset();closeAdd();
  toast("Archive déposée : elle attend validation dans la file ci-dessous.");
  $("#flux").scrollIntoView({behavior:"smooth"});
}

/* ---------- Événements ---------- */
document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open]");
  if(open){openDrawer(open.dataset.open);return;}
  const chip=e.target.closest("[data-cat]");
  if(chip){state.cat=chip.dataset.cat;state.partner="";renderChips();renderGrid();return;}
  const sug=e.target.closest("[data-suggest]");
  if(sug){applySearch(sug.dataset.suggest);return;}
  const partner=e.target.closest("[data-partner]");
  if(partner){state.partner=partner.dataset.partner;state.query="";$("#heroInput").value="";renderGrid();$("#archives").scrollIntoView({behavior:"smooth"});return;}
  const askBtn=e.target.closest("[data-ask]");
  if(askBtn){ask(askBtn.dataset.ask);return;}
  if(e.target.closest("[data-open-add]")){openAdd();return;}
  if(e.target.closest("[data-close-add]")){closeAdd();return;}
  const approve=e.target.closest("[data-approve]");
  if(approve){
    const i=queue.findIndex(a=>a.id===approve.dataset.approve);
    if(i>-1){const [item]=queue.splice(i,1);item.status="pub";archives.unshift(item);save();refreshAll();apiAdminAction(item.id,"approve");toast("Fiche publiée : "+item.title);}
    return;
  }
  const reject=e.target.closest("[data-reject]");
  if(reject){
    apiAdminAction(reject.dataset.reject,"reject");queue=queue.filter(a=>a.id!==reject.dataset.reject);save();renderQueue();renderSync();
    toast("Fiche refusée et retirée de la file de validation.");return;
  }
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){closeDrawer();closeAdd();}
  if(e.key==="Enter"&&e.target.matches(".register-list li"))openDrawer(e.target.dataset.open);
});
$("#heroSearch").addEventListener("submit",e=>{e.preventDefault();applySearch($("#heroInput").value);});
let debounce;
$("#heroInput").addEventListener("input",e=>{clearTimeout(debounce);debounce=setTimeout(()=>{state.query=e.target.value.trim();renderGrid();},220);});
$("#yearSelect").addEventListener("change",e=>{state.year=e.target.value;renderGrid();});
$("#sortSelect").addEventListener("change",e=>{state.sort=e.target.value;renderGrid();});
$("#viewGrid").addEventListener("click",()=>{state.view="grid";$("#viewGrid").classList.add("active");$("#viewList").classList.remove("active");renderGrid();});
$("#viewList").addEventListener("click",()=>{state.view="list";$("#viewList").classList.add("active");$("#viewGrid").classList.remove("active");renderGrid();});
$("#resetFilters").addEventListener("click",()=>{Object.assign(state,{query:"",cat:"Toutes",year:"",partner:"",expanded:false});$("#heroInput").value="";renderChips();renderYears();renderGrid();});
$("#drawerClose").addEventListener("click",closeDrawer);
$("#scrim").addEventListener("click",closeDrawer);
$("#addModal").addEventListener("click",e=>{if(e.target.id==="addModal")closeAdd();});
$("#addForm").addEventListener("submit",submitAdd);
$("#askForm").addEventListener("submit",e=>{e.preventDefault();ask($("#askInput").value);$("#askInput").value="";});
$("#notionToggle").addEventListener("change",async e=>{renderSync();if(e.target.checked){const r=await apiNotionSync();toast(r?r.message:"Synchronisation Notion réactivée.");}else toast("Synchronisation Notion mise en pause.");});
$("#exportCsv").addEventListener("click",exportCsv);
$("#exportJson").addEventListener("click",()=>{download("memoire-ift-archives.json",JSON.stringify(archives,null,2),"application/json");toast("Export JSON téléchargé.");});
$("#burger").addEventListener("click",()=>{
  const nav=document.querySelector(".nav");const open=nav.classList.toggle("open");
  $("#burger").setAttribute("aria-expanded",open);
});
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav").classList.remove("open")));

/* ---------- Révélation au scroll ---------- */
const io=new IntersectionObserver(entries=>entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}}),{threshold:.08});
document.querySelectorAll(".section-head,.steps li,.panel,.partner-table").forEach(el=>{el.classList.add("reveal");io.observe(el);});

/* ---------- Démarrage ---------- */
const _sa=$("#showAllArchives");if(_sa)_sa.addEventListener("click",()=>{state.expanded=!state.expanded;renderGrid();});
const _oa=$("#openAdmin"),_ao=$("#adminOverlay"),_ac=$("#adminClose");
if(_oa&&_ao)_oa.addEventListener("click",()=>{_ao.hidden=false;document.body.style.overflow="hidden";renderQueue();renderSync();});
if(_ac&&_ao)_ac.addEventListener("click",()=>{_ao.hidden=true;document.body.style.overflow="";});
const _nf=$("#newsForm");if(_nf)_nf.addEventListener("submit",async e=>{e.preventDefault();const em=_nf.querySelector("input[type=email]").value.trim();
  try{const r=await apiFetch("/api/subscribe",{method:"POST",body:JSON.stringify({email:em})});toast(r.already?"Vous êtes déjà inscrit(e)":"Merci, inscription enregistrée !");_nf.reset();}
  catch(err){toast(err.message||"Inscription impossible, réessayez");}});
document.addEventListener("click",async e=>{if(!e.target.closest("[data-export-subs]"))return;
  try{const l=await apiFetch("/api/admin/subscribers");const csv="email;date\n"+l.map(s=>s.email+";"+s.date).join("\n");
  const x=document.createElement("a");x.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv"}));x.download="abonnes-newsletter.csv";x.click();toast(l.length+" abonné(s) exporté(s)");}
  catch(err){toast(err.message||"Export impossible");}});
const _pc=$("#promptChip");if(_pc)_pc.textContent=archives.length+" fiches";
const _pe=$("#promptExamples");if(_pe)_pe.addEventListener("click",()=>{$("#presetRow").scrollIntoView({behavior:"smooth",block:"center"});});
function refreshAll(){renderRegister();renderFeatured();renderWall();renderChips();renderYears();renderGrid();renderPartners();renderQueue();renderSync();}
renderTimeline();
const _pb=document.querySelector("#pbArchiveCount");if(_pb)_pb.textContent="+"+archives.length;const _pp=document.querySelector("#pbPartnerCount");if(_pp)_pp.textContent=PARTNERS.length;

/* ---------- V2 : archives à la une + mur défilant ---------- */
let featIndex=0, featTimer;
function featList(){return [...archives].sort((a,b)=>b.date.localeCompare(a.date));}
const CARE_ITEMS=[["Hébergement","Installation en cours","En ligne","À faire","Actif"],["Mises à jour","Nouvelle version en attente","Installées","À faire","OK"],["Sécurité","Analyse en cours","Protégé","En cours","OK"],["Sauvegarde","Planifiée cette nuit","Terminée","Planifiée","OK"],["Assistance","Nouvelle demande reçue","Demande résolue","Nouveau","OK"]];
function careItems(done){
  const one=CARE_ITEMS.map(([t,p,d,lp,ld])=>`<span class="care-status ${done?"done":"pending"}"><i>${done?"✓":"×"}</i><span><strong>${t}</strong><small>${done?d:p}</small></span><b>${done?ld:lp}</b></span>`).join("");
  return one+one; /* doublé : boucle sans couture */
}
function renderFeatured(){
  const list=featList(); if(!list.length||!$("#featuredTrack"))return;
  const picks=[list[0],list[1]||list[0],list[2]||list[0]];
  const avatarImgs=["assets/jeunesse.jpg","assets/francophonie.jpg","assets/musique.jpg","assets/photo.jpg","assets/slam.jpg","assets/cinema.jpg"];
  $("#featuredTrack").innerHTML=`
    <button type="button" class="feat-card showcase-community" data-open="${esc(picks[0].id)}" aria-label="Découvrir les communautés et les archives">
      <span class="community-visual">
        <span class="community-avatars">${avatarImgs.map((src,i)=>`<img src="${src}" alt="" style="--avatar:${i}" loading="lazy">`).join("")}</span>
        <span class="community-mark"><span>IFT</span><small>mémoire</small></span>
        <span class="community-pill"><span class="pill-icon">✦</span> Communautés de l'IFT</span>
      </span>
      <span class="showcase-copy">
        <span class="showcase-kicker">Une mémoire vivante</span>
        <h3>Les communautés se rencontrent, la mémoire reste.</h3>
        <p>Retrouvez les événements, les référents et les communautés tech qui font vivre l’Institut français du Togo.</p>
      </span>
    </button>
    <button type="button" class="feat-card showcase-activity" data-open="${esc(picks[1].id)}" aria-label="Ouvrir une archive récente">
      <span class="activity-visual care-visual">
        <span class="care-flow care-flow-pending" aria-hidden="true"><span class="care-track">${careItems(false)}</span></span>
        <span class="care-brand-band">
          <span class="care-brand-mark">✳</span>
          <span><strong>IFT CARE</strong><small>Votre mémoire, toujours protégée</small></span>
        </span>
        <span class="care-flow care-flow-done" aria-hidden="true"><span class="care-track">${careItems(true)}</span></span>
      </span>
      <span class="showcase-copy care-copy">
        <span class="showcase-kicker">IFT Care · Après le lancement</span>
        <h3>Nous restons à vos côtés, même après le lancement.</h3>
        <p>Hébergement, mises à jour, sécurité et assistance : la même équipe veille sur vos archives pour qu’elles restent rapides, fiables et accessibles.</p>
        <span class="care-tags"><i>Hébergement</i><i>Maintenance</i><i>Sécurité</i><i>Assistance</i></span>
      </span>
    </button>
    <button type="button" class="feat-card showcase-cta" data-open="${esc(picks[2].id)}" aria-label="Explorer les archives">
      <span class="cta-visual"><span class="cta-bolt">✦</span><span class="cta-orb"></span></span>
      <span class="showcase-copy cta-copy">
        <span class="showcase-kicker">Explorez notre patrimoine</span>
        <h3>Valorisez la mémoire tech de Lomé.</h3>
        <p>Parcourez les histoires, les images et les rencontres qui racontent notre patrimoine commun.</p>
        <span class="cta-action"><span>↗</span> Explorer les archives</span>
      </span>
    </button>`;
}
function moveFeatured(dir){featIndex+=dir;renderFeatured();restartFeat();}
function restartFeat(){clearInterval(featTimer);featTimer=setInterval(()=>{featIndex++;renderFeatured();},5200);}
/* Mur d'archives : galerie 3D concave (perspective + rotateY), défilement de gauche à droite */
let wall3d=null;
function renderWall(){
  const stage=$("#w3Stage"); if(!stage)return;
  let list=featList(); if(!list.length)return;
  while(list.length<12)list=list.concat(featList()); /* au moins 10 cartes pour une boucle fluide */
  stage.innerHTML=list.map((a,i)=>`<button type="button" class="w3-card" data-open="${esc(a.id)}" aria-label="Ouvrir ${esc(a.title)}" style="background:${COLORS[a.cat]||"#173A6B"}"><img src="${imgOf(a)}" alt="" loading="lazy" data-fallback></button>`).join("")
    +list.map((a,i)=>`<div class="w3-cap" aria-hidden="true"><b>#${String(i%featList().length+1).padStart(2,"0")}</b><span>${esc(a.cat)}</span></div>`).join("");
  if(wall3d)cancelAnimationFrame(wall3d.raf);
  const cards=[...stage.querySelectorAll(".w3-card")],caps=[...stage.querySelectorAll(".w3-cap")],n=cards.length;
  const st={pos:0,paused:false,raf:0,last:0};
  wall3d=st;
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  /* Géométrie mesurée sur la référence : cartes posées à l'intérieur d'un cylindre,
     vues depuis le centre (P = perspective, D = recul, R = rayon, A = pas angulaire) */
  const P=222,D=245,R=465,A=30,CW=210,CH=300;
  function draw(){
    const W=stage.clientWidth,k=Math.max(.75,W/540),rad=Math.PI/180;
    stage.style.perspective=P*k+"px";stage.style.perspectiveOrigin="50% 44%";
    stage.parentElement.style.height=(180*k+110)+"px";
    cards.forEach((el,i)=>{
      const d=((i-st.pos)%n+n*1.5)%n-n/2,ad=Math.abs(d),t=-d*A;   /* d<0 : à gauche */
      const op=1,c=caps[i];
      el.style.display=c.style.display=ad>3.95?"none":"";
      if(ad>3.95)return;
      el.style.width=CW*k+"px";el.style.height=CH*k+"px";
      el.style.marginLeft=-CW*k/2+"px";el.style.marginTop=-CH*k/2+"px";
      el.style.transform=`translateZ(${-D*k}px) rotateY(${t}deg) translateZ(${-R*k}px)`;
      el.style.opacity=op;el.style.pointerEvents=op<.4?"none":"auto";
      const s=P/(P+D+R*Math.cos(t*rad)),x=-R*Math.sin(t*rad)*s*k;  /* projection du centre de la carte */
      c.style.transform=`translate3d(calc(${x}px - 50%),${CH*k*s/2+14}px,0)`;
      c.style.opacity=ad>2.4?0:clamp(op,0,1);
    });
  }
  function tick(t){
    if(!st.last)st.last=t;
    const dt=Math.min(.05,(t-st.last)/1000);st.last=t;
    if(!st.paused&&!reduce)st.pos-=dt*.32;       /* pos qui diminue : les images vont de gauche à droite */
    draw();st.raf=requestAnimationFrame(tick);
  }
  stage.onmouseenter=()=>st.paused=true;stage.onmouseleave=()=>{st.paused=false};
  st.raf=requestAnimationFrame(tick);
}
const fp=$("#featPrev"),fn=$("#featNext");
if(fp)fp.addEventListener("click",()=>moveFeatured(-1));
if(fn)fn.addEventListener("click",()=>moveFeatured(1));
/* Les trois cartes de présentation restent fixes. */

refreshAll();
liveStats();animateStats();

/* ============================================================
   V34 — couche API : backend reel si serveur present,
   repli local (localStorage) si fichier ouvert seul.
   Admin cache : accessible uniquement par le lien secret
   /espace-equipe-ift (configurable cote serveur) + mot de passe.
   ============================================================ */
let API=false, adminToken=sessionStorage.getItem("memoire-ift-admin")||"";
async function apiFetch(path,opts={}){
  const r=await fetch(path,{headers:{"Content-Type":"application/json",...(adminToken?{Authorization:"Bearer "+adminToken}:{})},...opts});
  if(!r.ok){let m="HTTP "+r.status;try{m=(await r.json()).error||m;}catch(_){}throw new Error(m);}
  return r.json();
}
async function apiInit(){
  try{
    const [pub,partners]=await Promise.all([apiFetch("/api/archives"),apiFetch("/api/partners")]);
    archives=pub; PARTNERS.length=0; PARTNERS.push(...partners);
    API=true; refreshAll(); liveStats(); animateStats();
    const pc=$("#promptChip"); if(pc)pc.textContent=archives.length+" fiches";
  }catch(e){ API=false; /* mode local */ }
  maybeOpenAdminFromLink();
}
async function apiDeposit(item){
  if(API){
    try{ const saved=await apiFetch("/api/archives",{method:"POST",body:JSON.stringify(item)});
      queue.unshift(saved); renderQueue(); renderSync(); return;
    }catch(e){ toast("Serveur injoignable, dépôt gardé en local."); }
  }
  queue.unshift(item); save(); renderQueue(); renderSync();
}
async function apiAdminAction(id,action){
  if(!API||!adminToken)return;
  try{ await apiFetch(`/api/admin/archives/${encodeURIComponent(id)}/${action}`,{method:"POST",body:"{}"}); }
  catch(e){ toast("Action admin non transmise au serveur."); }
}
async function apiNotionSync(){
  if(!API||!adminToken)return null;
  try{ const r=await apiFetch("/api/admin/notion/sync",{method:"POST",body:"{}"}); if(r&&r.configured&&r.ok)NOTION.last=new Date().toLocaleString("fr-FR"); renderSync(); return r; }
  catch(e){ return {message:"Synchro Notion impossible pour le moment."}; }
}
/* Assistant : IA serveur (Groq puis bascule auto) si dispo, sinon moteur local */
const _askLocal=ask;
ask=async function(q){
  if(!q.trim())return;
  if(!API)return _askLocal(q);
  const chat=$("#chat");
  chat.insertAdjacentHTML("beforeend",`<div class="msg msg-user"><span class="msg-who">Vous</span><p>${esc(q)}</p></div>`);
  chat.insertAdjacentHTML("beforeend",`<div class="msg msg-ai"><span class="msg-who">Assistant Mémoire IFT</span><p>Je fouille les fiches…</p></div>`);
  const wait=chat.lastElementChild;
  try{
    const r=await apiFetch("/api/ask",{method:"POST",body:JSON.stringify({question:q})});
    const src=(r.sources&&r.sources.length)?`<div class="sources">Sources : ${r.sources.map(id=>`<button type="button" data-open="${esc(id)}">${esc(id)}</button>`).join("")}</div>`:"";
    wait.innerHTML=`<span class="msg-who">Assistant Mémoire IFT · ${esc(r.engine||"local")}</span><p>${esc(r.text).replace(/\n/g,"<br>")}</p>${src}`;
  }catch(e){ wait.remove(); const {text,sources}=answerQuestion(q);
    chat.insertAdjacentHTML("beforeend",`<div class="msg msg-ai"><span class="msg-who">Assistant Mémoire IFT</span><p>${esc(text).replace(/\n/g,"<br>")}</p></div>`);
  }
};
/* Admin cache : uniquement via le lien secret, puis mot de passe serveur */
function openDashboard(){
  const ao=$("#adminOverlay"); if(ao){ao.hidden=false;document.body.style.overflow="hidden";renderQueue();renderSync();showAdminUser();showSubsCount();showDashView("dashboard");}
}
async function maybeOpenAdminFromLink(){
  const fromLink=location.pathname.includes("espace-equipe")||location.hash==="#espace-equipe";
  if(!fromLink)return;
  if(!API){openDashboard();return;} /* fichier seul : mode local */
  if(adminToken){
    try{ queue=await apiFetch("/api/admin/queue"); openDashboard(); return; }
    catch(e){ adminToken=""; sessionStorage.removeItem("memoire-ift-admin"); }
  }
  const lp=$("#loginPage"); if(lp){lp.hidden=false;document.body.style.overflow="hidden";setTimeout(()=>$("#loginUser")?.focus(),60);}
}
$("#loginEye")?.addEventListener("click",()=>{
  const i=$("#loginPwd"); if(i)i.type=i.type==="password"?"text":"password";
});
$("#loginForm")?.addEventListener("submit",async e=>{
  e.preventDefault();
  const btn=$("#loginBtn"),err=$("#loginError");
  btn.disabled=true; btn.textContent="Connexion…"; err.hidden=true;
  try{
    const r=await apiFetch("/api/admin/login",{method:"POST",body:JSON.stringify({username:$("#loginUser").value.trim(),password:$("#loginPwd").value})});
    adminToken=r.token; sessionStorage.setItem("memoire-ift-admin",adminToken); myRole=r.role||"admin"; sessionStorage.setItem("memoire-ift-role",myRole); applyRole(); sessionStorage.setItem("memoire-ift-user",r.username||"");
    queue=await apiFetch("/api/admin/queue");
    $("#loginPage").hidden=true; document.body.style.overflow="";
    toast("Bienvenue, "+(r.username||"")+".");
    openDashboard();
  }catch(ex){
    err.textContent=ex.message&&!/^HTTP/.test(ex.message)?ex.message:"Connexion impossible, réessayez."; err.hidden=false;
    const card=document.querySelector(".login-card"); card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  }finally{ btn.disabled=false; btn.textContent="Se connecter"; }
});
apiInit();

/* Securite : aucun script inline (CSP stricte) + deconnexion */
const dropImg=i=>{if(i.matches?.("img[data-fallback]"))i.remove();};
document.addEventListener("error",e=>dropImg(e.target),true);
document.querySelectorAll("img[data-fallback]").forEach(i=>{if(i.complete&&!i.naturalWidth)i.remove();});
const _openDash=openDashboard;
openDashboard=function(){
  _openDash();
  const ao=$("#adminOverlay"); if(!ao||!adminToken||$("#logoutBtn"))return;
  const b=document.createElement("button"); b.id="logoutBtn"; b.type="button"; b.className="btn btn-outline"; b.textContent="Se déconnecter";
  b.style.cssText="position:fixed;right:16px;bottom:16px;z-index:999;background:#fff";
  b.onclick=async()=>{try{await apiFetch("/api/admin/logout",{method:"POST",body:"{}"});}catch(e){}sessionStorage.removeItem("memoire-ift-admin");sessionStorage.removeItem("memoire-ift-user");location.reload();};
  ao.appendChild(b);
};

/* Le cadre du chat suit la derniere question, sans faire defiler toute la page */
{
  const box=$("#chat");
  if(box)new MutationObserver(()=>{
    const q=[...box.querySelectorAll(".msg-user")].pop();
    if(q)box.scrollTop=q.offsetTop-8;
    $("#askForm")?.scrollIntoView({block:"nearest"});
  }).observe(box,{childList:true,subtree:true});
}

/* N'affiche pas « Notion synchronisé » tant que Notion n'est pas configuré */
fetch("/api/stats").then(r=>r.json()).then(s=>{NOTION.configured=Boolean(s.notion);renderSync();}).catch(()=>{});

/* ===== V38 brief : conventions (etanche), bilan chiffre, journal, roles ===== */
let myRole=sessionStorage.getItem("memoire-ift-role")||"";
function applyRole(){
  const admin=myRole!=="responsable";
  document.querySelectorAll('[data-dash-view="conventions"],[data-dash-view="journal"],[data-dash-view="subs"]')
    .forEach(b=>b.style.display=admin?"":"none");
}
async function renderConventions(){
  const box=$("#conventionsView"); if(!box)return;
  if(!API||!adminToken){box.innerHTML='<p class="queue-empty">Connectez-vous via le serveur pour le registre des conventions.</p>';return;}
  try{
    const list=await apiFetch("/api/admin/conventions");
    const badge=c=>c.alerte==="expiree"?'<span class="conv-badge ko">Expirée</span>'
      :c.alerte==="bientot"?`<span class="conv-badge warn">Expire dans ${c.joursRestants} j</span>`
      :`<span class="conv-badge ok">Active · ${c.joursRestants} j</span>`;
    box.innerHTML=(list.length?list.map(c=>`<div class="queue-item"><div>
      <div class="q-title">${esc(c.communaute)} ${badge(c)}</div>
      <div class="q-meta">${esc(c.id)} · ${esc(c.objet)}<br>Du ${esc(fmtDate(c.debut))} au ${esc(fmtDate(c.echeance))}</div></div>
      <div class="queue-actions"><button type="button" class="reject" data-conv-del="${esc(c.id)}">Supprimer</button></div></div>`).join("")
      :'<p class="queue-empty">Aucune convention enregistrée.</p>');
  }catch(e){ box.innerHTML='<p class="queue-empty">Registre réservé à l\'Admin Institut.</p>'; }
}
async function renderBilan(){
  const box=$("#bilanView"); if(!box)return;
  if(!API||!adminToken){box.innerHTML='<p class="queue-empty">Connectez-vous via le serveur pour le bilan.</p>';return;}
  try{
    const b=await apiFetch("/api/admin/bilan");
    const rows=o=>Object.entries(o).sort().map(([k,v])=>`<div class="queue-item"><div><div class="q-title">${esc(k)}</div><div class="q-meta">${v.evenements} événement(s) · ${Number(v.participants).toLocaleString("fr-FR")} participants</div></div></div>`).join("");
    box.innerHTML=`<div class="dash-stats" style="margin-bottom:1rem">
      ${[[b.communauteS||b.communautes,"Communautés recensées"],[b.membres,"Membres des communautés"],[b.evenements,"Événements historisés"],[b.participants,"Participants touchés"],[b.conventionsActives,"Conventions actives"],[b.conventionsBientotExpirees,"Conventions expirant < 90 j"]]
        .map(([n,l])=>`<div class="dash-stat"><div><strong>${Number(n).toLocaleString("fr-FR")}</strong><small>${l}</small></div></div>`).join("")}</div>
      <h4>Par année</h4>${rows(b.parAnnee)}<h4>Par communauté</h4>${rows(b.parCommunaute)}
      <p style="margin-top:1rem"><button type="button" class="login-btn" id="bilanCsv" style="width:auto;padding:.7rem 1.2rem">Exporter le bilan en CSV</button></p>`;
    $("#bilanCsv")?.addEventListener("click",()=>{
      const lines=["communaute;evenements;participants",...Object.entries(b.parCommunaute).map(([k,v])=>`"${k}";${v.evenements};${v.participants}`)];
      download("bilan-ift-communautes-tech.csv","﻿"+lines.join("\n"),"text/csv;charset=utf-8");
    });
  }catch(e){ box.innerHTML='<p class="queue-empty">Bilan indisponible.</p>'; }
}
async function renderJournal(){
  const box=$("#journalView"); if(!box)return;
  if(!API||!adminToken){box.innerHTML='<p class="queue-empty">Connectez-vous via le serveur pour le journal.</p>';return;}
  try{
    const list=await apiFetch("/api/admin/journal");
    box.innerHTML=list.length?list.slice(0,100).map(e=>`<div class="queue-item"><div>
      <div class="q-title">${esc(e.action)} <small>· ${esc(e.user)}</small></div>
      <div class="q-meta">${esc(new Date(e.date).toLocaleString("fr-FR"))} · ${esc(e.detail||"")} · ${esc(e.ip||"")}</div></div></div>`).join("")
      :'<p class="queue-empty">Aucune action journalisée pour le moment.</p>';
  }catch(e){ box.innerHTML='<p class="queue-empty">Journal réservé à l\'Admin Institut.</p>'; }
}
document.addEventListener("click",async e=>{
  const del=e.target.closest("[data-conv-del]");
  if(del&&confirm("Supprimer cette convention du registre ?")){
    try{ await apiFetch(`/api/admin/conventions/${encodeURIComponent(del.dataset.convDel)}/delete`,{method:"POST",body:"{}"}); renderConventions(); toast("Convention supprimée."); }
    catch(ex){ toast("Suppression impossible."); }
  }
  const go=e.target.closest("[data-dash-view]");
  if(go){ if(go.dataset.dashView==="conventions")renderConventions();
    if(go.dataset.dashView==="bilan")renderBilan();
    if(go.dataset.dashView==="journal")renderJournal(); }
});
$("#convForm")?.addEventListener("submit",async e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  try{ await apiFetch("/api/admin/conventions",{method:"POST",body:JSON.stringify(Object.fromEntries(f))});
    e.target.reset(); renderConventions(); toast("Convention enregistrée dans le registre.");
  }catch(ex){ toast("Enregistrement impossible : vérifiez les champs."); }
});
