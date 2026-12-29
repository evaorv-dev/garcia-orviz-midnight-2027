import * as THREE from 'three'
import { createMidnightHost } from '../show.js'
import { createGothicVillage } from '../scene/environment/gothic-village.js'

export function createExperience() {
  const canvas = document.querySelector('#world')
  const intro = document.querySelector('#intro')
  const button = document.querySelector('#enter-button')
  const hud = document.querySelector('#hud')
  const caption = document.querySelector('#scene-caption')

  if (!canvas) return

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#070910')
  scene.fog = new THREE.FogExp2('#151a29', 0.018)

  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 180)
  camera.position.set(0, 5.3, 19.5)
  camera.lookAt(0, 5.1, -8)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: devicePixelRatio < 2,
    alpha: false,
    powerPreference: 'high-performance'
  })

  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.1 : 1.5))
  renderer.setSize(innerWidth, innerHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  // ILUMINACIÃƒâ€œN CINEMATOGRÃƒÂFICA

  const ambient = new THREE.HemisphereLight(
    '#aebbd8',
    '#101019',
    0.48
  )
  scene.add(ambient)

  // Luz lunar principal.

  const moonLight = new THREE.DirectionalLight('#c3d0ed', 2.0)
  moonLight.position.set(-14, 25, 10)
  moonLight.castShadow = true
  const mobileQuality = Math.min(window.innerWidth, window.innerHeight) <= 900

  const shadowResolution = mobileQuality ? 1024 : 1536
  moonLight.shadow.mapSize.set(shadowResolution, shadowResolution)
  moonLight.shadow.camera.left = -28
  moonLight.shadow.camera.right = 28
  moonLight.shadow.camera.top = 28
  moonLight.shadow.camera.bottom = -28
  moonLight.shadow.bias = -0.0002
  moonLight.shadow.normalBias = 0.025
  scene.add(moonLight)

  // Relleno azulado del fondo.

  const blueFill = new THREE.PointLight('#626eaa', 13, 48)
  blueFill.position.set(13, 10, -16)
  scene.add(blueFill)

  // Contraluz violeta para el personaje y el ÃƒÂ¡rbol.

  const violetRim = new THREE.PointLight('#8970b8', 8, 20)
  violetRim.position.set(2, 7, -5)
  scene.add(violetRim)

  // Luz cÃƒÂ¡lida de primer plano.

  const warmFill = new THREE.PointLight('#d2a47d', 4, 15)
  warmFill.position.set(-5, 4, 7)
  scene.add(warmFill)
  // Luna y halo.
  const moon = new THREE.Group()
  moon.position.set(-13, 16, -35)
  scene.add(moon)

  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(4.1, 64, 64),
    new THREE.MeshStandardMaterial({
      color: '#d8dce0',
      emissive: '#7c8496',
      emissiveIntensity: 0.34,
      roughness: 1
    })
  )
  moon.add(moonDisc)

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(5.1, 48, 48),
    new THREE.MeshBasicMaterial({
      color: '#aeb9d1',
      transparent: true,
      opacity: 0.075,
      side: THREE.BackSide,
      depthWrite: false
    })
  )
  moon.add(halo)

  // Estrellas.
  const starCount = 520
  const starData = new Float32Array(starCount * 3)

  for (let i = 0; i < starCount; i++) {
    starData[i * 3] = (Math.random() - 0.5) * 110
    starData[i * 3 + 1] = 8 + Math.random() * 48
    starData[i * 3 + 2] = -12 - Math.random() * 65
  }

  const starGeometry = new THREE.BufferGeometry()
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starData, 3))

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: '#cbd3df',
      size: 0.055,
      transparent: true,
      opacity: 0.58,
      sizeAttenuation: true
    })
  )

  scene.add(stars)

  // Pueblo gÃƒÂ³tico.
  const world = createGothicVillage(scene)

  // AnfitriÃƒÂ³n navideÃƒÂ±o gÃƒÂ³tico creado directamente con Three.js.
  const host = createMidnightHost()
  scene.add(host.group)
  // Nieve.
  const snowCount = innerWidth < 700 ? 650 : 1250
  const snowPositions = new Float32Array(snowCount * 3)
  const snowVelocity = new Float32Array(snowCount)

  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 42
    snowPositions[i * 3 + 1] = Math.random() * 28
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 42
    snowVelocity[i] = 0.72 + Math.random() * 1.68
  }

  const snowGeometry = new THREE.BufferGeometry()
  const snowScales = new Float32Array(snowCount)

  for (let i = 0; i < snowCount; i++) {
    snowScales[i] = 0.55 + Math.random() * 1.15
  }

  snowGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(snowPositions, 3)
  )
  snowGeometry.setAttribute(
    'aScale',
    new THREE.BufferAttribute(snowScales, 1)
  )

  function createVariableSnowMaterial(options) {
    const material = new THREE.PointsMaterial(options)

    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        '#include <common>\nattribute float aScale;'
      )

      shader.vertexShader = shader.vertexShader.replace(
        'gl_PointSize = size;',
        'gl_PointSize = size * aScale;'
      )

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float snowDistance = distance(gl_PointCoord, vec2(0.5));
        float snowAlpha = 1.0 - smoothstep(0.22, 0.5, snowDistance);
        diffuseColor.a *= snowAlpha;`
      )
    }

    material.customProgramCacheKey = () => 'variable-snow-size-soft-v2'

    return material
  }

  const snow = new THREE.Points(
    snowGeometry,
    createVariableSnowMaterial({
      size: 0.14,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    })
  )

  scene.add(snow)

  // Segunda capa de nieve en primer plano.
  const foregroundSnowCount = innerWidth < 700 ? 90 : 160
  const foregroundPositions = new Float32Array(foregroundSnowCount * 3)
  const foregroundVelocity = new Float32Array(foregroundSnowCount)

  for (let i = 0; i < foregroundSnowCount; i++) {
    foregroundPositions[i * 3] = (Math.random() - 0.5) * 25
    foregroundPositions[i * 3 + 1] = Math.random() * 24
    foregroundPositions[i * 3 + 2] = 5 + Math.random() * 12
    foregroundVelocity[i] = 0.35 + Math.random() * 0.75
  }

  const foregroundGeometry = new THREE.BufferGeometry()
  const foregroundScales = new Float32Array(foregroundSnowCount)

  for (let i = 0; i < foregroundSnowCount; i++) {
    foregroundScales[i] = 0.75 + Math.random() * 1.35
  }

  foregroundGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(foregroundPositions, 3)
  )
  foregroundGeometry.setAttribute(
    'aScale',
    new THREE.BufferAttribute(foregroundScales, 1)
  )

  const foregroundSnow = new THREE.Points(
    foregroundGeometry,
    createVariableSnowMaterial({
      size: 0.24,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      sizeAttenuation: true
    })
  )

  scene.add(foregroundSnow)

  let startTime = 0
  let previousTime = 0
  let animationStarted = false

  let entered = false
  let raf = 0
  let transitionStart = 0

  // MEDICION TEMPORAL DE RENDIMIENTO.

  function animate() {
    raf = 0

    if (!animationStarted) {
      renderer.render(scene, camera)
      return
    }

    raf = requestAnimationFrame(animate)

    const now = performance.now()
    const delta = Math.min((now - previousTime) / 1000, 0.05)
    const t = (now - startTime) / 1000
    previousTime = now
    world.update(t)
    host.update(t, entered)

    // Movimiento de la nieve.
    const p = snow.geometry.attributes.position.array

    for (let i = 0; i < snowCount; i++) {
      p[i * 3 + 1] -= snowVelocity[i] * delta
      p[i * 3] += (Math.sin(t * (0.22 + (i % 7) * 0.035) + i * 0.73) * (0.07 + (i % 5) * 0.025) + Math.sin(t * 0.16) * 0.055) * delta

      if (p[i * 3 + 1] < -0.8) {
        p[i * 3 + 1] = 27
        p[i * 3] = (Math.random() - 0.5) * 42
      }
    }

    snow.geometry.attributes.position.needsUpdate = true

    // Movimiento de la nieve en primer plano.
    const fp = foregroundSnow.geometry.attributes.position.array

    for (let i = 0; i < foregroundSnowCount; i++) {
      fp[i * 3 + 1] -= foregroundVelocity[i] * delta
      fp[i * 3] += (Math.sin(t * (0.32 + (i % 6) * 0.045) + i * 0.91) * (0.12 + (i % 4) * 0.045) + Math.sin(t * 0.2 + 1.4) * 0.09) * delta

      if (fp[i * 3 + 1] < -1) {
        fp[i * 3 + 1] = 24
        fp[i * 3] = (Math.random() - 0.5) * 25
      }
    }

    foregroundSnow.geometry.attributes.position.needsUpdate = true
    stars.rotation.y = t * 0.0008

    // Entrada cinematogrÃƒÂ¡fica.
    if (entered) {
      const elapsed = t - transitionStart
      const progress = THREE.MathUtils.smoothstep(elapsed, 0, 7.5)

      camera.position.x =
        THREE.MathUtils.lerp(0, -0.8, progress) +
        Math.sin(t * 0.16) * 0.12

      camera.position.y =
        THREE.MathUtils.lerp(5.3, 4.1, progress) +
        Math.sin(t * 0.22) * 0.045

      camera.position.z = THREE.MathUtils.lerp(19.5, 14.5, progress)
      camera.lookAt(0, 4.2, -11)

      if (elapsed > 2.2) {
        hud?.classList.add('hud--visible')
        caption?.classList.add('scene-caption--visible')
      }
    }

    renderer.render(scene, camera)
  }

  // PREPARACION ASINCRONA DE SHADERS ANTES DE LA TRANSICION.
  if (typeof renderer.compileAsync === 'function') {
    renderer.compileAsync(scene, camera).catch((error) => {
      console.warn('No se pudieron precompilar todos los shaders:', error)
    })
  }
  animate()

  function startExperience() {
    if (entered) return

    if (!animationStarted) {
      const now = performance.now()
      startTime = now
      previousTime = now
      animationStarted = true
      raf = requestAnimationFrame(animate)
    }

    entered = true
    transitionStart = 0

    intro?.classList.add('intro--leaving')

    window.setTimeout(() => {
      intro?.classList.add('intro--hidden')
    }, 2200)
  }

  // Inicio automÃƒÂ¡tico al abrir la felicitaciÃƒÂ³n.
  // CONTROL DE ORIENTACIÃƒâ€œN Y COMIENZO DE LA EXPERIENCIA.

  const orientationGate = document.querySelector('#orientation-gate')

  const isMobileDevice =
    Math.min(window.screen.width, window.screen.height) <= 900 &&
    (
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches
    )

  let introTimer = null

  function isLandscape() {
    return window.matchMedia('(orientation: landscape)').matches
  }

  function updateOrientation() {
    const mustRotate = !window.showReady || (isMobileDevice && !isLandscape())

    orientationGate?.classList.toggle(
      'orientation-gate--visible',
      mustRotate
    )

    orientationGate?.setAttribute(
      'aria-hidden',
      String(!mustRotate)
    )

    if (entered) return

    if (mustRotate) {
      if (introTimer !== null) {
        window.clearTimeout(introTimer)
        introTimer = null
      }

      return
    }

    if (introTimer === null) {
      introTimer = window.setTimeout(() => {
        introTimer = null

        if (!isMobileDevice || isLandscape()) {
          startExperience()
        } else {
          updateOrientation()
        }
      }, 10000)
    }
  }

  // En mÃƒÂ³vil espera a la orientaciÃƒÂ³n horizontal.
  // En ordenador inicia la cuenta atrÃƒÂ¡s normalmente.
  updateOrientation()

  window.addEventListener('orientationchange', updateOrientation)

  function resize() {
    const width = window.innerWidth
    const height = window.innerHeight
    const mobileLandscape = isMobileDevice && width > height

    camera.aspect = width / height
    camera.fov = width < 700 ? 49 : (isMobileDevice ? 43 : 42)
    camera.updateProjectionMatrix()

    const pixelLimit = mobileLandscape ? 1.35 : (isMobileDevice ? 1.15 : 1.65)

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, pixelLimit)
    )

    renderer.setSize(width, height)

    if (!animationStarted) {
      renderer.render(scene, camera)
    }
  }

  window.addEventListener('resize', resize)
  window.addEventListener('resize', updateOrientation)

  window.addEventListener(
    'beforeunload',
    () => {
      cancelAnimationFrame(raf)
      renderer.dispose()
    },
    { once: true }
  )
}










