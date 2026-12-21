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
  ['What’s Your Peace?',9,'DuUs5obQkJc'],
  ['Mach Bhujungbhajung',1,'7V2bK4MjUB0'],
  ['Our Little Forever',0,'ZrT9g-L83gY'],
  ['Little Bangla',13,'Xfly5sURLtk'],
  ['Bibhishika',11,'nov7m4Q22Pk']
].map(([title,id,yt],index)=>({title,id,yt,index,type:'Short film'}))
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
document.body.className = home?'home':page
document.title = home?'Towhid Aslam — Film & Photography':(page==='project'?'Project':links.find(l=>l.toLowerCase()===page))+' — Towhid Aslam'
$('header').innerHTML = '<a class="logo" href="index.html" aria-label="Towhid Aslam home">'+logo+'</a><nav>'+links.map(l=>'<a href="'+l.toLowerCase()+'.html" '+(page===l.toLowerCase()||page==='project'&&l==='Projects'?'aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav><a class="contact" aria-label="Email Towhid" href="mailto:'+email+'">'+envelope+'<span>Get in touch</span></a>'
$('footer').innerHTML = home?'<div class="location"><i></i>Dhaka, BD <time></time></div><button id="shuffle">'+shuffle+' Shuffle</button><button id="view">'+grid+' Grid view</button>':'<a href="index.html">Towhid Aslam</a><a href="mailto:'+email+'">'+email+'</a>'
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
let opener
function show(a,list=[a]){
 if(!viewer.open){opener=document.activeElement;viewer.showModal();document.documentElement.classList.add('locked')}
 const ix=list.indexOf(a)
 const clip=a.source||a.clip&&'media/'+a.clip+'.mp4'
 viewer.innerHTML='<div class="viewerTop"><span>'+a.type+'</span><button aria-label="Close">'+cross+'</button></div><div class="screen">'+
 (clip?'<video playsinline controls autoplay '+(a.clip?'loop':'')+' poster="'+img(a.id)+'" src="'+clip+'"></video>':'<img alt="'+a.title+'" src="'+img(a.id)+'">')+
 '</div><div class="details"><div><h2>'+a.title+'</h2>'+(a.note?'<p>'+a.note+'</p>':'')+'<small>'+(a.source?'Portfolio reel':'Visual study · Sample media')+'</small></div>'+
 (list.length>1?'<div class="pager"><button class="prev">Prev</button> <span>'+(ix+1)+' / '+list.length+'</span> <button class="next">Next</button></div>':'')+'</div>'
 const v=viewer.querySelector('video')
 if(a.source){
  const fallback=()=>{
   if(!v.isConnected||v.readyState>=2||v.dataset.switched)return
   v.dataset.switched='true';v.src='media/reel.mp4'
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
 viewer.onkeydown=e=>{if(list.length>1&&e.target.tagName!=='VIDEO'){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}
 let start
 viewer.ontouchstart=e=>{start=e.touches[0].clientX}
 viewer.ontouchend=e=>{let dist=e.changedTouches[0].clientX-start;if(list.length>1&&e.target.tagName!=='VIDEO'&&Math.abs(dist)>60)step(dist<0?1:-1)}
 viewer.querySelector('button').focus({preventScroll:true})
}
viewer.onclose=()=>{viewer.innerHTML='';document.documentElement.classList.remove('locked');opener?.focus({preventScroll:true})}
viewer.onclick=e=>{if(e.target===viewer||e.target.className==='screen') viewer.close()}
function canvas(){
 const clock=()=> $('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit',hour12:true})
 clock();setInterval(clock,10000)
 const photo=id=>byId(photos,id)
 const items=[projects[1],photo(10),projects[4],photo(0),photo(8),fragments[0],photo(7),projects[0]]
 const pool=[photo(3),photo(5),photo(14),fragments[1],fragments[2],fragments[7],projects[3],projects[2]]
 main.innerHTML='<div class="desk"><div class="identity"><h1>Towhid <em>Aslam</em>'+star+'</h1></div><div class="pieces"></div><div class="hint">drag me<svg viewBox="0 0 78 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"><path d="M72 1Q60 38 5 27M15 19L4 27 15 36"/></svg></div></div>'
 $('.contact').outerHTML='<button class="reel">'+play+' Play reel</button>'
 $('.reel').onclick=()=>show(reel)
 let z=5,gridMode=false
 const styles=['wide','print','negative','portrait','print taped','speed','print','wide']
 function lay(){
  $('.pieces').innerHTML=items.map((a,i)=>'<button aria-label="'+a.title+', '+a.type+'" class="piece p'+i+' '+styles[i]+(a.clip?' hasClip':'')+'"><span class="printArea"><span class="media">'+picture(a)+'</span></span><span class="label">'+a.title+'</span></button>').join('')
  document.querySelectorAll('.piece').forEach((el,i)=>{
   const item=items[i]
   let start,dx=0,dy=0,dragged=false
   el.onpointerdown=e=>{
    dragged=false
    if(gridMode||e.button!==0||e.pointerType==='touch')return
    el.setPointerCapture(e.pointerId)
    start={x:e.clientX-dx,y:e.clientY-dy}
   }
   el.onpointermove=e=>{
    if(!start)return
    let x=e.clientX-start.x,y=e.clientY-start.y
    if(!dragged&&Math.hypot(x-dx,y-dy)<5)return
    if(!dragged){el.style.zIndex=++z;el.classList.add('moving');$('.hint').hidden=true}
    dragged=true
    const rect=$('.desk').getBoundingClientRect()
    dx=Math.max(el.offsetWidth/2-el.offsetLeft,Math.min(x,rect.width-el.offsetLeft-el.offsetWidth/2))
    dy=Math.max(el.offsetHeight/2-el.offsetTop,Math.min(y,rect.height-el.offsetTop-el.offsetHeight/2))
    el.style.translate=dx+'px '+dy+'px'
   }
   el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>{start=null;el.classList.remove('moving')}
   el.onclick=e=>{if(dragged&&e.detail){dragged=false;return}selectItem(item,item.type==='Photograph'?photos:fragments)}
  })
  previews()
 }
 lay()
 $('#shuffle').onclick=()=>{
  const all=[...items,...pool]
  for(let j=all.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[all[j],all[k]]=[all[k],all[j]]}
  const picked=[]
  for(let a of all){if(!picked.some(x=>x.id===a.id))picked.push(a);if(picked.length===8)break}
  items.splice(0,8,...picked);pool.splice(0,8,...all.filter(x=>!items.includes(x)))
  lay();$('.hint').hidden=false
 }
 $('#view').onclick=()=>{
  gridMode=!gridMode;$('.desk').classList.toggle('ordered',gridMode)
  $('#view').innerHTML=gridMode?scatter+' Scatter':grid+' Grid view'
  lay()
 }
}
function gallery(){
 const films=page==='projects',stills=page==='photography'
 const list=films?projects:stills?photos:fragments
 const heading=films?'Projects':stills?'Photography':'Fragments'
 main.innerHTML='<div class="galleryHead"><h1>'+heading+'<span>.</span></h1><div class="filters"></div></div><div class="gallery"></div>'
 const filters=films?['Gallery','List']:stills?['Gallery','Full screen']:['All','Shots','Cuts','Framegrabs']
 function render(filter){
  const chosen=!stills&&!films&&filter!=='All'?list.filter(x=>x.type+'s'===filter):list
  $('.gallery').className='gallery'+(filter==='List'?' list':'')
  $('.gallery').innerHTML=chosen.map((a,i)=>'<button aria-label="'+a.title+', '+a.type+'" class="work '+(a.clip?'hasClip':'')+'"><span class="media">'+picture(a)+'</span><span class="caption"><span>'+a.title+'</span>'+(!stills?'<small>'+a.type+'</small>':'')+'</span></button>').join('')
  document.querySelectorAll('.work').forEach((el,i)=>el.onclick=()=>selectItem(chosen[i],chosen))
  previews()
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter))
 }
 filters.forEach(f=>{const btn=document.createElement('button');btn.textContent=f;btn.onclick=()=>f==='Full screen'?show(photos[0],photos):render(f);$('.filters').append(btn)})
 render(filters[0])
}
function project(){
 const a=projects[Number(new URLSearchParams(location.search).get('id'))]||projects[0]
 const next=projects[(a.index+1)%projects.length]
 document.title=a.title+' — Towhid Aslam'
 main.innerHTML='<div class="breadcrumb"><a href="projects.html">All projects</a><span>Sample cover · '+a.type+'</span></div><h1>'+a.title+'</h1><button class="film" aria-label="Play '+a.title+'"><img alt="" src="'+img(a.id)+'"><span>'+play+' Play film</span></button><div class="info"><p>Direction &amp; editing<br><b>Towhid Aslam</b></p><a target="_blank" rel="noopener" href="https://youtu.be/'+a.yt+'">Watch on YouTube</a></div><a class="nextFilm" href="project.html?id='+next.index+'">Next film <em>'+next.title+'</em></a>'
 $('.film').onclick=()=>{
  $('.film').outerHTML='<iframe title="'+a.title+'" class="film" src="https://www.youtube-nocookie.com/embed/'+a.yt+'?autoplay=1&playsinline=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
 }
}
function about(){
 main.innerHTML='<div class="aboutImage"><img src="'+img(2)+'" alt="Dhaka through a rain-streaked window"><span>Dhaka, Bangladesh</span></div><article><h1>Hi, I’m <em>Towhid.</em></h1><p>I’m a filmmaker and editor based in Dhaka. I shoot documentaries, short films and the occasional fifteen seconds that take an entire day to get right.</p><p>I studied computer science at North South University. When I’m away from the camera, I build tools for the parts of editing I wish were easier, like adding Bangla captions.</p><p>Some of my favourite things here last only a few seconds. You’ll find those in <a href="fragments.html">Fragments</a>.</p><div><a href="mailto:'+email+'">Email</a><a href="https://instagram.com/rd.aslam_12">Instagram</a><a href="https://github.com/rdaslam12">GitHub</a></div></article>'
}
if(home)canvas()
else if(page==='project')project()
else if(page==='about')about()
else gallery()

