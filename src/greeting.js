// Entrega de la felicitación: un caballero esqueleto (diseño propio) trae una carta navideña. Incluye música original.
import * as THREE from 'three'

const css = `
@import url('https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&display=swap');
.go-veil{position:fixed;inset:0;z-index:1000;opacity:0;visibility:hidden;transition:opacity 1.6s,visibility 1.6s;
  background:radial-gradient(ellipse at 40% 35%,rgba(32,52,90,.72),rgba(5,8,18,.94))}
.go-veil.on{opacity:1;visibility:visible}
.go-veil canvas{position:absolute;inset:0;width:100%;height:100%}
.go-scroll{position:absolute;inset:0;overflow-y:auto;display:flex;box-sizing:border-box;padding:28px 6vw 78px 44vw;pointer-events:none}
.go-letter{margin:auto;width:min(520px,100%);box-sizing:border-box;padding:36px 34px 30px;text-align:center;position:relative;pointer-events:auto;
  color:#2a1b22;font:italic 18px/1.5 'IM Fell English',Georgia,serif;
  background:radial-gradient(ellipse at 50% 30%,#fffaf0,#f1e4cc 75%,#dcc7a3);
  border-radius:4px;box-shadow:inset 0 0 0 8px #f6ecd8,inset 0 0 0 10px #9d1c31,inset 0 0 0 13px #f6ecd8,inset 0 0 0 14px #b98b3e,0 30px 70px rgba(0,0,0,.7);
  transform-origin:50% 0;transform:perspective(900px) rotateX(-95deg) scale(.6);opacity:0;visibility:hidden;transition:transform 1.3s cubic-bezier(.25,1.35,.4,1),opacity .5s,visibility 1.3s}
.go-veil.open .go-letter{transform:none;opacity:1;visibility:visible}
.go-letter svg{display:block;margin:0 auto 2px;width:120px;height:52px}
.go-letter h2{margin:4px 0 14px;font:400 clamp(28px,7.5vw,42px)/1.1 'IM Fell English SC',Georgia,serif;color:#9d1c31}
.go-letter p{margin:0 0 11px}
.go-sign{color:#1d4b33;font-size:21px}
.go-fam{font:400 12px 'IM Fell English SC',Georgia,serif;letter-spacing:.3em;color:#8a6a2c;margin:8px 0 0!important}
.go-letter i{font-style:inherit;opacity:0;transition:opacity .5s}
.go-veil.open .go-letter i{opacity:1}
.go-bar{position:fixed;z-index:1001;left:0;right:0;bottom:14px;display:flex;gap:10px;justify-content:center;pointer-events:none}
.go-bar button{pointer-events:auto;cursor:pointer;padding:9px 18px;border-radius:30px;border:1px solid #e0b35a;background:rgba(14,18,34,.85);
  color:#f6ecd8;font:400 14px 'IM Fell English SC',Georgia,serif;letter-spacing:.08em}
@media(max-aspect-ratio:9/10){.go-scroll{padding:27vh 12px 72px}.go-letter{font-size:15.5px;line-height:1.42;padding:28px 24px 24px}.go-letter svg{height:38px}}
`

const holly = `<svg viewBox="0 0 120 52"><g fill="#1d5a3a" stroke="#0f3423" stroke-width="1">
<path d="M58 30C50 14 40 22 34 10c-3 10-14 6-16 16-9-1-9 8-16 9 10 4 16-2 20 7 6-7 13 0 19-7 5 5 12 1 17-5z"/>
<path d="M62 30c8-16 18-8 24-20 3 10 14 6 16 16 9-1 9 8 16 9-10 4-16-2-20 7-6-7-13 0-19-7-5 5-12 1-17-5z"/></g>
<g fill="#b3122a"><circle cx="60" cy="24" r="7"/><circle cx="52" cy="34" r="7"/><circle cx="67" cy="35" r="7"/></g></svg>`

// ---------- El caballero esqueleto ----------
function createMessenger(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100)
  camera.position.set(0, 3, 18)
  scene.add(new THREE.HemisphereLight('#cfe0ff', '#3a2430', 1.3))
  const key = new THREE.DirectionalLight('#ffdcae', 2.6); key.position.set(5, 7, 9); scene.add(key)
  const rim = new THREE.DirectionalLight('#7fa8ff', 3); rim.position.set(-7, 4, -5); scene.add(rim)

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...extra })
  const bone = std('#e6dcc4', { roughness: .65 }), dark = std('#120c10'), coat = std('#5e1327', { side: THREE.DoubleSide })
  const black = std('#171520', { roughness: .55 }), green = std('#1e6043'), red = std('#b3122a', { roughness: .45 })
  const gold = std('#d9ab54', { metalness: .7, roughness: .3 }), paper = std('#f3e7cf', { emissive: '#3a3020' })

  function add(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const group = (parent, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
  const tube = (parent, pts, r, mat) => add(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 28, r, 10), mat)
  const ball = (parent, r, mat, x, y, z) => add(parent, new THREE.SphereGeometry(r, 24, 18), mat, x, y, z)
  function limb(parent, len, r) { // hueso con articulaciones
    tube(parent, [[0, 0, 0], [0, -len / 2, .02], [0, -len, 0]], r, bone)
    ball(parent, r * 1.7, bone, 0, 0, 0); ball(parent, r * 1.7, bone, 0, -len, 0)
  }

  const man = group(scene, 0, 0)
  // Piernas largas y zapatos puntiagudos con la punta rizada.
  for (const d of [-1, 1]) {
    tube(man, [[d * .3, 2.5, 0], [d * .46, 1.3, .08], [d * .4, .15, 0]], .14, black)
    tube(man, [[d * .4, .16, -.1], [d * .45, .08, .45], [d * .68, .14, .75], [d * .8, .42, .7]], .1, black)
  }
  const torso = group(man, 0, 2.4)
  // Costillas y columna.
  tube(torso, [[0, 0, -.1], [0, .9, -.18], [0, 2.1, -.05]], .09, bone)
  for (let i = 0; i < 5; i++) {
    const y = .75 + i * .24, w = .34 + Math.sin((i + 1) / 6 * Math.PI) * .18
    for (const d of [-1, 1]) tube(torso, [[0, y + .1, -.18], [d * w, y, .02], [d * w * .7, y - .08, .3], [d * .05, y - .02, .34]], .04, bone)
  }
  // Levita abierta con faldones en pico.
  const profile = [[.86, -.75], [.6, .1], [.42, .55], [.66, 1.4], [.78, 1.82], [.2, 2.08]].map(p => new THREE.Vector2(...p))
  const coatGeo = new THREE.LatheGeometry(profile, 40, .42, Math.PI * 2 - .84)
  const cp = coatGeo.attributes.position
  for (let i = 0; i < cp.count; i++) if (cp.getY(i) < -.6) cp.setY(i, -.75 - Math.abs(Math.sin(Math.atan2(cp.getX(i), cp.getZ(i)) * 3)) * .5)
  coatGeo.computeVertexNormals()
  add(torso, coatGeo, coat).scale.z = .68
  for (const d of [-1, 1]) {
    tube(torso, [[d * .2, 2.02, .2], [d * .36, 1.45, .46], [d * .2, .55, .31]], .075, black)
    for (let i = 0; i < 3; i++) ball(torso, .07, gold, d * .36, 1.2 - i * .26, .42 - i * .05)
  }
  // Bufanda de rayas.
  add(torso, new THREE.TorusGeometry(.3, .14, 14, 36), green, 0, 2.12, 0).rotation.x = Math.PI / 2
  const tail = group(torso, .18, 2.1, .36)
  for (let i = 0; i < 9; i++) tube(tail, [[i * i * .006, -i * .17, i * .012], [(i + 1) ** 2 * .006, -(i + 1) * .17, (i + 1) * .012]], .12, i % 2 ? red : green)

  // Cabeza.
  const head = group(torso, 0, 2.3)
  const skull = new THREE.SphereGeometry(.62, 48, 36)
  const sp = skull.attributes.position
  for (let i = 0; i < sp.count; i++) {
    const y = sp.getY(i)
    if (y < 0) { const k = 1 + y * .55; sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * (1 + y * .2)) }
  }
  skull.computeVertexNormals()
  add(head, skull, bone, 0, .55, 0)
  for (const d of [-1, 1]) {
    ball(head, .17, dark, d * .21, .56, .49).scale.set(1, 1.15, .55)
    ball(head, .045, new THREE.MeshBasicMaterial({ color: '#ffd27a' }), d * .2, .56, .61)
    tube(head, [[d * .06, .76, .6], [d * .22, .83, .6], [d * .38, .73, .5]], .035, bone)
  }
  add(head, new THREE.ConeGeometry(.07, .15, 3), dark, 0, .35, .6).rotation.z = Math.PI
  const jaw = group(head, 0, .16, .12)
  tube(jaw, [[-.3, .08, .1], [-.2, -.16, .36], [0, -.2, .42], [.2, -.16, .36], [.3, .08, .1]], .075, bone)
  for (let i = -3; i <= 3; i++) add(head, new THREE.BoxGeometry(.055, .12, .06), bone, i * .066, .1, .52 - i * i * .007)
  add(head, new THREE.TorusGeometry(.2, .018, 8, 32), gold, .21, .56, .62) // monóculo
  tube(head, [[.4, .5, .6], [.55, .1, .45], [.4, -.3, .35]], .008, gold)
  // Chistera con acebo.
  const hat = group(head, -.04, 1.08, -.03)
  hat.rotation.z = .16
  add(hat, new THREE.CylinderGeometry(.74, .74, .07, 40), black)
  add(hat, new THREE.CylinderGeometry(.5, .42, .95, 40), black, 0, .5, 0)
  add(hat, new THREE.CylinderGeometry(.445, .435, .18, 40), green, 0, .18, 0)
  for (const [x, y] of [[.2, .24], [.31, .17], [.3, .3]]) ball(hat, .07, red, x, y, .42)
  for (const d of [-1, 1]) { const l = ball(hat, .16, green, .25 + d * .2, .22 + d * .06, .4); l.scale.set(1.3, .55, .25); l.rotation.z = d * .4 }

  // Brazos con hombro y codo articulados.
  function arm(d) {
    const s = group(torso, d * .72, 1.82)
    limb(s, .95, .075); tube(s, [[0, .05, 0], [0, -.45, 0], [0, -.82, 0]], .16, coat)
    const e = group(s, 0, -.95)
    limb(e, .9, .06)
    add(e, new THREE.TorusGeometry(.12, .045, 8, 20), paper, 0, -.72, 0).rotation.x = Math.PI / 2
    const h = group(e, 0, -.95)
    for (let i = -2; i <= 2; i++) tube(h, [[i * .03, 0, 0], [i * .08, -.16, .05], [i * .1, -.3 + Math.abs(i) * .03, .12]], .026, bone)
    return { s, e, h }
  }
  const left = arm(-1), right = arm(1)

  // Sobre lacrado.
  const envelope = group(man, 0, 0)
  add(envelope, new THREE.BoxGeometry(1.15, .78, .05), paper)
  for (const d of [-1, 1]) tube(envelope, [[d * .57, .38, .035], [0, -.04, .035]], .012, gold)
  add(envelope, new THREE.CylinderGeometry(.14, .14, .06, 24), red, 0, -.04, .05).rotation.x = Math.PI / 2

  const ease = (t, a, b) => THREE.MathUtils.smoothstep(t, a, b)
  const hand = new THREE.Vector3(), lerp = THREE.MathUtils.lerp
  let w = 0, h = 0

  return function frame(t, read) { // t: segundos desde que aparece; read: 0 entrega, 1 lectura
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      w = canvas.clientWidth; h = canvas.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const tall = w / h < .9
    const width = 9.65 * w / h
    const enter = ease(t, 0, 2.6), bow = ease(t, 2.7, 3.5) - ease(t, 4.2, 5), offer = ease(t, 4.3, 5.6), fly = ease(t, 5.8, 7)
    const scale = tall ? lerp(Math.min(1, width / 4.4), .56, read) : lerp(1, 1.04, read)
    man.scale.setScalar(scale)
    man.position.set(lerp(0, tall ? 0 : -width * .24, read), lerp(-7, lerp(0, tall ? 3.55 : -.2, read), enter) + Math.sin(t * 2) * .03, 0)
    man.rotation.y = (1 - enter) * -5 + Math.sin(t * .7) * .07 + read * (tall ? 0 : .22)
    torso.rotation.x = bow * .5
    head.rotation.set(bow * .2, Math.sin(t * .9) * .18, Math.sin(t * .6) * .1 + .05)
    jaw.position.y = .16 - (t > 5 && t < 6.6 ? Math.abs(Math.sin(t * 11)) * .09 : 0)
    tail.rotation.z = Math.sin(t * 1.6) * .1
    // Brazo izquierdo: se lleva la mano al pecho al saludar y después señala la carta.
    left.s.rotation.set(-bow * .5, 0, -.3 - read * .5 + bow * .1)
    left.e.rotation.set(-.2, 0, bow * 2 - read * 1.2)
    // Brazo derecho: ofrece el sobre.
    right.s.rotation.set(-offer * .85, 0, .42 + offer * .1)
    right.e.rotation.set(-offer * .75 - .2, 0, -offer * .2)
    man.updateMatrixWorld()
    man.worldToLocal(right.h.getWorldPosition(hand))
    envelope.position.set(lerp(hand.x, 0, fly), lerp(hand.y - .1, 3.2, fly), lerp(hand.z + .25, 6, fly))
    envelope.rotation.set(0, fly * Math.PI * 2, (1 - fly) * -.15)
    envelope.scale.setScalar(1 + fly * 1.2)
    envelope.visible = t < 7
    renderer.render(scene, camera)
  }
}

// ---------- Música: vals nocturno de Navidad (composición original) ----------
let ctx, master, choir, muted = false, step = 0, next = 0
const beat = 0.39
const hz = m => 440 * 2 ** ((m - 69) / 12)
// 24 compases en 3/4. Re menor con giros cromáticos; termina luminoso. 0 = silencio.
const melody = [
  69,74,77, 76,0,73, 74,77,81, 80,0,0, 82,81,79, 77,74,70, 73,76,79, 81,0,0,
  69,74,77, 76,0,73, 75,79,82, 81,0,77, 79,76,73, 74,73,74, 77,76,73, 74,0,0,
  86,0,84, 82,81,82, 84,0,81, 77,0,0, 79,82,86, 85,0,81, 83,81,78, 74,0,0 ]
const chords = [
  [38,57,62,65],[45,57,61,64],[38,57,62,65],[40,56,59,62],[43,58,62,67],[46,58,62,65],[45,55,61,64],[45,57,61,64],
  [38,57,62,65],[45,57,61,64],[39,58,63,67],[38,57,62,65],[43,58,61,64],[38,57,62,65],[45,55,61,64],[38,57,62,65],
  [46,58,62,65],[43,58,62,67],[41,57,60,65],[46,58,62,65],[43,58,62,67],[45,57,61,64],[47,59,62,66],[38,57,62,66] ]

function tone(midi, at, dur, vol, type, attack, out, vibrato) {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type
  o.frequency.value = hz(midi)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(vol, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  if (vibrato) {
    const l = ctx.createOscillator(), a = ctx.createGain()
    l.frequency.value = 5.2
    a.gain.value = hz(midi) * 0.012
    l.connect(a).connect(o.frequency)
    l.start(at); l.stop(at + dur)
  }
  o.connect(g).connect(out)
  o.start(at)
  o.stop(at + dur + 0.05)
}

let noise
function sleigh(at, vol) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2
  }
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  src.buffer = noise
  f.type = 'bandpass'; f.frequency.value = 7600; f.Q.value = 6
  g.gain.value = vol
  src.connect(f).connect(g).connect(master)
  src.start(at)
}

function schedule() {
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05
  while (next < ctx.currentTime + 0.6) {
    const i = step % melody.length, n = melody[i], bar = Math.floor(i / 3), c = chords[bar]
    if (n) { // celesta
      tone(n, next, 1.4, 0.13, 'sine', 0.005, master)
      tone(n + 12, next, 0.6, 0.03, 'sine', 0.004, master)
      tone(n + 28, next, 0.18, 0.012, 'sine', 0.003, master)
    }
    if (i % 3 === 0) {
      tone(c[0], next, 0.7, 0.24, 'triangle', 0.01, master) // contrabajo pellizcado
      for (const m of c.slice(2)) tone(m, next, beat * 3.3, 0.022, 'sawtooth', 0.45, choir, true) // coro
      if (bar % 8 === 0) for (const [k, v] of [[0, .08], [15.9, .03], [31.2, .012]]) tone(62 + k, next, 3.5, v, 'sine', 0.01, master) // campana
    } else for (const m of c.slice(1)) tone(m, next, 0.22, 0.04, 'triangle', 0.006, master)
    sleigh(next, i % 3 === 0 ? 0.11 : 0.04)
    next += beat
    step++
  }
}

function buildAudio() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0.75
  master.connect(ctx.destination)
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  }
  const verb = ctx.createConvolver(), wet = ctx.createGain()
  verb.buffer = buf
  wet.gain.value = 0.4
  master.connect(verb).connect(wet).connect(ctx.destination)
  choir = ctx.createBiquadFilter() // filtro que da timbre de voz "ah"
  choir.type = 'bandpass'; choir.frequency.value = 850; choir.Q.value = 1.4
  choir.connect(master)
  setInterval(schedule, 150)
}

function mount() {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)

  const veil = document.createElement('div')
  veil.className = 'go-veil'
  veil.innerHTML = `<canvas></canvas><div class="go-scroll"><div class="go-letter" role="dialog" aria-label="Felicitación de Navidad y Año Nuevo">
    ${holly}<h2>¡Feliz Año Nuevo 2027!</h2>
    <p>Hay noches que parecen sacadas de un cuento y años que esperan convertirse en una nueva historia.</p>
    <p>Que 2027 venga cargado de ilusión, salud, momentos inolvidables y motivos para sonreír.</p>
    <p>Que nunca falten la magia, las personas que queremos y los pequeños momentos que hacen grande la vida.</p>
    <p class="go-sign">Con cariño,<br>Lia, Alberto y Eva.</p>
    <p class="go-fam">FAMILIA GARCÍA ORVIZ</p></div></div>`

  // La carta se escribe palabra a palabra.
  let delay = 1
  for (const el of veil.querySelectorAll('h2,p')) {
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
    delay += .35
  }

  const bar = document.createElement('div')
  bar.className = 'go-bar'
  const sound = document.createElement('button'), view = document.createElement('button')
  view.hidden = true
  bar.append(sound, view)
  document.body.append(veil, bar)

  const playing = () => ctx && ctx.state === 'running' && !muted
  const label = () => { sound.textContent = playing() ? '♪ Silenciar' : '♪ Activar música' }
  const start = () => {
    if (muted) return
    if (!ctx) { buildAudio(); ctx.onstatechange = label }
    ctx.resume().then(label)
  }
  label()
  sound.addEventListener('click', () => {
    if (playing()) { muted = true; ctx.suspend().then(label) }
    else { muted = false; start() }
  })
  // Los navegadores solo permiten sonido después de un toque o clic.
  const first = e => {
    if (e.target === sound) return
    start()
    window.removeEventListener('pointerup', first)
    window.removeEventListener('keydown', first)
  }
  window.addEventListener('pointerup', first)
  window.addEventListener('keydown', first)
  document.addEventListener('visibilitychange', () => {
    if (ctx && !muted) document.hidden ? ctx.suspend() : ctx.resume()
  })

  let frame, t0 = 0, read = 0, last = 0, on = false
  function loop(now) {
    if (!on) return
    const t = (now - t0) / 1000
    read += ((t > 6.6 ? 1 : 0) - read) * (1 - Math.exp(-Math.min(.1, (now - last) / 1000) * 3))
    last = now
    if (t > 6.6) veil.classList.add('open')
    frame?.(t, read)
    requestAnimationFrame(loop)
  }
  function show(value) {
    on = value
    veil.classList.toggle('on', on)
    view.hidden = false
    view.textContent = on ? 'Ver el pueblo' : 'Recibir la carta'
    if (!on) return veil.classList.remove('open')
    if (!frame) try { frame = createMessenger(veil.querySelector('canvas')) } catch { veil.classList.add('open') }
    t0 = last = performance.now()
    read = 0
    requestAnimationFrame(loop)
  }
  view.addEventListener('click', () => show(!on))
  window.setTimeout(() => show(true), 11000)
}

// Se monta después de que main.js haya creado la página.
window.setTimeout(mount, 0)
