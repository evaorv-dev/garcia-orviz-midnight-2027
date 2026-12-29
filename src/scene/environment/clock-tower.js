import * as THREE from 'three'

export function createClockTower(scene) {
  const tower = new THREE.Group()
  tower.name = 'The Gothic Clock Tower'
  tower.position.set(-13, -0.5, -8)
  scene.add(tower)

  const stone = new THREE.MeshStandardMaterial({
    color: '#383343', roughness: 0.96
  })

  const stoneLight = new THREE.MeshStandardMaterial({
    color: '#514958', roughness: 0.92
  })

  const stoneDark = new THREE.MeshStandardMaterial({
    color: '#201c2a', roughness: 0.98
  })

  const roofMat = new THREE.MeshStandardMaterial({
    color: '#171c2b', roughness: 0.83, metalness: 0.18
  })

  const iron = new THREE.MeshStandardMaterial({
    color: '#353442', roughness: 0.58, metalness: 0.75
  })

  const gold = new THREE.MeshStandardMaterial({
    color: '#aa895c', roughness: 0.42, metalness: 0.72
  })

  const glass = new THREE.MeshStandardMaterial({
    color: '#a77ba9',
    emissive: '#713d83',
    emissiveIntensity: 0.65,
    roughness: 0.3,
    side: THREE.DoubleSide
  })

  const clockFace = new THREE.MeshStandardMaterial({
    color: '#c4bba9',
    roughness: 0.9,
    emissive: '#423b36',
    emissiveIntensity: 0.12
  })

  function add(geometry, material, position, parent = tower) {
    const object = new THREE.Mesh(geometry, material)
    object.position.set(...position)
    object.castShadow = true
    object.receiveShadow = true
    parent.add(object)
    return object
  }

  function box(material, position, size, parent = tower) {
    return add(new THREE.BoxGeometry(...size), material, position, parent)
  }

  function sphere(material, position, scale, parent = tower) {
    const object = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      material
    )
    object.position.set(...position)
    object.scale.set(...scale)
    object.castShadow = true
    object.receiveShadow = true
    parent.add(object)
    return object
  }

  function cylinder(material, position, radiusTop, radiusBottom, height, segments = 16) {
    return add(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
      material,
      position
    )
  }

  function tube(points, radius, material, parent = tower) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(p => new THREE.Vector3(...p))
    )

    return add(
      new THREE.TubeGeometry(curve, 32, radius, 8, false),
      material,
      [0, 0, 0],
      parent
    )
  }

  // CUERPO ARQUITECTÃ“NICO.
  box(stone, [0, 4.65, 0], [3.65, 9.3, 3.35])

  // ZÃ³calo monumental.
  for (const y of [0.18, 0.42, 0.72]) {
    box(stoneDark, [0, y, 0], [4.1, 0.13, 3.8])
  }

  // Bloques de piedra y juntas de fachada.
  for (let row = 0; row < 15; row++) {
    const y = 0.95 + row * 0.53

    for (let col = 0; col < 4; col++) {
      const x = -1.35 + col * 0.9 + (row % 2) * 0.12

      box(
        row % 3 === 0 ? stoneLight : stoneDark,
        [x, y, 1.682],
        [0.78, 0.018, 0.012]
      )
    }
  }

  // PILASTRAS VERTICALES.
  for (const side of [-1, 1]) {
    for (const z of [-1.25, 1.25]) {
      box(stoneDark, [side * 1.72, 4.8, z], [0.23, 8.7, 0.25])

      for (let y = 1.2; y < 9; y += 1.05) {
        box(stoneLight, [side * 1.72, y, z], [0.29, 0.075, 0.31])
      }
    }
  }

  // CORNISAS ESCALONADAS.
  for (const y of [0.85, 3.1, 9.2, 9.65, 10.05]) {
    box(stoneDark, [0, y, 0], [4.15, 0.18, 3.85])
    box(stoneLight, [0, y + 0.11, 0], [3.95, 0.075, 3.65])
  }

  // CONTRAFUERTES.
  for (const side of [-1, 1]) {
    const support = box(
      stoneDark,
      [side * 1.92, 4.85, 0],
      [0.48, 9.4, 3.75]
    )

    support.rotation.z = side * 0.025

    for (let y = 1; y < 9.5; y += 1.5) {
      box(stoneLight, [side * 1.95, y, 0], [0.58, 0.14, 3.9])
    }

    // Remates superiores.
    cylinder(stoneLight, [side * 1.95, 9.8, 0], 0.34, 0.48, 0.35, 8)
    cylinder(roofMat, [side * 1.95, 10.25, 0], 0.02, 0.32, 0.65, 8)
  }

  // VENTANAS OJIVALES.
  function gothicWindow(y, width, height) {
    const group = new THREE.Group()
    group.position.set(0, y, 1.73)
    tower.add(group)

    // Hueco profundo.
    const backing = add(
      new THREE.PlaneGeometry(width, height),
      stoneDark,
      [0, 0, 0],
      group
    )

    backing.material = stoneDark
    backing.material.side = THREE.DoubleSide

    // Vidriera.
    add(
      new THREE.PlaneGeometry(width * 0.72, height * 0.77),
      glass,
      [0, 0, 0.025],
      group
    )

    // Marco ojival mediante dos curvas.
    const half = width / 2
    const base = -height / 2
    const shoulder = height * 0.25
    const peak = height / 2

    tube([
      [-half, base, 0.07],
      [-half, shoulder, 0.07],
      [-half * 0.55, peak * 0.8, 0.07],
      [0, peak, 0.07]
    ], 0.065, stoneLight, group)

    tube([
      [0, peak, 0.07],
      [half * 0.55, peak * 0.8, 0.07],
      [half, shoulder, 0.07],
      [half, base, 0.07]
    ], 0.065, stoneLight, group)

    // Parteluz central.
    box(stoneLight, [0, 0, 0.09], [0.055, height * 0.75, 0.1], group)

    // TravesaÃ±o.
    box(stoneLight, [0, -height * 0.12, 0.09], [width * 0.72, 0.055, 0.1], group)

    // Base de la ventana.
    box(stoneDark, [0, base - 0.04, 0.02], [width + 0.25, 0.12, 0.28], group)
  }

  gothicWindow(2.0, 0.72, 1.55)
  gothicWindow(4.65, 0.72, 1.55)
  gothicWindow(10.65, 0.65, 1.35)

  // PLACA DE AUTORIA GARCIA ORVIZ.
  // Una firma artesanal integrada en la fachada victoriana.
  const authorPlate = new THREE.Group()
  authorPlate.position.set(0, 3.32, 1.78)
  tower.add(authorPlate)
  authorPlate.scale.set(1.8, 1.45, 1)

  // Base de bronce envejecido.
  const plateBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.76, 0.12),
    iron
  )
  plateBase.castShadow = true
  plateBase.receiveShadow = true
  authorPlate.add(plateBase)

  // Marco exterior dorado.
  function plateBar(x, y, width, height, z = 0.071) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, 0.018),
      gold
    )
    bar.position.set(x, y, z)
    authorPlate.add(bar)
  }

  plateBar(0, 0.345, 1.88, 0.025)
  plateBar(0, -0.345, 1.88, 0.025)
  plateBar(-0.94, 0, 0.025, 0.69)
  plateBar(0.94, 0, 0.025, 0.69)

  // Pequeños remaches.
  for (const x of [-0.84, 0.84]) {
    for (const y of [-0.25, 0.25]) {
      const rivet = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 8),
        gold
      )
      rivet.position.set(x, y, 0.085)
      authorPlate.add(rivet)
    }
  }

  // Inscripción tipográfica sobre una textura artesanal.
  const plateCanvas = document.createElement('canvas')
  plateCanvas.width = 2048
  plateCanvas.height = 720

  const plateContext = plateCanvas.getContext('2d')

  plateContext.clearRect(0, 0, 2048, 720)
  plateContext.textAlign = 'center'
  plateContext.textBaseline = 'middle'

  // TITULO PRINCIPAL.
  plateContext.font = 'bold 200px Georgia'
  plateContext.lineWidth = 10
  plateContext.strokeStyle = '#211b22'
  plateContext.strokeText('G/O · 2027', 1024, 145)
  plateContext.fillStyle = '#e5c994'
  plateContext.fillText('G/O · 2027', 1024, 145)

  // SEPARADOR ORNAMENTAL.
  plateContext.beginPath()
  plateContext.moveTo(300, 280)
  plateContext.lineTo(1748, 280)
  plateContext.lineWidth = 6
  plateContext.strokeStyle = '#aa895c'
  plateContext.stroke()

  // AUTORIA.
  plateContext.font = 'bold 145px Georgia'
  plateContext.lineWidth = 10
  plateContext.strokeStyle = '#211b22'
  plateContext.strokeText('DESIGNED & CODED BY EVA', 1024, 410, 1850)
  plateContext.fillStyle = '#ffe8b8'
  plateContext.fillText('DESIGNED & CODED BY EVA', 1024, 410, 1850)

  // DEDICATORIA.
  plateContext.font = 'bold 150px Georgia'
  plateContext.lineWidth = 10
  plateContext.strokeStyle = '#211b22'
  plateContext.strokeText('FOR LIA & ALBERTO', 1024, 590, 1850)
  plateContext.fillStyle = '#ffe8b8'
  plateContext.fillText('FOR LIA & ALBERTO', 1024, 590, 1850)

  const plateTexture = new THREE.CanvasTexture(plateCanvas)
  plateTexture.colorSpace = THREE.SRGBColorSpace
  plateTexture.anisotropy = 8
  plateTexture.minFilter = THREE.LinearMipmapLinearFilter
  plateTexture.magFilter = THREE.LinearFilter
  plateTexture.generateMipmaps = true
  const inscription = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 0.625),
    new THREE.MeshBasicMaterial({
      map: plateTexture,
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide
    })
  )

  inscription.position.set(0, 0, 0.085)
  authorPlate.add(inscription)
  // ESFERA DEL RELOJ.
  const clock = new THREE.Group()
  clock.position.set(0, 7.25, 1.91)
  tower.add(clock)

  // Marco pÃ©treo exterior.
  add(
    new THREE.CylinderGeometry(1.63, 1.63, 0.18, 64),
    stoneDark,
    [0, 0, 0],
    clock
  ).rotation.x = Math.PI / 2

  // Aro exterior.
  add(
    new THREE.TorusGeometry(1.56, 0.105, 16, 96),
    gold,
    [0, 0, 0.13],
    clock
  )

  add(
    new THREE.TorusGeometry(1.43, 0.035, 10, 96),
    stoneLight,
    [0, 0, 0.145],
    clock
  )

  // Esfera.
  add(
    new THREE.CircleGeometry(1.42, 96),
    clockFace,
    [0, 0, 0.12],
    clock
  )

  // Anillo interior decorativo.
  add(
    new THREE.TorusGeometry(1.25, 0.012, 8, 96),
    gold,
    [0, 0, 0.15],
    clock
  )

  // FILIGRANAS MECÃNICAS: GUIÃ‘O A LOS CIRCUITOS Y AL CÃ“DIGO.
  // Se integran en el aro exterior sin cubrir los nÃºmeros ni las agujas.
  const circuitPaths = [
    [[-0.42, 1.37, 0.17], [-0.30, 1.43, 0.17], [-0.12, 1.43, 0.17]],
    [[0.42, 1.37, 0.17], [0.30, 1.43, 0.17], [0.12, 1.43, 0.17]],
    [[-0.42, -1.37, 0.17], [-0.30, -1.43, 0.17], [-0.12, -1.43, 0.17]],
    [[0.42, -1.37, 0.17], [0.30, -1.43, 0.17], [0.12, -1.43, 0.17]]
  ]

  for (const path of circuitPaths) {
    tube(path, 0.012, iron, clock, 12)
    const endpoint = path[path.length - 1]
    sphere(gold, endpoint, [0.025, 0.025, 0.018], clock)
  }

  // PequeÃ±os nodos metÃ¡licos de aspecto electrÃ³nico.
  for (const x of [-0.42, 0.42]) {
    sphere(gold, [x, 1.37, 0.17], [0.025, 0.025, 0.018], clock)
    sphere(gold, [x, -1.37, 0.17], [0.025, 0.025, 0.018], clock)
  }

  // Marcas horarias.
  for (let i = 0; i < 60; i++) {
    const angle = i / 60 * Math.PI * 2
    const major = i % 5 === 0

    const marker = box(
      gold,
      [
        Math.sin(angle) * (major ? 1.27 : 1.32),
        Math.cos(angle) * (major ? 1.27 : 1.32),
        0.17
      ],
      [major ? 0.045 : 0.018, major ? 0.12 : 0.055, 0.025],
      clock
    )

    marker.rotation.z = -angle
  }

  // NÃšMEROS ROMANOS CON GEOMETRÃA REAL.
  const numeralShapes = {
    I: 'M 0 0 L 0 0.23',
    V: 'M -0.055 0.23 L 0 0 L 0.055 0.23',
    X: 'M -0.055 0 L 0.055 0.23 M 0.055 0 L -0.055 0.23'
  }

  function makeNumeral(text, x, y) {
    const group = new THREE.Group()
    group.position.set(x, y, 0.19)
    clock.add(group)

    const charWidth = 0.115
    const total = text.length * charWidth

    for (let i = 0; i < text.length; i++) {
      const shape = numeralShapes[text[i]]
      if (!shape) continue

      const geometry = new THREE.BufferGeometry()
      const vertices = []

      const commands = shape.match(/[ML]\s*-?[\d.]+\s+-?[\d.]+/g) || []

      let previous = null

      for (const command of commands) {
        const values = command.match(/-?[\d.]+/g).map(Number)
        const point = [values[0], values[1], 0]

        if (previous) {
          vertices.push(...previous, ...point)
        }

        previous = point
      }

      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
      )

      const lines = new THREE.LineSegments(
        geometry,
        new THREE.LineBasicMaterial({ color: '#aa895c' })
      )

      lines.position.x = i * charWidth - total / 2
      lines.position.y = -0.11
      group.add(lines)
    }
  }

  const numerals = [
    ['XII', 0, 1.05],
    ['I', 0.65, 0.9],
    ['II', 0.95, 0.52],
    ['III', 1.05, 0],
    ['IV', 0.65, -0.85],
    ['V', 0, -1.05],
    ['VI', 0, -1.05],
    ['VII', -0.65, -0.85],
    ['VIII', -0.98, -0.52],
    ['IX', -1.05, 0],
    ['X', -0.92, 0.58],
    ['XI', -0.62, 0.9]
  ]

  for (const [label, x, y] of numerals) {
    makeNumeral(label, x, y)
  }

  // AGUJAS.
  const hands = new THREE.Group()
  hands.position.set(0, 0, 0.25)
  clock.add(hands)

  const hourHand = box(
    iron,
    [0, 0.25, 0],
    [0.075, 0.58, 0.045],
    hands
  )

  hourHand.position.y = 0.25

  const minuteHand = box(
    gold,
    [0, 0.40, 0],
    [0.045, 0.88, 0.035],
    hands
  )

  minuteHand.position.y = 0.40

  sphere(gold, [0, 0, 0.045], [0.105, 0.105, 0.07], hands)

  // DECORACIÃ“N SUPERIOR DEL RELOJ.
  for (const side of [-1, 1]) {
    const ornament = sphere(
      gold,
      [side * 1.73, 7.25, 1.95],
      [0.12, 0.22, 0.12]
    )
    ornament.rotation.z = side * 0.3
  }

  // TEJADO DE PIZARRA.
  const roofBase = cylinder(
    roofMat,
    [0, 11.4, 0],
    0.05,
    2.45,
    3.5,
    8
  )

  roofBase.rotation.y = Math.PI / 8

  // Nervaduras del tejado.
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4

    tube([
      [Math.cos(angle) * 2.25, 10.2, Math.sin(angle) * 2.25],
      [Math.cos(angle) * 1.45, 11.3, Math.sin(angle) * 1.45],
      [Math.cos(angle) * 0.7, 12.3, Math.sin(angle) * 0.7],
      [0, 13.15, 0]
    ], 0.035, iron)
  }

  // PinÃ¡culos.
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2 + Math.PI / 4
    const x = Math.cos(angle) * 1.8
    const z = Math.sin(angle) * 1.8

    cylinder(iron, [x, 12.3, z], 0.025, 0.075, 1.5, 8)
    sphere(gold, [x, 13.08, z], [0.09, 0.12, 0.09])
  }

  // AGUJA CENTRAL.
  cylinder(gold, [0, 13.8, 0], 0.025, 0.055, 1.8, 12)
  sphere(gold, [0, 14.75, 0], [0.12, 0.12, 0.12])

  const finial = add(
    new THREE.ConeGeometry(0.11, 0.38, 8),
    gold,
    [0, 15.0, 0]
  )

  // GÃRGOLAS LATERALES.
  for (const side of [-1, 1]) {
    const gargoyle = new THREE.Group()
    gargoyle.position.set(side * 2.05, 9.85, 0.95)
    tower.add(gargoyle)

    sphere(stoneDark, [0, 0, 0], [0.23, 0.25, 0.28], gargoyle)
    sphere(stoneLight, [side * 0.10, 0.18, 0.08], [0.13, 0.12, 0.13], gargoyle)

    const horn = add(
      new THREE.ConeGeometry(0.08, 0.42, 8),
      stoneDark,
      [side * 0.12, 0.38, 0],
      gargoyle
    )
    horn.rotation.z = -side * 0.45
  }

  // ILUMINACIÃ“N.
  const clockLight = new THREE.PointLight('#c6a4d5', 8, 11)
  clockLight.position.set(0, 7.25, 3.5)
  tower.add(clockLight)

  const windowLight = new THREE.PointLight('#d4a9d8', 2.5, 5)
  windowLight.position.set(0, 4.6, 2.2)
  tower.add(windowLight)

  return {
    update(elapsed) {
      minuteHand.rotation.z = -elapsed * 0.08
      hourHand.rotation.z = -elapsed * 0.008

      tower.rotation.z = Math.sin(elapsed * 0.3) * 0.0015

      clockLight.intensity = 7.5 + Math.sin(elapsed * 2) * 0.8
    }
  }
}







