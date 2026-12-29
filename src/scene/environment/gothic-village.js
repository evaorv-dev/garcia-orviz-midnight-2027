import * as THREE from 'three'
import { createChristmasTree } from './christmas-tree.js'
import { createClockTower } from './clock-tower.js'

export function createGothicVillage(scene) {
  const root = new THREE.Group()
  scene.add(root)

  const christmasTree = createChristmasTree(scene)
  const clockTower = createClockTower(scene)

  // TEXTURAS PROCEDURALES

  function createStoneTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1024
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#55545b'
    ctx.fillRect(0, 0, 1024, 1024)

    for (let i = 0; i < 42000; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const size = 1 + Math.random() * 7
      const value = 35 + Math.random() * 100

      ctx.fillStyle = `rgba(${value},${value},${value + 8},${Math.random() * 0.19})`
      ctx.fillRect(x, y, size, size * (0.4 + Math.random()))
    }

    // Juntas de mamposterÃ­a irregulares
    for (let y = 0; y < 1024; y += 86) {
      const offset = Math.random() * 100

      ctx.strokeStyle = 'rgba(10,11,17,0.42)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(1024, y)
      ctx.stroke()

      for (let x = offset; x < 1024; x += 180 + Math.random() * 70) {
        ctx.beginPath()
        ctx.moveTo(x, y - 86)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
    }

    // Manchas de humedad
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const radius = 8 + Math.random() * 38

      const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius)
      gradient.addColorStop(0, 'rgba(10,16,22,0.20)')
      gradient.addColorStop(1, 'rgba(10,16,22,0)')

      ctx.fillStyle = gradient
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(1.5, 2)
    texture.anisotropy = 4

    return texture
  }

  function createRoofTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#151923'
    ctx.fillRect(0, 0, 512, 512)

    for (let row = 0; row < 24; row++) {
      const offset = row % 2 ? 0 : 20

      for (let x = -30; x < 540; x += 42) {
        const px = x + offset
        const py = row * 22

        ctx.fillStyle = `rgb(${22 + Math.random() * 17},${25 + Math.random() * 18},${34 + Math.random() * 22})`
        ctx.fillRect(px, py, 40, 20)

        ctx.strokeStyle = 'rgba(125,135,150,0.16)'
        ctx.lineWidth = 1
        ctx.strokeRect(px, py, 40, 20)
      }
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(2, 2)

    return texture
  }

  const stoneMap = createStoneTexture()
  const roofMap = createRoofTexture()

  const masonry = new THREE.MeshStandardMaterial({
    color: '#aaa6a0',
    map: stoneMap,
    bumpMap: stoneMap,
    bumpScale: 0.075,
    roughness: 0.96
  })

  const darkStone = new THREE.MeshStandardMaterial({
    color: '#393943',
    map: stoneMap,
    bumpMap: stoneMap,
    bumpScale: 0.055,
    roughness: 0.94
  })

  const roofMat = new THREE.MeshStandardMaterial({
    color: '#777d89',
    map: roofMap,
    bumpMap: roofMap,
    bumpScale: 0.045,
    roughness: 0.91,
    metalness: 0.08
  })

  const iron = new THREE.MeshStandardMaterial({
    color: '#252833',
    metalness: 0.82,
    roughness: 0.38
  })

  const wood = new THREE.MeshStandardMaterial({
    color: '#30252a',
    roughness: 0.91
  })

  const glassWarm = new THREE.MeshStandardMaterial({
    color: '#e5b879',
    emissive: '#bd783b',
    emissiveIntensity: 1.15,
    roughness: 0.22
  })

  const glassCold = new THREE.MeshStandardMaterial({
    color: '#9da9c9',
    emissive: '#515d8e',
    emissiveIntensity: 0.75,
    roughness: 0.2
  })

  const snowMat = new THREE.MeshStandardMaterial({
    color: '#cbd2dc',
    roughness: 0.96
  })

  const groundMat = new THREE.MeshStandardMaterial({
    color: '#171c27',
    roughness: 0.98
  })

  function add(parent, geometry, material, position, rotation) {
    const mesh = new THREE.Mesh(geometry, material)

    mesh.position.set(...position)

    if (rotation) {
      mesh.rotation.set(...rotation)
    }

    mesh.castShadow = !(geometry instanceof THREE.PlaneGeometry)
    mesh.receiveShadow = true
    parent.add(mesh)

    return mesh
  }

  function beam(parent, a, b, radius, material, sides = 8) {
    const start = new THREE.Vector3(...a)
    const end = new THREE.Vector3(...b)
    const direction = new THREE.Vector3().subVectors(end, start)

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius * 0.72,
        radius,
        direction.length(),
        sides
      ),
      material
    )

    mesh.position.copy(start).add(end).multiplyScalar(0.5)
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    )

    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)

    return mesh
  }

  // CALLE EMPEDRADA

  add(
    root,
    new THREE.PlaneGeometry(100, 100),
    groundMat,
    [0, -0.62, -18],
    [-Math.PI / 2, 0, 0]
  )

  const road = new THREE.Group()
  road.position.set(0, -0.48, 1)
  root.add(road)

  const stoneMaterials = []

  for (let i = 0; i < 6; i++) {
    stoneMaterials.push(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(
          0.61,
          0.08,
          0.095 + i * 0.009
        ),
        roughness: 0.98
      })
    )
  }

  for (let row = 0; row < 22; row++) {
    const z = -row * 1.65
    const width = 17 - row * 0.38

    for (let col = -7; col <= 7; col++) {
      const x = col * 1.18 + (row % 2) * 0.55

      if (Math.abs(x) > width / 2) continue

      const stone = add(
        road,
        new THREE.BoxGeometry(
          1.04 + Math.random() * 0.15,
          0.12 + Math.random() * 0.04,
          1.35 + Math.random() * 0.18
        ),
        stoneMaterials[Math.floor(Math.random() * stoneMaterials.length)],
        [
          x,
          Math.random() * 0.035,
          z
        ],
        [
          (Math.random() - 0.5) * 0.035,
          Math.random() * 0.08,
          (Math.random() - 0.5) * 0.035
        ]
      )

      stone.geometry = new THREE.BoxGeometry(
        1.04 + Math.random() * 0.15,
        0.12 + Math.random() * 0.04,
        1.35 + Math.random() * 0.18
      )

      stone.receiveShadow = true
    }
  }

  // VENTANAS GÃ“TICAS PROFUNDAS

  function gothicWindow(parent, x, y, z, scale = 1, glow = glassWarm) {
    const group = new THREE.Group()
    group.position.set(x, y, z)
    parent.add(group)

    add(
      group,
      new THREE.BoxGeometry(0.78 * scale, 1.2 * scale, 0.13),
      darkStone,
      [0, 0.25 * scale, -0.035]
    )

    add(
      group,
      new THREE.PlaneGeometry(0.53 * scale, 0.86 * scale),
      glow,
      [0, 0.18 * scale, 0.045]
    )

    const arch = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.31 * scale, 0.48 * scale, 0.09),
      new THREE.Vector3(-0.26 * scale, 0.75 * scale, 0.09),
      new THREE.Vector3(0, 0.99 * scale, 0.09),
      new THREE.Vector3(0.26 * scale, 0.75 * scale, 0.09),
      new THREE.Vector3(0.31 * scale, 0.48 * scale, 0.09)
    ])

    add(
      group,
      new THREE.TubeGeometry(arch, 24, 0.045 * scale, 7, false),
      darkStone,
      [0, 0, 0]
    )

    beam(
      group,
      [-0.31 * scale, -0.38 * scale, 0.09],
      [-0.31 * scale, 0.48 * scale, 0.09],
      0.045 * scale,
      darkStone
    )

    beam(
      group,
      [0.31 * scale, -0.38 * scale, 0.09],
      [0.31 * scale, 0.48 * scale, 0.09],
      0.045 * scale,
      darkStone
    )

    beam(
      group,
      [-0.26 * scale, 0.05 * scale, 0.11],
      [0.26 * scale, 0.05 * scale, 0.11],
      0.018 * scale,
      iron
    )

    beam(
      group,
      [0, -0.35 * scale, 0.11],
      [0, 0.7 * scale, 0.11],
      0.018 * scale,
      iron
    )

    return group
  }

  // ARQUITECTURA VICTORIANA

  function house({
    x,
    z,
    h,
    w,
    lean = 0,
    variant = 0,
    depth = 3.2
  }) {
    const group = new THREE.Group()

    group.position.set(x, -0.5, z)
    group.rotation.y = variant % 2 ? -0.12 : 0.12
    group.rotation.z = lean

    root.add(group)

    // Fachada principal
    add(
      group,
      new THREE.BoxGeometry(w, h, depth),
      masonry,
      [0, h / 2, 0]
    )

    // ZÃ³calo de piedra
    add(
      group,
      new THREE.BoxGeometry(w + 0.4, 0.48, depth + 0.35),
      darkStone,
      [0, 0.24, 0]
    )

    // Cornisas horizontales
    for (let level = 1.1; level < h; level += 2.4) {
      add(
        group,
        new THREE.BoxGeometry(w + 0.26, 0.13, depth + 0.3),
        darkStone,
        [0, level, 0]
      )

      add(
        group,
        new THREE.BoxGeometry(w + 0.34, 0.055, depth + 0.38),
        iron,
        [0, level + 0.13, 0]
      )
    }

    // Pilastras de piedra
    for (const side of [-1, 1]) {
      const px = side * (w / 2 - 0.16)

      add(
        group,
        new THREE.BoxGeometry(0.3, h + 0.15, 0.34),
        darkStone,
        [px, h / 2, depth / 2 + 0.08]
      )

      for (let yy = 0.5; yy < h; yy += 1.15) {
        add(
          group,
          new THREE.BoxGeometry(0.43, 0.09, 0.42),
          masonry,
          [px, yy, depth / 2 + 0.1]
        )
      }
    }

    // FrontÃ³n victoriano
    const shape = new THREE.Shape()
    shape.moveTo(-w * 0.62, 0)
    shape.lineTo(0, h * 0.4)
    shape.lineTo(w * 0.62, 0)
    shape.closePath()

    const roofGeometry = new THREE.ExtrudeGeometry(shape, {
      depth: depth + 0.55,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.12,
      bevelThickness: 0.1,
      steps: 1,
      curveSegments: 8
    })

    add(
      group,
      roofGeometry,
      roofMat,
      [0, h, -depth / 2 - 0.25]
    )

    // Aleros
    for (const side of [-1, 1]) {
      beam(
        group,
        [0, h + 0.03, depth / 2 + 0.25],
        [side * w * 0.64, h + 0.03, depth / 2 + 0.25],
        0.1,
        darkStone
      )
    }

    // Ventanas con distribuciÃ³n variable
    const rows = h > 8 ? [2, 4.7, 7.5] : [1.9, 4.3]
    const count = w > 4 ? 3 : 2

    rows.forEach((yy, rowIndex) => {
      if (yy > h - 1) return

      for (let i = 0; i < count; i++) {
        const xx = (i - (count - 1) / 2) * (w * 0.31)

        gothicWindow(
          group,
          xx,
          yy,
          depth / 2 + 0.1,
          h > 8 ? 0.85 : 0.74,
          (i + rowIndex + variant) % 3 === 0
            ? glassCold
            : glassWarm
        )
      }
    })

    // Balcones de hierro forjado
    if (variant !== 1) {
      const balconyY = h * 0.55

      add(
        group,
        new THREE.BoxGeometry(w * 0.57, 0.15, 0.82),
        darkStone,
        [0, balconyY, depth / 2 + 0.43]
      )

      for (let i = 0; i < 11; i++) {
        const xx = (i - 5) * 0.19

        beam(
          group,
          [xx, balconyY, depth / 2 + 0.8],
          [xx, balconyY + 0.55, depth / 2 + 0.8],
          0.022,
          iron,
          6
        )
      }

      beam(
        group,
        [-1.05, balconyY + 0.55, depth / 2 + 0.8],
        [1.05, balconyY + 0.55, depth / 2 + 0.8],
        0.035,
        iron,
        8
      )
    }

    // Chimeneas
    const chimneyX = w * 0.28

    add(
      group,
      new THREE.BoxGeometry(0.58, 2, 0.66),
      darkStone,
      [chimneyX, h + 0.85, -depth * 0.2]
    )

    add(
      group,
      new THREE.BoxGeometry(0.78, 0.16, 0.82),
      snowMat,
      [chimneyX, h + 1.88, -depth * 0.2]
    )

    // Detalle de vigas de madera
    if (variant === 2) {
      for (const side of [-1, 1]) {
        beam(
          group,
          [side * w * 0.25, 0.7, depth / 2 + 0.13],
          [side * w * 0.25, h - 0.5, depth / 2 + 0.13],
          0.065,
          wood
        )
      }
    }

    // DETALLES ARQUITECTÃ“NICOS GÃ“TICOS

    // Buhardilla asimÃ©trica sobre la fachada
    const dormerX = variant === 1 ? -w * 0.22 : w * 0.19
    const dormerY = h + h * 0.13
    const frontZ = depth / 2 + 0.38

    add(
      group,
      new THREE.BoxGeometry(0.92, 1.15, 0.48),
      darkStone,
      [dormerX, dormerY, frontZ]
    )

    add(
      group,
      new THREE.PlaneGeometry(0.57, 0.72),
      variant === 1 ? glassCold : glassWarm,
      [dormerX, dormerY, frontZ + 0.25]
    )

    // Tejadillo puntiagudo de la buhardilla
    const dormerRoof = add(
      group,
      new THREE.ConeGeometry(0.78, 1.15, 4),
      roofMat,
      [dormerX, dormerY + 0.91, frontZ]
    )

    dormerRoof.rotation.y = Math.PI / 4

    // Aguja ornamental sobre el tejado
    const spireX = variant === 2 ? -w * 0.34 : w * 0.34

    beam(
      group,
      [spireX, h + h * 0.36, 0],
      [spireX + (variant - 1) * 0.12, h + h * 0.36 + 1.35, 0],
      0.045,
      iron,
      6
    )

    add(
      group,
      new THREE.ConeGeometry(0.12, 0.42, 5),
      iron,
      [spireX + (variant - 1) * 0.12, h + h * 0.36 + 1.48, 0]
    )

    // Remates de hierro en las esquinas de la fachada
    for (const side of [-1, 1]) {
      const finialX = side * (w / 2 + 0.04)

      beam(
        group,
        [finialX, h - 0.25, depth / 2 + 0.12],
        [finialX + side * 0.12, h + 1.05, depth / 2 + 0.12],
        0.035,
        iron,
        6
      )

      add(
        group,
        new THREE.SphereGeometry(0.075, 8, 8),
        iron,
        [finialX + side * 0.12, h + 1.05, depth / 2 + 0.12]
      )
    }

    // Vigas decorativas diagonales
    for (const side of [-1, 1]) {
      beam(
        group,
        [side * w * 0.31, h * 0.34, depth / 2 + 0.19],
        [side * w * 0.17, h * 0.51, depth / 2 + 0.19],
        0.045,
        wood,
        6
      )
    }

    // Nieve acumulada irregular en los aleros.
    // Contorno orgÃ¡nico con volumen y bordes suavizados.

    const snowShape = new THREE.Shape()

    snowShape.moveTo(-w * 0.52, -depth * 0.52)
    snowShape.lineTo(-w * 0.28, -depth * 0.57)
    snowShape.lineTo(-w * 0.04, -depth * 0.53)
    snowShape.lineTo(w * 0.20, -depth * 0.58)
    snowShape.lineTo(w * 0.52, -depth * 0.49)
    snowShape.lineTo(w * 0.55, -depth * 0.22)
    snowShape.lineTo(w * 0.51, depth * 0.18)
    snowShape.lineTo(w * 0.56, depth * 0.48)
    snowShape.lineTo(w * 0.22, depth * 0.55)
    snowShape.lineTo(-w * 0.12, depth * 0.51)
    snowShape.lineTo(-w * 0.43, depth * 0.56)
    snowShape.lineTo(-w * 0.55, depth * 0.25)
    snowShape.lineTo(-w * 0.51, -depth * 0.12)
    snowShape.closePath()

    const snowGeometry = new THREE.ExtrudeGeometry(snowShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.035
    })

    const snowLayer = add(
      group,
      snowGeometry,
      snowMat,
      [0, h + 0.08, 0]
    )

    snowLayer.rotation.x = -Math.PI / 2

    return group
  }

  const buildings = [
    { x: -12, z: -13, h: 12.5, w: 5.2, lean: -0.025, variant: 0 },
    { x: -7.5, z: -19, h: 9.5, w: 3.7, lean: 0.018, variant: 1 },
    { x: 12.5, z: -14, h: 13.8, w: 5.4, lean: 0.035, variant: 2 },
    { x: 7.7, z: -21, h: 10.2, w: 4.1, lean: -0.018, variant: 0 },
    { x: -22, z: -27, h: 16, w: 6.1, lean: -0.02, variant: 2 },
    { x: 21, z: -29, h: 17, w: 6.5, lean: 0.025, variant: 1 },
    { x: -3, z: -34, h: 14, w: 4.2, lean: -0.015, variant: 2 }
  ].map(house)

  // MANSIÃ“N DEL FONDO

  const manor = new THREE.Group()
  manor.position.set(0, -0.5, -39)
  root.add(manor)

  add(
    manor,
    new THREE.BoxGeometry(10.5, 11, 4.8),
    darkStone,
    [0, 5.5, 0]
  )

  add(
    manor,
    new THREE.BoxGeometry(15, 6.8, 4),
    masonry,
    [0, 3.4, -1.5]
  )

  for (const side of [-1, 1]) {
    const x = side * 6.1

    add(
      manor,
      new THREE.BoxGeometry(3.1, 14, 4.1),
      masonry,
      [x, 7, -0.2]
    )

    const spire = add(
      manor,
      new THREE.ConeGeometry(2.35, 7.2, 8),
      roofMat,
      [x, 17.4, -0.2]
    )

    spire.rotation.y = Math.PI / 8

    add(
      manor,
      new THREE.BoxGeometry(3.5, 0.28, 4.6),
      darkStone,
      [x, 13.9, -0.2]
    )
  }

  const centralRoof = add(
    manor,
    new THREE.ConeGeometry(4.1, 9, 8),
    roofMat,
    [0, 16, 0]
  )

  centralRoof.rotation.y = Math.PI / 8

  add(
    manor,
    new THREE.BoxGeometry(1.15, 3.8, 0.18),
    glassWarm,
    [0, 6.5, 2.48]
  )

  gothicWindow(manor, -2.7, 6.8, 2.5, 1.35, glassCold)
  gothicWindow(manor, 2.7, 6.8, 2.5, 1.35, glassWarm)

  // PILARES Y REJAS DE LA MANSIÃ“N

  for (const side of [-1, 1]) {
    const x = side * 3.4

    beam(
      manor,
      [x, 0, 2.8],
      [x, 3.2, 2.8],
      0.09,
      iron
    )

    const finial = add(
      manor,
      new THREE.ConeGeometry(0.16, 0.65, 8),
      iron,
      [x, 3.55, 2.8]
    )

    finial.rotation.z = Math.PI
  }

  for (let i = -5; i <= 5; i++) {
    beam(
      manor,
      [i * 0.58, 0.3, 2.8],
      [i * 0.58, 2.6, 2.8],
      0.025,
      iron,
      6
    )
  }

  // ÃRBOLES MUERTOS ORGÃNICOS

  const bark = new THREE.MeshStandardMaterial({
    color: '#211d24',
    roughness: 0.97
  })

  function deadTree(x, z, height, bend) {
    const group = new THREE.Group()
    group.position.set(x, -0.5, z)
    root.add(group)

    const trunkPoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(bend * 0.18, height * 0.24, 0.04),
      new THREE.Vector3(bend * 0.55, height * 0.5, 0.02),
      new THREE.Vector3(bend, height * 0.76, 0.06),
      new THREE.Vector3(bend * 0.75, height, 0.1)
    ]

    const trunkCurve = new THREE.CatmullRomCurve3(trunkPoints)

    group.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(trunkCurve, 36, 0.23, 8, false),
        bark
      )
    )

    for (let i = 0; i < 9; i++) {
      const y = height * (0.24 + i * 0.075)
      const side = i % 2 ? -1 : 1
      const reach = 0.75 + Math.random() * 0.8

      const start = trunkCurve.getPoint(
        0.22 + i * 0.07
      )

      const middle = start.clone().add(
        new THREE.Vector3(
          side * reach * 0.55,
          0.45 + Math.random() * 0.35,
          0.05
        )
      )

      const end = middle.clone().add(
        new THREE.Vector3(
          side * reach,
          0.65 + Math.random() * 0.5,
          -0.08
        )
      )

      const branchCurve = new THREE.CatmullRomCurve3([
        start,
        middle,
        end
      ])

      group.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(
            branchCurve,
            18,
            0.085 - i * 0.004,
            7,
            false
          ),
          bark
        )
      )

      // Ramificaciones finas
      for (let j = 0; j < 2; j++) {
        const forkStart = branchCurve.getPoint(0.55 + j * 0.18)

        const forkEnd = forkStart.clone().add(
          new THREE.Vector3(
            side * (0.35 + Math.random() * 0.25),
            0.55 + Math.random() * 0.4,
            0
          )
        )

        const forkCurve = new THREE.CatmullRomCurve3([
          forkStart,
          forkStart.clone().lerp(forkEnd, 0.5).add(
            new THREE.Vector3(side * 0.08, 0.15, 0)
          ),
          forkEnd
        ])

        group.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(
              forkCurve,
              12,
              0.025,
              5,
              false
            ),
            bark
          )
        )
      }
    }

    return group
  }

  const trees = [
    deadTree(-9.2, 2, 10, -1.1),
    deadTree(10, 0, 11, 1.2),
    deadTree(-18, -8, 13, 0.8),
    deadTree(18, -10, 12, -0.9),
    deadTree(-5, -25, 8, 0.8),
    deadTree(5, -27, 9, -0.8)
  ]

  // FAROLAS VICTORIANAS

  const lamps = []

  function lamp(x, z, height = 4.4) {
    const group = new THREE.Group()
    group.position.set(x, -0.5, z)
    root.add(group)

    add(
      group,
      new THREE.CylinderGeometry(0.045, 0.13, height, 12),
      iron,
      [0, height / 2, 0]
    )

    add(
      group,
      new THREE.CylinderGeometry(0.28, 0.34, 0.18, 12),
      iron,
      [0, 0.12, 0]
    )

    // CÃ¡mara de luz
    add(
      group,
      new THREE.BoxGeometry(0.66, 0.12, 0.66),
      iron,
      [0, height + 0.08, 0]
    )

    add(
      group,
      new THREE.BoxGeometry(0.4, 0.76, 0.4),
      glassWarm,
      [0, height + 0.52, 0]
    )

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        beam(
          group,
          [sx * 0.25, height + 0.12, sz * 0.25],
          [sx * 0.25, height + 0.92, sz * 0.25],
          0.025,
          iron,
          6
        )
      }
    }

    const cap = add(
      group,
      new THREE.ConeGeometry(0.42, 0.55, 8),
      iron,
      [0, height + 1.13, 0]
    )

    cap.rotation.y = Math.PI / 8

    add(
      group,
      new THREE.SphereGeometry(0.07, 12, 10),
      iron,
      [0, height + 1.45, 0]
    )

    const light = new THREE.PointLight('#e5b985', 9, 13, 2)
    light.position.set(0, height + 0.52, 0)
    group.add(light)

    lamps.push(light)
  }

  lamp(-5.3, 2.8)
  lamp(5.5, 1.1)
  lamp(-14, -12)
  lamp(14, -13)

  // NIEBLA BAJA

  const fogMaterial = new THREE.MeshBasicMaterial({
    color: '#aab4c7',
    transparent: true,
    opacity: 0.045,
    depthWrite: false,
    side: THREE.DoubleSide
  })

  const fogBanks = []

  for (let i = 0; i < 5; i++) {
    const fog = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 4.5),
      fogMaterial.clone()
    )

    fog.rotation.x = -0.12
    fog.position.set(
      i % 2 ? 3 : -3,
      0.25 + i * 0.12,
      -5 - i * 7
    )

    root.add(fog)
    fogBanks.push(fog)
  }


  // ANIMACIÃ“N

  function update(t) {
    christmasTree.update(t)
    clockTower.update(t)

    lamps.forEach((light, i) => {
      light.intensity = 8.5 + Math.sin(t * 1.7 + i * 2.1) * 0.5
    })

    trees.forEach((tree, i) => {
      tree.rotation.z = Math.sin(t * 0.22 + i) * 0.004
    })

    fogBanks.forEach((fog, i) => {
      fog.position.x = (i % 2 ? 3 : -3) +
        Math.sin(t * 0.09 + i) * 1.7

      fog.material.opacity = 0.035 +
        (Math.sin(t * 0.2 + i) + 1) * 0.009
    })

    buildings.forEach((building, i) => {
      building.rotation.z = Math.sin(t * 0.18 + i) * 0.0015
    })
  }

  return { update }
}


