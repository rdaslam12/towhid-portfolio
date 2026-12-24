/*
 * Image-based interactive workspace configuration.
 *
 * Visual foundation: assets/workspace/workspace.webp (1920 x 1080).
 * Every overlay shares one normalized [0..1] coordinate system locked to
 * the central photograph:
 *   - rect: { x, y, w, h } normalized top-left & dimensions
 *   - aperture: optional inner display opening { x, y, w, h, clipPolygon? }
 *   - projectId: actual project ID from portfolio.js `projects`
 *   - title: minimal display title shown after focusing the object
 *   - description: optional description (left empty unless already provided)
 *   - glow: false (disabled) | { inset?, radius?, polygon?, blur?, opacity?, color? }
 *   - focus: reusable camera push-in config:
 *       { bounds, target?, zoom?, minCoverage?, maxCoverage?, maxImageScale?, offset?, duration?, easing?, captionPlacement?, behavior? }
 */
(function () {
  const W = 1920
  const H = 1080
  const FOCUS_DURATION = 900
  const FOCUS_EASING = 'cubic-bezier(0.25, 0.85, 0.25, 1)'

  function normRect(x1, y1, x2, y2) {
    return {
      x: +(x1 / W).toFixed(6),
      y: +(y1 / H).toFixed(6),
      w: +((x2 - x1) / W).toFixed(6),
      h: +((y2 - y1) / H).toFixed(6)
    }
  }

  function normQuad(x1, y1, x2, y2, pts) {
    const bw = x2 - x1
    const bh = y2 - y1
    return {
      ...normRect(x1, y1, x2, y2),
      clipPolygon: pts.map(([px, py]) => [
        +((px - x1) / bw).toFixed(4),
        +((py - y1) / bh).toFixed(4)
      ])
    }
  }

  function makeObjectFocus(bounds, opts = {}) {
    return {
      bounds,
      target: opts.target || {
        x: +(bounds.x + bounds.w / 2).toFixed(4),
        y: +(bounds.y + bounds.h / 2).toFixed(4)
      },
      zoom: opts.zoom ?? 2.4,
      maxImageScale: opts.maxImageScale ?? 2.65,
      maxCoverage: opts.maxCoverage || { x: 0.72, y: 0.72 },
      offset: opts.offset || { x: 0, y: 0 },
      duration: opts.duration ?? FOCUS_DURATION,
      easing: opts.easing || FOCUS_EASING,
      exitEasing: opts.exitEasing,
      captionPlacement: opts.captionPlacement || 'above',
      behavior: {
        hideChrome: true,
        showCaption: true,
        ...(opts.behavior || {})
      }
    }
  }

  const shelfLensCapRect = normRect(270, 120, 368, 144)
  const shelfCameraRect = normRect(376, 62, 520, 143)
  const shelfLensRect = normRect(590, 58, 662, 143)
  const shelfGearBounds = normRect(270, 58, 662, 144)
  const shelfBooksLeftRect = normRect(692, 2, 902, 143)
  const shelfFigurineLeftRect = normRect(918, 54, 982, 142)
  const shelfFigurinePikachuRect = normRect(1000, 65, 1060, 142)
  const shelfTeamsBounds = normRect(918, 54, 1060, 142)
  const shelfBooksRightRect = normRect(1142, 2, 1302, 142)
  const shelfBooksBounds = normRect(692, 2, 1302, 143)

  const wallAppleStickerRect = normRect(730, 294, 802, 382)
  const wallTransitCardRect = normRect(696, 400, 780, 456)
  const wallMiniPrintRect = normRect(788, 397, 837, 465)
  const wallClockRect = normRect(1185, 224, 1281, 281)
  const wallPrimeBottleRect = normRect(1197, 285, 1265, 451)
  const wallPaperNoteRect = normRect(1332, 538, 1518, 776)

  const deskKeyboardRect = normRect(338, 904, 572, 1038)
  const deskLaptopRect = normRect(763, 930, 1196, 1024)
  const deskCameraRect = normRect(1338, 822, 1498, 926)
  const deskCoffeeSteamRect = normRect(1542, 706, 1656, 856)
  const deskBackpackRect = normRect(1748, 744, 1918, 1076)

  window.WORKSPACE_CONFIG = {
    stage: {
      width: W,
      height: H,
      aspectRatio: '1920 / 1080',
      image: {
        src: 'assets/workspace/workspace.webp',
        alt: 'Filmmaking desk and workspace of Towhid Aslam'
      },
      title: 'Towhid Aslam',
      location: 'Based in Dhaka',
      titlePosition: { x: 0.038, y: 0.048 },
      ariaLabel: 'Interactive filmmaking workspace of Towhid Aslam'
    },

    wallTexts: [
      {
        id: 'wall-checkout-films',
        text: 'Checkout my films',
        variant: 'label',
        pos: { x: 0.5255, y: 0.206 },
        align: 'center'
      },
      {
        id: 'wall-welcome',
        text: 'Welcome to my workspace',
        variant: 'signature',
        pos: { x: 0.358, y: 0.556 },
        align: 'right'
      },
      {
        id: 'wall-subtitle',
        text: 'This is literally where I work lol',
        variant: 'caption',
        pos: { x: 0.358, y: 0.594 },
        align: 'right'
      }
    ],

    coffeeSteam: {
      rect: deskCoffeeSteamRect
    },

    monitor: {
      id: 'hero-monitor',
      label: 'Desk monitor',
      title: 'Desk monitor',
      description: '',
      rect: normRect(706, 511, 1284, 828),
      aperture: normQuad(714, 519, 1277, 807, [
        [714, 519],
        [1277, 519],
        [1274, 807],
        [716, 805]
      ]),
      glow: {
        inset: '2% 2% 8% 2%',
        radius: '4%',
        blur: 16,
        opacity: 0.2,
        color: '255 244 222'
      },
      focus: {
        // Includes monitor bezel, SONY chin, and full stand base (y: 511..922)
        bounds: normRect(706, 511, 1284, 922),
        target: { x: 0.5141, y: 0.6273 },
        zoom: 2.15,
        minCoverage: { x: 0.57 },
        maxCoverage: { x: 0.88, y: 0.83 },
        offset: { x: 0, y: 0 },
        duration: FOCUS_DURATION,
        easing: FOCUS_EASING,
        behavior: {
          hideChrome: true,
          showCaption: false,
          enableMediaControls: true,
          muteOnExit: true
        }
      },
      defaultMedia: {
        projectId: 'reel',
        title: 'Showreel',
        videoSources: [
          'assets/videos/hero.mp4',
          'https://towhidaslam.onrender.com/assets/videos/hero.mp4',
          'media/reel.mp4'
        ],
        poster: 'media/1.jpg'
      }
    },

    frames: [
      {
        id: 'frame-left',
        label: 'Left wall frame',
        title: 'Our Little Forever',
        description: '',
        projectId: 'our-little-forever',
        rect: normRect(425, 241, 681, 536),
        aperture: normQuad(462, 278, 643, 502, [
          [462, 279],
          [638, 278],
          [643, 502],
          [469, 502]
        ]),
        thumbnail: {
          alt: 'Our Little Forever, framed project thumbnail',
          objectPosition: '50% 42%'
        },
        previewVideo: 'media/warm.mp4',
        glow: {
          inset: '4% 5%',
          radius: '6%',
          blur: 14,
          opacity: 0.22,
          color: '255 238 210'
        },
        focus: {
          bounds: normRect(425, 222, 681, 536),
          target: { x: 0.288, y: 0.365 },
          zoom: 2.2,
          maxImageScale: 2.65,
          maxCoverage: { x: 0.48, y: 0.74 },
          offset: { x: -0.15, y: 0 },
          duration: FOCUS_DURATION,
          easing: FOCUS_EASING,
          captionPlacement: 'right',
          behavior: {
            hideChrome: true,
            showCaption: true
          }
        }
      },
      {
        id: 'frame-center',
        label: 'Center wall frame',
        title: 'Bibhishika',
        description: '',
        projectId: 'bibhishika',
        rect: normRect(849, 263, 1169, 491),
        aperture: normQuad(886, 302, 1131, 453, [
          [886, 302],
          [1131, 302],
          [1131, 453],
          [887, 453]
        ]),
        thumbnail: {
          alt: 'Bibhishika, framed project thumbnail',
          objectPosition: '50% 46%'
        },
        previewVideo: 'media/rain.mp4',
        glow: {
          inset: '5% 4%',
          radius: '6%',
          blur: 14,
          opacity: 0.22,
          color: '255 238 210'
        },
        focus: {
          bounds: normRect(849, 244, 1169, 491),
          target: { x: 0.5255, y: 0.36 },
          zoom: 2.25,
          maxImageScale: 2.65,
          maxCoverage: { x: 0.56, y: 0.62 },
          offset: { x: 0, y: -0.14 },
          duration: FOCUS_DURATION,
          easing: FOCUS_EASING,
          captionPlacement: 'below',
          behavior: {
            hideChrome: true,
            showCaption: true
          }
        }
      },
      {
        id: 'frame-right',
        label: 'Right wall frame',
        title: 'Little Bangla',
        description: '',
        projectId: 'little-bangla',
        rect: normRect(1291, 228, 1505, 512),
        aperture: normQuad(1298, 234, 1498, 504, [
          [1299, 235],
          [1498, 234],
          [1496, 504],
          [1298, 504]
        ]),
        thumbnail: {
          alt: 'Little Bangla, framed project thumbnail',
          objectPosition: '50% 50%'
        },
        previewVideo: 'media/reel.mp4',
        glow: {
          inset: '3% 4%',
          radius: '5%',
          blur: 14,
          opacity: 0.22,
          color: '255 238 210'
        },
        focus: {
          bounds: normRect(1291, 212, 1505, 512),
          target: { x: 0.728, y: 0.35 },
          zoom: 2.2,
          maxImageScale: 2.65,
          maxCoverage: { x: 0.48, y: 0.74 },
          offset: { x: 0.15, y: 0 },
          duration: FOCUS_DURATION,
          easing: FOCUS_EASING,
          captionPlacement: 'left',
          behavior: {
            hideChrome: true,
            showCaption: true
          }
        }
      }
    ],

    clock: {
      id: 'lcd-clock-display',
      timeZone: 'Asia/Dhaka',
      hour12: true,
      aperture: normRect(1199, 240, 1266, 267)
    },

    focusGroups: {
      gear: {
        id: 'group-gear',
        title: 'Gear',
        description:
          "I'm particularly drawn to wider perspectives. The 24mm is my favourite for documentary filmmaking, while the 35mm remains an all-time classic and stays on my camera most of the time. I prefer shooting handheld, allowing the movement of the camera to become a natural part of the storytelling.",
        rect: shelfGearBounds,
        focus: makeObjectFocus(shelfGearBounds, {
          zoom: 2.35,
          offset: { x: -0.02, y: -0.24 },
          captionPlacement: 'below'
        })
      },
      books: {
        id: 'group-books',
        title: 'Books',
        description:
          "Currently reading: As Long as the Lemon Trees Grow.\n\nI'm not much of an avid reader, but I love discovering stories and the different ways they're told. Cinema happens to be where I spend most of that time.",
        link: {
          label: 'Find me on Letterboxd',
          url: 'https://letterboxd.com/RdAslam/'
        },
        rect: shelfBooksBounds,
        focus: makeObjectFocus(shelfBooksBounds, {
          zoom: 2.05,
          offset: { x: 0, y: -0.25 },
          captionPlacement: 'below'
        })
      },
      teams: {
        id: 'group-teams',
        title: 'Teams',
        description:
          "I'm an independent filmmaker, but I occasionally collaborate with friends, fellow filmmakers and editors who complement my work. Together, we bring stories to life, combining different creative perspectives to make each project the best it can be.",
        rect: shelfTeamsBounds,
        focus: makeObjectFocus(shelfTeamsBounds, {
          zoom: 2.45,
          offset: { x: 0, y: -0.24 },
          captionPlacement: 'below'
        })
      }
    },

    hoverOnly: [
      {
        id: 'wall-apple-sticker',
        text: 'Apple fanboy',
        rect: wallAppleStickerRect,
        placement: 'above'
      },
      {
        id: 'wall-prime-bottle',
        text: 'Not sponsored yet.',
        rect: wallPrimeBottleRect,
        placement: 'below'
      },
      {
        id: 'wall-clock',
        text: 'Dhaka, Bangladesh',
        rect: wallClockRect,
        placement: 'above'
      }
    ],

    hotspots: [
      // Upper shelf groups (Gear, Books, Teams)
      {
        id: 'shelf-lens-cap',
        zone: 'shelf',
        groupId: 'gear',
        label: 'Gear',
        glow: {
          inset: '12% 6%',
          radius: '45%',
          blur: 10,
          opacity: 0.24,
          color: '255 240 210'
        },
        rect: shelfLensCapRect
      },
      {
        id: 'shelf-camera',
        zone: 'shelf',
        groupId: 'gear',
        label: 'Gear',
        glow: {
          polygon: [
            [0.04, 0.24],
            [0.33, 0.22],
            [0.43, 0.05],
            [0.68, 0.05],
            [0.77, 0.22],
            [0.96, 0.24],
            [0.96, 0.94],
            [0.04, 0.94]
          ],
          blur: 12,
          opacity: 0.28,
          color: '255 240 210'
        },
        rect: shelfCameraRect
      },
      {
        id: 'shelf-lens',
        zone: 'shelf',
        groupId: 'gear',
        label: 'Gear',
        glow: {
          inset: '6% 12%',
          radius: '28% / 14%',
          blur: 10,
          opacity: 0.26,
          color: '255 240 210'
        },
        rect: shelfLensRect
      },
      {
        id: 'shelf-books-left',
        zone: 'shelf',
        groupId: 'books',
        label: 'Books',
        glow: {
          inset: '6% 4%',
          radius: '10% 18% 8% 8%',
          blur: 14,
          opacity: 0.2,
          color: '255 242 216'
        },
        rect: shelfBooksLeftRect
      },
      {
        id: 'shelf-figurine-left',
        zone: 'shelf',
        groupId: 'teams',
        label: 'Teams',
        glow: {
          polygon: [
            [0.16, 0.06],
            [0.84, 0.06],
            [0.88, 0.54],
            [0.74, 0.96],
            [0.26, 0.96],
            [0.12, 0.54]
          ],
          blur: 10,
          opacity: 0.28,
          color: '255 240 212'
        },
        rect: shelfFigurineLeftRect
      },
      {
        id: 'shelf-figurine-pikachu',
        zone: 'shelf',
        groupId: 'teams',
        label: 'Teams',
        glow: {
          polygon: [
            [0.08, 0.04],
            [0.34, 0.22],
            [0.66, 0.22],
            [0.92, 0.04],
            [0.86, 0.54],
            [0.82, 0.96],
            [0.18, 0.96],
            [0.14, 0.54]
          ],
          blur: 10,
          opacity: 0.28,
          color: '255 236 180'
        },
        rect: shelfFigurinePikachuRect
      },
      {
        id: 'shelf-books-right',
        zone: 'shelf',
        groupId: 'books',
        label: 'Books',
        glow: {
          inset: '6% 5%',
          radius: '14% 10% 8% 8%',
          blur: 14,
          opacity: 0.2,
          color: '255 242 216'
        },
        rect: shelfBooksRightRect
      },

      // Wall objects
      {
        id: 'wall-transit-card',
        zone: 'wall',
        label: 'Beyond the Frame',
        title: 'Beyond the Frame',
        description:
          'A lot happens behind the scenes before a film reaches its final form. I occasionally share glimpses of that process, along with the things I see and create along the way.',
        link: {
          label: 'Connect with me on Instagram',
          url: 'https://www.instagram.com/rd.aslam_12/'
        },
        project: null,
        action: null,
        glow: {
          inset: '8% 6%',
          radius: '14%',
          blur: 10,
          opacity: 0.22,
          color: '255 240 210'
        },
        rect: wallTransitCardRect,
        focus: makeObjectFocus(wallTransitCardRect, {
          zoom: 2.45,
          offset: { x: -0.2, y: 0 },
          captionPlacement: 'right'
        })
      },
      {
        id: 'wall-mini-print',
        zone: 'wall',
        label: 'Mini Contact Print',
        title: 'Mini Contact Print',
        description: '',
        project: null,
        action: null,
        glow: false,
        rect: wallMiniPrintRect,
        focus: makeObjectFocus(wallMiniPrintRect, {
          zoom: 2.45,
          offset: { x: -0.16, y: 0 },
          captionPlacement: 'right'
        })
      },
      {
        id: 'wall-paper-note',
        zone: 'wall',
        label: 'Behind the Frame',
        title: 'Behind the Frame',
        description:
          "Filmmaker by passion, engineer by profession.\n\nOver the past five years, I've been exploring the intersection of visual storytelling, technology and human experiences. I'm drawn to honest moments, intentional compositions and stories that stay with you beyond the final frame.",
        link: {
          label: 'Explore my engineering projects on GitHub',
          url: 'https://github.com/rdaslam12'
        },
        project: null,
        action: null,
        glow: {
          inset: '6% 7%',
          radius: '10%',
          blur: 13,
          opacity: 0.2,
          color: '255 244 216'
        },
        rect: wallPaperNoteRect,
        focus: makeObjectFocus(wallPaperNoteRect, {
          zoom: 2.25,
          offset: { x: 0.2, y: 0 },
          captionPlacement: 'left'
        })
      },

      // Desk objects
      {
        id: 'desk-keyboard',
        zone: 'desk',
        label: 'Mechanical Keyboard',
        title: 'Mechanical Keyboard',
        description: '',
        project: null,
        action: null,
        ...normQuad(338, 904, 572, 1038, [
          [432, 904],
          [572, 910],
          [484, 1038],
          [338, 1032]
        ]),
        glow: {
          polygon: [
            [0.39, 0.04],
            [0.97, 0.08],
            [0.62, 0.96],
            [0.04, 0.92]
          ],
          blur: 12,
          opacity: 0.26,
          color: '255 238 206'
        },
        rect: deskKeyboardRect,
        focus: makeObjectFocus(deskKeyboardRect, {
          zoom: 2.25,
          offset: { x: -0.08, y: 0.16 },
          captionPlacement: 'above'
        })
      },
      {
        id: 'desk-laptop',
        zone: 'desk',
        label: 'Open Films on the MacBook',
        title: 'One MacBook',
        description:
          "Everything you see here was edited on a single 16GB MacBook. I'll probably upgrade soon, but that depends on whether your next project can finally make it give up. Good luck.",
        project: null,
        action: { type: 'navigate', href: '#films' },
        glow: {
          polygon: [
            [0.08, 0.1],
            [0.92, 0.1],
            [0.98, 0.9],
            [0.02, 0.9]
          ],
          blur: 13,
          opacity: 0.24,
          color: '255 242 214'
        },
        rect: deskLaptopRect,
        focus: makeObjectFocus(normRect(797, 931, 1179, 931), {
          // Back edge of the closed computer in the desk photograph.
          target: { x: 988 / W, y: 931 / H },
          duration: 1550,
          easing: 'cubic-bezier(.54,.04,.24,1)',
          exitEasing: 'cubic-bezier(.76,0,.46,.96)',
          behavior: { hideChrome: false, showCaption: false }
        })
      },
      {
        id: 'desk-camera',
        zone: 'desk',
        label: 'Sony FX3 Cinema Line',
        title: 'Sony FX3 Cinema Line',
        description:
          "My primary camera and the one behind much of the work you'll find here. When a production requires additional coverage, I collaborate with other camera operators while keeping the production within the Sony ecosystem.",
        project: null,
        action: null,
        glow: {
          polygon: [
            [0.06, 0.1],
            [0.91, 0.15],
            [0.94, 0.86],
            [0.65, 0.96],
            [0.32, 0.98],
            [0.05, 0.84]
          ],
          blur: 12,
          opacity: 0.26,
          color: '255 242 214'
        },
        rect: deskCameraRect,
        focus: makeObjectFocus(deskCameraRect, {
          zoom: 2.4,
          offset: { x: 0.2, y: 0.08 },
          captionPlacement: 'left'
        })
      },
      {
        id: 'desk-backpack',
        zone: 'desk',
        label: 'Camera Backpack',
        title: 'Camera Backpack',
        description: '',
        project: null,
        action: null,
        glow: false,
        rect: deskBackpackRect,
        focus: makeObjectFocus(deskBackpackRect, {
          zoom: 2.15,
          offset: { x: 0.16, y: 0.06 },
          captionPlacement: 'left'
        })
      }
    ]
  }
})()
