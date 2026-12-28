"use strict";
/* Content goes through textContent and an explicit link allowlist. No HTML is
   parsed from route parameters, remote responses, or editable content. */
const identity = Object.freeze({
  name: 'los33r',
  github: 'https://github.com/l0s33r',
  telegram: 'https://t.me/los33333r'
});
const projects = Object.freeze([
  {name:'Kilohub', category:'Developer tooling / local-first',
   description:'A local workspace for multiple Kilo CLI accounts and agent orchestration.',
   details:'Profile isolation, task scheduling, recovery, Git worktrees and a web dashboard. Built on Node.js with integration and browser tests.',
   tags:'NODE.JS / SSE / PLAYWRIGHT', url:'https://github.com/l0s33r/kilohub'},
  {name:'QA Portfolio', category:'Testing / quality engineering',
   description:'Practical test design, API testing, SQL, UI automation and performance testing.',
   details:'Includes reproducible cases, real run evidence, log analysis, accessibility checks and CI.',
   tags:'PYTHON / PYTEST / POSTMAN / SQL', url:'https://github.com/l0s33r/QA-Portfolio'},
  {name:'Tunecrossing', category:'Desktop tooling / music',
   description:'Transfer playlists and favorites between music services from a personal computer.',
   details:'Local-first workflow with matching, a preview mode, transfer reports and a desktop interface.',
   tags:'PYTHON / BROWSER AUTOMATION / LOCAL-FIRST', url:'https://github.com/l0s33r/tunecrossing'}
]);
const allowedHosts = new Set(['github.com','t.me']);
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
function renderScene(route) {
  if(route==='work') {
    const f=section('Selected work','Made to run','A starting selection from my public repositories. Built, tested and iterated in the open.');
    for(const project of projects) {
      const item=el('article','project'),details=el('details');
      details.append(el('summary','','Inspect project'),el('p','',project.details),el('div','tags',project.tags));
      item.append(el('strong','',project.name),el('small','',project.category),el('span','',project.description),details);
      const a=externalLink('Open repository',project.url);if(a)item.append(a);f.append(item);
    }
    return f;
  }
  if(route==='lab') {
    const f=section('Interactive lab','Signal / noise','Play with the artifact. Every surface is made from characters, projected in real time.');
    const c=el('div','lab-controls'),row=el('label','control-row','Glyph size'),slider=el('input');
    row.htmlFor='density';Object.assign(slider,{id:'density',type:'range',min:'7',max:'14',step:'1',value:'9'});
    row.append(slider);c.append(row);
    for(const [id,label] of [['fragment','Fragmentation'],['spin','Rotation']]) {
      const r=el('div','control-row'),b=el('button','','On');
      b.id=id;b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','true');r.append(el('span','',label),b);c.append(r);
    }
    f.append(c);return f;
  }
  if(route==='info') {
    const f=section('Identity',identity.name,'I\'m los33r. I work in IT, like making stuff, and enjoy finding things that make me laugh. This is where I put things I want to share.');
    const list=el('div','info-list');
    for(const [title,text] of [
      ['Things I make','Software projects, experiments, and ideas that turn into something real.'],
      ['Things I like','Music, the internet, and whatever catches my attention.'],
      ['What comes next','Videos, stories, and other things I want to try.']
    ]){const r=el('div');r.append(el('strong','',title),el('p','',text));list.append(r)}
    f.append(list);
    const links=el('p','profile-links');
    for(const [label,url] of [['GitHub profile',identity.github],['Telegram / irl los33r',identity.telegram]]) {
      const a=externalLink(label,url,'explore');if(a)links.append(a);
    }
    f.append(links);return f;
  }
  return document.createDocumentFragment();
}
// Mount the verified public channel link in the footer.
function mountIdentityLinks(){
  const footer=document.querySelector('.footer-right');
  const channel=externalLink('Telegram',identity.telegram,'telegram-link');
  if(channel&&footer){footer.append(el('span','dim','/'),channel)}
}
