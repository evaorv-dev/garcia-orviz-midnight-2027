import * as THREE from 'three'

export function createChristmasTree(scene) {
  const tree = new THREE.Group()
  tree.position.set(0, -0.45, 2)
  scene.add(tree)
// MINIATURAS VICTORIANAS: COLECCION DE JUGUETES GOTICOS.
  const toyDisplay = new THREE.Group()
  toyDisplay.position.set(0, 0.02, 2.05)
  tree.add(toyDisplay)

  const toyMat = (color, roughness = 0.85, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness })

  const toyBone = toyMat('#e4d9c5')
  const toyBlack = toyMat('#171821')
  const toyRed = toyMat('#792d3b')
  const toyGold = toyMat('#b08a55', 0.45, 0.65)
  const toyBlue = toyMat('#778da7')
  const toyPale = toyMat('#d9d4c8')
  const toyGreen = toyMat('#78805a')
  const toyOrange = toyMat('#a94d2e')
  const toyDark = toyMat('#292632')
  const toyWhite = toyMat('#eee7d9')

  function toyPart(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(sx, sy, sz)
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  function toyBall(parent, material, x, y, z, sx, sy, sz) {
    return toyPart(parent, new THREE.SphereGeometry(1, 12, 10), material, x, y, z, sx, sy, sz)
  }

  function toyRod(parent, material, a, b, radius) {
    const start = new THREE.Vector3(...a)
    const end = new THREE.Vector3(...b)
    const direction = new THREE.Vector3().subVectors(end, start)
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.72, radius, direction.length(), 7),
      material
    )
    mesh.position.copy(start).add(end).multiplyScalar(0.5)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }

  function toyEyes(parent, material, y, z, spacing, size = 0.035) {
    toyBall(parent, material, -spacing, y, z, size, size * 1.25, size * 0.45)
    toyBall(parent, material, spacing, y, z, size, size * 1.25, size * 0.45)
  }

  // JACK: pequena figura de calavera y traje a rayas.
  {
    const figure = new THREE.Group()
    figure.position.set(-1.35, 0, 0.12)
    toyDisplay.add(figure)

    toyPart(figure, new THREE.ConeGeometry(0.13, 0.27, 8), toyBlack, 0, 0.29, 0, 1, 1, 0.8)
    toyBall(figure, toyBone, 0, 0.49, 0, 0.18, 0.17, 0.15)
    toyEyes(figure, toyBlack, 0.52, 0.132, 0.065, 0.045)

    toyRod(figure, toyBlack, [-0.07, 0.36, 0.02], [0.07, 0.36, 0.02], 0.025)
    toyBall(figure, toyRed, 0, 0.35, 0.12, 0.055, 0.025, 0.035)

    toyPart(figure, new THREE.CylinderGeometry(0.075, 0.12, 0.3, 8), toyBlack, 0, 0.14, 0)
    toyRod(figure, toyBlack, [-0.07, 0.24, 0], [-0.17, 0.08, 0.02], 0.025)
    toyRod(figure, toyBlack, [0.07, 0.24, 0], [0.17, 0.08, 0.02], 0.025)
    toyRod(figure, toyBlack, [-0.04, 0.02, 0], [-0.06, -0.02, 0.03], 0.035)
    toyRod(figure, toyBlack, [0.04, 0.02, 0], [0.06, -0.02, 0.03], 0.035)
  }

  // SALLY: muñeca de trapo con vestido de retales.
  {
    const figure = new THREE.Group()
    figure.position.set(-0.82, 0, 0.3)
    toyDisplay.add(figure)

    toyPart(figure, new THREE.ConeGeometry(0.18, 0.34, 8), toyRed, 0, 0.17, 0)
    toyBall(figure, toyPale, 0, 0.43, 0, 0.12, 0.14, 0.11)
    toyBall(figure, toyOrange, 0, 0.56, -0.015, 0.13, 0.07, 0.12)
    toyEyes(figure, toyDark, 0.45, 0.098, 0.043, 0.018)

    toyRod(figure, toyPale, [-0.08, 0.29, 0], [-0.16, 0.13, 0.02], 0.022)
    toyRod(figure, toyPale, [0.08, 0.29, 0], [0.16, 0.13, 0.02], 0.022)

    toyBall(figure, toyBlue, -0.075, 0.17, 0.105, 0.055, 0.075, 0.012)
    toyBall(figure, toyGreen, 0.075, 0.17, 0.105, 0.055, 0.075, 0.012)
    toyBall(figure, toyGold, 0, 0.08, 0.12, 0.045, 0.065, 0.012)
  }

  // ZERO: perro fantasma flotante con nariz luminosa.
  {
    const figure = new THREE.Group()
    figure.position.set(-0.27, 0.29, 0.23)
    toyDisplay.add(figure)

    toyBall(figure, toyWhite, 0, 0.16, 0, 0.19, 0.105, 0.09)
    toyBall(figure, toyWhite, 0.13, 0.2, 0.01, 0.095, 0.09, 0.085)
    toyPart(figure, new THREE.ConeGeometry(0.055, 0.19, 7), toyWhite, 0.13, 0.33, -0.015, 1, 1, 0.8)
    toyRod(figure, toyWhite, [-0.04, 0.21, 0], [-0.17, 0.33, 0], 0.025)
    toyBall(figure, toyBlack, 0.16, 0.22, 0.085, 0.018, 0.02, 0.01)

    const nose = toyBall(figure, toyRed, 0.225, 0.19, 0.04, 0.035, 0.035, 0.035)
    nose.material = new THREE.MeshStandardMaterial({
      color: '#ff7048',
      emissive: '#ff3b18',
      emissiveIntensity: 2.2,
      roughness: 0.3
    })
  }

  // OOGIE BOOGIE: muñeco de saco con costuras.
  {
    const figure = new THREE.Group()
    figure.position.set(0.35, 0, 0.28)
    toyDisplay.add(figure)

    toyBall(figure, toyGreen, 0, 0.3, 0, 0.14, 0.24, 0.12)
    toyBall(figure, toyGreen, 0, 0.52, 0, 0.13, 0.13, 0.12)
    toyEyes(figure, toyBlack, 0.54, 0.105, 0.047, 0.026)

    toyRod(figure, toyGreen, [-0.11, 0.38, 0], [-0.2, 0.2, 0.02], 0.035)
    toyRod(figure, toyGreen, [0.11, 0.38, 0], [0.2, 0.2, 0.02], 0.035)
    toyRod(figure, toyGreen, [-0.06, 0.12, 0], [-0.09, 0.02, 0.02], 0.04)
    toyRod(figure, toyGreen, [0.06, 0.12, 0], [0.09, 0.02, 0.02], 0.04)

    for (let i = 0; i < 5; i++) {
      toyBall(figure, toyDark, -0.08 + i * 0.04, 0.34 + Math.sin(i * 1.4) * 0.07, 0.112, 0.009, 0.009, 0.009)
    }
  }

  // VICTOR: pequeño caballero victoriano.
  {
    const figure = new THREE.Group()
    figure.position.set(0.88, 0, 0.3)
    toyDisplay.add(figure)

    toyBall(figure, toyPale, 0, 0.48, 0, 0.105, 0.12, 0.095)
    toyBall(figure, toyDark, 0, 0.59, -0.01, 0.11, 0.055, 0.1)
    toyPart(figure, new THREE.CylinderGeometry(0.075, 0.11, 0.27, 8), toyDark, 0, 0.18, 0)
    toyRod(figure, toyDark, [-0.06, 0.26, 0], [-0.13, 0.1, 0.02], 0.022)
    toyRod(figure, toyDark, [0.06, 0.26, 0], [0.13, 0.1, 0.02], 0.022)
    toyRod(figure, toyDark, [-0.035, 0.05, 0], [-0.045, -0.02, 0], 0.03)
    toyRod(figure, toyDark, [0.035, 0.05, 0], [0.045, -0.02, 0], 0.03)
    toyBall(figure, toyRed, 0, 0.36, 0.085, 0.025, 0.025, 0.015)
    toyEyes(figure, toyDark, 0.49, 0.088, 0.035, 0.012)
  }

  // EMILY: figura espectral con vestido azul y velo.
  {
    const figure = new THREE.Group()
    figure.position.set(1.38, 0, 0.12)
    toyDisplay.add(figure)

    toyPart(figure, new THREE.ConeGeometry(0.17, 0.35, 9), toyBlue, 0, 0.17, 0)
    toyBall(figure, toyPale, 0, 0.44, 0, 0.115, 0.13, 0.1)
    toyBall(figure, toyBlue, 0, 0.56, -0.025, 0.14, 0.06, 0.11)
    toyEyes(figure, toyDark, 0.45, 0.09, 0.04, 0.018)

    toyRod(figure, toyBlue, [-0.08, 0.29, 0], [-0.16, 0.13, 0.02], 0.023)
    toyRod(figure, toyBlue, [0.08, 0.29, 0], [0.16, 0.13, 0.02], 0.023)

    toyBall(figure, toyGold, 0, 0.08, 0.12, 0.035, 0.045, 0.012)
  }

  toyDisplay.scale.setScalar(0.92)


  const bark = new THREE.MeshStandardMaterial({
    color: '#211923',
    roughness: 0.94
  })

  const foliageMaterials = [
    new THREE.MeshStandardMaterial({ color: '#101c20', roughness: 0.91 }),
    new THREE.MeshStandardMaterial({ color: '#172622', roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: '#202b2b', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#26302e', roughness: 0.92 })
  ]

  const snowMaterial = new THREE.MeshStandardMaterial({
    color: '#c5c6cf',
    roughness: 0.96
  })

  const gold = new THREE.MeshStandardMaterial({
    color: '#b99760',
    metalness: 0.78,
    roughness: 0.28
  })

  const burgundy = new THREE.MeshStandardMaterial({
    color: '#701e35',
    metalness: 0.72,
    roughness: 0.24
  })

  const silver = new THREE.MeshStandardMaterial({
    color: '#aeb6c5',
    metalness: 0.86,
    roughness: 0.22
  })

  const addMesh = (geometry, material, position, parent = tree) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.copy(position)
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const tube = (points, radius, material, segments = 18, castShadow = true) => {
    const curve = new THREE.CatmullRomCurve3(points)
    const object = addMesh(
      new THREE.TubeGeometry(curve, segments, radius, 5, false),
      material,
      new THREE.Vector3()
    )
    object.castShadow = castShadow
    return object
  }

  // TRONCO ESCULTÓRICO

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.13, 1.1, 0.02),
    new THREE.Vector3(-0.14, 2.5, 0.05),
    new THREE.Vector3(0.12, 3.8, -0.04),
    new THREE.Vector3(-0.09, 5.3, 0.02),
    new THREE.Vector3(0.04, 6.7, 0)
  ])

  addMesh(
    new THREE.TubeGeometry(trunkCurve, 72, 0.17, 10, false),
    bark,
    new THREE.Vector3()
  )

  // RAÍCES VISIBLES

  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI * 2 / 7

    const points = [
      new THREE.Vector3(0, 0.35, 0),
      new THREE.Vector3(
        Math.cos(angle) * 0.28,
        0.13,
        Math.sin(angle) * 0.28
      ),
      new THREE.Vector3(
        Math.cos(angle) * 0.72,
        0.025,
        Math.sin(angle) * 0.72
      )
    ]

    tube(points, 0.075, bark, 12)
  }

  // RAMAS ORGÁNICAS EN CAPAS

  const branchCurves = []

  const levels = 9

  for (let levelIndex = 0; levelIndex < levels; levelIndex++) {
    const progress = levelIndex / (levels - 1)
    const height = 0.8 + progress * 5.65
    const radius = 2.25 * Math.pow(1 - progress, 0.82) + 0.12
    const branchCount = levelIndex < 6 ? 9 : 7

    for (let i = 0; i < branchCount; i++) {
      const angle =
        i * Math.PI * 2 / branchCount +
        levelIndex * 0.47

      const length = radius * (0.78 + Math.random() * 0.22)

      const direction = new THREE.Vector3(
        Math.cos(angle),
        0,
        Math.sin(angle)
      )

      const start = new THREE.Vector3(
        0,
        height,
        0
      )

      const middle = start.clone().add(
        direction.clone().multiplyScalar(length * 0.48)
      )

      middle.y += 0.19 + Math.random() * 0.12

      const end = start.clone().add(
        direction.clone().multiplyScalar(length)
      )

      end.y += 0.48 + Math.random() * 0.2

      const curve = new THREE.CatmullRomCurve3([
        start,
        middle,
        end
      ])

      branchCurves.push(curve)

      const branch = addMesh(
        new THREE.TubeGeometry(
          curve,
          18,
          0.045 * (1 - progress * 0.55),
          6,
          false
        ),
        bark,
        new THREE.Vector3()
      )

      // Ramificaciones pequeñas

      for (let j = 0; j < 3; j++) {
        const t = 0.35 + j * 0.2
        const origin = curve.getPoint(t)

        const side = direction.clone().applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          (j % 2 === 0 ? 1 : -1) * (0.45 + Math.random() * 0.35)
        )

        const twigEnd = origin.clone().add(
          side.multiplyScalar(length * (0.28 + Math.random() * 0.12))
        )

        twigEnd.y += 0.22

        const twigCurve = new THREE.CatmullRomCurve3([
          origin,
          origin.clone().lerp(twigEnd, 0.55).add(
            new THREE.Vector3(0, 0.12, 0)
          ),
          twigEnd
        ])

        const twig = addMesh(
          new THREE.TubeGeometry(twigCurve, 10, 0.018, 5, false),
          bark,
          new THREE.Vector3()
        )
        twig.castShadow = false
      }

      // Nieve sobre una parte de las ramas

      if ((levelIndex + i) % 3 === 0) {
        const snowPoints = [
          curve.getPoint(0.48).add(new THREE.Vector3(0, 0.035, 0)),
          curve.getPoint(0.7).add(new THREE.Vector3(0, 0.045, 0)),
          curve.getPoint(0.9).add(new THREE.Vector3(0, 0.035, 0))
        ]

        tube(snowPoints, 0.026, snowMaterial, 10, false)
      }
    }
  }

  // FOLLAJE: AGUJAS INSTANCIADAS

  const needleGeometry = new THREE.ConeGeometry(0.025, 0.22, 4)

  const needleCount = 1250
  const needles = []

  for (let materialIndex = 0; materialIndex < foliageMaterials.length; materialIndex++) {
    const count = Math.floor(needleCount / foliageMaterials.length)

    const mesh = new THREE.InstancedMesh(
      needleGeometry,
      foliageMaterials[materialIndex],
      count
    )

    mesh.castShadow = false
    mesh.receiveShadow = true

    const dummy = new THREE.Object3D()

    for (let i = 0; i < count; i++) {
      const height = 0.55 + Math.random() * 6.05
      const progress = height / 7

      const maxRadius = 2.25 * Math.pow(1 - progress, 0.82) + 0.1
      const angle = Math.random() * Math.PI * 2
      const distance = Math.sqrt(Math.random()) * maxRadius

      dummy.position.set(
        Math.cos(angle) * distance,
        height,
        Math.sin(angle) * distance
      )

      const direction = new THREE.Vector3(
        Math.cos(angle) * (0.75 + Math.random() * 0.35),
        0.2 + Math.random() * 0.65,
        Math.sin(angle) * (0.75 + Math.random() * 0.35)
      ).normalize()

      dummy.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction
      )

      const scale = 0.65 + Math.random() * 0.75

      dummy.scale.set(
        scale,
        scale * (0.8 + Math.random() * 0.5),
        scale
      )

      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
    tree.add(mesh)
    needles.push(mesh)
  }

  // GUIRNALDA HELICOIDAL

  const garlandPoints = []

  for (let i = 0; i <= 280; i++) {
    const t = i / 280
    const angle = t * Math.PI * 2 * 6.5
    const radius = 2.15 * Math.pow(1 - t, 0.88) + 0.08

    garlandPoints.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0.55 + t * 6.25,
        Math.sin(angle) * radius
      )
    )
  }

  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints)

  const garlandMaterial = new THREE.MeshStandardMaterial({
    color: '#9b6b9f',
    metalness: 0.68,
    roughness: 0.35,
    emissive: '#51285e',
    emissiveIntensity: 0.7
  })

  const garland = addMesh(
    new THREE.TubeGeometry(garlandCurve, 280, 0.019, 5, false),
    garlandMaterial,
    new THREE.Vector3()
  )
  garland.castShadow = false

  // LUCES DECORATIVAS

  const lights = []

  const lightColors = [
    '#f5d6a0',
    '#bd8bdb',
    '#b94b67',
    '#d8d9ef'
  ]

  const bulbGeometry = new THREE.SphereGeometry(0.043, 10, 8)

  for (let i = 0; i < 56; i++) {
    const t = i / 56
    const angle = t * Math.PI * 2 * 6.5
    const radius = 2.15 * Math.pow(1 - t, 0.88) + 0.08

    const color = lightColors[i % lightColors.length]

    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.5,
      roughness: 0.25
    })

    const bulb = addMesh(
      bulbGeometry,
      material,
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0.55 + t * 6.25,
        Math.sin(angle) * radius
      )
    )

    bulb.castShadow = false
    lights.push(bulb)
  }

  // ADORNOS METÁLICOS Y CAMPANAS

  const ornaments = []

  // ADORNOS ESPECIALES: LUNAS Y ENGRANAJES VICTORIANOS.
  const moonShape = new THREE.Shape()
  moonShape.moveTo(0.13, 0.16)
  moonShape.quadraticCurveTo(-0.25, 0.28, -0.29, -0.08)
  moonShape.quadraticCurveTo(-0.30, -0.34, 0.02, -0.32)
  moonShape.quadraticCurveTo(-0.13, -0.12, 0.13, 0.16)

  const moonGeometry = new THREE.ExtrudeGeometry(moonShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.012,
    bevelThickness: 0.012
  })

  const gearShape = new THREE.Shape()
  for (let i = 0; i < 24; i++) {
    const angle = i / 24 * Math.PI * 2
    const radius = i % 2 === 0 ? 0.145 : 0.115
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (i === 0) gearShape.moveTo(x, y)
    else gearShape.lineTo(x, y)
  }
  gearShape.closePath()

  const gearGeometry = new THREE.ExtrudeGeometry(gearShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.01,
    bevelThickness: 0.01
  })

  const ornamentTypes = [
    { geometry: new THREE.SphereGeometry(0.105, 18, 14), material: burgundy },
    { geometry: new THREE.SphereGeometry(0.085, 18, 14), material: gold },
    { geometry: new THREE.OctahedronGeometry(0.11, 1), material: silver },
    { geometry: moonGeometry, material: gold },
    { geometry: gearGeometry, material: silver }
  ]

  for (let i = 0; i < 24; i++) {
    const progress = 0.16 + Math.random() * 0.73
    const angle = Math.random() * Math.PI * 2
    const radius = 2.05 * Math.pow(1 - progress, 0.88) + 0.08

    const type = ornamentTypes[i % ornamentTypes.length]

    const ornament = addMesh(
      type.geometry,
      type.material,
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0.65 + progress * 6.1,
        Math.sin(angle) * radius
      )
    )

    ornament.userData.phase = Math.random() * Math.PI * 2
    ornament.userData.speed = 0.25 + Math.random() * 0.2

    ornaments.push(ornament)

    // Pequeño enganche metálico

    const hook = addMesh(
      new THREE.TorusGeometry(0.035, 0.009, 5, 10),
      gold,
      new THREE.Vector3(
        ornament.position.x,
        ornament.position.y + 0.105,
        ornament.position.z
      )
    )
    hook.castShadow = false
  }

  // ESTRELLA ORNAMENTAL TRIDIMENSIONAL

  const starShape = new THREE.Shape()

  const outerRadius = 0.38
  const innerRadius = 0.17

  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + i * Math.PI / 5
    const radius = i % 2 === 0 ? outerRadius : innerRadius

    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius

    if (i === 0) starShape.moveTo(x, y)
    else starShape.lineTo(x, y)
  }

  starShape.closePath()

  const starGeometry = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035
  })

  const starMaterial = new THREE.MeshStandardMaterial({
    color: '#e8d1a2',
    metalness: 0.78,
    roughness: 0.22,
    emissive: '#b98a43',
    emissiveIntensity: 1.5
  })

  const star = addMesh(
    starGeometry,
    starMaterial,
    new THREE.Vector3(0, 7.12, 0)
  )

  star.rotation.z = 0.12

  const starCore = addMesh(
    new THREE.SphereGeometry(0.075, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#fff0c8' }),
    new THREE.Vector3(0, 7.12, 0.09)
  )

  const starLight = new THREE.PointLight('#d9b2ff', 13, 9)
  starLight.position.set(0, 7.2, 0.3)
  tree.add(starLight)

  // PARTÍCULAS ALREDEDOR DEL ÁRBOL

  const particleCount = 100
  const positions = new Float32Array(particleCount * 3)

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2
    const radius = 2.25 + Math.random() * 1.15

    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = Math.random() * 7.8
    positions[i * 3 + 2] = Math.sin(angle) * radius
  }

  const particleGeometry = new THREE.BufferGeometry()

  particleGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3)
  )

  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: '#d8c6e8',
      size: 0.045,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    })
  )

  tree.add(particles)

  // ANIMACIÓN

  return {
    update(elapsed) {
      tree.rotation.y = Math.sin(elapsed * 0.2) * 0.018

      star.rotation.y = Math.sin(elapsed * 0.65) * 0.12
      star.rotation.z = 0.12 + Math.sin(elapsed * 0.4) * 0.035

      starCore.scale.setScalar(
        1 + Math.sin(elapsed * 2.2) * 0.08
      )

      starLight.intensity = 12 + Math.sin(elapsed * 2.2) * 3

      lights.forEach((light, index) => {
        const pulse = 0.85 + Math.sin(elapsed * 2.4 + index * 1.7) * 0.25
        light.material.emissiveIntensity = pulse * 1.5
        light.scale.setScalar(0.9 + pulse * 0.1)
      })

      ornaments.forEach((ornament) => {
        ornament.rotation.y = elapsed * ornament.userData.speed +
          ornament.userData.phase

        ornament.rotation.x =
          Math.sin(elapsed * 0.7 + ornament.userData.phase) * 0.08
      })

      particles.rotation.y = elapsed * 0.055
      particles.rotation.x = Math.sin(elapsed * 0.25) * 0.025
    }
  }
}
