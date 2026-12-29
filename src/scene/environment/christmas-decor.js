// Capa navideña: nieve, abetos, guirnaldas, regalos, muñeco de nieve y trineo. Se anima sola.
import * as THREE from 'three'

export function createChristmasDecor(scene) {
  const root = new THREE.Group()
  scene.add(root)
  let seed = 27
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...extra })
  const snow = std('#e3ebf7', { emissive: '#27334d' })
  const green = std('#1f5a3d', { emissive: '#06180f', flatShading: true })
  const red = std('#b3122a', { emissive: '#3a0309', roughness: .55 })
  const gold = std('#e0b35a', { emissive: '#4a3008', metalness: .55, roughness: .35 })
  const wood = std('#2b1b14')
  const black = std('#0b0b10')

  function mesh(geo, mat, x, y, z, parent = root) {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  const tube = (pts, r, mat, parent = root, seg = 40) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 6), mat, 0, 0, 0, parent)

  function canvasTexture(size, draw) {
    const c = document.createElement('canvas')
    c.width = c.height = size
    draw(c.getContext('2d'))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const halo = canvasTexture(64, g => {
    const k = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.25, 'rgba(255,255,255,.45)'); k.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = k; g.fillRect(0, 0, 64, 64)
  })

  // ---------- Manto de nieve ----------
  const drift = canvasTexture(512, g => {
    for (let i = 0; i < 1100; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 5 + rnd() * 26
      const k = g.createRadialGradient(x, y, 0, x, y, r)
      k.addColorStop(0, `rgba(220,232,250,${.2 + rnd() * .3})`); k.addColorStop(1, 'rgba(220,232,250,0)')
      g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2)
    }
  })
  drift.wrapS = drift.wrapT = THREE.RepeatWrapping
  drift.repeat.set(4, 4)
  const blanket = mesh(new THREE.PlaneGeometry(80, 80), std('#ffffff', { map: drift, transparent: true, depthWrite: false, emissive: '#1b2438' }), 0, -.39, -20)
  blanket.rotation.x = -Math.PI / 2
  blanket.castShadow = false

  // ---------- Luces cálidas ----------
  const bulbs = []
  const colors = ['#ffc766', '#ff5a4d', '#ffe3a1', '#63d68a']
  const bulbGeo = new THREE.SphereGeometry(.09, 8, 6)
  const bulbMats = colors.map(c => new THREE.MeshBasicMaterial({ color: c, fog: false }))
  const haloMats = colors.map(c => new THREE.SpriteMaterial({ map: halo, color: c, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }))
  function bulb(x, y, z, parent = root, size = .75) {
    const i = bulbs.length % 4
    mesh(bulbGeo, bulbMats[i], x, y, z, parent).castShadow = false
    const s = new THREE.Sprite(haloMats[i])
    s.position.set(x, y, z)
    s.scale.setScalar(size)
    parent.add(s)
    bulbs.push(s)
  }

  // ---------- Abetos nevados con puntas rizadas ----------
  function tier(radius, height, mat) {
    const geo = new THREE.ConeGeometry(radius, height, 22, 4, true)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const down = .5 - y / height // 0 arriba, 1 abajo
      const tip = Math.sin(Math.atan2(z, x) * 11)
      const k = 1 + tip * .2 * down
      p.setXYZ(i, x * k, y + down ** 3 * (tip > 0 ? .22 * radius : -.05), z * k)
    }
    geo.computeVertexNormals()
    mat.side = THREE.DoubleSide
    return new THREE.Mesh(geo, mat)
  }
  function fir(x, z, h) {
    const g = new THREE.Group()
    g.position.set(x, -.5, z)
    root.add(g)
    mesh(new THREE.CylinderGeometry(h * .03, h * .05, h * .3, 8), wood, 0, h * .12, 0, g)
    const levels = 6
    for (let i = 0; i < levels; i++) {
      const f = i / levels, r = h * .28 * (1 - f * .78), th = h * .26 * (1 - f * .35), y = h * (.26 + f * .7)
      const lean = f * f * h * .07
      for (const [mat, scale, up] of [[green, 1, 0], [snow, .74, .17]]) {
        const t = tier(r * scale, th * scale, mat)
        t.position.set(lean, y + th * up, 0)
        t.rotation.y = i * .7
        t.castShadow = true
        g.add(t)
      }
      for (let j = 0; j < 4; j++) {
        const a = j * Math.PI / 2 + i * .9
        bulb(lean + Math.cos(a) * r * 1.02, y - th * .42, Math.sin(a) * r * 1.02, g, .55)
      }
    }
    bulb(h * .07, h * 1.09, 0, g, 1.4)
  }
  fir(-7.6, -1, 6.2); fir(8, -2.5, 7); fir(-6, -13, 6); fir(6.2, -11, 5.4)
  fir(-11, -7, 8); fir(11.5, -8, 7.5); fir(-3.8, -22, 5); fir(4.2, -24, 5.6)

  // ---------- Follaje verde para el árbol principal (conserva sus adornos) ----------
  for (let i = 0; i < 9; i++) {
    const f = i / 9, r = 2.1 * (1 - f * .8), y = .9 + f * 5.9
    for (const [mat, scale, up] of [[green, 1, 0], [snow, .66, .2]]) {
      const t = tier(r * scale, 1.45 * (1 - f * .35) * scale, mat)
      t.position.set(0, y + up, 2)
      t.rotation.y = i * .9
      t.castShadow = true
      root.add(t)
    }
    for (let j = 0; j < 7; j++) {
      const a = j * Math.PI * 2 / 7 + i * .5
      bulb(Math.cos(a) * r * 1.08, y - .55 + f * .2, 2 + Math.sin(a) * r * 1.08, root, .55)
      if (j % 2) mesh(new THREE.SphereGeometry(.14, 16, 12), j % 4 === 1 ? red : gold,
        Math.cos(a + .45) * r * .95, y - .35, 2 + Math.sin(a + .45) * r * .95)
    }
  }
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5, r = i % 2 ? .21 : .5
    return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r)
  })
  mesh(new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth: .14, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }),
    new THREE.MeshBasicMaterial({ color: '#ffd873' }), 0, 7.25, 2.3)

  // ---------- Guirnaldas con lazos sobre la calle ----------
  function bow(x, y, z, s, parent = root) {
    const b = new THREE.Group()
    b.position.set(x, y, z)
    b.scale.setScalar(s)
    parent.add(b)
    for (const d of [-1, 1]) {
      const loop = mesh(new THREE.TorusGeometry(.26, .1, 8, 20), red, d * .3, .04, 0, b)
      loop.scale.set(1.15, .7, .6)
      loop.rotation.z = d * .3
      tube([[0, 0, 0], [d * .22, -.35, .03], [d * .2, -.7, 0], [d * .38, -.95, 0]], .075, red, b, 20)
    }
    mesh(new THREE.SphereGeometry(.14, 12, 10), red, 0, 0, .05, b)
  }
  function garland(a, b, sag) {
    const at = t => [
      THREE.MathUtils.lerp(a[0], b[0], t),
      THREE.MathUtils.lerp(a[1], b[1], t) - 4 * sag * t * (1 - t),
      THREE.MathUtils.lerp(a[2], b[2], t) ]
    tube(Array.from({ length: 13 }, (_, i) => at(i / 12)), .1, green, root, 60)
    for (let i = 0; i < 130; i++) {
      const [x, y, z] = at(i / 129)
      const leaf = mesh(new THREE.ConeGeometry(.07, .4, 4), green, x, y, z)
      leaf.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6)
      leaf.castShadow = false
    }
    for (let i = 1; i < 16; i++) { const [x, y, z] = at(i / 16); bulb(x, y - .2, z + .08) }
    for (const t of [0, .5, 1]) { const [x, y, z] = at(t); bow(x, y - .08, z + .15, .8) }
  }
  // Postes a rayas, como bastones de caramelo.
  for (const [x, z] of [[-5.8, -5], [5.8, -5], [-5, -16], [5, -16]]) {
    const post = new THREE.CatmullRomCurve3([[x, -.5, z], [x, 6.6, z], [x * .97, 7.4, z], [x * .88, 7.2, z]].map(p => new THREE.Vector3(...p)))
    mesh(new THREE.TubeGeometry(post, 60, .13, 10), snow, 0, 0, 0)
    const stripe = []
    for (let i = 0; i <= 300; i++) {
      const t = i / 300 * .82, p = post.getPointAt(t), a = t * 90
      stripe.push([p.x + Math.cos(a) * .12, p.y, p.z + Math.sin(a) * .12])
    }
    tube(stripe, .05, red, root, 300)
  }
  garland([-5.8, 6.6, -5], [5.8, 6.6, -5], 1.1)
  garland([-5, 6.6, -16], [5, 6.6, -16], 1.3)

  // ---------- Regalos al pie del árbol ----------
  function gift(x, z, w, h, mat, ribbon, turn) {
    const g = new THREE.Group()
    g.position.set(x, -.4, z)
    g.rotation.y = turn
    root.add(g)
    mesh(new THREE.BoxGeometry(w, h, w), mat, 0, h / 2, 0, g)
    mesh(new THREE.BoxGeometry(w * 1.08, h * .18, w * 1.08), mat, 0, h, 0, g)
    mesh(new THREE.BoxGeometry(w * .16, h * 1.2, w * 1.1), ribbon, 0, h * .55, 0, g)
    mesh(new THREE.BoxGeometry(w * 1.1, h * 1.2, w * .16), ribbon, 0, h * .55, 0, g)
    bow(0, h * 1.22, 0, w * .55, g)
  }
  const blue = std('#1d3f7a'), cream = std('#e8dcc0'), pine = std('#17603a')
  gift(2, .2, .9, .9, red, gold, .4); gift(2.9, -.6, .7, 1.4, blue, cream, -.3)
  gift(1.5, 1.2, .55, .6, cream, red, .2); gift(-2, -.9, .8, .8, pine, gold, -.5)
  gift(-1.4, -.1, .5, .55, gold, red, .9)

  // ---------- Muñeco de nieve larguirucho con chistera ----------
  const man = new THREE.Group()
  man.position.set(-3.1, -.45, -.6)
  man.rotation.y = .3
  root.add(man)
  for (const [r, y, x] of [[.72, .6, 0], [.5, 1.6, .05], [.36, 2.35, .14]]) mesh(new THREE.SphereGeometry(r, 20, 16), snow, x, y, 0, man)
  for (const d of [-1, 1]) {
    mesh(new THREE.SphereGeometry(.055, 8, 8), black, .14 + d * .13, 2.45, .34, man)
    tube([[d * .4, 1.75, 0], [d * 1, 2, .1], [d * 1.35, 2.5, .15]], .035, wood, man, 16)
  }
  mesh(new THREE.ConeGeometry(.07, .42, 8), std('#e8762a'), .14, 2.33, .52, man).rotation.x = Math.PI / 2
  for (const y of [1.45, 1.68, 1.9]) mesh(new THREE.SphereGeometry(.06, 8, 8), black, .05, y, .5, man)
  mesh(new THREE.TorusGeometry(.33, .1, 8, 24), red, .11, 2.05, 0, man).rotation.x = Math.PI / 2
  tube([[.3, 2.05, .3], [.6, 1.8, .4], [.62, 1.35, .42]], .09, red, man, 16)
  const hat = new THREE.Group()
  hat.position.set(.2, 2.66, 0)
  hat.rotation.z = -.25
  man.add(hat)
  mesh(new THREE.CylinderGeometry(.46, .46, .06, 24), black, 0, 0, 0, hat)
  mesh(new THREE.CylinderGeometry(.27, .24, .7, 24), black, 0, .36, 0, hat)
  mesh(new THREE.CylinderGeometry(.255, .25, .14, 24), red, 0, .12, 0, hat)

  // ---------- Trineo con renos cruzando el cielo ----------
  const sleigh = new THREE.Group()
  root.add(sleigh)
  const shade = new THREE.MeshBasicMaterial({ color: '#100a14', fog: false })
  const part = (r, x, y, sx, sy) => { const m = mesh(new THREE.SphereGeometry(r, 12, 10), shade, x, y, 0, sleigh); m.scale.set(sx, sy, .5) }
  const line = pts => tube(pts.map(p => [p[0], p[1], 0]), .07, shade, sleigh, 20)
  part(.6, -3.4, .1, 1.4, .8); part(.3, -3.6, .75, 1, 1.1); part(.2, -3.55, 1.2, 1, 1)
  part(.45, -4.1, .65, 1, 1)
  line([[-4.6, .5], [-4.3, -.6], [-2.6, -.65], [-2.2, -.2]])
  for (let i = 0; i < 3; i++) {
    const x = -.9 + i * 1.9, y = i * .28
    part(.36, x, y, 1.5, .75); part(.19, x + .62, y + .38, 1.2, .9)
    line([[x + .35, y], [x + .6, y + .36]])
    line([[x - .35, y - .1], [x - .7, y - .65]]); line([[x + .3, y - .1], [x + .75, y - .5]])
    line([[x + .6, y + .5], [x + .45, y + .85], [x + .7, y + 1]])
  }
  line([[-3.2, .2], [-.9, .1], [2.9, .65]])
  const nose = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#ff4038', blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  nose.position.set(3.75, .95, .2)
  nose.scale.setScalar(.8)
  sleigh.add(nose)

  // Resplandor cálido para que no domine el morado.
  scene.add(new THREE.HemisphereLight('#ffd9a8', '#24405c', .7))

  // Animación propia: un objeto invisible avisa en cada fotograma.
  const tick = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))
  tick.frustumCulled = false
  tick.onBeforeRender = () => {
    const t = performance.now() / 1000
    sleigh.position.set(((t * 2.2 + 26) % 60) - 30, 15.5 + Math.sin(t * .6) * .8, -30)
    sleigh.rotation.z = Math.cos(t * .6) * .05
    haloMats.forEach((m, i) => { m.opacity = .6 + Math.sin(t * 2 + i * 1.6) * .22 })
  }
  root.add(tick)
}
