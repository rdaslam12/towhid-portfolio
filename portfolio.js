const $ = selector => document.querySelector(selector)
const page = (location.pathname.split('/').pop().split('.')[0] || 'index')
const home = page === 'index'
const main = $('main'), viewer = $('dialog')
const email = 'rdaslam28@gmail.com'
const sourceReel = 'https://towhidaslam.onrender.com/assets/videos/hero.mp4'
const icon = (d, box='0 0 24 24') => '<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+d+'</svg>'
const play = icon('<path fill="currentColor" stroke="none" d="M6 3.8q0-1.5 1.6-.6l13.1 7.9q1.4.9 0 1.8L7.6 20.8Q6 21.7 6 20.2Z"/>')
const logo = icon('<path stroke-width="3.6" d="M4 13Q15 7 41 5M25 8Q11 32 8 43M17 36C26 26 36 13 45 4Q46 2 45 7L37 39M24 27L53 20"/><path stroke-width="3" d="M51 37l1-1"/>','0 0 56 47')
const envelope = icon('<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>')
const shuffle = icon('<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.7M14 9c1.5-2 2.5-3 4-3h3m-3-3 3 3-3 3"/>')
const grid = icon('<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>')
const scatter = icon('<path d="m3 4 7-2 2 7-7 2zm11 1 7 2-2 7-7-2zM6 15l7-2 2 7-7 2z"/>')
const cross = icon('<path d="m5 5 14 14M5 19 19 5"/>')
const star = '<svg class="star" aria-hidden="true" viewBox="0 0 52 52"><path d="M25 3L24 48M5 21L47 31M10 42L40 8M6 33L46 17M17 5L35 45" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>'
const links = ['Projects','Fragments','Photography','About']
const img = id=>'media/'+id+'.jpg'
const titles = ['Red chiffon','River crossing','After the rain','Fisherman','Kite season','Lotus pond','Between rounds','Overhead','The steps','Above the clouds','Monsoon','Window light','In passing','Last train','On the line']
const projects = [
  ['whats-your-peace','What’s Your Peace?',9,'DuUs5obQkJc'],
  ['mach-bhujungbhajung','Mach Bhujungbhajung',1,'7V2bK4MjUB0'],
  ['our-little-forever','Our Little Forever',0,'ZrT9g-L83gY'],
  ['little-bangla','Little Bangla',13,'Xfly5sURLtk'],
  ['bibhishika','Bibhishika',11,'nov7m4Q22Pk']
].map(([projectId,title,id,yt],index)=>({projectId,title,id,yt,index,type:'Short film'}))
const photos = [10,7,8,3,14,5,4,1,0].map(id=>({id,title:titles[id],type:'Photograph'}))
const fragments = [
 {id:12,type:'Cut',title:'On the beat',clip:'warm',note:'Watch the red move from the road to the fabric. The colour holds the cut together while the subject changes.'},
 {id:6,type:'Framegrab',title:titles[6]},
 {id:2,type:'Cut',title:'Two kinds of rain',clip:'rain',note:'The first cut keeps the rain in motion and takes all the colour away.'},
 {id:11,type:'Framegrab',title:titles[11],note:'A thin line of light on the cheek is enough to separate the profile from the room.'},
 {id:9,type:'Shot',title:'From the reel',source:sourceReel},
 {id:5,type:'Framegrab',title:titles[5]},
 {id:13,type:'Framegrab',title:titles[13]},
 {id:4,type:'Framegrab',title:titles[4]}
]
const byId = (list,n)=>list.find(x=>x.id===n)
const reel = {id:9,title:'Showreel',type:'Film',source:sourceReel}
const pageTitles = {
  index: 'Towhid Aslam · Film & Photography',
  projects: 'Films · Towhid Aslam',
  project: 'Film · Towhid Aslam',
  about: 'About · Towhid Aslam',
  connect: 'Connect · Towhid Aslam'
}
document.body.className = home?'home':page
document.title = pageTitles[page] || 'Towhid Aslam · Film & Photography'
const activeNavKey = home ? 'home' : (page === 'project' || page === 'projects' ? 'films' : page)
const navItems = [
  { key: 'home', label: 'Home', href: 'index.html' },
  { key: 'films', label: 'Films', href: 'projects.html' },
  { key: 'about', label: 'About', href: 'about.html' },
  { key: 'connect', label: 'Connect', href: 'connect.html' }
]
$('header').innerHTML =
  '<nav class="site-rail" aria-label="Primary">' +
  navItems
    .map(
      item =>
        '<a class="rail-tab" data-nav-key="' +
        item.key +
        '" href="' +
        item.href +
        '"' +
        (item.key === activeNavKey ? ' aria-current="page"' : '') +
        '><span class="rail-leaf"><span class="rail-label">' +
        item.label +
        '</span></span></a>'
    )
    .join('') +
  '</nav>'
;(function initNavFold() {
  const tabs = document.querySelectorAll('.rail-tab')
  let prevKey = null
  try {
    prevKey = sessionStorage.getItem('ws_prev_nav_key')
    sessionStorage.setItem('ws_prev_nav_key', activeNavKey)
  } catch (_) {}

  function triggerFold(tab) {
    if (!tab) return
    tabs.forEach(t => t.classList.remove('is-folding'))
    void tab.offsetWidth
    tab.classList.add('is-folding')
  }

  if (prevKey && prevKey !== activeNavKey) {
    triggerFold(document.querySelector('.rail-tab[aria-current="page"]'))
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.navKey
      if (key) {
        tabs.forEach(t => {
          if (t === tab) t.setAttribute('aria-current', 'page')
          else t.removeAttribute('aria-current')
        })
        try {
          sessionStorage.setItem('ws_prev_nav_key', activeNavKey)
        } catch (_) {}
      }
      triggerFold(tab)
    })
  })
})()
$('footer').innerHTML = home?'<div class="location"><i></i>Dhaka, BD <time></time></div><a href="mailto:'+email+'">'+email+'</a>':'<a href="index.html">Towhid Aslam</a><a href="mailto:'+email+'">'+email+'</a>'
function picture(item,preview=true){
 return '<img draggable="false" alt="'+item.title+'" src="'+img(item.id)+'">'+(preview&&item.clip?'<video playsinline muted loop preload="none" src="media/'+item.clip+'.mp4"></video>':'')+(item.clip||item.source||item.yt?'<span class="play">'+play+'</span>':'')
}
function previews(){
 document.querySelectorAll('.hasClip').forEach(el=>{
  const v=el.querySelector('video')
  if(!v)return
  el.onpointerenter=e=>{if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().then(()=>v.classList.add('live')).catch(()=>{})}
  el.onpointerleave=()=>{v.pause();v.classList.remove('live')}
 })
}
function selectItem(a,list){
 if(a.yt){location.href='project.html?id='+a.index;return}
 show(a,list)
}
function stopPlayback(){
 viewer.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()})
 viewer.querySelectorAll('iframe').forEach(f=>{f.src='about:blank';f.remove()})
}
let opener
function show(a,list=[a]){
 if(!viewer.open){opener=document.activeElement;viewer.showModal();document.documentElement.classList.add('locked')}
 stopPlayback()
 const ix=list.indexOf(a)
 const clip=a.source||a.clip&&'media/'+a.clip+'.mp4'
 const desc=a.description||a.note||''
 const poster=a.src||img(a.id)
 const media=a.yt
  ?'<iframe title="'+a.title+'" src="https://www.youtube-nocookie.com/embed/'+a.yt+'?autoplay=1&playsinline=1&rel=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
  :clip
   ?'<video playsinline controls autoplay '+(a.clip?'loop':'')+' poster="'+poster+'" src="'+clip+'"></video>'
   :'<img alt="'+a.title+'" src="'+poster+'">'
 const meta=a.source?'Portfolio reel':a.yt?'Short film':'Visual study · Sample media'
 viewer.innerHTML='<div class="viewerTop"><span>'+a.type+'</span><button aria-label="Close">'+cross+'</button></div><div class="viewerBody"><div class="screen">'+media+'</div><div class="viewerNote">'+(desc?'<p>'+desc+'</p>':'')+'</div></div><div class="details"><div><h2>'+a.title+'</h2><small>'+meta+'</small></div>'+
 (list.length>1?'<div class="pager"><button class="prev">Prev</button> <span>'+(ix+1)+' / '+list.length+'</span> <button class="next">Next</button></div>':'')+'</div>'
 const v=viewer.querySelector('video')
 if(v){
  const startPromise=v.play()
  if(startPromise&&typeof startPromise.catch==='function'){
   startPromise.catch(()=>{v.muted=true;v.play().catch(()=>{})})
  }
 }
 if(a.source&&v){
  const fallback=()=>{
   if(!v.isConnected||v.readyState>=2||v.dataset.switched)return
   v.dataset.switched='true';v.src=a.fallbackSource||'media/reel.mp4'
   viewer.querySelector('small').innerHTML='Sample montage · <a target="_blank" rel="noopener" href="'+sourceReel+'">Open original reel</a>'
   v.play().catch(()=>{})
  }
  v.addEventListener('error',fallback,{once:true})
  setTimeout(fallback,7500)
  if(a.type==='Shot')v.addEventListener('timeupdate',()=>{if(v.currentTime>5){v.currentTime=0;v.play().catch(()=>{})}})
 }
 viewer.querySelector('.viewerTop button').onclick=()=>viewer.close()
 const step=n=>show(list[(ix+n+list.length)%list.length],list)
 if(list.length>1){
  viewer.querySelector('.prev').onclick=()=>step(-1)
  viewer.querySelector('.next').onclick=()=>step(1)
 }
 viewer.onkeydown=e=>{if(list.length>1&&e.target.tagName!=='VIDEO'&&e.target.tagName!=='IFRAME'){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}
 let start
 viewer.ontouchstart=e=>{start=e.touches[0].clientX}
 viewer.ontouchend=e=>{let dist=e.changedTouches[0].clientX-start;if(list.length>1&&e.target.tagName!=='VIDEO'&&e.target.tagName!=='IFRAME'&&Math.abs(dist)>60)step(dist<0?1:-1)}
 viewer.querySelector('button').focus({preventScroll:true})
}
viewer.onclose=()=>{stopPlayback();viewer.innerHTML='';document.documentElement.classList.remove('locked');opener?.focus({preventScroll:true})}
viewer.onclick=e=>{if(e.target===viewer||e.target.classList.contains('screen')||e.target.classList.contains('viewerBody'))viewer.close()}
function canvas(){
 if(window.renderWorkspace&&window.WORKSPACE_CONFIG){
  window.renderWorkspace(main,window.WORKSPACE_CONFIG,{show,reel,projects,photos,fragments,byId,img,play})
 }
}
function gallery(){
 const list=projects
 main.innerHTML='<div class="galleryHead"><h1>Films<span>.</span></h1><div class="filters"></div></div><div class="gallery"></div>'
 const filters=['Gallery','List']
 function render(filter){
  $('.gallery').className='gallery'+(filter==='List'?' list':'')
  $('.gallery').innerHTML=list.map((a,i)=>'<button aria-label="'+a.title+', '+a.type+'" class="work '+(a.clip?'hasClip':'')+'"><span class="media">'+picture(a)+'</span><span class="caption"><span>'+a.title+'</span><small>'+a.type+'</small></span></button>').join('')
  document.querySelectorAll('.work').forEach((el,i)=>el.onclick=()=>selectItem(list[i],list))
  previews()
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter))
 }
 filters.forEach(f=>{const btn=document.createElement('button');btn.textContent=f;btn.onclick=()=>render(f);$('.filters').append(btn)})
 render(filters[0])
}
function project(){
 const a=projects[Number(new URLSearchParams(location.search).get('id'))]||projects[0]
 const next=projects[(a.index+1)%projects.length]
 document.title=a.title+' · Towhid Aslam'
 main.innerHTML='<div class="breadcrumb"><a href="projects.html">All films</a><span>Sample cover · '+a.type+'</span></div><h1>'+a.title+'</h1><button class="film" aria-label="Play '+a.title+'"><img alt="" src="'+img(a.id)+'"><span>'+play+' Play film</span></button><div class="info"><p>Direction &amp; editing<br><b>Towhid Aslam</b></p><a target="_blank" rel="noopener" href="https://youtu.be/'+a.yt+'">Watch on YouTube</a></div><a class="nextFilm" href="project.html?id='+next.index+'">Next film <em>'+next.title+'</em></a>'
 $('.film').onclick=()=>{
  $('.film').outerHTML='<iframe title="'+a.title+'" class="film" src="https://www.youtube-nocookie.com/embed/'+a.yt+'?autoplay=1&playsinline=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
 }
}
function about(){
 main.innerHTML='<div class="aboutImage"><img src="'+img(2)+'" alt="Dhaka through a rain-streaked window"><span>Dhaka, Bangladesh</span></div><article><h1>Hi, I’m <em>Towhid.</em></h1><p>I’m a filmmaker and editor based in Dhaka. I shoot documentaries, short films and the occasional fifteen seconds that take an entire day to get right.</p><p>I studied computer science at North South University. When I’m away from the camera, I build tools for the parts of editing I wish were easier, like adding Bangla captions.</p><div><a href="mailto:'+email+'">Email</a><a target="_blank" rel="noopener" href="https://www.instagram.com/rd.aslam_12/">Instagram</a><a target="_blank" rel="noopener" href="https://github.com/rdaslam12">GitHub</a></div></article>'
}
function connect(){
 main.innerHTML='<section class="connectPage"><h1>Connect<span>.</span></h1><p class="connectNote">Based in Dhaka, Bangladesh. Available for documentary filmmaking, editing and creative collaborations.</p><ul class="connectList"><li><span>Email</span><a href="mailto:'+email+'">'+email+'</a></li><li><span>Instagram</span><a target="_blank" rel="noopener" href="https://www.instagram.com/rd.aslam_12/">@rd.aslam_12</a></li><li><span>GitHub</span><a target="_blank" rel="noopener" href="https://github.com/rdaslam12">github.com/rdaslam12</a></li><li><span>Letterboxd</span><a target="_blank" rel="noopener" href="https://letterboxd.com/RdAslam/">letterboxd.com/RdAslam</a></li></ul></section>'
}
if(home)canvas()
else if(page==='project')project()
else if(page==='about')about()
else if(page==='connect')connect()
else gallery()

