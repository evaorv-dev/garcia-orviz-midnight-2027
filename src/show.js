// MÃƒÂºsica, entrega de la carta y final. Se conecta a la portada, la intro y el pueblo que ya existen.
import * as THREE from 'three'

// Segundos contados desde que empieza el movimiento de cÃƒÂ¡mara.
const T_WALK = 8          // el caballero avanza
const T_DANCE = 12        // baila
const T_OFFER = 16.6      // ofrece el sobre
const T_FLY = 19          // el sobre vuela
const T_LETTER = 20.4     // se abre la carta
const T_BYE = T_LETTER + 20   // lo justo para leerla
const T_FINALE = T_BYE + 3
let clock = 0

const css = `
@import url('https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&display=swap');
.sh-stage{position:fixed;inset:0;z-index:1000;pointer-events:none;overflow:hidden}
.sh-shade{position:absolute;inset:0;z-index:2;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(6,10,24,.5),rgba(3,5,12,.8))}
.sh-end{position:absolute;inset:0;z-index:4;background:#000;opacity:0}
.sh-stage canvas{position:absolute;inset:0;z-index:1;width:100%;height:100%;opacity:0}
.sh-wrap{position:absolute;top:50%;left:50%;z-index:3;width:min(500px,62vw)}
.sh-letter{box-sizing:border-box;width:100%;padding:22px 26px 20px;text-align:center;color:#2a1b22;font:italic 17px/1.42 'IM Fell English',Georgia,serif;
  background:radial-gradient(ellipse at 50% 30%,#fffaf0,#f1e4cc 75%,#dcc7a3);border-radius:4px;
  box-shadow:inset 0 0 0 7px #f6ecd8,inset 0 0 0 9px #9d1c31,inset 0 0 0 12px #f6ecd8,inset 0 0 0 13px #b98b3e,0 30px 70px rgba(0,0,0,.7);
  transform:perspective(900px) rotateX(-95deg) scale(.6);opacity:0;transition:transform 1.4s cubic-bezier(.25,1.35,.4,1),opacity .6s}
.sh-letter.open{transform:none;opacity:1}
.sh-letter.bye{transform:translateY(-40px) scale(.96);opacity:0;filter:blur(6px);transition:all 3s ease}
.sh-letter svg{display:block;margin:0 auto;width:110px;height:36px}
.sh-letter h2{margin:4px 0 10px;font:400 1.9em/1.1 'IM Fell English SC',Georgia,serif;color:#9d1c31}
.sh-letter p{margin:0 0 8px}
.sh-sign{color:#1d4b33;font-size:1.15em}
.sh-fam{font:400 .72em 'IM Fell English SC',Georgia,serif;letter-spacing:.3em;color:#8a6a2c;margin:6px 0 0!important}
.sh-letter i{font-style:inherit;opacity:0;transition:opacity .6s}
.sh-letter.open i{opacity:1}
#orientation-gate{cursor:pointer}
@media(max-height:520px){.orientation-gate__frame{min-height:0;padding:20px}.orientation-gate__ornament{margin:10px 0}}
`
const holly = `<svg viewBox="0 0 120 52"><g fill="#1d5a3a" stroke="#0f3423" stroke-width="1">
<path d="M58 30C50 14 40 22 34 10c-3 10-14 6-16 16-9-1-9 8-16 9 10 4 16-2 20 7 6-7 13 0 19-7 5 5 12 1 17-5z"/>
<path d="M62 30c8-16 18-8 24-20 3 10 14 6 16 16 9-1 9 8 16 9-10 4-16-2-20 7-6-7-13 0-19-7-5 5-12 1-17-5z"/></g>
<g fill="#b3122a"><circle cx="60" cy="24" r="7"/><circle cx="52" cy="34" r="7"/><circle cx="67" cy="35" r="7"/></g></svg>`

// ---------- Acabado artesanal del escenario existente (no cambia la composiciÃƒÂ³n) ----------
function enhanceWorld(scene, host) {
  const village = scene.children.filter(o => o.isGroup && o !== host && o.position.lengthSq() < .01)
    .sort((a, b) => b.children.length - a.children.length)[0]

  // Arquitectura y ramas torcidas, como en una maqueta de cuento.
  if (village) {
    village.updateMatrixWorld(true)
    const v = new THREE.Vector3()
    village.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh) return
      const q = m.geometry.parameters
      let geo = m.geometry.type === 'BoxGeometry' && q.height > 1.5
        ? new THREE.BoxGeometry(q.width, q.height, q.depth, 2, Math.ceil(q.height * 1.5), 2) : m.geometry.clone()
      const p = geo.attributes.position, inverse = m.matrixWorld.clone().invert()
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)
        const h = THREE.MathUtils.clamp(v.y, 0, 17) / 10
        if (h) {
          v.x += h * h * 1.15 * Math.sin(v.x * .42 + v.z * .17) + Math.sin(v.y * .9 + v.z) * .07 * h
          v.applyMatrix4(inverse)
          p.setXYZ(i, v.x, v.y, v.z)
        }
      }
      geo.computeBoundingSphere()
      m.geometry = geo
    })
  }

  // Grano, sillerÃƒÂ­a, nieve acumulada y contraluz de luna.
  const done = new Set()
  scene.traverse(m => {
    for (let o = m; o; o = o.parent) if (o === host) return
    const mat = m.material
    if (!m.isMesh || !mat?.isMeshStandardMaterial || done.has(mat) || mat.transparent) return
    if (mat.emissive.getHex() && mat.emissiveIntensity > .3) return
    done.add(mat)
    mat.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vArt;')
        .replace('#include <fog_vertex>', `#include <fog_vertex>
          vec4 art = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            art = instanceMatrix * art;
          #endif
          vArt = (modelMatrix * art).xyz;`)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vArt;
          float artHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
          float artNoise(vec3 p) {
            vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(mix(artHash(i), artHash(i + vec3(1,0,0)), f.x), mix(artHash(i + vec3(0,1,0)), artHash(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(artHash(i + vec3(0,0,1)), artHash(i + vec3(1,0,1)), f.x), mix(artHash(i + vec3(0,1,1)), artHash(i + vec3(1,1,1)), f.x), f.y), f.z);
          }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 wn = inverseTransformDirection(normal, viewMatrix);
          float coarse = artNoise(vArt * 1.3), fine = artNoise(vArt * 9.0);
          diffuseColor.rgb *= 0.62 + coarse * 0.62 + (fine - 0.5) * 0.35;
          if (abs(wn.y) < 0.4 && vArt.y > 0.1) {
            float row = vArt.y * 2.6 + artNoise(vArt * 0.8) * 0.5;
            float along = (vArt.x + vArt.z) * 1.5 + mod(floor(row), 2.0) * 0.5;
            float joint = max(step(fract(row), 0.09), step(fract(along), 0.045));
            diffuseColor.rgb *= 1.0 - joint * 0.45;
          }
          float snow = smoothstep(0.42, 0.72, wn.y + (artNoise(vArt * 3.2) - 0.5) * 0.55);
          if (vArt.y < 0.05) snow = smoothstep(0.52, 0.72, artNoise(vArt * 0.55) * 0.8 + fine * 0.2);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.54, 0.72) + fine * 0.08, snow * 0.85);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float rim = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
          totalEmissiveRadiance += vec3(0.05, 0.085, 0.18) * rim;`)
    }
    mat.customProgramCacheKey = () => 'burton-craft'
    mat.needsUpdate = true
  })

// ---------- Juguetes gÃƒÂ³ticos de Navidad ----------
  const toyDisplay = new THREE.Group()
  toyDisplay.name = 'Victorian Nightmare Toy Collection'
  toyDisplay.position.set(0, -0.43, 4.35)
  scene.add(toyDisplay)

  const toyMat = (color, roughness = .85) =>
    new THREE.MeshStandardMaterial({ color, roughness })

  const toyBone = toyMat('#eee2cb')
  const toyBlack = toyMat('#171722')
  const toyDark = toyMat('#292333')
  const toyRed = toyMat('#a5263d')
  const toyBlue = toyMat('#536f91')
  const toyTeal = toyMat('#427c78')
  const toyGreen = toyMat('#82915c')
  const toyGold = toyMat('#c49a51', .45)
  const toySkin = toyMat('#dfcdbb')
  const toyWhite = toyMat('#f5eee4')
  const toyGlow = new THREE.MeshBasicMaterial({ color: '#ff593b' })

  function toyPart(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(sx, sy, sz)
    mesh.castShadow = false
    mesh.receiveShadow = false
    parent.add(mesh)
    return mesh
  }

  function toyLine(parent, points, material, radius = .012) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(p => new THREE.Vector3(...p))
    )
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, radius, 6, false),
      material
    )
    mesh.castShadow = false
    parent.add(mesh)
    return mesh
  }

  function toyGroup(x, z, scale = .8) {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.scale.setScalar(scale)
    toyDisplay.add(g)
    return g
  }

  function toyEyes(parent, material, y, z, spacing = .075, size = .045) {
    for (const side of [-1, 1]) {
      toyPart(parent, new THREE.SphereGeometry(size, 10, 8),
        material, side * spacing, y, z, 1, 1.2, .5)
    }
  }

  // JACK: pequeÃƒÂ±o esqueleto con pajarita de murciÃƒÂ©lago.
  {
    const g = toyGroup(-1.35, 0, .85)

    toyPart(g, new THREE.ConeGeometry(.19, .48, 9), toyBlack, 0, .31, 0)
    toyPart(g, new THREE.SphereGeometry(.19, 20, 16), toyBone, 0, .72, .015, 1, 1.08, .85)

    toyEyes(g, toyBlack, .76, .17, .075, .052)

    toyLine(g, [
      [-.12, .65, .175], [-.07, .60, .18],
      [0, .59, .19], [.07, .60, .18], [.12, .65, .175]
    ], toyBlack, .009)

    for (let i = -3; i <= 3; i++) {
      toyPart(g, new THREE.SphereGeometry(.012, 8, 6),
        toyBlack, i * .027, .61 + Math.abs(i) * .008, .19)
    }

    toyPart(g, new THREE.SphereGeometry(.075, 12, 8),
      toyBlack, -.09, .48, .12, 1.5, .65, .5)
    toyPart(g, new THREE.SphereGeometry(.075, 12, 8),
      toyBlack, .09, .48, .12, 1.5, .65, .5)

    for (const side of [-1, 1]) {
      toyLine(g, [[side * .13, .39, 0], [side * .27, .23, .02]], toyBone, .025)
    }

    toyPart(g, new THREE.BoxGeometry(.25, .035, .12), toyBlack, 0, .91, 0)
    toyPart(g, new THREE.CylinderGeometry(.065, .085, .2, 12), toyBlack, 0, 1.015, 0)
  }

  // SALLY: muÃƒÂ±eca de trapo con vestido de retales.
  {
    const g = toyGroup(-.78, .12, .78)

    toyPart(g, new THREE.ConeGeometry(.27, .62, 9), toyRed, 0, .34, 0)
    toyPart(g, new THREE.SphereGeometry(.17, 16, 12), toySkin, 0, .78, .015)
    toyPart(g, new THREE.SphereGeometry(.19, 14, 10), toyTeal, 0, .88, -.045, 1.1, .6, .9)

    toyEyes(g, toyBlack, .79, .16, .055, .025)

    const patches = [
      [-.1, .25, toyBlue], [0, .39, toyGold],
      [.11, .23, toyTeal], [.08, .43, toyRed]
    ]

    for (const [x, y, material] of patches) {
      toyPart(g, new THREE.BoxGeometry(.105, .13, .025),
        material, x, y, .19)
    }

    toyLine(g, [[-.13, .7, .14], [-.08, .66, .16], [0, .68, .17],
      [.08, .66, .16], [.13, .7, .14]], toyRed, .009)
  }

  // ZERO: perrito fantasma flotante con nariz luminosa.
  {
    const g = toyGroup(-.18, -.08, .72)

    toyPart(g, new THREE.SphereGeometry(.19, 16, 12),
      toyWhite, 0, .43, 0, 1.35, .72, .8)

    toyPart(g, new THREE.SphereGeometry(.15, 16, 12),
      toyWhite, .17, .56, .12, 1, .95, .9)

    toyPart(g, new THREE.ConeGeometry(.075, .28, 8),
      toyWhite, .08, .76, .08, .75, 1, .8).rotation.z = -.45

    toyPart(g, new THREE.ConeGeometry(.075, .28, 8),
      toyWhite, .27, .76, .08, .75, 1, .8).rotation.z = .45

    toyPart(g, new THREE.SphereGeometry(.035, 10, 8),
      toyBlack, .21, .59, .25)

    toyPart(g, new THREE.SphereGeometry(.045, 12, 8),
      toyGlow, .31, .52, .26)

    toyLine(g, [[-.15, .38, 0], [-.28, .5, -.04], [-.35, .67, -.02]],
      toyWhite, .025)
  }

  // OOGIE: muÃƒÂ±eco de saco con costuras.
  {
    const g = toyGroup(.42, .05, .78)

    toyPart(g, new THREE.SphereGeometry(.25, 16, 12),
      toyGreen, 0, .42, 0, .9, 1.35, .8)

    toyPart(g, new THREE.SphereGeometry(.17, 14, 10),
      toyGreen, 0, .75, 0, 1, .75, .85)

    toyEyes(g, toyBlack, .76, .14, .065, .04)

    toyLine(g, [[-.12, .59, .16], [-.06, .55, .17],
      [0, .57, .18], [.06, .55, .17], [.12, .59, .16]],
      toyBlack, .014)

    for (let i = 0; i < 6; i++) {
      toyPart(g, new THREE.BoxGeometry(.025, .012, .012),
        toyBone, -.13 + i * .052, .32 + Math.sin(i) * .12, .18)
    }

    toyLine(g, [[-.12, .9, 0], [-.2, 1, 0], [0, 1.05, 0], [.2, 1, 0], [.12, .9, 0]],
      toyGreen, .035)
  }

  // VICTOR: pequeÃƒÂ±o muÃƒÂ±eco de traje oscuro.
  {
    const g = toyGroup(.99, .1, .72)

    toyPart(g, new THREE.ConeGeometry(.19, .48, 8), toyDark, 0, .32, 0)
    toyPart(g, new THREE.SphereGeometry(.145, 16, 12), toySkin, 0, .69, .02)
    toyPart(g, new THREE.SphereGeometry(.15, 12, 8), toyDark, 0, .79, -.025, 1, .55, 1)

    toyEyes(g, toyBlack, .7, .15, .05, .018)
    toyPart(g, new THREE.SphereGeometry(.035, 10, 8), toyRed, 0, .51, .16)

    toyLine(g, [[-.12, .39, 0], [-.19, .2, 0]], toyDark, .025)
    toyLine(g, [[.12, .39, 0], [.19, .2, 0]], toyDark, .025)
  }

  // EMILY: pequeÃƒÂ±a novia cadÃƒÂ¡ver con vestido azul.
  {
    const g = toyGroup(1.55, -.04, .78)

    toyPart(g, new THREE.ConeGeometry(.28, .62, 10), toyBlue, 0, .33, 0)
    toyPart(g, new THREE.SphereGeometry(.16, 16, 12), toyBone, 0, .78, .02)
    toyPart(g, new THREE.SphereGeometry(.19, 14, 10), toyBlue, 0, .88, -.04, 1.1, .6, .9)

    toyEyes(g, toyBlack, .79, .16, .055, .025)

    toyLine(g, [[-.13, .68, .14], [-.08, .64, .16],
      [0, .65, .17], [.08, .64, .16], [.13, .68, .14]],
      toyBlack, .009)

    toyPart(g, new THREE.SphereGeometry(.055, 10, 8),
      toyRed, .13, .94, .08)

    toyPart(g, new THREE.BoxGeometry(.12, .025, .025),
      toyGold, 0, .47, .16)
  }
}

// ---------- El caballero esqueleto (diseÃƒÂ±o propio), dentro de la escena 3D ----------
export function createMidnightHost() {
  const root = new THREE.Group()
  root.name = 'The Midnight Messenger'
  const lerp = THREE.MathUtils.lerp, V = (a) => new THREE.Vector3(...a)

  function painted(base, draw) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = base; g.fillRect(0, 0, 256, 256)
    draw(g)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }
  const speckle = (g, n, color, size) => { for (let i = 0; i < n; i++) { g.fillStyle = color; g.globalAlpha = Math.random() * .22; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * size, 1 + Math.random() * size) } g.globalAlpha = 1 }
  const boneMap = painted('#e9dec6', g => {
    speckle(g, 1400, '#8a6f4a', 4); speckle(g, 500, '#fff8e8', 6)
    g.strokeStyle = 'rgba(74,52,34,.5)'
    for (let i = 0; i < 16; i++) { // grietas
      let x = Math.random() * 256, y = Math.random() * 256
      g.lineWidth = .5 + Math.random(); g.beginPath(); g.moveTo(x, y)
      for (let k = 0; k < 6; k++) g.lineTo(x += Math.random() * 16 - 8, y += Math.random() * 12)
      g.stroke()
    }
  })
  const weave = painted('#c8c8c8', g => {
    for (let i = 0; i < 256; i += 3) { g.fillStyle = `rgba(0,0,0,${.1 + Math.random() * .2})`; g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1) }
    speckle(g, 900, '#000', 8)
  })
  weave.repeat.set(3, 3)

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...extra })
  const cloth = (color, sheen) => new THREE.MeshPhysicalMaterial({ color, map: weave, bumpMap: weave, bumpScale: 1.5, roughness: .92, sheen: 1, sheenColor: new THREE.Color(sheen), sheenRoughness: .45, side: THREE.DoubleSide })
  const bone = std('#ffffff', { map: boneMap, bumpMap: boneMap, bumpScale: 2, roughness: .6 })
  const coat = cloth('#66162c', '#ff7f8f'), vestMat = cloth('#1d4a39', '#7fd0a0'), black = cloth('#1b1a26', '#6f78b0')
  const red = cloth('#a3142a', '#ff9a9a'), snowy = std('#f2eee6', { roughness: .95, emissive: '#262c3c' })
  const dark = std('#0d080a', { roughness: 1 }), gold = std('#d0a24e', { metalness: .85, roughness: .28 })
  const paper = std('#f3e7cf', { emissive: '#3a3020' }), glow = new THREE.MeshBasicMaterial({ color: '#ffc765' })

  function add(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = true
    parent.add(m)
    return m
  }
  const group = (parent, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
  const ball = (parent, r, mat, x, y, z) => add(parent, new THREE.SphereGeometry(r, 20, 16), mat, x, y, z)
  // Tubo cuyo grosor cambia a lo largo: da aspecto modelado a mano.
  function horn(parent, pts, from, to, mat) {
    const curve = new THREE.CatmullRomCurve3(pts.map(V)), seg = 36, sides = 10
    const geo = new THREE.TubeGeometry(curve, seg, 1, sides, false)
    const p = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3()
    for (let i = 0; i <= seg; i++) {
      curve.getPointAt(i / seg, c)
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j
        v.fromBufferAttribute(p, k).sub(c).multiplyScalar(lerp(from, to, i / seg)).add(c)
        p.setXYZ(k, v.x, v.y, v.z)
      }
    }
    const m = add(parent, geo, mat)
    ball(parent, from, mat, ...pts[0]); ball(parent, to, mat, ...pts.at(-1))
    return m
  }
  const lathe = (parent, profile, mat, folds = 0, depth = 0, x = 0, y = 0) => {
    const geo = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 48)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.sin(a * folds) * depth * (1 - (p.getY(i) - profile[0][1]) / (profile.at(-1)[1] - profile[0][1]))
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k)
    }
    geo.computeVertexNormals()
    return add(parent, geo, mat, x, y)
  }

  const man = group(root, 0, 0)
  const body = group(man, 0, 0)

  // ---- Piernas articuladas ----
  function leg(d) {
    const hip = group(body, d * .3, 2.55)
    horn(hip, [[0, 0, 0], [d * .02, -.6, .02], [0, -1.2, 0]], .17, .11, black)
    const knee = group(hip, 0, -1.2)
    ball(knee, .13, black, 0, 0, 0)
    horn(knee, [[0, 0, 0], [0, -.6, -.02], [0, -1.18, 0]], .1, .075, snowy)
    for (let i = 0; i < 5; i++) add(knee, new THREE.TorusGeometry(.092 - i * .004, .03, 8, 20), red, 0, -.2 - i * .21, -.01).rotation.x = Math.PI / 2
    const ankle = group(knee, 0, -1.18)
    horn(ankle, [[0, .04, -.16], [0, -.04, .18], [d * .06, -.06, .55], [d * .14, .04, .82], [d * .15, .24, .8], [d * .13, .24, .66]], .17, .025, black)
    add(ankle, new THREE.TorusGeometry(.085, .022, 8, 16), gold, 0, .02, .17)
    return { hip, knee, ankle }
  }
  const legs = [leg(-1), leg(1)]

  // ---- Torso ----
  const torso = group(body, 0, 2.45)
  lathe(torso, [[.34, -.05], [.3, .5], [.46, 1.15], [.52, 1.65], [.2, 1.98]], vestMat).scale.z = .66
  const coatGeo = new THREE.LatheGeometry([[1.02, -1.15], [.74, -.55], [.45, .25], [.43, .6], [.6, 1.25], [.72, 1.7], [.55, 1.9], [.25, 2.02]].map(p => new THREE.Vector2(...p)), 72, .5, Math.PI * 2 - 1)
  const cp = coatGeo.attributes.position
  for (let i = 0; i < cp.count; i++) {
    let x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i)
    const a = Math.atan2(x, z), low = THREE.MathUtils.clamp((.5 - y) / 1.6, 0, 1)
    const k = 1 + Math.sin(a * 13) * .11 * low
    if (y < -1) y -= Math.abs(Math.sin(a * 4)) * .42
    cp.setXYZ(i, x * k, y, z * k * .72)
  }
  coatGeo.computeVertexNormals()
  add(torso, coatGeo, coat)
  for (const d of [-1, 1]) {
    const lapel = new THREE.Shape()
    lapel.moveTo(0, 0); lapel.lineTo(d * .34, .5); lapel.lineTo(d * .2, .58); lapel.lineTo(d * .36, .84); lapel.lineTo(d * .02, .74); lapel.closePath()
    add(torso, new THREE.ExtrudeGeometry(lapel, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02 }), black, d * .12, 1.05, .42).rotation.y = d * .25
    horn(torso, [[d * .2, 1.85, .34], [d * .3, 1.3, .48], [d * .17, .65, .34], [d * .38, -.2, .44], [d * .5, -.85, .56]], .028, .018, gold)
    horn(torso, [[d * .34, 1.82, .14], [d * .62, 2.25, .06], [d * .78, 2.38, .08], [d * .72, 2.22, .1]], .13, .015, coat) // cuello alto
    horn(torso, [[d * .45, -.75, -.2], [d * .9, -1.15, -.1], [d * 1.35, -1.12, 0], [d * 1.5, -.82, .03], [d * 1.3, -.66, .03], [d * 1.18, -.82, .03]], .17, .018, coat) // faldones
    for (let i = 0; i < 3; i++) ball(torso, .055, gold, d * .31, .98 - i * .25, .44 - i * .04)
  }
  for (let i = 0; i < 4; i++) ball(torso, .045, gold, 0, 1.2 - i * .27, .38 - i * .025)

  // ---- Bufanda con caÃƒÂ­da ----
  add(torso, new THREE.TorusGeometry(.27, .13, 14, 36), vestMat, 0, 2.08, 0).rotation.x = Math.PI / 2
  add(torso, new THREE.TorusGeometry(.3, .08, 12, 36), red, 0, 2.0, 0).rotation.set(Math.PI / 2 + .15, 0, 0)
  const scarf = []
  let link = group(torso, .2, 2.02, .42)
  for (let i = 0; i < 8; i++) {
    add(link, new THREE.BoxGeometry(.24 + i * .008, .19, .06), i % 2 ? red : vestMat, 0, -.09, 0)
    scarf.push(link)
    link = group(link, 0, -.18)
  }
  for (let i = -2; i <= 2; i++) horn(link, [[i * .05, 0, 0], [i * .06, -.17, 0]], .016, .006, snowy)

  // ---- Cabeza esculpida ----
  ;[0, 1, 2].forEach(i => ball(torso, .085, bone, 0, 2.14 + i * .11, -.02))
  const head = group(torso, 0, 2.33)
  const skull = new THREE.SphereGeometry(.62, 96, 72)
  const sp = skull.attributes.position, v = new THREE.Vector3()
  const dent = (x, y, z, cx, cy, r) => z > 0 ? Math.max(0, 1 - Math.hypot(x - cx, y - cy) / r) : 0
  for (let i = 0; i < sp.count; i++) {
    v.fromBufferAttribute(sp, i)
    const { x, y } = v
    if (y < 0) { v.x *= 1 + y * .42; v.z *= 1 + y * .12 }
    for (const d of [-1, 1]) {
      const hole = dent(x, y, v.z, d * .22, .02, .22)
      v.z -= Math.min(1, hole * 2.4) * .2
      v.z += dent(x, y, v.z, d * .36, -.24, .2) * .09   // pÃƒÂ³mulo
      v.z += dent(x, y, v.z, d * .2, .25, .2) * .07     // ceja
    }
    v.z -= Math.min(1, dent(x, y, v.z, 0, -.21, .09) * 2) * .12 // nariz
    sp.setXYZ(i, v.x, v.y, v.z)
  }
  // Sombra pintada en las cavidades.
  const shade = []
  for (let i = 0; i < sp.count; i++) {
    v.fromBufferAttribute(sp, i)
    let k = 1
    if (v.z > 0) {
      for (const d of [-1, 1]) k = Math.min(k, THREE.MathUtils.smoothstep(Math.hypot(v.x - d * .22, v.y - .02), .1, .2))
      k = Math.min(k, THREE.MathUtils.smoothstep(Math.hypot(v.x * 1.5, v.y + .21), .04, .11))
    }
    k = .04 + k * .96
    shade.push(k, k * .95, k * .93)
  }
  skull.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3))
  skull.computeVertexNormals()
  const skullMat = bone.clone(); skullMat.vertexColors = true
  add(head, skull, skullMat, 0, .55, 0).scale.set(1, 1.08, .94)
  const eyes = [-1, 1].map(d => ball(head, .048, glow, d * .2, .57, .43))
  const brows = [-1, 1].map(d => { const g = group(head, d * .22, .84, .56); horn(g, [[-.17, -.02, -.04], [0, .05, .02], [.17, -.02, -.04]], .038, .026, bone); return g })
  horn(head, [[-.33, .2, .4], [-.18, .12, .53], [0, .11, .57], [.18, .12, .53], [.33, .2, .4]], .06, .06, bone)
  for (let i = -4; i <= 4; i++) add(head, new THREE.CapsuleGeometry(.022, .07, 3, 8), bone, i * .058, .07 + i * i * .004, .57 - i * i * .009)
  const jaw = group(head, 0, .2, .05)
  horn(jaw, [[-.4, .08, .14], [-.3, -.22, .38], [-.12, -.31, .5]], .065, .085, bone)
  horn(jaw, [[-.12, -.31, .5], [0, -.34, .53], [.12, -.31, .5]], .09, .09, bone)
  horn(jaw, [[.12, -.31, .5], [.3, -.22, .38], [.4, .08, .14]], .085, .065, bone)
  for (let i = -3; i <= 3; i++) add(jaw, new THREE.CapsuleGeometry(.02, .06, 3, 8), bone, i * .055, -.21 + i * i * .006, .54 - i * i * .008)
  const moustache = [-1, 1].map(d => {
    const g = group(head, d * .04, .24, .6)
    horn(g, [[0, 0, 0], [d * .2, -.09, .03], [d * .46, -.07, -.07], [d * .62, .09, -.18], [d * .54, .22, -.16], [d * .44, .14, -.12]], .075, .01, snowy)
    return g
  })
  add(head, new THREE.TorusGeometry(.19, .016, 8, 40), gold, .22, .57, .6)
  horn(head, [[.41, .55, .58], [.56, .1, .42], [.4, -.35, .34]], .007, .007, gold)

  // ---- Chistera torcida ----
  const hat = group(head, -.04, 1.13, -.08)
  hat.rotation.x = -.2
  lathe(hat, [[.001, -.02], [.6, -.04], [.82, .04], [.84, .09], [.6, .05], [.46, .06]], black)
  let tip = group(hat, 0, .04, 0)
  const hatBones = []
  ;[[.45, .42], [.42, .39], [.39, .35], [.35, .3], [.3, .22]].forEach(([low, top], i) => {
    add(tip, new THREE.CylinderGeometry(top, low, .34, 40), black, 0, .16, 0)
    if (i === 0) add(tip, new THREE.CylinderGeometry(.47, .48, .17, 40), red, 0, .1, 0)
    tip = group(tip, 0, .3, 0)
    tip.rotation.z = -.04 - i * .11
    hatBones.push(tip)
  })
  ball(tip, .22, black, 0, .02, 0)
  const bell = group(tip, -.1, .05, .1)
  horn(bell, [[0, 0, 0], [-.18, -.1, .04], [-.24, -.3, .05]], .012, .012, gold)
  ball(bell, .11, gold, -.24, -.38, .05)
  for (const [x, y] of [[.22, .2], [.33, .12], [.33, .27]]) ball(hat, .065, red, x, y, .43)
  for (const d of [-1, 1]) {
    const leaf = new THREE.Shape()
    for (let i = 0; i <= 12; i++) { const u = i / 12, w = Math.sin(u * Math.PI) * (i % 2 ? .1 : .055); i ? leaf.lineTo(u * .36, w) : leaf.moveTo(0, 0) }
    for (let i = 11; i > 0; i--) { const u = i / 12; leaf.lineTo(u * .36, -Math.sin(u * Math.PI) * (i % 2 ? .1 : .055)) }
    const m = add(hat, new THREE.ExtrudeGeometry(leaf, { depth: .02, bevelEnabled: false }), vestMat, .28, .2, .44)
    m.rotation.z = d > 0 ? .45 : Math.PI - .35
  }

  // ---- Brazos y manos ----
  function arm(d) {
    const s = group(torso, d * .66, 1.72)
    ball(s, .2, coat, 0, 0, 0)
    horn(s, [[0, 0, 0], [d * .02, -.48, -.02], [0, -.95, 0]], .17, .11, coat)
    const e = group(s, 0, -.95)
    horn(e, [[0, 0, 0], [0, -.35, 0], [0, -.62, 0]], .11, .17, coat)
    add(e, new THREE.TorusGeometry(.17, .045, 10, 24), gold, 0, -.62, 0).rotation.x = Math.PI / 2
    horn(e, [[0, -.55, 0], [0, -.95, 0]], .052, .045, bone)
    const h = group(e, 0, -.95)
    ball(h, .085, bone, 0, -.05, 0).scale.set(1.15, 1, .55)
    const fingers = [-1.5, -.5, .5, 1.5, 2.9].map((n, i) => {
      const thumb = i === 4
      const a = group(h, thumb ? -d * .09 : n * .05, thumb ? -.03 : -.11, 0)
      a.rotation.z = thumb ? -d * .9 : n * .12
      horn(a, [[0, 0, 0], [0, -.19, 0]], .028, .022, bone)
      const b = group(a, 0, -.19)
      horn(b, [[0, 0, 0], [0, -.17, 0]], .022, .009, bone)
      return { a, b }
    })
    return { s, e, h, fingers }
  }
  const left = arm(-1), right = arm(1)

  // ---- Sobre lacrado ----
  const envelope = group(man, 0, 0)
  add(envelope, new THREE.BoxGeometry(1.15, .76, .05), paper)
  for (const d of [-1, 1]) {
    horn(envelope, [[d * .56, .37, .035], [0, -.05, .04]], .01, .01, gold)
    horn(envelope, [[d * .56, -.37, .035], [d * .12, -.02, .035]], .007, .007, gold)
  }
  add(envelope, new THREE.CylinderGeometry(.14, .15, .06, 9), red, 0, -.05, .05).rotation.x = Math.PI / 2
  add(envelope, new THREE.TorusGeometry(.07, .012, 8, 6), gold, 0, -.05, .09)

  // Sombra de contacto y luces propias.
  const blob = painted('#000', g => { const k = g.createRadialGradient(128, 128, 0, 128, 128, 128); k.addColorStop(0, '#fff'); k.addColorStop(1, '#000'); g.fillStyle = k; g.fillRect(0, 0, 256, 256) })
  const floor = add(root, new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ color: '#000', alphaMap: blob, transparent: true, depthWrite: false, opacity: .65 }))
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = false
  const lamp = new THREE.PointLight('#ffd2a0', 30, 9), rimLight = new THREE.PointLight('#7f9dff', 26, 8)
  root.add(lamp, rimLight)

  // ---- AnimaciÃƒÂ³n ----
  const SIZE = .66, GROUND = -.48
  const route = pts => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
  const toFront = route([[3.35, -1.6], [4.1, 1.3], [3.7, 3.8], [2, 5.1], [-.4, 5.2]]) // rodea el ÃƒÂ¡rbol
  const toAside = route([[-.4, 5.2], [-3.6, 5.1], [-6.9, 3.6]])
  const smooth = (a, b, t = clock) => THREE.MathUtils.smoothstep(t, a, b)
  const overshoot = u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2
  // Poses clave: cada una solo cambia lo necesario respecto al reposo.
  const REST = { tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, y: 0, lz: -.28, lx: 0, lez: 0, lex: -.18, rz: .28, rx: 0, rez: 0, rex: -.18, l1: 0, k1: 0, l2: 0, k2: 0, s1: 0, s2: 0, hat: 0, curl: .25 }
  const D = T_DANCE, O = T_OFFER
  const keys = [
    [D - .2, {}],
    [D + .25, { y: -.22, k1: .5, k2: .5, l1: -.25, l2: -.25, hz: -.1 }],                         // anticipa
    [D + .65, { rz: 2.55, rez: .5, hat: .45, lz: -1.15, lez: -.5, hz: .22, s1: -.22, curl: 0 }],  // saluda con la chistera
    [D + 1.15, { rz: 2.35, rez: .9, hat: .55, lz: -1.3, tz: .14, hz: -.18, l2: -.85, k2: 1.2, curl: 0 }],
    [D + 1.55, { y: -.28, k1: .65, k2: .65, l1: -.32, l2: -.32, lz: -.4, rz: .4, ty: -.3 }],
    [D + 2.25, { y: .55, lz: -1.9, rz: 1.9, l1: -.5, k1: .9, hy: .25, curl: 0 }],                 // giro en el aire
    [D + 2.75, { y: -.3, k1: .7, k2: .7, l1: -.35, l2: -.35, lz: -1.2, rz: 1.2 }],
    [D + 3.2, { lz: -1.5, rz: 1.5, lez: -.4, rez: .4, s1: -.2, s2: .2, hz: .2, tz: -.1, curl: 0 }],
    [O - 1.15, { tx: -.12, hx: -.1, rz: 1, lz: -1, l2: .25 }],
    [O - .45, { tx: .72, hx: .2, y: -.14, l1: -.35, k1: .45, l2: .5, k2: .15, rz: .1, rx: -.9, rex: -1.7, lz: -1.45, lx: .35, hz: .1 }], // reverencia
    [O + .15, { tx: .6, hx: .15, y: -.1, l1: -.3, k1: .4, l2: .45, rx: -.85, rex: -1.75, lz: -1.5, lx: .35 }],
    [O + .8, { tx: .06, ty: .28, hy: -.3, hx: .1, rx: -.35, rz: .05, rex: -2.15, rez: -.5, curl: .8 }], // busca en la levita
    [O + 1.55, { ty: -.14, rx: -1.25, rz: .42, rex: -.45, lz: -.75, lez: -.6, hz: -.12, tx: .16, s2: .15, curl: .5 }], // ofrece
    [T_FLY + .5, { rx: -1.15, rz: .45, rex: -.4, lz: -.7, lez: -.6, hz: .14, tx: .12, curl: .1 }],
    [T_LETTER + .3, {}],
    [T_LETTER + 3.4, { rx: -.5, rz: .15, rex: -1.85, hz: .16, hy: .22, l2: -.12, k2: .2, curl: .5 }], // mano al pecho
    [T_FINALE - .5, { rx: -.5, rz: .15, rex: -1.85, hz: .1, hy: .25, curl: .5 }],
    [T_FINALE + 1, { rz: 2.5, rez: .6, hat: .3, curl: 0 }]
  ].map(([t, p]) => ({ t, p: { ...REST, ...p } }))
  function pose() {
    let i = keys.findIndex(k => k.t > clock)
    if (i === 0) return { ...keys[0].p }
    if (i < 0) return { ...keys.at(-1).p }
    const a = keys[i - 1], b = keys[i], u = overshoot((clock - a.t) / (b.t - a.t)), out = {}
    for (const k in REST) out[k] = lerp(a.p[k], b.p[k], u)
    return out
  }

  const hand = new THREE.Vector3(), eye = new THREE.Vector3(), tangent = new THREE.Vector3()
  let begin = null, world = false, view = null
  floor.onBeforeRender = (renderer, scene, camera) => { view = camera }

  function update(time, active = false) {
    if (!world && root.parent) { world = true; enhanceWorld(root.parent, root) }
    if (active && begin === null) begin = time
    clock = begin === null ? 0 : time - begin

    const go = smooth(T_WALK, T_DANCE), side = smooth(T_LETTER + .4, T_LETTER + 3.2)
    const curve = side > 0 ? toAside : toFront, u = side > 0 ? side : go
    const spot = curve.getPointAt(u)
    curve.getTangentAt(Math.min(.999, u), tangent)
    const walk = smooth(T_WALK, T_WALK + .5) * (1 - smooth(T_DANCE - .5, T_DANCE)) + smooth(T_LETTER + .4, T_LETTER + .9) * (1 - smooth(T_LETTER + 2.6, T_LETTER + 3.2))
    const stride = u * curve.getLength() * 2.5 // los pasos avanzan con la distancia: no patina
    const q = pose()
    const readingDance = smooth(T_LETTER + 3.4, T_LETTER + 4.2) * (1 - smooth(T_BYE - 1.5, T_BYE))
    const readingBeat = Math.sin(time * 3.8)
    const danceStep = Math.sin(time * 3.8)
    const danceBounce = Math.abs(Math.sin(time * 3.8))
    const danceAccent = Math.sin(time * 1.9)
    const armLift = (1 - Math.cos(time * 3.1)) * .5
    const armWave = Math.sin(time * 3.1)
    const breath = Math.sin(time * 2.1), sway = Math.sin(time * .9)

    man.scale.setScalar(SIZE)
    man.position.set(spot.x, GROUND, spot.z)
    const heading = Math.atan2(tangent.x, tangent.z)
    const spin = Math.PI * 2 * smooth(D + 1.6, D + 2.75)
    man.rotation.y = lerp(0, heading, walk) + spin + .35 * side * (1 - walk)
    body.position.set(
      sway * .04 * (1 - walk) + readingDance * danceStep * .13,
      q.y + Math.abs(Math.cos(stride)) * .14 * walk + breath * .012 + readingDance * (danceBounce * .19 + .025),
      0
    )

    legs.forEach((leg, i) => {
      const ph = stride + i * Math.PI, d = i ? 1 : -1
      const hipX = lerp(i ? q.l2 : q.l1, Math.sin(ph) * .55, walk)
      const knee = lerp(i ? q.k2 : q.k1, Math.max(0, -Math.cos(ph)) * 1.05, walk)
      const danceLeg = Math.sin(time * 3.2 + i * Math.PI)
      const finalHip = hipX + readingDance * danceLeg * .30
      const finalKnee = knee + readingDance * (0.12 + Math.max(0, danceLeg) * .38)
      leg.hip.rotation.set(
        finalHip,
        0,
        (i ? q.s2 : q.s1) + d * .04 + danceStep * readingDance * .16
      )
      leg.knee.rotation.x = finalKnee
      leg.ankle.rotation.x = -(finalHip + finalKnee) * .8
    })

    torso.rotation.set(
      q.tx + .09 * walk + breath * .012 + readingDance * danceAccent * .09,
      q.ty + Math.sin(stride) * .14 * walk + readingDance * danceStep * .19,
      q.tz + sway * .02 + readingDance * danceStep * .24
    )
    // CABEZA: movimiento teatral coordinado con el baile.
    head.rotation.set(
      q.hx - breath * .015 + readingDance * (danceAccent * .13 + Math.sin(time * 5.2) * .045),
      q.hy + Math.sin(time * .55) * .12 * (1 - walk) - readingDance * danceStep * .17,
      q.hz + Math.cos(stride) * .06 * walk + readingDance * (Math.sin(time * 2.6 + .8) * .20)
    )
    const swing = Math.sin(stride) * .6 * walk

    // COREOGRAFÃA DURANTE LA LECTURA.
    // Alternancia de brazos, apertura lateral y elevaciÃ³n.
    const danceCycle = Math.sin(time * 2.6)
    const oppositeCycle = Math.sin(time * 2.6 + Math.PI * .65)
    const leftRaise = 1.55 + (danceCycle + 1) * .47
    const rightRaise = 1.55 + (oppositeCycle + 1) * .47

    left.s.rotation.set(
      q.lx + swing + readingDance * danceStep * .22,
      0,
      q.lz - readingDance * leftRaise
    )

    left.e.rotation.set(
      q.lex - .3 * walk - readingDance * (.30 + danceBounce * .25),
      0,
      q.lez + readingDance * (.22 + danceCycle * .16)
    )

    right.s.rotation.set(
      q.rx - swing - readingDance * danceStep * .22,
      0,
      q.rz + readingDance * rightRaise
    )

    const waving = Math.max(
      1 - smooth(T_WALK - 1, T_WALK),
      smooth(T_FINALE + .5, T_FINALE + 1.5)
    )

    right.e.rotation.set(
      q.rex - .3 * walk - readingDance * (.30 + danceBounce * .25),
      0,
      q.rez + waving * (Math.sin(time * 6) * .35 + .5)
        + readingDance * (.22 - oppositeCycle * .16)
    )

    if (clock < T_WALK) {
      right.s.rotation.z = lerp(q.rz, 2.2, waving)
      right.e.rotation.x = q.rex
    }
    for (const h of [left, right]) h.fingers.forEach(({ a, b }, i) => {
      const c = q.curl + Math.sin(time * 3 + i * .9) * .08
      a.rotation.x = -c * .7; b.rotation.x = -c
    })

    // CHISTERA: rebote y flexiÃ³n progresiva de sus secciones.
    hat.position.y = 1.1 + q.hat + readingDance * (danceBounce * .17 + .025)
    hat.rotation.z = readingDance * Math.sin(time * 2.6 + 1.1) * .09

    hatBones.forEach((h, i) => {
      const base = -.04 - i * .11
      const sway = Math.sin(time * 2.4 - i * .7) * .025
      const walkMotion = Math.sin(stride - i) * .05 * walk
      const danceMotion = readingDance * Math.sin(time * 2.6 + 1.1 - i * .32) * (.055 + i * .012)
      h.rotation.z = base + sway + walkMotion + danceMotion
    })

    bell.rotation.z = Math.sin(time * 4.2) * .35 + readingDance * Math.sin(time * 5.2) * .22
    const flap = Math.sin(time * 1.7) * .04 + walk * .09 + spinSpeed() + readingDance * danceStep * .13
    scarf.forEach((s, i) => { s.rotation.set(-flap * (i < 3 ? .4 : 1), 0, Math.sin(time * 2.6 - i * .6) * (.035 + walk * .05)) })
    moustache.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * (Math.sin(time * 3.1) * .025 + Math.max(0, q.y) * .3) })
    const talking = clock > O + .9 && clock < T_FLY
    jaw.rotation.x = talking ? Math.abs(Math.sin(time * 9)) * .2 : Math.max(0, breath) * .02
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (.08 - q.tx * .3); b.position.y = .84 + (talking ? .04 : 0) })
    const blink = (time % 3.7) < .13 ? .1 : 1
    eyes.forEach(e => e.scale.set(1, blink, 1))

    floor.position.set(spot.x, GROUND + .06, spot.z)
    floor.scale.setScalar(1 - Math.max(0, q.y) * .5)
    lamp.position.set(spot.x + 1.2, 2.9, spot.z + 2.8)
    rimLight.position.set(spot.x - 1.8, 4.6, spot.z - 1.6)

    // Encuadre: baja la vista mientras actÃƒÂºa para que se vean los pies.
    if (view) {
      const k = smooth(T_WALK + 1, T_DANCE) * (1 - smooth(T_LETTER, T_LETTER + 2.5))
      if (k > 0) view.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .18 * k, innerWidth, innerHeight)
      else if (view.view?.enabled) view.clearViewOffset()
    }

    root.updateMatrixWorld()
    const fly = smooth(T_FLY, T_LETTER)
    man.worldToLocal(right.h.getWorldPosition(hand))
    man.worldToLocal(eye.set(-.8, 4.1, 11)) // hacia la cÃƒÂ¡mara
    envelope.position.set(lerp(hand.x, eye.x, fly), lerp(hand.y - .25, eye.y, fly) + Math.sin(fly * Math.PI) * .7, lerp(hand.z + .2, eye.z, fly))
    envelope.rotation.set(0, fly * Math.PI * 2, (1 - fly) * -.15 + Math.sin(fly * Math.PI) * .4)
    envelope.scale.setScalar(.8 + fly * .4)
    envelope.visible = clock > O + .95 && clock < T_LETTER
  }
  function spinSpeed() { const u = smooth(D + 1.6, D + 2.75); return u * (1 - u) * 3 }
  update(0)
  return { group: root, update }
}

// ---------- MÃƒÂºsica original: vals dramÃƒÂ¡tico de Nochebuena en do menor ----------
let master, ctx, out, effectsBus, choir, strings, noise, level = 0, step = 0, next = 0, waltz = true
const beat = 0.36
const hz = m => 440 * 2 ** ((m - 69) / 12)
const melody = [ // 16 compases de 3 tiempos; 0 = silencio
  67,72,75, 74,0,71, 72,75,79, 78,0,0, 80,79,77, 75,72,68, 71,74,77, 79,0,0,
  84,0,83, 82,0,79, 80,84,87, 86,0,83, 85,82,77, 84,79,75, 77,74,71, 72,0,0 ]
const chords = [
  [36,60,63,67],[43,59,62,67],[36,60,63,67],[42,57,60,63],[41,56,60,65],[44,56,60,63],[43,59,62,65],[43,59,62,67],
  [36,60,63,67],[39,58,63,67],[44,56,60,63],[43,59,62,65],[37,56,61,65],[36,60,63,67],[43,59,62,65],[36,60,63,67] ]

function tone(midi, at, dur, vol, type, attack, dest, detune = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type
  o.frequency.value = hz(midi)
  o.detune.value = detune
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(vol, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(dest)
  o.start(at)
  o.stop(at + dur + 0.05)
}
function hit(at, vol, freq, q, dur) { // cascabeles y golpes, a partir de ruido
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = noise
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q
  g.gain.setValueAtTime(vol, at)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  s.connect(f).connect(g).connect(effectsBus)
  s.start(at); s.stop(at + dur + 0.05)
}
const bell = (midi, at, vol) => { for (const [k, v, d] of [[0, 1, 4], [12.1, .5, 2.6], [19, .35, 1.8], [28.3, .2, 1]]) tone(midi + k, at, d, vol * v, 'sine', 0.008, effectsBus) }
function timpani(midi, at, vol) {
  tone(midi, at, 0.9, vol, 'sine', 0.008, effectsBus)
  hit(at, vol * 0.8, 180, 1, 0.25)
}

function schedule() {
  if (!ctx || !waltz) return
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05
  while (next < ctx.currentTime + 1.5) {
    const i = step % melody.length, n = melody[i], bar = Math.floor(i / 3), c = chords[bar], first = i % 3 === 0
    if (n) {
      tone(n, next, 1.1, 0.16, 'sine', 0.005, out) // celesta
      tone(n + 12, next, 0.5, 0.045, 'sine', 0.004, out)
      if (level > 1) for (const d of [-9, 9]) tone(n - 12, next, beat * 1.4, 0.05, 'sawtooth', 0.07, strings, d) // violines
    }
    if (first) {
      tone(c[0], next, 0.8, 0.3, 'triangle', 0.01, out)
      for (const m of c.slice(1)) tone(m, next, beat * 3.4, 0.05, 'sawtooth', 0.35, choir, (m % 3 - 1) * 8)
      if (level > 0) timpani(c[0], next, 0.28)
      if (level > 1) for (const d of [-12, 12]) tone(c[0] + 12, next, beat * 2.6, 0.09, 'sawtooth', 0.12, strings, d) // metales
      if (bar % 4 === 0) bell(c[1], next, 0.07)
    } else for (const m of c.slice(1)) tone(m, next, 0.2, 0.05, 'triangle', 0.006, out)
    hit(next, first ? 0.16 : 0.07, 7500, 5, 0.12)
    next += beat
    step++
  }
}

function startMusic() { // debe llamarse dentro del toque del usuario
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  if (navigator.audioSession) navigator.audioSession.type = 'playback' // iPhone en silencio
  ctx = new AC()
  ctx.resume()
  const comp = ctx.createDynamicsCompressor()
  master = ctx.createGain()
  comp.connect(master).connect(ctx.destination)
  out = ctx.createGain()
  out.gain.value = 0.85
  out.connect(comp)
  effectsBus = ctx.createGain()
  effectsBus.gain.value = 0.85
  effectsBus.connect(comp)
  const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  }
  const verb = ctx.createConvolver(), wet = ctx.createGain()
  verb.buffer = ir
  wet.gain.value = 0.35
  out.connect(verb).connect(wet).connect(comp)
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  choir = ctx.createBiquadFilter(); choir.type = 'bandpass'; choir.frequency.value = 750; choir.Q.value = 1.1; choir.connect(out)
  strings = ctx.createBiquadFilter(); strings.frequency.value = 1900; strings.connect(out)
  setInterval(schedule, 25)
  bell(48, ctx.currentTime + 0.05, 0.16)
}

function midnight() { // campanadas integradas en el vals
  if (!ctx) return

  // La melodÃ­a continÃºa sin interrupciones.
  waltz = true

  const t = ctx.currentTime + 0.15

  // El vals deja espacio a las campanadas y recupera su presencia.
  out.gain.cancelScheduledValues(t)
  out.gain.setValueAtTime(0.85, t)
  out.gain.linearRampToValueAtTime(0.10, t + 1.1)
  out.gain.setValueAtTime(0.10, t + 5.8)
  out.gain.linearRampToValueAtTime(0.85, t + 8)

  for (let i = 0; i < 12; i++) {
    const intensity = 0.105 + Math.min(i, 6) * 0.006
    bell(55, t + i * 0.45, intensity)
  }

  const end = t + 5.6
  timpani(36, end, 0.42)

  for (const m of [36, 48, 55, 60, 64, 67, 72]) {
    for (const d of [-8, 8]) {
      tone(m, end, 7, 0.035, 'sawtooth', 0.8, strings, d)
    }
  }

  ;[72, 76, 79, 84, 88, 91, 96].forEach((m, i) => {
    bell(m, end + i * 0.16, 0.06)
  })
}
// ---------- Final: miles de chispas forman el reloj y los mensajes ----------
function createFinale(canvas) {
  const W = canvas.clientWidth
  const H = canvas.clientHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)

  const g = canvas.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const u = Math.min(W, H)
  const count = W < 900 ? 500 : 800

  const palette = [
    '#e9dec6',
    '#d4c3a2',
    '#b99a69',
    '#f5ead5',
    '#9ca9bd'
  ]

  const parts = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    color: palette[i % palette.length],
    size: .6 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2
  }))

  const off = document.createElement('canvas')
  off.width = W
  off.height = H
  const o = off.getContext('2d', { willReadFrequently: true })

  function target(draw) {
    o.clearRect(0, 0, W, H)
    draw()

    const data = o.getImageData(0, 0, W, H).data
    const pts = []

    for (let y = 0; y < H; y += 3) {
      for (let x = 0; x < W; x += 3) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          pts.push([x, y])
        }
      }
    }

    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.random() * (i + 1) | 0
      ;[pts[i], pts[j]] = [pts[j], pts[i]]
    }

    parts.forEach((p, i) => {
      const point = pts[i % Math.max(1, pts.length)]
      p.tx = point ? point[0] : W / 2
      p.ty = point ? point[1] : H / 2
    })
  }

  // TipografÃƒÂ­a de cuento victoriano.
  function words(lines) {
    target(() => {
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.fillStyle = '#fff0d6'

      lines.forEach(([text, size, y]) => {
        let px = size * H
        o.font = `${px}px Georgia, 'Times New Roman', serif`

        px *= Math.min(1, W * .88 / o.measureText(text).width)
        o.font = `${px}px Georgia, 'Times New Roman', serif`
        o.fillText(text, W / 2, y * H)
      })
    })
  }

  // Reloj victoriano de medianoche.
  function clock(progress, time) {
    const cx = W / 2
    const cy = H / 2
    const r = u * .34
    const reveal = THREE.MathUtils.clamp(progress, 0, 1)

    // PartÃƒÂ­culas que dibujan la esfera.
    parts.forEach((p, i) => {
      const a = i * 2.399963
      const ring = i % 12 === 0 ? .94 : .99
      const d = r * ring

      p.tx = cx + Math.sin(a) * d
      p.ty = cy - Math.cos(a) * d
    })

    g.save()
    g.globalAlpha = reveal

    // Halo exterior.
    const halo = g.createRadialGradient(cx, cy, r * .55, cx, cy, r * 1.35)
    halo.addColorStop(0, 'rgba(190,157,111,.10)')
    halo.addColorStop(.7, 'rgba(112,126,151,.055)')
    halo.addColorStop(1, 'rgba(7,10,20,0)')

    g.fillStyle = halo
    g.beginPath()
    g.arc(cx, cy, r * 1.35, 0, Math.PI * 2)
    g.fill()

    // Esfera envejecida.
    const face = g.createRadialGradient(
      cx - r * .25, cy - r * .3, r * .05,
      cx, cy, r
    )
    face.addColorStop(0, '#ded1b8')
    face.addColorStop(.72, '#9d8b72')
    face.addColorStop(1, '#393744')

    g.fillStyle = face
    g.beginPath()
    g.arc(cx, cy, r * .91, 0, Math.PI * 2)
    g.fill()

    // Aros metÃƒÂ¡licos.
    for (const [radius, color, width] of [
      [1.04, '#65533f', 5],
      [.99, '#c2a474', 2],
      [.91, '#d7c49f', 1],
      [.84, '#71624f', 1]
    ]) {
      g.strokeStyle = color
      g.lineWidth = Math.max(1, u / 600 * width)
      g.beginPath()
      g.arc(cx, cy, r * radius, 0, Math.PI * 2)
      g.stroke()
    }

    // BISSEL EXTERIOR: RELOJERIA VICTORIANA.
    g.save()
    g.globalAlpha = reveal * (0.78 + Math.sin(time * 1.2) * 0.06)

    // Aro exterior envejecido.
    for (const [radius, color, width] of [
      [1.105, '#594a3b', 5],
      [1.125, '#c1a06d', 2],
      [1.15, '#766044', 1],
      [1.19, '#403b3b', 2]
    ]) {
      g.beginPath()
      g.arc(cx, cy, r * radius, 0, Math.PI * 2)
      g.strokeStyle = color
      g.lineWidth = Math.max(1, u / 700 * width)
      g.stroke()
    }

    // Veinticuatro remaches metÃ¡licos.
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12
      const x = cx + Math.sin(a) * r * 1.15
      const y = cy - Math.cos(a) * r * 1.15
      const pulse = 0.8 + Math.sin(time * 2 + i) * 0.2

      g.beginPath()
      g.arc(x, y, Math.max(1.5, u * 0.0035), 0, Math.PI * 2)
      g.fillStyle = '#d6b77f'
      g.shadowColor = '#d6ad70'
      g.shadowBlur = 5 * pulse
      g.fill()
    }

    g.shadowBlur = 0

    // Engranajes exteriores.
    function clockGear(x, y, radius, rotation) {
      g.save()
      g.translate(x, y)
      g.rotate(rotation)

      g.strokeStyle = '#c2a16d'
      g.fillStyle = '#403b3b'
      g.lineWidth = Math.max(1, u * 0.002)

      g.beginPath()
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12
        const rGear = radius * (i % 3 === 0 ? 1 : 0.84)
        const px = Math.cos(a) * rGear
        const py = Math.sin(a) * rGear
        i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)
      }
      g.closePath()
      g.fill()
      g.stroke()

      g.beginPath()
      g.arc(0, 0, radius * 0.58, 0, Math.PI * 2)
      g.stroke()

      g.beginPath()
      g.arc(0, 0, radius * 0.19, 0, Math.PI * 2)
      g.fillStyle = '#d4b77f'
      g.fill()

      g.restore()
    }

    const gearRadius = u * 0.018

    clockGear(
      cx - r * 1.16,
      cy - r * 0.53,
      gearRadius,
      time * 0.12
    )

    clockGear(
      cx + r * 1.16,
      cy - r * 0.53,
      gearRadius,
      -time * 0.12
    )

    clockGear(
      cx - r * 1.16,
      cy + r * 0.53,
      gearRadius * 0.8,
      -time * 0.1
    )

    clockGear(
      cx + r * 1.16,
      cy + r * 0.53,
      gearRadius * 0.8,
      time * 0.1
    )

    // Filigranas curvas en los cuatro extremos.
    g.strokeStyle = '#b99b6d'
    g.lineWidth = Math.max(1, u * 0.0015)

    for (const side of [-1, 1]) {
      for (const vertical of [-1, 1]) {
        const x = cx + side * r * 0.93
        const y = cy + vertical * r * 0.93

        g.beginPath()
        g.moveTo(x, y)
        g.bezierCurveTo(
          x + side * r * 0.12,
          y - vertical * r * 0.02,
          x + side * r * 0.12,
          y + vertical * r * 0.13,
          x,
          y + vertical * r * 0.17
        )
        g.stroke()

        g.beginPath()
        g.arc(
          x + side * r * 0.08,
          y + vertical * r * 0.08,
          r * 0.025,
          0,
          Math.PI * 2
        )
        g.stroke()
      }
    }

    // Inscripciones binarias diminutas en el metal.
    g.fillStyle = '#b99b6d'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `${Math.max(7, u * 0.012)}px monospace`
    g.fillText('01 Â· 10', cx - r * 0.72, cy - r * 1.105)
    g.fillText('11 Â· 01', cx + r * 0.72, cy - r * 1.105)

    g.restore()
    // Marcas horarias.
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30
      const major = i % 5 === 0
      const inner = r * (major ? .76 : .81)
      const outer = r * .86

      g.strokeStyle = major ? '#443b35' : '#786750'
      g.lineWidth = major ? 2.2 : 1

      g.beginPath()
      g.moveTo(cx + Math.sin(a) * inner, cy - Math.cos(a) * inner)
      g.lineTo(cx + Math.sin(a) * outer, cy - Math.cos(a) * outer)
      g.stroke()
    }

    // NÃƒÂºmeros romanos.
    g.fillStyle = '#342e30'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `${r * .105}px Georgia, serif`

    const roman = ['XII', 'I', 'II', 'III', 'IV', 'V',
      'VI', 'VII', 'VIII', 'IX', 'X', 'XI']

    roman.forEach((number, i) => {
      const a = i * Math.PI / 6
      g.fillText(
        number,
        cx + Math.sin(a) * r * .68,
        cy - Math.cos(a) * r * .68
      )
    })

    // Filigranas interiores.
    g.strokeStyle = '#79634a'
    g.lineWidth = Math.max(1, u / 900 * 2)

    for (const side of [-1, 1]) {
      g.beginPath()
      g.moveTo(cx + side * r * .15, cy + r * .3)
      g.bezierCurveTo(
        cx + side * r * .5, cy + r * .1,
        cx + side * r * .35, cy - r * .2,
        cx + side * r * .12, cy - r * .35
      )
      g.stroke()
    }

    // Agujas ornamentadas.
    const minute = time * .24
    const hour = time * .04

    function hand(angle, length, width, color) {
      g.save()
      g.translate(cx, cy)
      g.rotate(angle)

      g.strokeStyle = color
      g.lineWidth = width
      g.lineCap = 'round'

      g.beginPath()
      g.moveTo(0, r * .1)
      g.lineTo(0, -r * length)
      g.stroke()

      g.fillStyle = color
      g.beginPath()
      g.moveTo(0, -r * (length + .045))
      g.lineTo(-width * 1.8, -r * (length - .04))
      g.lineTo(width * 1.8, -r * (length - .04))
      g.closePath()
      g.fill()

      g.restore()
    }

    hand(hour, .48, 3, '#4b3830')
    hand(minute, .72, 2, '#493b34')

    // Circuitos ornamentales integrados en el mecanismo victoriano.
    g.save()
    g.lineCap = 'round'
    g.lineJoin = 'round'

    const circuitPulse = .65 + Math.sin(time * 2.4) * .2

    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + Math.PI / 12
      const direction = i % 2 === 0 ? 1 : -1

      const polar = (radius, offset = 0) => ({
        x: cx + Math.sin(angle + offset) * r * radius,
        y: cy - Math.cos(angle + offset) * r * radius
      })

      const a = polar(.73)
      const b = polar(.78)
      const c = polar(.78, direction * .045)
      const d = polar(.85, direction * .045)

      g.globalAlpha = reveal * .48
      g.strokeStyle = '#b99b6d'
      g.lineWidth = Math.max(1, u / 900)

      g.beginPath()
      g.moveTo(a.x, a.y)
      g.lineTo(b.x, b.y)
      g.lineTo(c.x, c.y)
      g.lineTo(d.x, d.y)
      g.stroke()

      g.globalAlpha = reveal * circuitPulse
      g.fillStyle = '#e5c994'
      g.shadowColor = '#d6ad70'
      g.shadowBlur = 5

      g.beginPath()
      g.arc(d.x, d.y, Math.max(1.3, u * .0025), 0, Math.PI * 2)
      g.fill()

      g.shadowBlur = 0
    }

    g.restore()

    // Centro del reloj.
    g.fillStyle = '#c4a16d'
    g.beginPath()
    g.arc(cx, cy, r * .045, 0, Math.PI * 2)
    g.fill()

    g.strokeStyle = '#ead8b4'
    g.lineWidth = 1
    g.beginPath()
    g.arc(cx, cy, r * .075, 0, Math.PI * 2)
    g.stroke()

    // PequeÃƒÂ±a luna en la parte superior.
    g.fillStyle = '#e6d5b5'
    g.beginPath()
    g.arc(cx, cy - r * .48, r * .045, 0, Math.PI * 2)
    g.fill()

    // Inscripciones de cÃƒÂ³digo grabadas en el metal.
    g.save()
    g.globalAlpha = reveal * .82
    g.fillStyle = '#594638'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `bold ${r * .075}px Georgia, serif`
    g.fillText('{ }', cx - r * .48, cy + r * .43)
    g.fillText('</>', cx + r * .48, cy + r * .43)

    g.font = `${r * .038}px monospace`
    g.fillStyle = '#725d43'
    g.fillText('01 Â· 10 Â· 11 Â· 01', cx, cy + r * .57)
    g.restore()

    g.restore()
  }

  // ExplosiÃƒÂ³n de polvo mÃƒÂ¡gico.
  function burst() {
    parts.forEach(p => {
      const a = Math.random() * Math.PI * 2
      const speed = 3 + Math.random() * 13
      p.vx = Math.cos(a) * speed
      p.vy = Math.sin(a) * speed
    })
  }

  // Ramas retorcidas, sin morados ni estÃƒÂ©tica Halloween.
  function curlPoints(x, y, angle, length, turn) {
    const pts = [[x, y]]

    for (let i = 1; i <= 90; i++) {
      angle += turn * (.012 + (i / 90) ** 3 * .2)
      const d = length / 90 * (1 - i / 140)

      x += Math.cos(angle) * d
      y += Math.sin(angle) * d
      pts.push([x, y])
    }

    return pts
  }

  const vines = [-1, 1].flatMap(side => {
    const x = side < 0 ? 0 : W
    const up = -Math.PI / 2 - side * .35

    return [
      [up, u * .92, -side, 0],
      [up - side * .75, u * .62, -side, .6],
      [up + side * .2, u * .42, side, 1.2]
    ].map(([a, len, turn, wait]) => ({
      pts: curlPoints(x, H + 4, a, len, turn),
      wait
    }))
  })

  function decorate(time) {
    g.save()
    g.lineCap = 'round'

    vines.forEach(({ pts, wait }, n) => {
      const grown = Math.floor(
        THREE.MathUtils.clamp((time - wait) / 4, 0, 1) * 90
      )

      for (let i = 1; i <= grown; i++) {
        g.lineWidth = 5 * (1 - i / 95)
        g.strokeStyle = '#45534b'
        g.beginPath()
        g.moveTo(...pts[i - 1])
        g.lineTo(...pts[i])
        g.stroke()
      }

      if (grown === 90) {
        const [x, y] = pts[58]
        const radius = u * .022
        const sway = Math.sin(time * 1.6 + n) * 4

        g.strokeStyle = '#aa8757'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + sway, y + radius * 1.6)
        g.stroke()

        g.fillStyle = n % 2 ? '#8b2638' : '#c1a06d'
        g.beginPath()
        g.arc(x + sway, y + radius * 2.5, radius, 0, Math.PI * 2)
        g.fill()

        g.strokeStyle = '#e0cba6'
        g.lineWidth = 1
        g.beginPath()
        g.arc(x + sway, y + radius * 2.5, radius * .55, 0, Math.PI * 2)
        g.stroke()
      }
    })

    // Estrellas irregulares.
    function star(x, y, radius, rotation) {
      g.save()
      g.translate(x, y)
      g.rotate(rotation)
      g.beginPath()

      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4
        const r = i % 2 ? radius * .18 : radius
        const px = Math.cos(a) * r
        const py = Math.sin(a) * r
        i ? g.lineTo(px, py) : g.moveTo(px, py)
      }

      g.closePath()
      g.fillStyle = '#d8c49e'
      g.fill()
      g.restore()
    }

    star(W * .13, H * .24, u * .018, time * .03)
    star(W * .86, H * .2, u * .014, -time * .04)
    star(W * .76, H * .78, u * .011, time * .02)

    // Nieve ambiental.
    for (let i = 0; i < 75; i++) {
      const x = (i * 137.5 + time * (8 + i % 5)) % W
      const y = (i * 83.7 + time * (12 + i % 7)) % H
      const radius = i % 5 === 0 ? 1.8 : .9

      g.fillStyle = 'rgba(235,229,216,.52)'
      g.beginPath()
      g.arc(x, y, radius, 0, Math.PI * 2)
      g.fill()
    }

    g.restore()
  }

  const scenes = [
    [5.8, () => {
      burst()
      words([['2027', .46, .5]])
    }],
    [10.5, () => {
      burst()
      words([
        ['Â¡Feliz', .24, .3],
        ['AÃ±o Nuevo!', .24, .59]
      ])
    }]
  ]

  let done = 0
  let prev = 0

  return function frame(t, clockTime = t) {
    g.globalCompositeOperation = 'source-over'
    g.clearRect(0, 0, W, H)

    // Fondo azul noche.
    const bg = g.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#080d19')
    bg.addColorStop(.55, '#101725')
    bg.addColorStop(1, '#050811')

    g.fillStyle = bg
    g.fillRect(0, 0, W, H)

    // Halo central.
    const halo = g.createRadialGradient(
      W / 2, H / 2, 0,
      W / 2, H / 2, u * .7
    )
    halo.addColorStop(0, 'rgba(130,143,158,.12)')
    halo.addColorStop(1, 'rgba(5,8,17,0)')

    g.fillStyle = halo
    g.fillRect(0, 0, W, H)

    decorate(t)

    if (t < 5.4) {
      clock(Math.min(1, Math.max(0, clockTime / 4.4)), clockTime)
    }

    while (done < scenes.length && t > scenes[done][0]) {
      scenes[done++][1]()
    }

    // Movimiento de las partÃƒÂ­culas.
    g.globalCompositeOperation = 'lighter'

    const steps = Math.min(
      8,
      Math.max(1, Math.round((t - prev) * 60))
    )
    prev = t

    const particleFade = t >= 10.5
      ? THREE.MathUtils.clamp(1 - (t - 10.5) / 0.9, 0, 1)
      : 1

    parts.forEach((p, i) => {
      for (let n = 0; n < steps; n++) {
        p.vx = (p.vx + (p.tx - p.x) * .012) * .88
        p.vy = (p.vy + (p.ty - p.y) * .012) * .88

        p.x += p.vx
        p.y += p.vy
      }

      const pulse = .8 + .2 * Math.sin(t * 2.4 + p.phase)
      const size = p.size * pulse

      g.globalAlpha = particleFade * (.72 + .28 * pulse)
      g.fillStyle = p.color
      g.shadowColor = p.color
      g.shadowBlur = 0

      g.beginPath()
      g.arc(p.x, p.y, size, 0, Math.PI * 2)
      g.fill()
    })

    // FelicitaciÃƒÂ³n tipogrÃƒÂ¡fica victoriana sobre las partÃƒÂ­culas.
    if (t >= 5.8) {
      const finalMessage = t >= 10.5
      const fade = THREE.MathUtils.clamp(
        finalMessage ? (t - 10.5) / .8 : (t - 5.8) / .7,
        0,
        1
      )

      g.save()
      g.globalCompositeOperation = 'source-over'
      g.globalAlpha = fade
      g.textAlign = 'center'
      g.textBaseline = 'middle'

      const lines = finalMessage
        ? [['Â¡Feliz', .21, .40], ['AÃ±o Nuevo!', .21, .59]]
        : [['2027', .23, .50]]

      for (const [label, scale, y] of lines) {
        let fontSize = H * scale
        g.font = `${fontSize}px Georgia, 'Times New Roman', serif`

        const maxWidth = W * .88
        if (g.measureText(label).width > maxWidth) {
          fontSize *= maxWidth / g.measureText(label).width
          g.font = `${fontSize}px Georgia, 'Times New Roman', serif`
        }

        // MARCO GÃ“TICO Y MECANICO DEL AÃ‘O 2027.
        if (label === '2027') {
          g.save()

          const yearWidth = g.measureText(label).width
          const frameWidth = Math.min(W * 0.91, yearWidth + u * 0.19)
          const frameHeight = fontSize * 0.92
          const left = W / 2 - frameWidth / 2
          const right = W / 2 + frameWidth / 2
          const top = H * y - frameHeight / 2
          const bottom = H * y + frameHeight / 2

          g.globalAlpha = fade * 0.82
          g.strokeStyle = '#b99a69'
          g.fillStyle = '#d9bd8c'
          g.lineWidth = Math.max(1, u * 0.0018)
          g.shadowColor = 'rgba(207,169,112,.65)'
          g.shadowBlur = 9

          // LÃ­neas ornamentales laterales.
          for (const side of [-1, 1]) {
            const x = side < 0 ? left : right

            g.beginPath()
            g.moveTo(x, H * y - frameHeight * 0.34)
            g.lineTo(x + side * u * 0.025, H * y - frameHeight * 0.34)
            g.lineTo(x + side * u * 0.045, H * y - frameHeight * 0.19)
            g.lineTo(x + side * u * 0.045, H * y + frameHeight * 0.19)
            g.lineTo(x + side * u * 0.025, H * y + frameHeight * 0.34)
            g.lineTo(x, H * y + frameHeight * 0.34)
            g.stroke()
          }

          // Remates superiores e inferiores.
          for (const vertical of [-1, 1]) {
            const yy = vertical < 0 ? top : bottom

            g.beginPath()
            g.moveTo(W / 2 - frameWidth * 0.31, yy)
            g.quadraticCurveTo(W / 2, yy + vertical * u * 0.018, W / 2 + frameWidth * 0.31, yy)
            g.stroke()
          }

          // Medallones laterales.
          for (const side of [-1, 1]) {
            const x = W / 2 + side * (frameWidth / 2 + u * 0.035)

            g.beginPath()
            g.arc(x, H * y, u * 0.018, 0, Math.PI * 2)
            g.stroke()

            g.beginPath()
            g.arc(x, H * y, u * 0.006, 0, Math.PI * 2)
            g.fill()
          }

          // Estrellas de cuatro puntas.
          for (const side of [-1, 1]) {
            const x = W / 2 + side * frameWidth * 0.39
            const pulse = 0.85 + Math.sin(t * 2.5 + side) * 0.15
            const radius = u * 0.012 * pulse

            g.beginPath()
            g.moveTo(x, H * y - radius)
            g.lineTo(x + radius * 0.3, H * y)
            g.lineTo(x, H * y + radius)
            g.lineTo(x - radius * 0.3, H * y)
            g.closePath()
            g.fill()
          }

          // PequeÃ±os destellos en las esquinas.
          for (const side of [-1, 1]) {
            for (const vertical of [-1, 1]) {
              const x = W / 2 + side * frameWidth * 0.34
              const yy = H * y + vertical * frameHeight * 0.43
              const pulse = 0.7 + Math.sin(t * 3 + side + vertical) * 0.3

              g.globalAlpha = fade * pulse
              g.beginPath()
              g.arc(x, yy, Math.max(1.5, u * 0.003), 0, Math.PI * 2)
              g.fill()
            }
          }

          g.restore()
        }
        g.lineWidth = Math.max(3, fontSize * .075)
        g.strokeStyle = 'rgba(8, 11, 19, .88)'
        g.strokeText(label, W / 2, H * y)

        g.shadowColor = 'rgba(207, 169, 112, .65)'
                g.shadowBlur = 8
        g.fillStyle = '#fff0d2'
        g.fillText(label, W / 2, H * y)
      }

      if (finalMessage) {
        const signatureFade = THREE.MathUtils.clamp((t - 10.8) / 1.1, 0, 1)

        // Circuitos victorianos y pequeÃ±os nodos luminosos.
        g.save()
        g.globalAlpha = fade * 0.72
        g.strokeStyle = '#b99a69'
        g.fillStyle = '#e6c994'
        g.lineWidth = Math.max(1, u * 0.0015)
        g.shadowColor = 'rgba(207,169,112,.55)'
        g.shadowBlur = 8

        for (const side of [-1, 1]) {
          const x = W * (side < 0 ? 0.075 : 0.925)
          const d = side

          g.beginPath()
          g.moveTo(x, H * 0.32)
          g.lineTo(x + d * u * 0.035, H * 0.32)
          g.lineTo(x + d * u * 0.055, H * 0.37)
          g.lineTo(x + d * u * 0.055, H * 0.43)
          g.moveTo(x, H * 0.65)
          g.lineTo(x + d * u * 0.035, H * 0.65)
          g.lineTo(x + d * u * 0.05, H * 0.61)
          g.stroke()

          for (const [nx, ny] of [
            [x + d * u * 0.035, H * 0.32],
            [x + d * u * 0.055, H * 0.43],
            [x + d * u * 0.035, H * 0.65]
          ]) {
            g.beginPath()
            g.arc(nx, ny, Math.max(2, u * 0.0035), 0, Math.PI * 2)
            g.fill()
          }
        }

        // SÃ­mbolos de programaciÃ³n.
        g.shadowBlur = 0
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillStyle = 'rgba(224,195,145,.9)'
        g.font = `bold ${Math.max(12, u * 0.022)}px monospace`
        g.fillText('{ }', W * 0.105, H * 0.49)
        g.fillText('</>', W * 0.895, H * 0.49)
        g.font = `${Math.max(9, u * 0.014)}px monospace`
        g.fillText('0x27', W * 0.105, H * 0.55)
        g.fillText('=>', W * 0.895, H * 0.55)

        // Estrellas de silueta gÃ³tica.
        for (const [x, y, radius, rotation] of [
          [W * 0.19, H * 0.23, u * 0.014, t * 0.025],
          [W * 0.81, H * 0.23, u * 0.012, -t * 0.03],
          [W * 0.17, H * 0.72, u * 0.009, -t * 0.02],
          [W * 0.83, H * 0.72, u * 0.009, t * 0.02]
        ]) {
          g.save()
          g.translate(x, y)
          g.rotate(rotation)
          g.beginPath()
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4
            const r = i % 2 === 0 ? radius : radius * 0.2
            i === 0
              ? g.moveTo(Math.cos(a) * r, Math.sin(a) * r)
              : g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
          }
          g.closePath()
          g.fillStyle = '#d9bd8c'
          g.fill()
          g.restore()
        }

        // Lunas crecientes.
        for (const x of [W * 0.25, W * 0.75]) {
          const y = H * 0.17
          const r = u * 0.017
          g.beginPath()
          g.arc(x, y, r, 0, Math.PI * 2)
          g.arc(x + r * 0.55, y - r * 0.35, r * 0.9, 0, Math.PI * 2, true)
          g.fillStyle = '#d9bd8c'
          g.fill()
        }

        // Acebo navideÃ±o a ambos lados de la firma.
        for (const side of [-1, 1]) {
          const x = W * (side < 0 ? 0.29 : 0.71)
          const y = H * 0.88

          g.save()
          g.translate(x, y)
          g.scale(side, 1)
          g.strokeStyle = '#71866a'
          g.lineWidth = Math.max(1, u * 0.002)
          g.beginPath()
          g.moveTo(0, 0)
          g.quadraticCurveTo(u * 0.025, -u * 0.012, u * 0.05, 0)
          g.stroke()

          for (let i = 0; i < 3; i++) {
            g.beginPath()
            g.ellipse(
              u * (0.014 + i * 0.012),
              i % 2 ? u * 0.008 : -u * 0.008,
              u * 0.012,
              u * 0.005,
              -0.4,
              0,
              Math.PI * 2
            )
            g.fillStyle = '#526d51'
            g.fill()
          }

          g.fillStyle = '#a52e38'
          for (let i = 0; i < 3; i++) {
            g.beginPath()
            g.arc(u * (0.027 + i * 0.008), u * 0.009, u * 0.004, 0, Math.PI * 2)
            g.fill()
          }
          g.restore()
        }

        g.restore()

        // Firma personal, con entrada progresiva.
        if (signatureFade > 0) {
          g.save()
          g.globalAlpha = signatureFade
          g.textAlign = 'center'
          g.textBaseline = 'middle'

          g.shadowColor = 'rgba(207,169,112,.75)'
          g.shadowBlur = 18
          g.fillStyle = '#e6c994'
          g.font = `italic ${Math.max(28, H * 0.065)}px Georgia, serif`
          g.fillText('EvOrv', W / 2, H * 0.755)

          g.shadowBlur = 5
          g.fillStyle = '#e8dcc5'
          g.font = `bold ${Math.max(12, H * 0.022)}px Georgia, serif`
          g.fillText('DISEÃ‘ADO Y CODIFICADO POR EVA', W / 2, H * 0.805)

          g.fillStyle = 'rgba(204,184,147,.88)'
          g.font = `${Math.max(10, H * 0.018)}px monospace`
          g.fillText('01000101 Â· 01110110 Â· 01001111 Â· 01110010 Â· 01110110', W / 2, H * 0.85)

          g.restore()
        }
      }
      g.restore()
    }

    g.globalAlpha = 1
    g.shadowBlur = 0
    g.globalCompositeOperation = 'source-over'
  }
}

// ---------- Carta, final y toque inicial ----------
function direct() {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const stage = document.createElement('div')
  stage.className = 'sh-stage'
  stage.innerHTML = `<div class="sh-shade"></div><div class="sh-wrap"><div class="sh-letter">
    ${holly}<h2>Â¡Feliz AÃ±o Nuevo 2027!</h2>
    <p>Hay noches que parecen sacadas de un cuento y aÃ±os que esperan convertirse en una nueva historia.</p>
    <p>Que 2027 venga cargado de ilusiÃ³n, salud, momentos inolvidables y motivos para sonreÃ­r.</p>
    <p>Que nunca falten la magia, las personas que queremos y esos pequeÃ±os momentos que hacen grande la vida.</p>
    <p class="sh-sign">Con cariÃ±o, Lia, Alberto y Eva.</p>
    <p class="sh-fam">FAMILIA GARCÃA ORVIZ</p></div></div><canvas class="sh-final"></canvas>`
  document.body.append(stage)
  const end = document.createElement('div')
  end.className = 'sh-end'
  stage.append(end)
  const [shade, wrap, letter, final] = ['.sh-shade', '.sh-wrap', '.sh-letter', '.sh-final'].map(s => stage.querySelector(s))
  // La carta se escribe palabra a palabra.
  let delay = .9
  for (const el of letter.querySelectorAll('h2,p')) {
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== 3) continue
      const frag = document.createDocumentFragment()
      for (const word of node.textContent.split(/(\s+)/)) {
        if (!word.trim()) { frag.append(word); continue }
        const i = document.createElement('i')
        i.textContent = word
        i.style.transitionDelay = `${(delay += .11).toFixed(2)}s`
        frag.append(i)
      }
      node.replaceWith(frag)
    }
    delay += .4
  }
  // La carta siempre cabe entera, tambiÃƒÂ©n en un mÃƒÂ³vil en horizontal.
  const fit = () => {
    const k = Math.min(1, (innerHeight - 14) / wrap.offsetHeight)
    wrap.style.transform = `translate(-50%, -50%) scale(${k})`
  }
  addEventListener('resize', fit)
  fit()

  let finale, rang = false, over = false
  const T_END = T_FINALE + 17 // tras Ã‚Â«Ã‚Â¡Feliz AÃƒÂ±o Nuevo!Ã‚Â»
  const ease = (a, b) => THREE.MathUtils.smoothstep(clock, a, b)
  function loop() {
    level = clock > T_DANCE ? 2 : clock > 0 ? 1 : 0
    shade.style.opacity = .8 * ease(T_LETTER - .5, T_LETTER + 1.5) * (1 - ease(T_BYE, T_FINALE))
    if (clock > T_LETTER) letter.classList.add('open')
    if (clock > T_BYE) letter.classList.add('bye')
    // El reloj entra mientras la carta se desvanece.
    if (clock > T_BYE) {
      if (!finale) finale = createFinale(final)

      // Fundido progresivo del lienzo del reloj.
      final.style.opacity = ease(T_BYE, T_FINALE)

      // Las campanadas comienzan en su instante original.
      if (clock > T_FINALE && !rang) {
        rang = true
        midnight()
      }

      // La animaciÃ³n del reloj comienza antes,
      // pero conserva los tiempos originales del mensaje.
      if (!over) {
        finale(clock - T_FINALE, clock - T_BYE)
      }
    }
    if (clock > T_END) { // la pantalla se apaga y la mÃƒÂºsica termina
      const k = Math.min(1, (clock - T_END) / 5)
      end.style.opacity = k
      if (master) master.gain.value = (1 - k) ** 2
      if (k === 1 && !over) { over = true; waltz = false; ctx?.close(); ctx = null }
    }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)

  // Toque inicial: sin ÃƒÂ©l los navegadores no permiten sonido. Se usa tu portada de giro.
  const gate = document.querySelector('#orientation-gate')
  if (!gate) { window.showReady = true; return }
  const title = gate.querySelector('.orientation-gate__title')
  const text = gate.querySelector('.orientation-gate__text')
  const phone = gate.querySelector('.orientation-gate__phone')
  const portrait = () => matchMedia('(pointer: coarse)').matches && !matchMedia('(orientation: landscape)').matches
  function paint() {
    phone.style.display = portrait() ? '' : 'none'
    title.textContent = portrait() ? 'GIRA TU TELÃ‰FONO' : 'TOCA LA PANTALLA'
    text.innerHTML = portrait()
      ? (window.showReady ? 'Coloca tu mÃ³vil en posiciÃ³n horizontal.' : 'Coloca tu mÃ³vil en posiciÃ³n horizontal<br>y toca la pantalla.')
      : 'Sube el volumen.<br>La historia comienza al tocar.'
  }
  paint()
  addEventListener('resize', paint)
  let restarted = false
  const restartIntro = () => { // tu animaciÃƒÂ³n de entrada, desde el principio
    if (restarted || !window.showReady || portrait()) return
    restarted = true
    for (const a of document.getAnimations()) {
      if (a.effect?.target?.closest?.('#intro')) { a.cancel(); a.play() }
    }
  }
  addEventListener('resize', restartIntro)
  gate.addEventListener('click', () => {
    if (window.showReady) return
    window.showReady = true
    startMusic()
    if (matchMedia('(pointer: coarse)').matches) {
      document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {})
    }
    paint()
    restartIntro()
    dispatchEvent(new Event('resize')) // experience.js actualiza la portada
  })
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume() })
}

// Se monta despuÃƒÂ©s de que main.js haya creado la pÃƒÂ¡gina.
window.setTimeout(direct, 0)















