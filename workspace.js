/*
 * Modular renderer & reusable cinematic focus controller for the
 * photograph-based filmmaking workspace.
 *
 * Preserves assets/workspace/workspace.webp (1920 x 1080) and its 16:9
 * proportions in .ws-stage, seamlessly fills surrounding viewport space
 * with 9-slice image-derived edge extensions on <canvas>, and transforms
 * the complete .ws-scene (photograph, backdrop, and all [0..1] overlays)
 * dynamically during cinematic object focus transitions.
 */
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg'

  const DIGIT_SEGMENTS = {
    ' ': [],
    0: ['a', 'b', 'c', 'd', 'e', 'f'],
    1: ['b', 'c'],
    2: ['a', 'b', 'g', 'e', 'd'],
    3: ['a', 'b', 'g', 'c', 'd'],
    4: ['f', 'g', 'b', 'c'],
    5: ['a', 'f', 'g', 'c', 'd'],
    6: ['a', 'f', 'e', 'd', 'c', 'g'],
    7: ['a', 'b', 'c'],
    8: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
    9: ['a', 'b', 'c', 'd', 'f', 'g']
  }

  const PAUSE_ICON =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>'
  const PLAY_ICON =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 4.2c0-1.1 1.2-1.8 2.2-1.2l11.6 7.4c.9.6.9 1.9 0 2.5L8.7 20.3c-1 .6-2.2-.1-2.2-1.2V4.2Z"/></svg>'
  const MUTE_ICON =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
  const UNMUTE_ICON =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>'
  const BACK_ARROW_ICON =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>'

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val))
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  }

  function formatTimeSeconds(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00'
    const total = Math.floor(sec)
    const mins = Math.floor(total / 60)
    const secs = String(total % 60).padStart(2, '0')
    return `${mins}:${secs}`
  }

  function applyNormalizedRect(el, rect) {
    el.style.left = rect.x * 100 + '%'
    el.style.top = rect.y * 100 + '%'
    el.style.width = rect.w * 100 + '%'
    el.style.height = rect.h * 100 + '%'
  }

  function applyRelativeRect(el, parentRect, childRect) {
    const rx = (childRect.x - parentRect.x) / parentRect.w
    const ry = (childRect.y - parentRect.y) / parentRect.h
    const rw = childRect.w / parentRect.w
    const rh = childRect.h / parentRect.h
    el.style.left = rx * 100 + '%'
    el.style.top = ry * 100 + '%'
    el.style.width = rw * 100 + '%'
    el.style.height = rh * 100 + '%'
  }

  function formatPolygonCss(polygon) {
    if (!Array.isArray(polygon) || polygon.length < 3) return ''
    return (
      'polygon(' +
      polygon
        .map(([u, v]) => (u * 100).toFixed(2) + '% ' + (v * 100).toFixed(2) + '%')
        .join(', ') +
      ')'
    )
  }

  function applyClipPolygon(el, polygon) {
    const css = formatPolygonCss(polygon)
    if (css) el.style.clipPath = css
  }

  function attachShapeGlow(targetEl, glowConfig) {
    if (!glowConfig || glowConfig === false || glowConfig.enabled === false) return

    const outer = document.createElement('span')
    outer.className = 'ws-glow'
    outer.setAttribute('aria-hidden', 'true')
    if (glowConfig.inset) outer.style.inset = glowConfig.inset
    if (glowConfig.blur) outer.style.setProperty('--glow-blur', glowConfig.blur + 'px')
    if (glowConfig.opacity) outer.style.setProperty('--glow-opacity', String(glowConfig.opacity))
    if (glowConfig.color) outer.style.setProperty('--glow-rgb', glowConfig.color)

    const shape = document.createElement('span')
    shape.className = 'ws-glow-shape'
    if (glowConfig.radius) shape.style.borderRadius = glowConfig.radius
    if (glowConfig.polygon) applyClipPolygon(shape, glowConfig.polygon)

    outer.appendChild(shape)
    targetEl.appendChild(outer)
    targetEl.classList.add('has-glow')
  }

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag)
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)))
    return el
  }

  function buildSevenSegmentDigit(offsetX, offsetY, width, height, thickness) {
    const g = createSvgEl('g', {
      transform: `translate(${offsetX} ${offsetY})`
    })
    const t = thickness
    const h2 = height / 2
    const gap = 0.42

    const polys = {
      a: [
        [gap + t * 0.35, 0],
        [width - gap - t * 0.35, 0],
        [width - gap - t, t],
        [gap + t, t]
      ],
      b: [
        [width, gap + t * 0.35],
        [width, h2 - gap * 0.7],
        [width - t, h2 - t * 0.5 - gap * 0.4],
        [width - t, t + gap * 0.3]
      ],
      c: [
        [width, h2 + gap * 0.7],
        [width, height - gap - t * 0.35],
        [width - t, height - t - gap * 0.3],
        [width - t, h2 + t * 0.5 + gap * 0.4]
      ],
      d: [
        [gap + t, height - t],
        [width - gap - t, height - t],
        [width - gap - t * 0.35, height],
        [gap + t * 0.35, height]
      ],
      e: [
        [0, h2 + gap * 0.7],
        [t, h2 + t * 0.5 + gap * 0.4],
        [t, height - t - gap * 0.3],
        [0, height - gap - t * 0.35]
      ],
      f: [
        [0, gap + t * 0.35],
        [t, t + gap * 0.3],
        [t, h2 - t * 0.5 - gap * 0.4],
        [0, h2 - gap * 0.7]
      ],
      g: [
        [gap + t * 0.45, h2],
        [gap + t, h2 - t * 0.5],
        [width - gap - t, h2 - t * 0.5],
        [width - gap - t * 0.45, h2],
        [width - gap - t, h2 + t * 0.5],
        [gap + t, h2 + t * 0.5]
      ]
    }

    const segMap = {}
    Object.entries(polys).forEach(([name, pts]) => {
      const poly = createSvgEl('polygon', {
        class: 'ws-lcd-seg',
        'data-seg': name,
        points: pts.map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`).join(' ')
      })
      g.appendChild(poly)
      segMap[name] = poly
    })

    return { group: g, segments: segMap }
  }

  function formatDhakaClock(timeZone, hour12) {
    const now = new Date()
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12
    }).formatToParts(now)

    const get = type => parts.find(p => p.type === type)?.value || ''
    let hourStr = get('hour')
    const minStr = get('minute').padStart(2, '0')
    const dayPeriod = get('dayPeriod').toUpperCase()

    if (hour12) {
      const hNum = Number(hourStr) || 12
      hourStr = hNum >= 10 ? String(hNum) : ' ' + String(hNum)
    } else {
      hourStr = hourStr.padStart(2, '0')
    }

    const readable = `${hourStr.trim()}:${minStr}${dayPeriod ? ' ' + dayPeriod : ''}`
    return {
      digits: [hourStr[0] || ' ', hourStr[1] || '0', minStr[0] || '0', minStr[1] || '0'],
      dayPeriod,
      readable,
      iso: now.toISOString()
    }
  }

  function buildLcdClock(clockConfig) {
    const timeZone = clockConfig.timeZone || 'Asia/Dhaka'
    const hour12 = clockConfig.hour12 !== false

    const wrap = document.createElement('div')
    wrap.className = 'ws-clock-lcd'
    wrap.setAttribute('aria-hidden', 'true')
    applyNormalizedRect(wrap, clockConfig.aperture)

    const timeEl = document.createElement('time')
    timeEl.className = 'ws-sr-only'
    wrap.appendChild(timeEl)

    const svg = createSvgEl('svg', {
      class: 'ws-lcd-svg',
      viewBox: '0 0 67 27',
      preserveAspectRatio: 'none'
    })

    const lcdGroup = createSvgEl('g', {
      transform: 'skewX(-2.2) translate(0.6 0)'
    })

    const digitSlots = [
      buildSevenSegmentDigit(8.2, 4.0, 8.2, 19.2, 2.05),
      buildSevenSegmentDigit(18.6, 4.0, 8.6, 19.2, 2.05),
      buildSevenSegmentDigit(33.4, 4.0, 8.6, 19.2, 2.05),
      buildSevenSegmentDigit(44.4, 4.0, 8.6, 19.2, 2.05)
    ]
    digitSlots.forEach(d => lcdGroup.appendChild(d.group))

    const colonGroup = createSvgEl('g', { class: 'ws-lcd-colon' })
    colonGroup.appendChild(createSvgEl('rect', { x: 29.9, y: 9.0, width: 1.9, height: 2.1, rx: 0.3 }))
    colonGroup.appendChild(createSvgEl('rect', { x: 29.9, y: 15.8, width: 1.9, height: 2.1, rx: 0.3 }))
    lcdGroup.appendChild(colonGroup)

    const periodText = createSvgEl('text', {
      class: 'ws-lcd-period',
      x: 56.2,
      y: 22.4
    })
    lcdGroup.appendChild(periodText)

    svg.appendChild(lcdGroup)
    wrap.appendChild(svg)

    let lastSignature = ''
    function updateClock() {
      const state = formatDhakaClock(timeZone, hour12)
      const sig = state.digits.join('') + '|' + state.dayPeriod
      if (sig !== lastSignature) {
        lastSignature = sig
        state.digits.forEach((ch, idx) => {
          const active = new Set(DIGIT_SEGMENTS[ch] || [])
          Object.entries(digitSlots[idx].segments).forEach(([segName, poly]) => {
            poly.classList.toggle('is-on', active.has(segName))
          })
        })
        periodText.textContent = state.dayPeriod || ''
        timeEl.dateTime = state.iso
        timeEl.textContent = state.readable
      }
      return state
    }

    updateClock()
    const timerId = window.setInterval(() => {
      if (!wrap.isConnected) {
        window.clearInterval(timerId)
        return
      }
      updateClock()
    }, 1000)

    return {
      element: wrap,
      getFormattedTime: () => formatDhakaClock(timeZone, hour12).readable
    }
  }

  /*
   * Uses untransformed layout metrics (offsetLeft / offsetTop / offsetWidth / offsetHeight)
   * so canvas backdrop redraws and focus transforms stay accurate even while scaled.
   */
  function drawSeamlessEdgeBackdrop(canvas, viewport, stage, photo, heading) {
    const vw = viewport.clientWidth
    const vh = viewport.clientHeight
    if (!vw || !vh) return

    const sx = stage.offsetLeft
    const sy = stage.offsetTop
    const sw = stage.offsetWidth
    const sh = stage.offsetHeight

    const railEl = document.querySelector('header')
    if (railEl && heading) {
      const railRight = railEl.offsetWidth
      const overlapPx = Math.max(0, railRight - sx)
      heading.style.setProperty('--rail-overlap', overlapPx.toFixed(1) + 'px')
    }

    if (!photo.complete || !photo.naturalWidth) return

    const iw = photo.naturalWidth
    const ih = photo.naturalHeight
    const needSides = sx > 0.5 || vw - (sx + sw) > 0.5
    const needVert = sy > 0.5 || vh - (sy + sh) > 0.5

    if (canvas.width !== vw || canvas.height !== vh) {
      canvas.width = vw
      canvas.height = vh
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, vw, vh)

    if (!needSides && !needVert) return

    const edgeX = 36
    const edgeY = 28
    const bleed = 26

    ctx.save()
    ctx.filter = 'blur(20px)'

    if (sx > 0 && sy > 0) {
      ctx.drawImage(photo, 0, 0, edgeX, edgeY, -bleed, -bleed, sx + bleed * 2, sy + bleed * 2)
    }
    if (vw - (sx + sw) > 0 && sy > 0) {
      ctx.drawImage(
        photo,
        iw - edgeX,
        0,
        edgeX,
        edgeY,
        sx + sw - bleed,
        -bleed,
        vw - (sx + sw) + bleed * 2,
        sy + bleed * 2
      )
    }
    if (sx > 0 && vh - (sy + sh) > 0) {
      ctx.drawImage(
        photo,
        0,
        ih - edgeY,
        edgeX,
        edgeY,
        -bleed,
        sy + sh - bleed,
        sx + bleed * 2,
        vh - (sy + sh) + bleed * 2
      )
    }
    if (vw - (sx + sw) > 0 && vh - (sy + sh) > 0) {
      ctx.drawImage(
        photo,
        iw - edgeX,
        ih - edgeY,
        edgeX,
        edgeY,
        sx + sw - bleed,
        sy + sh - bleed,
        vw - (sx + sw) + bleed * 2,
        vh - (sy + sh) + bleed * 2
      )
    }

    if (sy > 0 || vh - (sy + sh) > 0) {
      ctx.save()
      ctx.filter = 'blur(42px)'
      if (sy > 0) {
        ctx.drawImage(photo, 0, 0, iw, 36, -bleed * 2, -bleed * 2, vw + bleed * 4, sy + bleed * 3)
      }
      if (vh - (sy + sh) > 0) {
        ctx.drawImage(
          photo,
          0,
          ih - 36,
          iw,
          36,
          -bleed * 2,
          sy + sh - bleed,
          vw + bleed * 4,
          vh - (sy + sh) + bleed * 3
        )
      }
      ctx.restore()
    }

    if (sx > 0) {
      ctx.drawImage(photo, 0, 0, edgeX, ih, -bleed, sy - bleed, sx + bleed * 2, sh + bleed * 2)
    }
    if (vw - (sx + sw) > 0) {
      ctx.drawImage(
        photo,
        iw - edgeX,
        0,
        edgeX,
        ih,
        sx + sw - bleed,
        sy - bleed,
        vw - (sx + sw) + bleed * 2,
        sh + bleed * 2
      )
    }
    ctx.restore()

    ctx.save()
    ctx.filter = 'blur(4px)'
    if (sx > 0) {
      const collarW = Math.min(sx + 6, Math.max(24, sx * 0.65))
      ctx.save()
      ctx.translate(sx + 2, sy)
      ctx.scale(-1, 1)
      ctx.drawImage(photo, 0, 0, 48, ih, 0, 0, collarW, sh)
      ctx.restore()
    }
    const rightSpace = vw - (sx + sw)
    if (rightSpace > 0) {
      const collarW = Math.min(rightSpace + 6, Math.max(24, rightSpace * 0.65))
      ctx.save()
      ctx.translate(sx + sw - 2 + collarW, sy)
      ctx.scale(-1, 1)
      ctx.drawImage(photo, iw - 48, 0, 48, ih, 0, 0, collarW, sh)
      ctx.restore()
    }
    ctx.restore()

    if (sy > 1) {
      const topGrad = ctx.createLinearGradient(0, sy, 0, 0)
      topGrad.addColorStop(0, 'rgba(46, 34, 22, 0.08)')
      topGrad.addColorStop(1, 'rgba(40, 29, 19, 0.72)')
      ctx.fillStyle = topGrad
      ctx.fillRect(0, 0, vw, sy)
    }
    const bottomSpace = vh - (sy + sh)
    if (bottomSpace > 1) {
      const botGrad = ctx.createLinearGradient(0, sy + sh, 0, vh)
      botGrad.addColorStop(0, 'rgba(38, 27, 17, 0.12)')
      botGrad.addColorStop(1, 'rgba(30, 21, 13, 0.8)')
      ctx.fillStyle = botGrad
      ctx.fillRect(0, sy + sh, vw, bottomSpace)
    }
  }

  /*
   * Centralized, reusable cinematic workspace focus controller.
   * Applies dynamic viewport-calculated CSS translate3d + scale transforms
   * to the complete .ws-scene (photograph, edge extensions, and overlays).
   */
  function createWorkspaceFocusController({ viewport, scene, stage, backButton, hud, onBeforeFocus }) {
    const targets = new Map()
    const backgroundInteractive = new Set()
    let activeId = null
    let openerEl = null
    let revealTimer = null
    let hideTimer = null
    let currentTransform = { tx: 0, ty: 0, scale: 1 }
    let transitionSeq = 0
    let activeTransitionHandler = null

    const hudToggle = hud?.querySelector('.ws-hud-toggle') || null
    const hudCollapsedLabel = hud?.querySelector('.ws-hud-collapsed-label') || null
    const hudTitle = hud?.querySelector('.ws-focus-hud-title') || null
    const hudDesc = hud?.querySelector('.ws-focus-hud-desc') || null
    const hudLink = hud?.querySelector('.ws-focus-link') || null
    const hudAction = hud?.querySelector('.ws-focus-action') || null

    function setHudCollapsed(collapsed) {
      if (!hud) return
      hud.classList.toggle('is-collapsed', collapsed)
      if (hudToggle) {
        hudToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
        hudToggle.setAttribute(
          'aria-label',
          collapsed ? 'Restore description panel' : 'Hide description panel'
        )
        hudToggle.title = collapsed ? 'Restore panel' : 'Hide panel'
      }
      if (!collapsed && activeId) {
        const entry = targets.get(activeId)
        if (entry) {
          positionFocusHud(entry, currentTransform)
        }
      }
    }

    if (hudToggle) {
      hudToggle.addEventListener('click', e => {
        e.stopPropagation()
        setHudCollapsed(!hud.classList.contains('is-collapsed'))
      })
    }

    if (hudCollapsedLabel) {
      hudCollapsedLabel.addEventListener('click', e => {
        e.stopPropagation()
        if (hud.classList.contains('is-collapsed')) {
          setHudCollapsed(false)
        }
      })
    }

    if (hudAction) {
      hudAction.addEventListener('click', e => {
        e.stopPropagation()
        if (!activeId) return
        const entry = targets.get(activeId)
        entry?.meta?.onAction?.()
      })
    }

    function clearPendingTransition() {
      window.clearTimeout(revealTimer)
      window.clearTimeout(hideTimer)
      revealTimer = null
      hideTimer = null
      if (activeTransitionHandler) {
        scene.removeEventListener('transitionend', activeTransitionHandler)
        activeTransitionHandler = null
      }
    }

    function hideHudImmediate() {
      if (!hud) return
      hud.classList.remove('is-visible')
      setHudCollapsed(false)
      hud.hidden = true
    }

    function setSceneTransition(durationMs, easing) {
      const reduced = prefersReducedMotion()
      const dur = reduced ? 0 : durationMs
      scene.style.setProperty('--ws-focus-duration', dur + 'ms')
      if (easing) {
        scene.style.setProperty('--ws-focus-easing', easing)
      }
    }

    function computeTransform(entry) {
      const cfg = entry.config
      const vw = viewport.clientWidth
      const vh = viewport.clientHeight
      const sx = stage.offsetLeft
      const sy = stage.offsetTop
      const sw = stage.offsetWidth
      const sh = stage.offsetHeight

      if (!vw || !vh || !sw || !sh) {
        return { tx: 0, ty: 0, scale: 1 }
      }

      if (entry.hooks.frame) return entry.hooks.frame(cfg, { vw, vh, sx, sy, sw, sh })

      const bounds = cfg.bounds || { x: 0.35, y: 0.35, w: 0.3, h: 0.3 }
      const objW = Math.max(1, bounds.w * sw)
      const objH = Math.max(1, bounds.h * sh)

      const maxCovX = cfg.maxCoverage?.x ?? 0.88
      const maxCovY = cfg.maxCoverage?.y ?? 0.84
      const fitSX = (vw * maxCovX) / objW
      const fitSY = (vh * maxCovY) / objH

      let scale = cfg.zoom ?? 2.0
      if (cfg.minCoverage) {
        const minSX = cfg.minCoverage.x ? (vw * cfg.minCoverage.x) / objW : 1
        const minSY = cfg.minCoverage.y ? (vh * cfg.minCoverage.y) / objH : 1
        scale = Math.max(scale, Math.min(minSX, fitSY), Math.min(minSY, fitSX))
      }
      scale = Math.min(scale, fitSX, fitSY)

      // Anti-pixelation cap relative to the native 1920px image width
      const maxImgScale = cfg.maxImageScale ?? 2.65
      const maxSharpScale = Math.max(1.85, (1920 * maxImgScale) / sw)
      scale = Math.min(scale, maxSharpScale)
      scale = Math.max(1.05, scale)

      const focalNormX = cfg.target?.x ?? bounds.x + bounds.w / 2
      const focalNormY = cfg.target?.y ?? bounds.y + bounds.h / 2
      const targetX = sx + focalNormX * sw
      const targetY = sy + focalNormY * sh

      const offsetX = (cfg.offset?.x ?? 0) * vw
      const offsetY = (cfg.offset?.y ?? 0) * vh

      const cx = vw / 2
      const cy = vh / 2
      let tx = offsetX - scale * (targetX - cx)
      let ty = offsetY - scale * (targetY - cy)

      // Clamp translation so crisp photograph (or full scene on portrait/ultrawide) never exposes empty edges
      if (scale * sw >= vw) {
        const minTx = cx - scale * (sx + sw - cx)
        const maxTx = -cx - scale * (sx - cx)
        tx = clamp(tx, minTx, maxTx)
      } else {
        const maxSceneTx = ((scale - 1) * vw) / 2
        tx = clamp(tx, -maxSceneTx, maxSceneTx)
      }

      if (scale * sh >= vh) {
        const minTy = cy - scale * (sy + sh - cy)
        const maxTy = -cy - scale * (sy - cy)
        ty = clamp(ty, minTy, maxTy)
      } else {
        const maxSceneTy = ((scale - 1) * vh) / 2
        ty = clamp(ty, -maxSceneTy, maxSceneTy)
      }

      return { tx, ty, scale }
    }

    function positionFocusHud(entry, transform) {
      if (!hud || hud.hidden || !entry) return
      if (hud.classList.contains('is-collapsed')) return

      const vw = viewport.clientWidth
      const vh = viewport.clientHeight
      const sx = stage.offsetLeft
      const sy = stage.offsetTop
      const sw = stage.offsetWidth
      const sh = stage.offsetHeight
      const bounds = entry.meta?.rect || entry.config.bounds || { x: 0.4, y: 0.4, w: 0.2, h: 0.2 }

      const { tx, ty, scale } = transform || currentTransform
      const cx = vw / 2
      const cy = vh / 2
      const toScreenX = nx => cx + tx + scale * (sx + nx * sw - cx)
      const toScreenY = ny => cy + ty + scale * (sy + ny * sh - cy)

      const objLeft = toScreenX(bounds.x)
      const objRight = toScreenX(bounds.x + bounds.w)
      const objTop = toScreenY(bounds.y)
      const objBottom = toScreenY(bounds.y + bounds.h)
      const objCenterX = (objLeft + objRight) / 2
      const objCenterY = (objTop + objBottom) / 2

      const hudW = hud.offsetWidth || 380
      const hudH = hud.offsetHeight || 160
      const gap = vw <= 760 ? 14 : 22
      const marginX = vw <= 760 ? 12 : 18
      const minX = marginX
      const maxX = Math.max(minX, vw - hudW - marginX)
      const minY = 64
      const maxY = Math.max(minY, vh - hudH - 16)

      const hasRoom = {
        right: vw - objRight - gap - marginX >= hudW,
        left: objLeft - gap - marginX >= hudW,
        below: vh - objBottom - gap - 16 >= hudH,
        above: objTop - gap - minY >= hudH
      }

      let preferred = entry.config.captionPlacement || 'above'
      const fallbackOrder =
        vw <= 760
          ? ['below', 'above', 'right', 'left']
          : [preferred, 'below', 'above', 'right', 'left']
      const placement =
        vw <= 760 && (preferred === 'left' || preferred === 'right')
          ? fallbackOrder.find(side => hasRoom[side]) || 'below'
          : fallbackOrder.find(side => hasRoom[side]) || preferred

      let left = objCenterX - hudW / 2
      let top = objCenterY - hudH / 2

      if (placement === 'right') {
        left = objRight + gap
        top = objCenterY - hudH / 2
      } else if (placement === 'left') {
        left = objLeft - gap - hudW
        top = objCenterY - hudH / 2
      } else if (placement === 'below') {
        left = objCenterX - hudW / 2
        top = objBottom + gap
      } else {
        left = objCenterX - hudW / 2
        top = objTop - gap - hudH
      }

      hud.dataset.placement = placement
      hud.style.left = Math.round(clamp(left, minX, maxX)) + 'px'
      hud.style.top = Math.round(clamp(top, minY, maxY)) + 'px'
    }

    function revealHud(entry, seq) {
      if (!hud || seq !== transitionSeq || activeId !== entry.id) return
      if (entry.config.behavior?.showCaption === false) return

      const meta = entry.meta || {}
      const title = typeof meta.getTitle === 'function' ? meta.getTitle() : meta.title || ''
      const desc = typeof meta.getDescription === 'function' ? meta.getDescription() : meta.description || ''
      const link = meta.link && meta.link.url && meta.link.label ? meta.link : null
      const actionLabel = meta.actionLabel || ''

      if (!title && !desc && !link && !actionLabel) return

      setHudCollapsed(false)

      if (hudTitle) {
        hudTitle.textContent = title
        hudTitle.hidden = !title
      }
      if (hudCollapsedLabel) {
        hudCollapsedLabel.textContent = title || 'Info'
      }
      if (hudDesc) {
        hudDesc.innerHTML = ''
        if (desc) {
          desc
            .split(/\n\s*\n/)
            .map(part => part.trim())
            .filter(Boolean)
            .forEach(part => {
              const p = document.createElement('p')
              p.textContent = part
              hudDesc.appendChild(p)
            })
          hudDesc.hidden = false
        } else {
          hudDesc.hidden = true
        }
      }
      if (hudLink) {
        if (link) {
          hudLink.href = link.url
          hudLink.textContent = link.label
          hudLink.hidden = false
        } else {
          hudLink.removeAttribute('href')
          hudLink.textContent = ''
          hudLink.hidden = true
        }
      }
      if (hudAction) {
        if (actionLabel) {
          hudAction.innerHTML = (meta.actionIcon || '') + '<span>' + actionLabel + '</span>'
          hudAction.setAttribute('aria-label', meta.actionAriaLabel || actionLabel)
          hudAction.hidden = false
        } else {
          hudAction.hidden = true
        }
      }

      hud.hidden = false
      positionFocusHud(entry, currentTransform)
      void hud.offsetWidth
      hud.classList.add('is-visible')

      if (actionLabel && hudAction) {
        hudAction.focus({ preventScroll: true })
      } else if (entry.config.behavior?.enableMediaControls !== true && backButton) {
        backButton.focus({ preventScroll: true })
      }
    }

    function applyTransform(transform) {
      currentTransform = transform
      const { tx, ty, scale } = transform
      scene.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
    }

    function setChromeHidden(hidden) {
      document.body.classList.toggle('ws-focused', hidden)
      viewport.classList.toggle('is-focused', hidden)
      const headerEl = document.querySelector('header')
      if (headerEl) {
        if (hidden) headerEl.setAttribute('inert', '')
        else headerEl.removeAttribute('inert')
      }
      if (backButton) {
        backButton.hidden = false
        backButton.classList.toggle('is-visible', hidden)
        backButton.tabIndex = hidden ? 0 : -1
        backButton.setAttribute('aria-hidden', hidden ? 'false' : 'true')
      }
    }

    function entryElements(entry) {
      if (!entry) return []
      if (Array.isArray(entry.elements) && entry.elements.length) return entry.elements
      return entry.element ? [entry.element] : []
    }

    function setBackgroundInteractivity(focusedEntry) {
      const activeEls = entryElements(focusedEntry)
      backgroundInteractive.forEach(el => {
        const isActive = activeEls.some(a => a === el || a.contains(el))
        if (focusedEntry && !isActive) {
          el.setAttribute('inert', '')
        } else {
          el.removeAttribute('inert')
        }
      })
    }

    function register(id, elementOrElements, config, hooks = {}, meta = {}) {
      if (!id || !elementOrElements || !config) return
      const elements = Array.isArray(elementOrElements) ? elementOrElements : [elementOrElements]
      targets.set(id, { id, element: elements[0] || null, elements, config, hooks, meta })
    }

    function registerInteractiveElement(el) {
      if (el) backgroundInteractive.add(el)
    }

    function focus(id, triggerEl, immediate = false) {
      const entry = targets.get(id)
      if (!entry) return
      if (activeId === id) return

      const seq = ++transitionSeq
      clearPendingTransition()
      hideHudImmediate()

      if (activeId) {
        const prev = targets.get(activeId)
        entryElements(prev).forEach(el => el.classList.remove('is-focused'))
        prev?.hooks.onExit?.(prev.config)
      } else {
        openerEl = triggerEl || document.activeElement
      }

      onBeforeFocus?.()
      activeId = id
      viewport.dataset.focusedTarget = id
      entryElements(entry).forEach(el => el.classList.add('is-focused'))

      const reduced = prefersReducedMotion()
      const duration = reduced || immediate ? 0 : (entry.config.duration ?? 900)
      const easing = entry.config.easing || 'cubic-bezier(0.25, 0.85, 0.25, 1)'
      setSceneTransition(duration, easing)
      applyTransform(computeTransform(entry))

      if (entry.config.behavior?.hideChrome !== false) {
        setChromeHidden(true)
      }
      setBackgroundInteractivity(entry)
      entry.hooks.onEnter?.(entry.config)

      const finishFocusTransition = () => {
        if (seq !== transitionSeq || activeId !== entry.id) return
        if (entry.config.behavior?.showCaption !== false) {
          revealHud(entry, seq)
        }
        entry.hooks.onAfterFocus?.(entry.config)
      }

      if (entry.config.behavior?.showCaption !== false || typeof entry.hooks.onAfterFocus === 'function') {
        if (reduced || duration === 0) {
          finishFocusTransition()
        } else {
          const onEnd = e => {
            if (e.target !== scene || e.propertyName !== 'transform') return
            clearPendingTransition()
            finishFocusTransition()
          }
          activeTransitionHandler = onEnd
          scene.addEventListener('transitionend', onEnd)
          revealTimer = window.setTimeout(() => {
            clearPendingTransition()
            finishFocusTransition()
          }, duration + 40)
        }
      }
    }

    function performZoomOut(prev) {
      const duration = prev?.config.duration ?? 900
      const easing = prev?.config.exitEasing || prev?.config.easing || 'cubic-bezier(0.25, 0.85, 0.25, 1)'

      activeId = null
      delete viewport.dataset.focusedTarget
      entryElements(prev).forEach(el => el.classList.remove('is-focused'))

      setSceneTransition(duration, easing)
      applyTransform({ tx: 0, ty: 0, scale: 1 })

      setChromeHidden(false)
      setBackgroundInteractivity(null)
      prev?.hooks.onExit?.(prev.config)

      if (openerEl && typeof openerEl.focus === 'function') {
        openerEl.focus({ preventScroll: true })
      }
      openerEl = null
    }

    function reset(immediate = false) {
      if (!activeId) return
      const prev = targets.get(activeId)
      const seq = ++transitionSeq
      clearPendingTransition()

      if (!immediate && hud && !hud.hidden && hud.classList.contains('is-visible') && !prefersReducedMotion()) {
        hud.classList.remove('is-visible')
        hideTimer = window.setTimeout(() => {
          if (seq !== transitionSeq) return
          hud.hidden = true
          performZoomOut(prev)
        }, 150)
      } else {
        hideHudImmediate()
        performZoomOut(prev)
      }
    }

    function refreshLayout() {
      if (!activeId) return
      const entry = targets.get(activeId)
      if (!entry) return
      scene.style.setProperty('--ws-focus-duration', '0ms')
      applyTransform(computeTransform(entry))
      if (hud && !hud.hidden) {
        positionFocusHud(entry, currentTransform)
      }
    }

    return {
      register,
      registerInteractiveElement,
      focus,
      reset,
      refreshLayout,
      getActiveId: () => activeId,
      isFocused: () => Boolean(activeId)
    }
  }

  function resolveProjectById(ref, helpers) {
    if (ref === 'reel') {
      return {
        ...helpers.reel,
        projectId: 'reel',
        fallbackSource: 'assets/videos/hero.mp4'
      }
    }
    if (!helpers.projects) return null
    if (typeof ref === 'string') {
      const key = ref.toLowerCase()
      return (
        helpers.projects.find(
          p =>
            (p.projectId && p.projectId.toLowerCase() === key) ||
            p.title.toLowerCase() === key ||
            String(p.id) === ref ||
            String(p.index) === ref
        ) || null
      )
    }
    if (typeof ref === 'number') {
      return helpers.projects.find(p => p.id === ref) || helpers.projects[ref] || null
    }
    return null
  }

  function buildProjectMediaOverview(projectRecord, frameConfig, helpers) {
    if (!projectRecord) return []
    const coverSrc =
      frameConfig?.thumbnail?.src ||
      (helpers.img && projectRecord.id !== undefined ? helpers.img(projectRecord.id) : '')
    const primary = {
      ...projectRecord,
      src: coverSrc || projectRecord.src
    }
    const items = [primary]

    const extraPhotos = projectRecord.photos || frameConfig?.photos
    if (Array.isArray(extraPhotos)) {
      extraPhotos.forEach(entry => {
        if (typeof entry === 'number' && helpers.img) {
          items.push({
            id: entry,
            src: helpers.img(entry),
            title: projectRecord.title,
            type: 'Photograph'
          })
        } else if (entry && (entry.src || entry.id !== undefined)) {
          items.push({
            id: entry.id,
            src: entry.src || (helpers.img ? helpers.img(entry.id) : ''),
            title: entry.title || projectRecord.title,
            type: entry.type || 'Photograph',
            description: entry.description || entry.note || ''
          })
        }
      })
    }

    return items
  }

  function renderWorkspace(container, config, helpers, initiallyActive = true) {
    if (!container || !config) return
    let active = initiallyActive
    let cancelIntro = null

    const viewport = document.createElement('section')
    viewport.className = 'ws-viewport'
    viewport.setAttribute('aria-label', config.stage?.ariaLabel || 'Interactive workspace')

    // Transformable complete workspace scene (backdrop + photograph + all overlays)
    const scene = document.createElement('div')
    scene.className = 'ws-scene'

    const edgeCanvas = document.createElement('canvas')
    edgeCanvas.className = 'ws-edge-canvas'
    edgeCanvas.setAttribute('aria-hidden', 'true')
    scene.appendChild(edgeCanvas)

    const stage = document.createElement('div')
    stage.className = 'ws-stage'

    // 1. Base photograph (1920 x 1080)
    const photo = document.createElement('img')
    photo.className = 'ws-photo'
    photo.src = config.stage?.image?.src || 'assets/workspace/workspace.webp'
    photo.alt = config.stage?.image?.alt || ''
    photo.width = config.stage?.width || 1920
    photo.height = config.stage?.height || 1080
    photo.draggable = false
    photo.decoding = 'async'
    photo.fetchPriority = 'high'
    stage.appendChild(photo)

    // 2. Upper-left heading + location label
    const brand = document.createElement('div')
    brand.className = 'ws-brand'
    if (config.stage?.titlePosition) {
      brand.style.setProperty('--title-x', config.stage.titlePosition.x * 100 + '%')
      brand.style.setProperty('--title-y', config.stage.titlePosition.y * 100 + '%')
    }
    const heading = document.createElement('h1')
    heading.className = 'ws-title'
    heading.textContent = config.stage?.title || 'Towhid Aslam'
    brand.appendChild(heading)
    if (config.stage?.location) {
      const locationEl = document.createElement('p')
      locationEl.className = 'ws-location'
      locationEl.textContent = config.stage.location
      brand.appendChild(locationEl)
    }
    stage.appendChild(brand)

    // 3. Shared overlay coordinate layer
    const overlay = document.createElement('div')
    overlay.className = 'ws-overlay'

    // Subtle Back control (viewport-level so it stays at 1:1 scale during camera push-in)
    const backBtn = document.createElement('button')
    backBtn.type = 'button'
    backBtn.className = 'ws-focus-back'
    backBtn.tabIndex = -1
    backBtn.setAttribute('aria-hidden', 'true')
    backBtn.setAttribute('aria-label', 'Return to full workspace')
    backBtn.innerHTML = BACK_ARROW_ICON + '<span>Back</span>'

    // Retro-digital focused text HUD (outside .ws-scene so text never scales with image)
    const focusHud = document.createElement('aside')
    focusHud.className = 'ws-focus-hud'
    focusHud.setAttribute('aria-live', 'polite')
    focusHud.hidden = true

    const focusHudBar = document.createElement('div')
    focusHudBar.className = 'ws-focus-hud-bar'

    const focusHudToggle = document.createElement('button')
    focusHudToggle.type = 'button'
    focusHudToggle.className = 'ws-hud-toggle'
    focusHudToggle.setAttribute('aria-expanded', 'true')
    focusHudToggle.setAttribute('aria-label', 'Hide description panel')
    focusHudToggle.title = 'Hide panel'

    const focusHudCollapsedLabel = document.createElement('span')
    focusHudCollapsedLabel.className = 'ws-hud-collapsed-label'
    focusHudCollapsedLabel.setAttribute('aria-hidden', 'true')

    focusHudBar.appendChild(focusHudToggle)
    focusHudBar.appendChild(focusHudCollapsedLabel)

    const focusHudBody = document.createElement('div')
    focusHudBody.className = 'ws-focus-hud-body'

    const focusHudTitle = document.createElement('h2')
    focusHudTitle.className = 'ws-focus-hud-title'
    const focusHudDesc = document.createElement('div')
    focusHudDesc.className = 'ws-focus-hud-desc'
    focusHudDesc.hidden = true
    const focusHudLink = document.createElement('a')
    focusHudLink.className = 'ws-focus-link'
    focusHudLink.target = '_blank'
    focusHudLink.rel = 'noopener'
    focusHudLink.hidden = true
    const focusHudAction = document.createElement('button')
    focusHudAction.type = 'button'
    focusHudAction.className = 'ws-focus-action'
    focusHudAction.hidden = true

    focusHudBody.appendChild(focusHudTitle)
    focusHudBody.appendChild(focusHudDesc)
    focusHudBody.appendChild(focusHudLink)
    focusHudBody.appendChild(focusHudAction)

    focusHud.appendChild(focusHudBar)
    focusHud.appendChild(focusHudBody)

    // Live Dhaka LCD clock display layer
    const clockController = config.clock ? buildLcdClock(config.clock) : null
    if (clockController) {
      overlay.appendChild(clockController.element)
    }

    // Minimal object information popover
    const popover = document.createElement('div')
    popover.className = 'ws-popover'
    popover.id = 'ws-object-popover'
    popover.setAttribute('role', 'region')
    popover.setAttribute('aria-live', 'polite')
    popover.hidden = true

    const popoverTitle = document.createElement('p')
    popoverTitle.className = 'ws-popover-title'
    const popoverDesc = document.createElement('p')
    popoverDesc.className = 'ws-popover-desc'
    popover.appendChild(popoverTitle)
    popover.appendChild(popoverDesc)

    let activeHotspotBtn = null

    function closePopover() {
      if (popover.hidden) return
      popover.hidden = true
      if (activeHotspotBtn) {
        activeHotspotBtn.setAttribute('aria-expanded', 'false')
        activeHotspotBtn.classList.remove('is-open')
        activeHotspotBtn = null
      }
    }

    function openPopover(btn, item) {
      if (activeHotspotBtn === btn && !popover.hidden) {
        closePopover()
        return
      }
      if (activeHotspotBtn) {
        activeHotspotBtn.setAttribute('aria-expanded', 'false')
        activeHotspotBtn.classList.remove('is-open')
      }

      activeHotspotBtn = btn
      btn.setAttribute('aria-expanded', 'true')
      btn.classList.add('is-open')

      popoverTitle.textContent = item.label
      let descText = item.description || ''
      if (item.liveClockMeta && clockController) {
        const live = clockController.getFormattedTime()
        descText = descText ? `${live} · ${descText}` : live
      }
      popoverDesc.textContent = descText
      popoverDesc.hidden = !descText

      const centerX = Math.min(0.86, Math.max(0.14, item.rect.x + item.rect.w / 2))
      const placeBelow = item.rect.y < 0.24
      const anchorY = placeBelow
        ? Math.min(0.92, item.rect.y + item.rect.h + 0.014)
        : Math.max(0.06, item.rect.y - 0.014)

      popover.style.left = centerX * 100 + '%'
      popover.style.top = anchorY * 100 + '%'
      popover.dataset.placement = placeBelow ? 'below' : 'above'
      popover.hidden = false
    }

    const focusController = createWorkspaceFocusController({
      viewport,
      scene,
      stage,
      backButton: backBtn,
      hud: focusHud,
      onBeforeFocus: closePopover
    })

    backBtn.addEventListener('click', () => {
      focusController.reset()
    })

    // 4. Monitor video player, uninterrupted camera push-in, and focused playback controls
    const monitorCfg = config.monitor
    const frameButtons = new Map()
    const dialogEl = document.querySelector('dialog')

    const monitorWrap = document.createElement('div')
    monitorWrap.className = 'ws-monitor-unit'
    monitorWrap.dataset.objectId = monitorCfg.id
    applyNormalizedRect(monitorWrap, monitorCfg.rect)
    attachShapeGlow(monitorWrap, monitorCfg.glow)

    const monitorTrigger = document.createElement('button')
    monitorTrigger.type = 'button'
    monitorTrigger.className = 'ws-hotspot ws-monitor-btn'
    monitorTrigger.dataset.objectId = monitorCfg.id + '-trigger'

    const screenAperture = document.createElement('div')
    screenAperture.className = 'ws-monitor-aperture'
    applyRelativeRect(screenAperture, monitorCfg.rect, monitorCfg.aperture)
    applyClipPolygon(screenAperture, monitorCfg.aperture.clipPolygon)

    const videoEl = document.createElement('video')
    videoEl.className = 'ws-monitor-video'
    videoEl.muted = true
    videoEl.defaultMuted = true
    videoEl.volume = 0
    videoEl.loop = true
    videoEl.playsInline = true
    videoEl.setAttribute('muted', '')
    videoEl.setAttribute('playsinline', '')
    videoEl.preload = 'metadata'

    const statusBadge = document.createElement('span')
    statusBadge.className = 'ws-monitor-badge'
    statusBadge.setAttribute('aria-hidden', 'true')

    // Focused-state playback controls inside the monitor bezel
    const controlsBar = document.createElement('div')
    controlsBar.className = 'ws-monitor-controls'
    controlsBar.setAttribute('inert', '')
    controlsBar.setAttribute('aria-label', 'Monitor playback controls')

    const playToggleBtn = document.createElement('button')
    playToggleBtn.type = 'button'
    playToggleBtn.className = 'ws-ctrl-btn ws-ctrl-play'
    playToggleBtn.setAttribute('aria-label', 'Pause video')
    playToggleBtn.innerHTML = PAUSE_ICON

    const scrubber = document.createElement('input')
    scrubber.type = 'range'
    scrubber.className = 'ws-ctrl-scrub'
    scrubber.min = '0'
    scrubber.max = '1000'
    scrubber.step = '1'
    scrubber.value = '0'
    scrubber.setAttribute('aria-label', 'Seek video timeline')

    const timeReadout = document.createElement('span')
    timeReadout.className = 'ws-ctrl-time'
    timeReadout.textContent = '0:00 / 0:00'

    const muteToggleBtn = document.createElement('button')
    muteToggleBtn.type = 'button'
    muteToggleBtn.className = 'ws-ctrl-btn ws-ctrl-mute'
    muteToggleBtn.setAttribute('aria-label', 'Unmute audio')
    muteToggleBtn.innerHTML = MUTE_ICON

    controlsBar.appendChild(playToggleBtn)
    controlsBar.appendChild(scrubber)
    controlsBar.appendChild(timeReadout)
    controlsBar.appendChild(muteToggleBtn)

    screenAperture.appendChild(videoEl)
    screenAperture.appendChild(statusBadge)
    screenAperture.appendChild(controlsBar)

    monitorWrap.appendChild(screenAperture)
    monitorWrap.appendChild(monitorTrigger)

    let controlsIdleTimer = null
    function revealControlsBriefly() {
      if (!monitorWrap.classList.contains('is-focused')) return
      controlsBar.classList.add('is-active')
      window.clearTimeout(controlsIdleTimer)
      if (!videoEl.paused) {
        controlsIdleTimer = window.setTimeout(() => {
          if (!controlsBar.matches(':hover') && !controlsBar.querySelector(':focus-visible')) {
            controlsBar.classList.remove('is-active')
          }
        }, 2200)
      }
    }

    function syncPlayStateUI() {
      const paused = videoEl.paused
      playToggleBtn.innerHTML = paused ? PLAY_ICON : PAUSE_ICON
      playToggleBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video')
      if (paused) {
        controlsBar.classList.add('is-active')
      }
    }

    function syncMuteStateUI() {
      const muted = videoEl.muted || videoEl.volume === 0
      muteToggleBtn.innerHTML = muted ? MUTE_ICON : UNMUTE_ICON
      muteToggleBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio')
    }

    function syncTimelineUI() {
      const dur = videoEl.duration
      const cur = videoEl.currentTime || 0
      if (Number.isFinite(dur) && dur > 0) {
        const pct = Math.round((cur / dur) * 1000)
        scrubber.value = String(pct)
        scrubber.style.setProperty('--scrub-pct', (pct / 10).toFixed(1) + '%')
        timeReadout.textContent = `${formatTimeSeconds(cur)} / ${formatTimeSeconds(dur)}`
      } else {
        scrubber.value = '0'
        scrubber.style.setProperty('--scrub-pct', '0%')
        timeReadout.textContent = `${formatTimeSeconds(cur)} / 0:00`
      }
    }

    function toggleVideoPlayback() {
      if (videoEl.paused) {
        videoEl.play().catch(() => {})
      } else {
        videoEl.pause()
      }
      revealControlsBriefly()
    }

    playToggleBtn.addEventListener('click', e => {
      e.stopPropagation()
      toggleVideoPlayback()
    })

    muteToggleBtn.addEventListener('click', e => {
      e.stopPropagation()
      if (videoEl.muted || videoEl.volume === 0) {
        videoEl.muted = false
        videoEl.volume = 1
      } else {
        videoEl.muted = true
        videoEl.volume = 0
      }
      syncMuteStateUI()
      revealControlsBriefly()
    })

    scrubber.addEventListener('input', e => {
      e.stopPropagation()
      const dur = videoEl.duration
      if (Number.isFinite(dur) && dur > 0) {
        videoEl.currentTime = (Number(scrubber.value) / 1000) * dur
        syncTimelineUI()
      }
      revealControlsBriefly()
    })

    videoEl.addEventListener('click', () => {
      if (monitorWrap.classList.contains('is-focused')) {
        toggleVideoPlayback()
      }
    })
    screenAperture.addEventListener('pointermove', revealControlsBriefly)
    videoEl.addEventListener('play', syncPlayStateUI)
    videoEl.addEventListener('pause', syncPlayStateUI)
    videoEl.addEventListener('volumechange', syncMuteStateUI)
    videoEl.addEventListener('timeupdate', syncTimelineUI)
    videoEl.addEventListener('loadedmetadata', syncTimelineUI)

    // Register monitor with the reusable cinematic focus controller
    if (monitorCfg.focus) {
      focusController.register(monitorCfg.id, monitorWrap, monitorCfg.focus, {
        onEnter(fCfg) {
          monitorTrigger.setAttribute('inert', '')
          monitorTrigger.tabIndex = -1
          if (fCfg.behavior?.enableMediaControls !== false) {
            controlsBar.removeAttribute('inert')
            syncPlayStateUI()
            syncMuteStateUI()
            syncTimelineUI()
            revealControlsBriefly()
            playToggleBtn.focus({ preventScroll: true })
          }
        },
        onExit(fCfg) {
          window.clearTimeout(controlsIdleTimer)
          controlsBar.classList.remove('is-active')
          controlsBar.setAttribute('inert', '')
          monitorTrigger.removeAttribute('inert')
          monitorTrigger.tabIndex = 0
          if (fCfg?.behavior?.muteOnExit !== false) {
            videoEl.muted = true
            videoEl.volume = 0
            syncMuteStateUI()
          }
          // Maintain uninterrupted ambient loop when returning if user had paused during inspection
          if (active && videoEl.paused && !dialogEl?.open && videoEl.getAttribute('src')) {
            videoEl.play().catch(() => {})
          }
        }
      })
    }

    monitorTrigger.addEventListener('click', () => {
      focusController.focus(monitorCfg.id, monitorTrigger)
    })

    let activeSourceQueue = []
    let activeSourceIndex = 0

    function loadSingleVideoSource(sources, poster, shouldPlay) {
      videoEl.pause()
      videoEl.muted = true
      videoEl.volume = 0
      syncMuteStateUI()
      activeSourceQueue = Array.isArray(sources) ? sources.filter(Boolean) : []
      activeSourceIndex = 0

      if (poster) {
        videoEl.poster = poster
      } else {
        videoEl.removeAttribute('poster')
      }

      if (!activeSourceQueue.length) {
        videoEl.removeAttribute('src')
        videoEl.load()
        return
      }

      videoEl.src = activeSourceQueue[0]
      videoEl.load()
      if (active && shouldPlay) {
        videoEl.play().catch(() => {})
      }
    }

    videoEl.addEventListener('error', () => {
      if (activeSourceIndex + 1 < activeSourceQueue.length) {
        activeSourceIndex += 1
        videoEl.src = activeSourceQueue[activeSourceIndex]
        videoEl.load()
        if (active && !dialogEl?.open) {
          videoEl.play().catch(() => {})
        }
      }
    })

    function updateMonitorSelection(nextKey, options) {
      frameButtons.forEach((fBtn, key) => {
        const isSelected = key === nextKey
        fBtn.classList.toggle('is-selected', isSelected)
        fBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false')
      })

      const title = options.projectRecord?.title || options.title || 'Showreel'
      statusBadge.innerHTML = (helpers.play || '') + '<span>' + title + '</span>'
      monitorTrigger.setAttribute('aria-label', `Focus monitor: ${title}`)

      const shouldAutoplayNow = !options.deferPlayback && !dialogEl?.open
      loadSingleVideoSource(options.videoSources, options.poster, shouldAutoplayNow)
    }

    function selectDefaultReel() {
      const def = monitorCfg.defaultMedia || {}
      const reelRecord = resolveProjectById(def.projectId || 'reel', helpers)
      updateMonitorSelection('reel', {
        projectRecord: reelRecord,
        title: def.title || 'Showreel',
        videoSources: def.videoSources || ['assets/videos/hero.mp4', 'media/reel.mp4'],
        poster: def.poster || 'media/1.jpg',
        deferPlayback: false
      })
    }

    // Prevent simultaneous playback/audio while fullscreen <dialog> viewer is open
    if (dialogEl && typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => {
        if (!videoEl.isConnected) {
          observer.disconnect()
          return
        }
        videoEl.muted = true
        videoEl.volume = 0
        syncMuteStateUI()
        if (!active || dialogEl.open) {
          videoEl.pause()
        } else if (videoEl.getAttribute('src')) {
          videoEl.play().catch(() => {})
        }
      })
      observer.observe(dialogEl, { attributes: true, attributeFilter: ['open'] })
    }

    // 5. Three wall-mounted featured project frames
    ;(config.frames || []).forEach(frame => {
      const projectRecord = resolveProjectById(frame.projectId, helpers)
      const projectTitle = projectRecord?.title || frame.label
      const resolvedThumbSrc =
        frame.thumbnail?.src ||
        (projectRecord && helpers.img ? helpers.img(projectRecord.id) : '')

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'ws-hotspot ws-frame-btn'
      btn.dataset.objectId = frame.id
      if (projectRecord?.projectId) {
        btn.dataset.projectId = projectRecord.projectId
      }
      btn.setAttribute('aria-pressed', 'false')
      btn.setAttribute('aria-label', frame.focus ? `Focus ${projectTitle}` : `Open ${projectTitle}`)
      applyNormalizedRect(btn, frame.rect)
      attachShapeGlow(btn, frame.glow)

      const aperture = document.createElement('span')
      aperture.className = 'ws-frame-aperture'
      applyRelativeRect(aperture, frame.rect, frame.aperture)
      applyClipPolygon(aperture, frame.aperture.clipPolygon)

      if (resolvedThumbSrc) {
        const thumb = document.createElement('img')
        thumb.src = resolvedThumbSrc
        thumb.alt = frame.thumbnail?.alt || projectTitle
        thumb.draggable = false
        if (frame.thumbnail?.objectPosition) {
          thumb.style.objectPosition = frame.thumbnail.objectPosition
        }
        aperture.appendChild(thumb)
      }

      btn.appendChild(aperture)
      frameButtons.set(frame.id, btn)
      focusController.registerInteractiveElement(btn)

      const openProjectViewer = () => {
        if (!projectRecord || !helpers.show) return
        const mediaItems = buildProjectMediaOverview(projectRecord, frame, helpers)
        if (mediaItems.length) {
          videoEl.pause()
          videoEl.muted = true
          videoEl.volume = 0
          syncMuteStateUI()
          helpers.show(mediaItems[0], mediaItems)
        }
      }

      if (frame.focus) {
        focusController.register(
          frame.id,
          btn,
          frame.focus,
          {
            onEnter() {
              btn.setAttribute('aria-label', `View ${projectTitle} media`)
            },
            onAfterFocus() {
              openProjectViewer()
            },
            onExit() {
              btn.setAttribute('aria-label', `Focus ${projectTitle}`)
            }
          },
          {
            rect: frame.rect,
            title: frame.title || projectTitle,
            description: frame.description || projectRecord?.description || projectRecord?.note || '',
            actionLabel: projectRecord ? 'View project' : '',
            actionAriaLabel: `Open ${projectTitle} media viewer`,
            actionIcon: helpers.play || PLAY_ICON,
            onAction: openProjectViewer
          }
        )
      }

      btn.addEventListener('click', () => {
        closePopover()
        if (frame.focus) {
          if (focusController.getActiveId() === frame.id) {
            openProjectViewer()
            return
          }
          if (projectRecord) {
            const sources = frame.previewVideo
              ? [frame.previewVideo]
              : projectRecord.source
                ? [projectRecord.source]
                : []
            updateMonitorSelection(frame.id, {
              projectRecord,
              title: projectTitle,
              videoSources: sources,
              poster: resolvedThumbSrc || 'media/1.jpg',
              deferPlayback: true
            })
          }
          focusController.focus(frame.id, btn)
          return
        }
        if (!projectRecord) return

        const sources = frame.previewVideo
          ? [frame.previewVideo]
          : projectRecord.source
            ? [projectRecord.source]
            : []

        updateMonitorSelection(frame.id, {
          projectRecord,
          title: projectTitle,
          videoSources: sources,
          poster: resolvedThumbSrc || 'media/1.jpg',
          deferPlayback: true
        })

        openProjectViewer()
      })

      overlay.appendChild(btn)
    })

    overlay.appendChild(monitorWrap)

    // 5b. Main workspace wall texts (image-relative coordinate system)
    ;(config.wallTexts || []).forEach(item => {
      const el = document.createElement(item.href ? 'a' : 'p')
      el.className = 'ws-wall-text ws-wall-text--' + (item.variant || 'caption')
      el.dataset.textId = item.id
      el.dataset.align = item.align || 'left'
      el.style.left = item.pos.x * 100 + '%'
      el.style.top = item.pos.y * 100 + '%'
      el.textContent = item.text
      if (item.href) {
        el.href = item.href
        focusController.registerInteractiveElement(el)
      }
      overlay.appendChild(el)
    })

    // 5c. Subtle non-interactive rising steam above the coffee glass
    if (config.coffeeSteam?.rect) {
      const steam = document.createElement('div')
      steam.className = 'ws-coffee-steam'
      steam.setAttribute('aria-hidden', 'true')
      applyNormalizedRect(steam, config.coffeeSteam.rect)
      steam.innerHTML =
        '<svg viewBox="0 0 80 110" preserveAspectRatio="none">' +
        '<path class="ws-steam-wisp ws-steam-wisp--1" d="M26 102 C22 82, 34 66, 26 44 C20 26, 30 14, 24 4"/>' +
        '<path class="ws-steam-wisp ws-steam-wisp--2" d="M42 104 C48 84, 34 64, 44 42 C50 26, 38 14, 43 4"/>' +
        '<path class="ws-steam-wisp ws-steam-wisp--3" d="M56 100 C52 80, 62 64, 54 44 C48 28, 58 16, 53 6"/>' +
        '</svg>'
      overlay.appendChild(steam)
    }

    // The gallery stays at display resolution. The inverse scale below cancels
    // the scene zoom at rest, with both transforms anchored at the hinge.
    const laptop = document.createElement('div')
    laptop.className = 'ws-laptop'
    laptop.innerHTML = '<div class="ws-deck"></div><div class="ws-lid"></div>'
    const lid = laptop.lastElementChild
    stage.appendChild(laptop)

    // Set the folded dimensions before the first click, including on portrait screens.
    const rail = document.querySelector('header')
    function sizeLaptop() {
      const width = Math.round((viewport.clientWidth - rail.offsetWidth) * .945)
      const height = Math.round(viewport.clientHeight * .92)
      laptop.style.width = width + 'px'
      laptop.style.height = height + 'px'
      laptop.style.setProperty('--fold-ratio', width * .64 / height)
      laptop.style.setProperty('--depth', width * 5.6 + 'px')
    }

    function frameLaptop(cfg, { vw, vh, sx, sy, sw, sh }) {
      const scale = laptop.offsetWidth / (cfg.bounds.w * sw)
      const hingeX = cfg.target.x * sw
      const hingeY = cfg.target.y * sh
      laptop.style.left = hingeX + 'px'
      laptop.style.top = hingeY + 'px'
      laptop.style.transform = `translate(-50%, -100%) scale(${1 / scale})`
      return {
        tx: rail.offsetWidth / 2 - scale * (sx + hingeX - vw / 2),
        ty: Math.round(vh * .95) - vh / 2 - scale * (sy + hingeY - vh / 2),
        scale
      }
    }

    // 5d. Hover-only objects (no zoom, no click dialogs, default cursor)
    ;(config.hoverOnly || []).forEach(item => {
      const el = document.createElement('div')
      el.className = 'ws-hover-note'
      el.dataset.objectId = item.id
      el.dataset.placement = item.placement || 'above'
      applyNormalizedRect(el, item.rect)

      const tip = document.createElement('span')
      tip.className = 'ws-hover-tip'
      tip.setAttribute('role', 'tooltip')
      tip.textContent = item.text
      el.appendChild(tip)

      overlay.appendChild(el)
    })

    // 6. Configurable clickable object hotspots & combined focus groups
    const groupMembers = new Map()

    ;(config.hotspots || []).forEach(item => {
      const associatedProject =
        item.project !== null && item.project !== undefined
          ? resolveProjectById(item.project, helpers)
          : null
      const act = item.action
      const groupCfg = item.groupId ? config.focusGroups?.[item.groupId] : null

      const isLink = act?.type === 'navigate' && act.href
      const el = document.createElement(isLink ? 'a' : 'button')
      el.className = 'ws-hotspot ws-object-hotspot'
      el.dataset.objectId = item.id
      el.dataset.zone = item.zone || 'desk'
      el.dataset.label = item.label
      if (item.groupId) el.dataset.groupId = item.groupId
      applyNormalizedRect(el, item.rect)
      attachShapeGlow(el, item.glow)
      focusController.registerInteractiveElement(el)

      if (groupCfg) {
        if (!groupMembers.has(item.groupId)) groupMembers.set(item.groupId, [])
        groupMembers.get(item.groupId).push(el)
      } else if (item.focus) {
        focusController.register(
          item.id,
          el,
          item.focus,
          item.id === 'desk-laptop' ? { frame: frameLaptop } : {},
          {
            rect: item.rect,
            title: item.title || item.label,
            link: item.link || null,
            getDescription() {
              const baseDesc = item.description || ''
              if (item.liveClockMeta && clockController) {
                const live = clockController.getFormattedTime()
                return baseDesc ? `${live} · ${baseDesc}` : live
              }
              return baseDesc
            }
          }
        )
      }

      if (isLink) {
        el.href = act.href
        if (act.external) {
          el.target = '_blank'
          el.rel = 'noopener'
        }
        el.setAttribute('aria-label', item.label)
      } else {
        el.type = 'button'
        el.setAttribute('aria-label', item.label)

        if (groupCfg) {
          el.addEventListener('click', () => {
            closePopover()
            focusController.focus(groupCfg.id, el)
          })
        } else if (item.focus) {
          el.addEventListener('click', () => {
            closePopover()
            focusController.focus(item.id, el)
          })
        } else if (act?.type === 'select-project' && associatedProject) {
          el.addEventListener('click', () => {
            closePopover()
            const poster = helpers.img ? helpers.img(associatedProject.id) : ''
            updateMonitorSelection(item.id, {
              projectRecord: associatedProject,
              title: associatedProject.title,
              videoSources: act.previewVideo ? [act.previewVideo] : [],
              poster
            })
          })
        } else if ((act?.type === 'lightbox' || associatedProject) && helpers.show) {
          el.addEventListener('click', () => {
            closePopover()
            videoEl.pause()
            helpers.show(act?.media || associatedProject)
          })
        } else {
          el.setAttribute('aria-haspopup', 'true')
          el.setAttribute('aria-expanded', 'false')
          el.setAttribute('aria-controls', 'ws-object-popover')
          el.addEventListener('click', e => {
            e.stopPropagation()
            openPopover(el, item)
          })
        }
      }

      overlay.appendChild(el)
    })

    // Register combined interaction groups with the centralized focus controller
    Object.entries(config.focusGroups || {}).forEach(([groupKey, groupCfg]) => {
      const members = groupMembers.get(groupKey) || []
      if (!members.length || !groupCfg.focus) return

      members.forEach(memberEl => {
        memberEl.addEventListener('pointerenter', () => {
          members.forEach(m => m.classList.add('is-group-hover'))
        })
        memberEl.addEventListener('pointerleave', () => {
          members.forEach(m => m.classList.remove('is-group-hover'))
        })
      })

      focusController.register(
        groupCfg.id,
        members,
        groupCfg.focus,
        {},
        {
          rect: groupCfg.rect,
          title: groupCfg.title,
          description: groupCfg.description || '',
          link: groupCfg.link || null
        }
      )
    })

    overlay.appendChild(popover)
    stage.appendChild(overlay)
    scene.appendChild(stage)
    viewport.appendChild(scene)
    viewport.appendChild(focusHud)
    viewport.appendChild(backBtn)

    // 7. Cinematic introductory magazine cover (once per browser-tab session)
    const INTRO_SESSION_KEY = 'ws_intro_seen'
    let introSeen = false
    try {
      introSeen = sessionStorage.getItem(INTRO_SESSION_KEY) === '1'
    } catch (_) {}

    if (active && !introSeen) {
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, '1')
      } catch (_) {}

      viewport.classList.add('is-intro-active')
      overlay.setAttribute('inert', '')

      const cover = document.createElement('div')
      cover.className = 'ws-intro-cover'
      cover.setAttribute('role', 'region')
      cover.setAttribute('aria-label', 'Portfolio introduction')

      const coverVeil = document.createElement('div')
      coverVeil.className = 'ws-intro-veil'
      coverVeil.setAttribute('aria-hidden', 'true')

      const coverContent = document.createElement('div')
      coverContent.className = 'ws-intro-content'

      const coverKicker = document.createElement('p')
      coverKicker.className = 'ws-intro-kicker'
      coverKicker.textContent = 'Portfolio'

      const coverName = document.createElement('p')
      coverName.className = 'ws-intro-name'
      coverName.textContent = 'TOWHID ASLAM'

      const coverCta = document.createElement('button')
      coverCta.type = 'button'
      coverCta.className = 'ws-intro-cta'
      coverCta.textContent = 'Scroll up, Naile kichu dekha jayna lol'

      coverContent.appendChild(coverKicker)
      coverContent.appendChild(coverName)
      coverContent.appendChild(coverCta)

      cover.appendChild(coverVeil)
      cover.appendChild(coverContent)
      viewport.appendChild(cover)

      let introDismissed = false
      let wheelAccum = 0
      let wheelResetTimer = null
      let touchStartY = null
      let touchStartX = null
      let cleanupTimer = null

      const finishIntro = () => {
        if (!cover.isConnected) return
        window.clearTimeout(cleanupTimer)
        viewport.classList.remove('is-intro-active')
        overlay.removeAttribute('inert')
        cover.remove()
        cancelIntro = null
      }

      const onWheel = e => {
        if (!cover.isConnected) return
        e.preventDefault()
        if (introDismissed) return
        const dy = Math.abs(e.deltaY)
        if (dy < 2) return
        wheelAccum += dy
        window.clearTimeout(wheelResetTimer)
        wheelResetTimer = window.setTimeout(() => {
          wheelAccum = 0
        }, 260)
        if (dy >= 36 || wheelAccum >= 48) {
          dismissIntro()
        }
      }

      const onTouchStart = e => {
        if (introDismissed || !e.touches.length) return
        touchStartY = e.touches[0].clientY
        touchStartX = e.touches[0].clientX
      }

      const onTouchMove = e => {
        if (!cover.isConnected) return
        e.preventDefault()
        if (introDismissed || touchStartY === null || !e.touches.length) return
        const dy = touchStartY - e.touches[0].clientY
        const dx = Math.abs(touchStartX - e.touches[0].clientX)
        if (dy >= 40 && dy > dx) {
          dismissIntro()
        }
      }

      const onTouchEnd = e => {
        if (introDismissed || touchStartY === null || !e.changedTouches.length) return
        const dy = touchStartY - e.changedTouches[0].clientY
        const dx = Math.abs(touchStartX - e.changedTouches[0].clientX)
        touchStartY = null
        touchStartX = null
        if (dy >= 40 && dy > dx) {
          dismissIntro()
        }
      }

      const detachListeners = () => {
        window.removeEventListener('wheel', onWheel)
        cover.removeEventListener('touchstart', onTouchStart)
        cover.removeEventListener('touchmove', onTouchMove)
        cover.removeEventListener('touchend', onTouchEnd)
        window.clearTimeout(wheelResetTimer)
      }

      cancelIntro = () => {
        detachListeners()
        finishIntro()
      }

      function dismissIntro() {
        if (introDismissed) return
        introDismissed = true
        detachListeners()

        if (prefersReducedMotion()) {
          finishIntro()
          return
        }

        cover.classList.add('is-lifting')
        const onEnd = e => {
          if (e.target !== cover || e.propertyName !== 'transform') return
          cover.removeEventListener('transitionend', onEnd)
          finishIntro()
        }
        cover.addEventListener('transitionend', onEnd)
        cleanupTimer = window.setTimeout(finishIntro, 1680)
      }

      coverCta.addEventListener('click', dismissIntro)
      coverCta.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          dismissIntro()
        }
      })

      window.addEventListener('wheel', onWheel, { passive: false })
      cover.addEventListener('touchstart', onTouchStart, { passive: true })
      cover.addEventListener('touchmove', onTouchMove, { passive: false })
      cover.addEventListener('touchend', onTouchEnd, { passive: true })
    }

    stage.addEventListener('click', e => {
      if (!popover.hidden && !popover.contains(e.target) && !e.target.closest('.ws-object-hotspot')) {
        closePopover()
      }
    })
    viewport.addEventListener('click', e => {
      if (e.target === viewport || e.target === scene) closePopover()
    })
    document.addEventListener('keydown', e => {
      if (!active || e.key !== 'Escape') return
      if (dialogEl?.open) return
      if (focusController.isFocused()) {
        e.preventDefault()
        focusController.reset()
        return
      }
      if (!popover.hidden) {
        const trigger = activeHotspotBtn
        closePopover()
        trigger?.focus({ preventScroll: true })
      }
    })

    container.innerHTML = ''
    container.appendChild(viewport)

    const refreshAll = () => {
      sizeLaptop()
      drawSeamlessEdgeBackdrop(edgeCanvas, viewport, stage, photo, brand)
      focusController.refreshLayout()
    }
    photo.addEventListener('load', refreshAll)
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(refreshAll)
      ro.observe(viewport)
    } else {
      window.addEventListener('resize', refreshAll)
    }
    requestAnimationFrame(refreshAll)

    if (active) selectDefaultReel()
    window.workspaceFocus = focusController
    return {
      mountFilms(panel) {
        sizeLaptop()
        panel.inert = true
        lid.appendChild(panel)
      },
      openFilms(initial) {
        focusController.focus('desk-laptop', document.activeElement, initial)
        lid.firstElementChild.inert = false
        overlay.inert = true
      },
      deactivate() {
        active = false
        cancelIntro?.()
        closePopover()
        focusController.reset(true)
        videoEl.pause()
        videoEl.muted = true
        videoEl.volume = 0
      },
      activate() {
        lid.firstElementChild.inert = true
        overlay.inert = false
        focusController.reset()
        active = true
        selectDefaultReel()
      }
    }
  }

  window.createWorkspaceFocusController = createWorkspaceFocusController
  window.renderWorkspace = renderWorkspace
})()
