"use strict";
/* Curated descriptions come from the public project READMEs. Remote metadata is
   read as data, never as HTML or executable code. No auth, storage or tracking. */
const identity = Object.freeze({
  name: 'los33r',
  github: 'https://github.com/l0s33r',
  telegram: 'https://t.me/los33333r',
  youtube: 'https://www.youtube.com/@los33333r',
  steam: 'https://steamcommunity.com/profiles/76561198230001576/'
});
const siteOrigin = 'https://l0s33r.github.io/l0s33r/';
const pageMeta = Object.freeze({
  home: {path:'', title:'los33r / SELF — Software, QA & developer tools', description:'Explore los33r’s personal software portfolio: Python, SQL, quality engineering, local-first developer tools, web apps and interactive ASCII art.'},
  work: {path:'work/', title:'Projects / los33r — QA, software & developer tools', description:'Public software by los33r: QA automation, SQL, HAR sanitization, developer tools, WireGuard configuration, playlist migration, PC energy monitoring and backups.'},
  info: {path:'info/', title:'About los33r / SELF — software & personal projects', description:'los33r (l0s33r on GitHub) works with software and data, testing applications, writing Python and SQL, and making personal projects.'}
});
const workIntro = 'Tools, applications and engineering experiments, with source, documentation and the decisions behind them.';
const infoIntro = 'This is my little corner of the internet, for the things I make and the things I’m into.';
const infoSections = Object.freeze([
  ['What I do','I work with software and data, mostly testing applications, writing Python and SQL, and figuring out why things break.'],
  ['What I make','Web apps, automation and little tools when I find something worth building.'],
  ['Beyond the code','Music, games, videos and whatever catches my attention.']
]);
const socials = Object.freeze([
  ['GitHub', identity.github], ['Telegram', identity.telegram],
  ['YouTube', identity.youtube], ['Steam', identity.steam]
]);
const curatedProjects = Object.freeze([
  {repo:'kilohub', name:'Kilohub', category:'Developer tools / orchestration',
   description:'A local dashboard for running coding tasks across isolated Kilo CLI profiles.',
   details:'Profile isolation, task scheduling, live output, recovery, Git worktrees and a review workflow. The dashboard runs locally without production npm dependencies.',
   tags:'NODE.JS / GIT / SSE / PLAYWRIGHT'},
  {repo:'QA-Portfolio', name:'QA Portfolio', category:'Quality engineering / automation',
   description:'Practical test design, API and database testing, UI automation and performance testing.',
   details:'Reproducible cases, bug reports, SQL queries, test data, log analysis, accessibility checks and real CI evidence.',
   tags:'PYTHON / PYTEST / PLAYWRIGHT / SQL / POSTMAN'},
  {repo:'har-scrub', name:'HAR/SCRUB', category:'Quality engineering / browser tool',
   description:'A local HTTP Archive viewer, network trace sanitizer and bug-report summary builder.',
   details:'Inspect requests, filter errors or slow traces, edit redaction rules and export reviewed HAR or bug-report excerpts in the browser. Review before sharing; sanitization is not an anonymity guarantee.',
   tags:'HAR / QA / HTTP / JAVASCRIPT',site:'https://l0s33r.github.io/har-scrub/'},
  {repo:'psy-booking', name:'psy-booking', category:'Full-stack / booking',
   description:'A consultation booking website and messaging bots that share a single schedule.',
   details:'SQLite uniqueness prevents double bookings; request revisions guard against stale availability. Shared conversation logic supports Telegram, VK and MAX.',
   tags:'PYTHON / PHP / SQLITE / JAVASCRIPT'},
  {repo:'Zooffer', name:'Zooffer', category:'Full-stack / product',
   description:'A platform for animal listings, mutual matching and private messaging.',
   details:'A shared API serves the web app, Telegram bot and Mini App. Transactional matching and privacy at the schema level. Local build; external production integrations are tracked separately.',
   tags:'FASTAPI / NEXT.JS / POSTGRESQL / REDIS'},
  {repo:'warp-config', name:'WARP Config', category:'Networking / browser tool',
   description:'A local-first WireGuard profile composer for authorized Cloudflare WARP tunnel settings.',
   details:'Import, validate and export WireGuard configuration in the browser. No accounts, uploads or tracking; obtain required tunnel parameters through authorized providers.',
   tags:'WIREGUARD / CLOUDFLARE WARP / JAVASCRIPT',site:'https://l0s33r.github.io/warp-config/'},
  {repo:'playlist-bridge', name:'Playlist Bridge', category:'Music / browser tool',
   description:'A free, local-first playlist metadata migration workspace for Spotify, Apple Music and Yandex Music.',
   details:'Import playlist metadata, compare track lists and export a migration-ready result. Service-specific import capabilities depend on the destination; no audio downloads.',
   tags:'PLAYLISTS / CSV / ISRC / JAVASCRIPT',site:'https://l0s33r.github.io/playlist-bridge/'},
  {repo:'stegacrypt', name:'stegacrypt', category:'Cryptography / experimentation',
   description:'A local CLI and Python library for authenticated encryption embedded in lossless PNG images.',
   details:'Versioned binary framing, bounded image parsing, atomic file publication and compatibility tests. An engineering experiment, not an audited security product or covert-communication system.',
   tags:'PYTHON / AES-GCM / RSA / PNG'},
  {repo:'wattwatch', name:'WattWatch', category:'Desktop / energy monitoring',
   description:'An offline PC energy monitor and electricity cost calculator for Windows and Linux.',
   details:'Inspect available hardware sensor domains, model wall power with explicit assumptions, compare Russian tariff examples or manual prices, and keep local SQLite interval history. Estimates are not measured whole-PC wall watts.',
   tags:'PYTHON / TK / PSUTIL / SQLITE',download:'https://github.com/l0s33r/wattwatch/releases/latest'},
  {repo:'QuickBackup', name:'QuickBackup', category:'Systems / storage',
   description:'A local content-addressed backup repository with immutable snapshots and checked restoration.',
   details:'SHA-256 object reuse, scoped retention, explicit garbage collection, portable paths and atomic publication. A dependency-free Python CLI.',
   tags:'PYTHON / SHA-256 / DEDUPLICATION / CLI'}
]);
const allowedHosts = new Set(['github.com','l0s33r.github.io','t.me','www.youtube.com','steamcommunity.com']);
const owner = 'l0s33r';
// Never show a project the owner has asked to keep private, even if a public response is stale.
const excludedRepoIds=new Set(['1496030351']);
const apiOrigin = 'https://api.github.com';
const repoPattern = /^[A-Za-z0-9_.-]{1,100}$/;
const boundedText = (value,max) => typeof value==='string'?value.trim().slice(0,max):'';
const fallback = curatedProjects.map(p=>({...p, archived:false, fork:false}));
let catalog = fallback, catalogState = 'snapshot', catalogPromise = null;
function validRepo(row) {
  return row && typeof row==='object' && row.private===false && row.visibility==='public' &&
    typeof row.owner?.login==='string' && row.owner.login.toLowerCase()===owner &&
    typeof row.name==='string' && repoPattern.test(row.name) && row.name!=='.' && row.name!=='..' &&
    row.name.toLowerCase()!==owner && !excludedRepoIds.has(String(row.id));
}
function assembleCatalog(rows) {
  const actual = new Map();
  for(const row of rows){
    if(validRepo(row) && !actual.has(row.name.toLowerCase())) actual.set(row.name.toLowerCase(),row);
  }
  const items = [];
  for(const detail of curatedProjects){
    const row=actual.get(detail.repo.toLowerCase());
    if(!row)continue;
    items.push({...detail,repo:row.name,archived:row.archived===true,fork:row.fork===true});
    actual.delete(detail.repo.toLowerCase());
  }
  for(const row of actual.values()){
    const language=boundedText(row.language,40);
    const topics=Array.isArray(row.topics)?row.topics.slice(0,4).map(t=>boundedText(t,28)).filter(Boolean):[];
    items.push({repo:row.name,name:row.name,category:language?'Public repository / '+language:'Public repository',
      description:boundedText(row.description,260)||'Source code and project documentation on GitHub.',
      details:'This repository is listed automatically from the public GitHub catalog. See the repository for its latest documentation.',
      tags:[language,...topics].filter(Boolean).join(' / ').toUpperCase()||'SOURCE CODE',
      archived:row.archived===true,fork:row.fork===true});
  }
  return items;
}
async function fetchPublicRepos(fetcher=fetch) {
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6000);
  const rows=[];
  try{
    for(let page=1;page<=5;page++){
      const url=new URL('/users/'+owner+'/repos',apiOrigin);
      Object.entries({type:'owner',sort:'updated',per_page:'100',page:String(page)}).forEach(([k,v])=>url.searchParams.set(k,v));
      const res=await fetcher(url.href,{signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-cache',referrerPolicy:'no-referrer',headers:{Accept:'application/vnd.github+json'}});
      if(!res.ok)throw new Error('Catalog unavailable');
      const batch=await res.json();
      if(!Array.isArray(batch)||batch.length>100)throw new Error('Invalid catalog');
      rows.push(...batch);
      if(batch.length<100)return rows;
    }
    throw new Error('Catalog page limit');
  }finally{clearTimeout(timer)}
}
function loadCatalog() {
  if(catalogPromise)return catalogPromise;
  catalogState='loading';
  catalogPromise=fetchPublicRepos().then(rows=>{catalog=assembleCatalog(rows);catalogState='live'})
    .catch(()=>{catalogState='snapshot'}).then(refreshWorkCatalog);
  return catalogPromise;
}
function el(tag, className='', value=null) {
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(value!==null)node.textContent=value;
  return node;
}
function externalLink(label,value,className='link') {
  try {
    const url=new URL(value);
    if(url.protocol!=='https:'||!allowedHosts.has(url.hostname)||url.username||url.password||url.port) return null;
    const a=el('a',className,label);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';return a;
  }catch{return null}
}
function headline(value) {
  const h=el('h1','',value);h.append(el('span','dot','.'));return h;
}
function section(eyebrow,title,intro) {
  const f=document.createDocumentFragment();f.append(el('p','eyebrow',eyebrow),headline(title),el('p','intro',intro));return f;
}
function catalogLabel(){
  const count=String(catalog.length).padStart(2,'0');
  return count+' / PUBLIC PROJECTS · '+(catalogState==='live'?'LIVE INDEX':catalogState==='loading'?'SYNCING':'STATIC INDEX');
}
function projectCard(project,index){
  const item=el('article','project'),details=el('details'),top=el('div','project-top');
  item.dataset.repo=project.repo.toLowerCase();
  top.append(el('span','project-number',String(index+1).padStart(2,'0')),el('h2','project-name',project.name));
  const status=[project.archived?'ARCHIVED':'',project.fork?'FORK':''].filter(Boolean).join(' / ');
  if(status)top.append(el('span','project-state',status));
  details.append(el('summary','','Engineering notes'),el('p','',project.details));
  const url='https://github.com/'+owner+'/'+encodeURIComponent(project.repo);
  const a=externalLink(project.name+' on GitHub ↗',url);
  item.append(top,el('small','project-category',project.category),el('p','project-description',project.description),
    el('p','tags',project.tags),details);
  if(a)item.append(a);
  if(project.site){const site=externalLink('Open '+project.name+' ↗',project.site);if(site)item.append(site)}
  if(project.download){const download=externalLink('Download '+project.name+' ↗',project.download);if(download)item.append(download)}
  return item;
}
function drawCatalog(container){
  const open=new Set(Array.from(container.querySelectorAll('article details[open]'),d=>d.closest('article').dataset.repo));
  const focus=document.activeElement;
  const active=focus&&container.contains(focus)?focus.closest('article')?.dataset.repo:null;
  const type=focus?.tagName;
  const list=el('div','project-list-inner');
  catalog.forEach((p,i)=>{
    const card=projectCard(p,i);
    if(open.has(card.dataset.repo))card.querySelector('details').open=true;
    list.append(card);
  });
  if(!catalog.length)list.append(el('p','intro','No public project repositories found.'));
  container.replaceChildren(list);
  if(active){
    const card=Array.from(list.children).find(n=>n.dataset.repo===active);
    const control=card?.querySelector(type==='SUMMARY'?'summary':'a');
    if(control)control.focus({preventScroll:true});
  }
  const status=document.querySelector('#catalogStatus');
  if(status)status.textContent=catalogLabel();
}
function refreshWorkCatalog(){
  const list=document.querySelector('#projectList');
  if(list)drawCatalog(list);
}
function renderScene(route) {
  if(route==='work') {
    const f=section('Portfolio / public repository index','Made to run',workIntro);
    const status=el('p','catalog-status',catalogLabel());status.id='catalogStatus';status.setAttribute('role','status');
    const list=el('div','project-list');list.id='projectList';drawCatalog(list);
    const index=el('p');const all=externalLink('Latest public repositories ↗',identity.github+'?tab=repositories','explore');if(all)index.append(all);
    f.append(status,list,index);
    loadCatalog();
    status.textContent=catalogLabel();
    return f;
  }
  if(route==='info') {
    const f=section('Identity / contact',identity.name,infoIntro);
    const list=el('div','info-list');
    for(const [title,body] of infoSections){const r=el('div');r.append(el('h2','',title),el('p','',body));list.append(r)}
    f.append(list,el('p','eyebrow social-heading','Find me elsewhere'));
    const links=el('div','profile-links');
    for(const [label,url] of socials) {
      const a=externalLink(label+' ↗',url,'explore');if(a)links.append(a);
    }
    f.append(links);return f;
  }
  return document.createDocumentFragment();
}
