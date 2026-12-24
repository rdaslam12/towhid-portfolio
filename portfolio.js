const $ = selector => document.querySelector(selector)
const isProject = location.pathname.endsWith('/project.html')
const main = $('main'), viewer = $('dialog')
const email = 'rdaslam28@gmail.com'
const sourceReel = 'assets/videos/hero.mp4'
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
const sections = [
  { key: 'home', label: 'Home', render: canvas },
  { key: 'films', label: 'Films', render: gallery },
  { key: 'about', label: 'About', render: about },
  { key: 'connect', label: 'Connect', render: connect }
]
// Home and Films are two scroll stops on the same sticky workspace.
const [homeSection, filmsSection, aboutSection, connectSection] = sections
const surfaces = sections.filter(section => section !== filmsSection)
const surface = section => section === filmsSection ? homeSection : section
const indexPath = isProject ? 'index.html' : ''
const homeTitle = document.title
let currentSection
let workspace

$('header').innerHTML = '<nav class="site-rail" aria-label="Primary">' +
  sections.map(({key, label}) =>
    `<a class="rail-tab" data-nav-key="${key}" href="${indexPath}#${key}"><span class="rail-leaf"><span class="rail-label">${label}</span></span></a>`
  ).join('') + '</nav>'
const footerLinks = `<a href="${indexPath}#home">Towhid Aslam</a><a href="mailto:${email}">${email}</a>`

function updateRail(key, animate = false) {
  document.querySelectorAll('.rail-tab').forEach(tab => {
    tab.classList.remove('is-folding')
    if (tab.dataset.navKey === key) {
      tab.setAttribute('aria-current', 'page')
      if (animate) tab.classList.add('is-folding')
    } else tab.removeAttribute('aria-current')
  })
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let movement
let alignedToStart = true

function leaveSection(section) {
  section.collapse?.()
  if (section.key === 'home') workspace.deactivate()
  if (viewer.open) {
    opener = null
    viewer.close()
    clearViewer()
  }
  section.panel.querySelectorAll('.hasClip video').forEach(video => {
    video.pause()
    video.classList.remove('live')
  })
}

function changeSection(next) {
  if (currentSection === next) return
  const initial = !currentSection
  if (!initial) leaveSection(currentSection)
  currentSection = next
  const home = next.key === 'home'
  document.body.dataset.active = next.key
  document.title = home ? homeTitle : next.label + ' · Towhid Aslam'
  $('meta[name="theme-color"]').content = home ? '#6d553b' : '#f8f7f2'
  updateRail(next.key, !initial)
}

// Use normal-flow distances. Sticky bounding boxes stop moving once pinned.
function measureSections() {
  let start = 0
  for (const section of sections) {
    const height = surface(section).panel.getBoundingClientRect().height
    section.start = start
    section.panel.style.setProperty('--panel-height', height + 'px')
    start += height
    section.end = start
  }
}

let laptopOpen = false

function setLaptop(open, initial = false) {
  if (open === laptopOpen) return
  laptopOpen = open
  if (open) workspace.openFilms(initial)
  else workspace.deactivate()
}

// The last scroll interval moves the sheet horizontally over pinned About.
function positionConnect() {
  const remaining = Math.max(0, connectSection.start - scrollY)
  const travel = filmsSection.end - filmsSection.start
  const x = Math.min(1, remaining / travel)
  connectSection.panel.style.translate = reducedMotion.matches ? '' :
    `${x * 100}% ${-Math.min(remaining, travel)}px`
}

function syncScroll() {
  if (movement) return
  positionConnect()
  const y = scrollY + innerHeight / 2
  const next = sections.find(section => section.end > y) || sections.at(-1)
  if (currentSection !== next) {
    changeSection(next)
    setLaptop(next === filmsSection)
    if (next === homeSection) workspace.activate()
  }
  alignedToStart = Math.abs(scrollY - next.start) < 2
  for (const section of surfaces) {
    const end = section === homeSection ? filmsSection.end : section.end
    section.panel.inert = end <= scrollY + 0.5 || section.start >= scrollY + innerHeight - 0.5
  }
  if (location.hash !== '#' + next.key) history.replaceState(null, '', '#' + next.key)
}

// Physical order: Films ↔ closed desk ↔ About ↔ Connect.
// Only the destination owns the rail, title and history. Replanning starts
// from the current scroll offset and any live hinge/camera transitions.
async function navigate(next, initial = false) {
  if (!initial && movement?.destination === next) return
  const previous = currentSection
  const trip = movement = { destination: next, stage: null }
  aboutSection.panel.classList.remove('entering')
  connectSection.panel.classList.remove('entering')
  changeSection(next)
  alignedToStart = true
  main.inert = true
  const animate = !initial && !reducedMotion.matches
  const desk = surface(next) === homeSection
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve))

  if (next !== filmsSection) setLaptop(false)
  if (animate && !desk) {
    trip.stage = homeSection
    const closing = [...document.querySelectorAll('.ws-scene, .ws-lid')]
      .flatMap(el => el.getAnimations()).map(animation => animation.finished)
    if (closing.length) await Promise.allSettled(closing)
    if (movement !== trip) return
  }

  // Home and Films show the same workspace at either scroll stop.
  if (animate && (!desk || scrollY > filmsSection.start)) {
    if (scrollY < filmsSection.start) window.scrollTo(0, filmsSection.start)
    const target = desk ? filmsSection : next
    const crossingAbout = (scrollY < aboutSection.start && target === connectSection) ||
      (scrollY > aboutSection.start && desk)
    const stops = crossingAbout ? [aboutSection, target] : [target]
    for (const stop of stops) {
      trip.stage = stop === filmsSection ? homeSection : stop
      const from = scrollY
      if (Math.abs(stop.start - from) <= 1) continue
      if (stop === aboutSection || stop === connectSection) {
        stop.panel.classList.add('entering')
      }
      const duration = 680 * Math.min(1, Math.abs(stop.start - from) / innerHeight)
      const start = performance.now()
      let t = 0
      while (t < 1) {
        await frame()
        if (movement !== trip) return
        t = Math.min(1, (performance.now() - start) / duration)
        const progress = t * t * (3 - 2 * t)
        window.scrollTo(0, from + (stop.start - from) * progress)
        positionConnect()
      }
    }
  }
  window.scrollTo(0, next.start)
  setLaptop(next === filmsSection, initial)
  if (next === homeSection && previous && previous !== next) workspace.activate()
  movement = null
  main.inert = false
  syncScroll()
  if (!initial && !$('header').contains(document.activeElement)) next.panel.focus({preventScroll:true})
}

function sectionFromHash() {
  return sections.find(section => '#' + section.key === location.hash) || sections[0]
}

function route(initial = false) {
  const next = sectionFromHash()
  if (location.hash !== '#' + next.key) history.replaceState(null, '', '#' + next.key)
  navigate(next, initial)
}

// Wheel events have no gesture ID. Treat a continuous stream (including
// momentum and direction changes) as one gesture until the wheel goes quiet.
function initSectionGestures() {
  const wheelIdle = 240
  let lastWheel = -Infinity
  let wheelAxis = null
  let wheelDistance = 0
  let reading = false
  let wheelConsumed = false
  let touch = null

  function transitioning() {
    return !!movement || [...document.querySelectorAll('.ws-scene, .ws-lid')]
      .some(el => el.getAnimations().some(animation => animation.playState === 'running'))
  }

  function step(direction) {
    if (transitioning()) return
    const next = sections[sections.indexOf(currentSection) + direction]
    if (!next) return
    // Preserve the existing scroll-history behavior (rail clicks push).
    history.replaceState(null, '', '#' + next.key)
    navigate(next)
  }

  // Let readers finish a long page before a new gesture changes sections.
  function canReadFurther(dy) {
    if (currentSection !== aboutSection && currentSection !== connectSection) return false
    const page = currentSection.panel.firstElementChild
    return dy < 0 ? page.scrollTop > 1 : page.scrollTop + page.clientHeight < page.scrollHeight - 1
  }

  function allowsNativeInput() {
    return viewer.open || document.body.classList.contains('ws-focused')
  }

  window.addEventListener('wheel', event => {
    if (event.ctrlKey || (!event.deltaX && !event.deltaY)) return
    const now = performance.now()
    if (now - lastWheel >= wheelIdle) {
      reading = canReadFurther(event.deltaY) && !transitioning()
      wheelAxis = null
      wheelDistance = 0
      wheelConsumed = false
    }
    lastWheel = now
    if (reading && !transitioning()) return

    // Let the existing introduction own its dismissal gesture, including
    // its trailing momentum after the cover has disappeared.
    if ($('.is-intro-active') || allowsNativeInput()) {
      wheelConsumed = true
      return
    }
    if (transitioning()) wheelConsumed = true
    if (wheelConsumed) {
      event.preventDefault()
      event.stopPropagation()
      return
    }

    const gallery = event.target.closest('.filmStrip')
    if (wheelAxis === null) {
      wheelAxis = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? 'horizontal' : 'vertical'
    }
    if (wheelAxis === 'horizontal') {
      if (!gallery) event.preventDefault()
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1
    wheelDistance += event.deltaY * unit
    if (Math.abs(wheelDistance) < 24) return
    wheelConsumed = true
    step(Math.sign(wheelDistance))
  }, {capture:true, passive:false})

  window.addEventListener('touchstart', event => {
    if (event.touches.length !== 1 || $('.is-intro-active') || allowsNativeInput()) {
      touch = null
      return
    }
    const point = event.touches[0]
    touch = {x:point.clientX, y:point.clientY, axis:null, consumed:transitioning()}
  }, {capture:true, passive:true})

  window.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1) return
    const point = event.touches[0]
    const dx = touch.x - point.clientX
    const dy = touch.y - point.clientY
    if (!touch.axis && Math.max(Math.abs(dx),Math.abs(dy)) >= 8) {
      touch.axis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical'
    }
    if (touch.consumed || transitioning()) {
      touch.consumed = true
      event.preventDefault()
      return
    }
    if (touch.axis !== 'vertical') return
    if (canReadFurther(dy)) { touch = null; return }
    event.preventDefault()
    if (Math.abs(dy) < 40) return
    touch.consumed = true
    step(Math.sign(dy))
  }, {capture:true, passive:false})

  function endTouch(event) {
    if (!event.touches.length) touch = null
  }
  window.addEventListener('touchend', endTouch, {capture:true, passive:true})
  window.addEventListener('touchcancel', () => { touch = null }, {capture:true, passive:true})
}

function initSections() {
  history.scrollRestoration = 'manual'
  const startHome = sectionFromHash().key === 'home'
  for (const section of sections) {
    const panel = section.panel = $('#panel-' + section.key)
    if (section.key === 'home') section.render(panel, startHome)
    else {
      panel.innerHTML = '<div class="panel-content"></div>'
      if (section === filmsSection) workspace.mountFilms(panel)
      section.render(panel.firstElementChild)
    }
  }
  measureSections()
  route(true)
  initSectionGestures()
  function remeasure() {
    // Mobile viewport changes can adjust scrollY before the resize event.
    measureSections()
    if (movement) return
    if (alignedToStart) window.scrollTo(0, currentSection.start)
    syncScroll()
  }
  window.addEventListener('resize', remeasure)
  const observer = new ResizeObserver(remeasure)
  sections.forEach(({panel}) => observer.observe(panel))

  // A hotspot can still be exposed during a partial scroll. Restore its full
  // viewport before the workspace starts its own zoom and locks scrolling.
  sections[0].panel.addEventListener('click', event => {
    if (scrollY > 0 && event.target.closest('.ws-hotspot:not([href="#films"])')) {
      window.scrollTo(0, 0)
      syncScroll()
    }
  }, true)

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]')
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const next = sections.find(section => '#' + section.key === link.hash)
    if (!next) return
    event.preventDefault()
    if (location.hash !== link.hash) history.pushState(null, '', link.hash)
    navigate(next)
  })
  window.addEventListener('hashchange', () => route())
  window.addEventListener('scroll', syncScroll, {passive:true})
  reducedMotion.addEventListener('change', () => navigate(currentSection, true))
}

function picture(item,preview=true){
 return '<img draggable="false" alt="'+item.title+'" src="'+img(item.id)+'">'+(preview&&item.clip?'<video playsinline muted loop preload="none" src="media/'+item.clip+'.mp4"></video>':'')+(item.clip||item.source||item.yt?'<span class="play">'+play+'</span>':'')
}
function previews(){
 document.querySelectorAll('.hasClip').forEach(el=>{
  const v=el.querySelector('video')
  if(!v)return
  el.onpointerenter=e=>{if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().then(()=>{if(!v.paused)v.classList.add('live')}).catch(()=>{})}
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
 const localFilm=a.sourceType==='local' && ['Film','Reel','Shot'].includes(a.type)
 const clip=localFilm ? a.url : a.source||a.clip&&'media/'+a.clip+'.mp4'
 const desc=a.description||a.note||''
 const poster=a.src||img(a.id)
 const media=a.embedUrl
  ?'<iframe title="'+a.title+'" src="'+a.embedUrl+'" style="aspect-ratio:'+a.ratio+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
  :a.yt
  ?'<iframe title="'+a.title+'" src="'+youtubePlayer(a.yt)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
  :clip
   ?'<video playsinline controls autoplay '+(a.clip?'loop':'')+' poster="'+poster+'" src="'+clip+'"></video>'
   :'<img alt="'+a.title+'" src="'+poster+'">'
 const link=a.externalUrl || (a.sourceType!=='local' && a.url)
 const meta=link
  ? '<a target="_blank" rel="noopener" href="'+link+'">Open on '+(link.includes('youtu.be')?'YouTube':'Facebook')+' ↗</a>'
  : localFilm?'':a.source?'Portfolio reel':a.yt?'Short film':'Visual study · Sample media'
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
function clearViewer(){
 if(viewer.open)return
 stopPlayback()
 viewer.replaceChildren()
 viewer.onkeydown=viewer.ontouchstart=viewer.ontouchend=null
 document.documentElement.classList.remove('locked')
 opener?.focus({preventScroll:true})
 opener=null
}
viewer.onclose=clearViewer
viewer.onclick=e=>{if(e.target===viewer||e.target.classList.contains('screen')||e.target.classList.contains('viewerBody'))viewer.close()}
function youtubePlayer(id){
  return 'https://www.youtube-nocookie.com/embed/'+id+
    '?autoplay=1&playsinline=1&rel=0&origin='+encodeURIComponent(location.origin)
}

const catalog = (window.MEDIA || []).filter(item=>item.published)
  .sort((a,b)=>a.order-b.order)
  .map(item=>({
    ...item,
    projectId:item.id,
    yt:item.sourceType==='YouTube' ? new URL(item.url).pathname.slice(1) : null
  }))

function canvas(panel, initial){
 workspace = window.renderWorkspace(panel,window.WORKSPACE_CONFIG,{show,reel,projects:catalog,photos,fragments,byId,img,play},initial)
}
function gallery(panel){
  const items = catalog.filter(item=>item.gallery !== false)
  panel.innerHTML = '<div class="filmStrip" tabindex="0" aria-label="Films and photographs"><div class="filmTrack"></div></div><button class="filmClose" aria-label="Close media" hidden>'+cross+'</button>'
  const strip = panel.querySelector('.filmStrip')
  const track = strip.firstElementChild
  const close = panel.querySelector('.filmClose')
  let selected, restoreTimer, position = 0

  const tiles = items.map(item => {
    const el = document.createElement('div')
    el.className = 'filmTile'
    const still = ['Framegrab','Photography'].includes(item.type)
    const preview = document.createElement('img')
    preview.alt = ''
    preview.decoding = 'async'
    const button = document.createElement('button')
    button.setAttribute('aria-label', item.title+', '+item.type)
    if(item.description) button.title = item.description
    if(item.sourceType==='external' && !item.embedUrl){
      button.setAttribute('aria-label', item.title+(item.private?' (private)':'')+', open on YouTube in a new tab')
      if(!item.private) button.innerHTML = '<span>↗</span>'
    }else if(!still) button.innerHTML = '<span>'+play+'</span>'
    const tile = {el, item, button, preview, still, ratio:item.ratio || 1}
    if(!item.ratio) preview.onload = () => {
      tile.ratio = preview.naturalWidth / preview.naturalHeight
      layout()
    }
    preview.src = item.thumbnail
    button.onclick = () => openTile(tile)
    el.append(preview, button)
    track.append(el)
    return tile
  })

  // Pack each new item into the shortest horizontal row.
  function layout(){
    const w = strip.clientWidth, h = strip.clientHeight
    if(!w || !h) return
    const gap = w < 660 ? 8 : 14
    const weights = h > w * 1.7 ? [1,.83,1.21,.9,1.06] :
      h > w ? [1,1.2,.86,1.04] : h < 470 || w > 2.05*h ? [1.15,.85] : [1.05,1.23,.84]
    const unit = (h-gap*(weights.length+1))/weights.reduce((a,b)=>a+b)
    let y = gap
    const rows = weights.map(weight => {
      const row = {x:gap, y, height:weight*unit}
      y += row.height+gap
      return row
    })
    for(const tile of tiles){
      const row = rows.reduce((a,b)=>a.x <= b.x ? a : b)
      tile.box = {left:row.x, top:row.y, width:row.height*tile.ratio, height:row.height}
      row.x += tile.box.width+gap
    }
    track.style.width = Math.max(w,...rows.map(row=>row.x))+'px'
    if(selected) strip.scrollLeft = position
    arrange()
  }

  function arrange(){
    const w = strip.clientWidth, h = strip.clientHeight
    let focus, split
    if(selected){
      const ratio = selected.ratio
      const width = Math.min(w*(w<660 ? .96 : .85), Math.max(1,h-100)*ratio)
      focus = {left:strip.scrollLeft+(w-width)/2, top:(h-width/ratio)/2, width, height:width/ratio}
      split = selected.box.left + selected.box.width/2
      // Open each row at its nearest seam, keeping both banks of tiles intact.
      for(const row of new Set(tiles.map(tile=>tile.box.top))){
        const line = tiles.filter(tile=>tile.box.top===row)
        const before = line.filter(tile=>tile.box.left+tile.box.width/2 < split)
        const after = line.filter(tile=>tile.box.left+tile.box.width/2 >= split && tile !== selected)
        const last = before.at(-1)?.box
        const first = after[0]?.box
        const left = last && Math.min(0,focus.left-10-last.left-last.width)
        const right = first && Math.max(0,focus.left+focus.width+10-first.left)
        for(const tile of before) tile.shift = left
        for(const tile of after) tile.shift = right
      }
    }
    for(const tile of tiles){
      const box = tile.box
      tile.el.inert = !!selected && tile !== selected
      tile.el.classList.toggle('focused',tile === selected)
      const shift = selected && tile !== selected ? tile.shift : 0
      const target = tile === selected ? focus : box
      for(const key in target) tile.el.style[key] = target[key]+'px'
      tile.el.style.transform = 'translateX('+shift+'px)'
    }
  }

  function openTile(tile){
    if(selected) return
    if(tile.item.sourceType==='external' && !tile.item.embedUrl){
      window.open(tile.item.url, '_blank', 'noopener')
      return
    }
    position = strip.scrollLeft
    selected = tile
    panel.classList.add('watching')
    close.hidden = false
    arrange()
    close.focus({preventScroll:true})
    const {item, preview, el} = tile
    const linkUrl = item.externalUrl || (item.sourceType!=='local' && item.url)
    if(linkUrl){
      const link = document.createElement('a')
      link.className = 'filmSource'
      link.href = linkUrl
      link.target = '_blank'
      link.rel = 'noopener'
      link.textContent = 'Open on '+(linkUrl.includes('youtu.be')?'YouTube':'Facebook')+' ↗'
      panel.append(link)
    }
    if(tile.still){
      preview.src = item.url
    }else if(item.yt || item.embedUrl){
      const frame = document.createElement('iframe')
      frame.title = item.title
      frame.allow = 'autoplay; fullscreen; picture-in-picture'
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      frame.src = item.embedUrl || youtubePlayer(item.yt)
      el.append(frame)
    }else{
      const video = document.createElement('video')
      video.controls = true
      video.playsInline = true
      video.poster = item.thumbnail
      video.src = item.url
      preview.replaceWith(video)
      video.play().catch(()=>{}) // Keep native controls if autoplay is blocked.
    }
  }

  function collapse(){
    if(!selected) return
    const {el, preview, button, item, still} = selected
    selected = null
    panel.querySelector('.filmSource')?.remove()
    el.querySelector('iframe')?.remove()
    if(still) preview.src = item.thumbnail
    const video = el.querySelector('video')
    if(video){
      video.pause()
      video.removeAttribute('src')
      video.load()
      video.replaceWith(preview)
    }
    panel.classList.add('restoring')
    clearTimeout(restoreTimer)
    el.classList.add('returning')
    restoreTimer = setTimeout(()=>{
      panel.classList.remove('restoring')
      for(const tile of tiles) tile.el.classList.remove('returning')
    },550)
    close.hidden = true
    strip.scrollLeft = position
    arrange()
    panel.classList.remove('watching')
    button.focus({preventScroll:true})
  }
  filmsSection.collapse = collapse
  close.onclick = collapse
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape' || currentSection!==filmsSection) return
    if(selected) collapse()
    else $('[data-nav-key="home"]').click()
  })
  strip.addEventListener('click',event=>{
    if(selected && !event.target.closest('button, video, iframe')) collapse()
  })
  strip.addEventListener('wheel',event=>{
    if(event.ctrlKey) return
    event.preventDefault()
    if(selected) return
    const delta = Math.abs(event.deltaX)>Math.abs(event.deltaY) ? event.deltaX : event.deltaY
    strip.scrollLeft += delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? strip.clientWidth : 1)
  },{passive:false})
  new ResizeObserver(layout).observe(strip)
  layout()
}
function project(){
 const a=projects[Number(new URLSearchParams(location.search).get('id'))]||projects[0]
 const next=projects[(a.index+1)%projects.length]
 document.title=a.title+' · Towhid Aslam'
 main.innerHTML='<div class="breadcrumb"><a href="index.html#films">All films</a><span>Sample cover · '+a.type+'</span></div><h1>'+a.title+'</h1><button class="film" aria-label="Play '+a.title+'"><img alt="" src="'+img(a.id)+'"><span>'+play+' Play film</span></button><div class="info"><p>Direction &amp; editing<br><b>Towhid Aslam</b></p><a target="_blank" rel="noopener" href="https://youtu.be/'+a.yt+'">Watch on YouTube</a></div><a class="nextFilm" href="project.html?id='+next.index+'">Next film <em>'+next.title+'</em></a>'
 $('.film').onclick=()=>{
  $('.film').outerHTML='<iframe title="'+a.title+'" class="film" src="https://www.youtube-nocookie.com/embed/'+a.yt+'?autoplay=1&playsinline=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
 }
}
function notebook(number, title, content) {
  return `<div class="paperDesk">
    <article class="notebook">
      <div class="folio" aria-hidden="true">Towhid Aslam <i></i> ${number} / 02</div>
      <div class="pageCopy">
        <h1>${title}<em>.</em></h1>
        ${content}
      </div>
    </article>
  </div>`
}

function about(panel) {
  panel.innerHTML = `<div class="aboutImage"><img src="assets/about/portrait.png" alt="Towhid Aslam in profile"></div>` +
    notebook('01', 'Hi, I’m <em>Towhid</em>', `
      <p>I’m a filmmaker and editor based in Dhaka, Bangladesh. I shoot documentaries, short films and the occasional fifteen seconds that take an entire day to get right.</p>
      <p>I spent several formative years at Reminiscence Photography, where working on wedding films taught me how to capture authentic emotions and shape real moments into compelling narratives.</p>
      <p>Today, I work independently across documentaries, commercial projects and creative films, taking stories from concept to final frame. I’m particularly drawn to human stories and the histories behind them.</p>
      <p>I studied computer science at North South University. When I’m away from the camera, I build tools for the parts of editing I wish were easier, like adding Bangla captions.</p>`)
}

function connect(panel) {
  panel.innerHTML = `<div class="connectContent">
    <div class="connectCopy">
      <p class="connectName">Towhid Aslam</p>
      <h1>Connect<em>.</em></h1>
      <p class="connectNote">Based in Dhaka, Bangladesh. Available for documentary filmmaking, editing and creative collaborations.</p>
      <a class="connectEmail" href="mailto:${email}">
        <span class="connectChannel">Email</span>
        <span class="connectAddress">${email}</span>
        <span class="connectArrow" aria-hidden="true">↗</span>
      </a>
      <ul class="connectList">
        <li><a target="_blank" rel="noopener" href="https://www.instagram.com/rd.aslam_12/"><span class="connectChannel">Instagram</span><span class="connectAddress">@rd.aslam_12</span><span class="connectArrow" aria-hidden="true">↗</span></a></li>
        <li><a target="_blank" rel="noopener" href="https://github.com/rdaslam12"><span class="connectChannel">GitHub</span><span class="connectAddress">github.com/rdaslam12</span><span class="connectArrow" aria-hidden="true">↗</span></a></li>
        <li><a target="_blank" rel="noopener" href="https://letterboxd.com/RdAslam/"><span class="connectChannel">Letterboxd</span><span class="connectAddress">letterboxd.com/RdAslam</span><span class="connectArrow" aria-hidden="true">↗</span></a></li>
      </ul>
    </div>
  </div>
  <figure class="connectPhoto">
    <img src="assets/about/connect-lenses.webp" alt="Two camera lenses on an editing desk" width="1200" height="1796" loading="lazy" decoding="async">
  </figure>`
}
if(isProject){
 document.body.className='project'
 $('footer').innerHTML = footerLinks
 updateRail('films')
 project()
}else{
 initSections()
}
