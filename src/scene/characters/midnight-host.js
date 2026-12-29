import * as THREE from 'three'

export function createMidnightHost() {
  const root = new THREE.Group()
  root.name = 'The Christmas Midnight Host'

  const bone = new THREE.MeshStandardMaterial({
    color: '#e5dfd1',
    roughness: 0.78
  })

  const boneShadow = new THREE.MeshStandardMaterial({
    color: '#bcb3a4',
    roughness: 0.9
  })

  const black = new THREE.MeshStandardMaterial({
    color: '#08080c',
    roughness: 0.98
  })

  const coat = new THREE.MeshStandardMaterial({
    color: '#551522',
    roughness: 0.88
  })

  const coatLight = new THREE.MeshStandardMaterial({
    color: '#782334',
    roughness: 0.84
  })

  const coatDark = new THREE.MeshStandardMaterial({
    color: '#2b1019',
    roughness: 0.92
  })

  const fur = new THREE.MeshStandardMaterial({
    color: '#d8d1c5',
    roughness: 1
  })

  const gold = new THREE.MeshStandardMaterial({
    color: '#b69a69',
    metalness: 0.76,
    roughness: 0.3
  })

  const leather = new THREE.MeshStandardMaterial({
    color: '#171419',
    roughness: 0.8
  })

  function mesh(parent, geometry, material, position = [0, 0, 0], scale, castShadow = true) {
    const object = new THREE.Mesh(geometry, material)
    object.position.set(...position)

    if (scale) object.scale.set(...scale)

    object.castShadow = castShadow
    object.receiveShadow = true

    parent.add(object)
    return object
  }

  function sphere(parent, material, position, scale, detail = 24) {
    const object = mesh(
      parent,
      new THREE.SphereGeometry(1, detail, detail),
      material,
      position,
      scale
    )

    object.castShadow = Math.max(...scale) > 0.045

    return object
  }

  function tube(parent, points, radius, material, segments = 24) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(point => new THREE.Vector3(...point))
    )

    return mesh(
      parent,
      new THREE.TubeGeometry(curve, segments, radius, 8, false),
      material,
      [0, 0, 0],
      undefined,
      false
    )
  }

  function limb(parent, start, end, radius, material = bone) {
    const a = new THREE.Vector3(...start)
    const b = new THREE.Vector3(...end)
    const direction = new THREE.Vector3().subVectors(b, a)

    const part = mesh(
      parent,
      new THREE.CylinderGeometry(
        radius * 0.72,
        radius,
        direction.length(),
        12
      ),
      material,
      [
        (a.x + b.x) / 2,
        (a.y + b.y) / 2,
        (a.z + b.z) / 2
      ]
    )

    part.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    )

    sphere(parent, material, start, [radius, radius, radius], 12)
    sphere(parent, material, end, [radius * 0.8, radius * 0.8, radius * 0.8], 12)

    return part
  }

  // CUERPO

  const body = new THREE.Group()
  body.position.y = 2.45
  root.add(body)

  // Abrigo de silueta alargada.

  const coatShape = new THREE.Shape()

  coatShape.moveTo(-0.31, 0.58)
  coatShape.quadraticCurveTo(-0.43, 0.25, -0.37, -0.22)
  coatShape.lineTo(-0.55, -0.93)
  coatShape.quadraticCurveTo(-0.34, -1.02, -0.12, -0.96)
  coatShape.lineTo(0, -0.88)
  coatShape.lineTo(0.12, -0.96)
  coatShape.quadraticCurveTo(0.34, -1.02, 0.55, -0.93)
  coatShape.lineTo(0.37, -0.22)
  coatShape.quadraticCurveTo(0.43, 0.25, 0.31, 0.58)
  coatShape.quadraticCurveTo(0, 0.72, -0.31, 0.58)

  const coatGeometry = new THREE.ExtrudeGeometry(coatShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.045
  })

  const coatBody = mesh(
    body,
    coatGeometry,
    coat,
    [0, 0, -0.17]
  )

  coatBody.castShadow = true

  // Chaleco interior.

  const waistcoat = sphere(
    body,
    coatDark,
    [0, -0.05, 0.185],
    [0.19, 0.48, 0.035]
  )

  // Solapas asimétricas.

  for (const side of [-1, 1]) {
    const lapel = mesh(
      body,
      new THREE.BoxGeometry(0.16, 0.48, 0.055),
      coatLight,
      [side * 0.13, 0.35, 0.19]
    )

    lapel.rotation.z = side * -0.27

    tube(body, [
      [side * 0.08, 0.57, 0.235],
      [side * 0.20, 0.32, 0.245],
      [side * 0.13, 0.08, 0.245]
    ], 0.022, gold)
  }

  // Cuello de piel.

  sphere(body, fur, [0, 0.61, 0], [0.35, 0.13, 0.27])

  // Cuello óseo largo.

  mesh(
    body,
    new THREE.CylinderGeometry(0.065, 0.085, 0.48, 16),
    bone,
    [0, 0.88, 0]
  )

  // Cinturón.

  mesh(
    body,
    new THREE.BoxGeometry(0.76, 0.14, 0.43),
    leather,
    [0, -0.29, 0]
  )

  mesh(
    body,
    new THREE.BoxGeometry(0.17, 0.18, 0.045),
    gold,
    [0, -0.29, 0.225]
  )

  mesh(
    body,
    new THREE.BoxGeometry(0.075, 0.09, 0.018),
    leather,
    [0, -0.29, 0.252]
  )

  // Botones antiguos.

  for (let i = 0; i < 5; i++) {
    sphere(
      body,
      gold,
      [0, 0.16 - i * 0.15, 0.23],
      [0.035, 0.035, 0.018],
      12
    )
  }

  // Costuras decorativas del abrigo.

  for (const side of [-1, 1]) {
    tube(body, [
      [side * 0.29, -0.22, 0.20],
      [side * 0.34, -0.53, 0.18],
      [side * 0.45, -0.90, 0.14]
    ], 0.012, gold)

    // Borde inferior de piel.

    tube(body, [
      [side * 0.08, -0.88, 0.19],
      [side * 0.24, -0.96, 0.19],
      [side * 0.43, -0.92, 0.15]
    ], 0.045, fur)
  }

  // PIERNAS

  for (const side of [-1, 1]) {
    const x = side * 0.18

    limb(root, [x, 1.94, 0], [x + side * 0.035, 0.92, 0], 0.062)
    limb(root, [x + side * 0.035, 0.92, 0], [x, 0.23, 0], 0.043)

    // Botas puntiagudas.

    sphere(
      root,
      leather,
      [x, 0.13, -0.045],
      [0.115, 0.095, 0.23]
    )

    sphere(
      root,
      leather,
      [x, 0.105, 0.13],
      [0.085, 0.065, 0.19]
    )

    // Polainas.

    sphere(
      root,
      fur,
      [x, 0.31, 0],
      [0.082, 0.055, 0.085]
    )
  }

  // BRAZOS ARTICULADOS

  const arms = []

  for (const side of [-1, 1]) {
    const arm = new THREE.Group()
    arm.position.set(side * 0.34, 0.43, 0)
    body.add(arm)
    arms.push(arm)

    // Brazo superior.

    limb(
      arm,
      [0, 0, 0],
      [side * 0.19, -0.46, 0],
      0.064,
      coatDark
    )

    // Antebrazo.

    limb(
      arm,
      [side * 0.19, -0.46, 0],
      [side * 0.31, -0.85, 0],
      0.045,
      coat
    )

    // Puño de piel.

    sphere(
      arm,
      fur,
      [side * 0.31, -0.93, 0],
      [0.095, 0.075, 0.09]
    )

    // Palma.

    sphere(
      arm,
      bone,
      [side * 0.31, -1.08, 0],
      [0.07, 0.105, 0.045]
    )

    // Dedos largos con articulaciones.

    for (let finger = 0; finger < 4; finger++) {
      const offset = (finger - 1.5) * 0.039
      const length = 0.15 + (finger % 2) * 0.035

      const base = [
        side * 0.31 + offset,
        -1.13,
        0.015
      ]

      const middle = [
        side * 0.31 + offset * 1.2,
        -1.13 - length * 0.55,
        0.025
      ]

      const end = [
        side * 0.31 + offset * 1.35,
        -1.13 - length,
        0.035
      ]

      limb(arm, base, middle, 0.014)
      limb(arm, middle, end, 0.011)
    }

    // Pulgar.

    limb(
      arm,
      [side * 0.25, -1.06, 0],
      [side * 0.19, -1.17, 0.025],
      0.018
    )
  }

  // CABEZA

  const head = new THREE.Group()
  head.position.set(0, 3.84, 0)
  root.add(head)

  // Cráneo alargado.

  sphere(
    head,
    bone,
    [0, 0.02, 0],
    [0.43, 0.64, 0.36],
    48
  )

  // Frente y puente facial.

  sphere(
    head,
    bone,
    [0, 0.32, 0.14],
    [0.32, 0.29, 0.25],
    32
  )

  // Mandíbula.

  sphere(
    head,
    boneShadow,
    [0, -0.39, 0.09],
    [0.32, 0.16, 0.27],
    32
  )

  sphere(
    head,
    bone,
    [0, -0.34, 0.12],
    [0.30, 0.12, 0.26],
    32
  )

  // Pómulos y cuencas oculares.

  for (const side of [-1, 1]) {
    sphere(
      head,
      boneShadow,
      [side * 0.29, -0.22, 0.15],
      [0.14, 0.10, 0.14]
    )

    sphere(
      head,
      black,
      [side * 0.175, 0.10, 0.315],
      [0.155, 0.205, 0.075],
      32
    )

    // Borde óseo de las cuencas.

    const socketPoints = []

    for (let i = 0; i <= 12; i++) {
      const angle = Math.PI * 2 * i / 12

      socketPoints.push([
        side * 0.175 + Math.cos(angle) * 0.16,
        0.10 + Math.sin(angle) * 0.21,
        0.32
      ])
    }

    tube(head, socketPoints, 0.018, boneShadow, 32)

    // Reflejo mínimo en los ojos.

    sphere(
      head,
      boneShadow,
      [side * 0.14, 0.18, 0.39],
      [0.012, 0.018, 0.006],
      10
    )
  }

  // Cavidades nasales.

  for (const side of [-1, 1]) {
    sphere(
      head,
      black,
      [side * 0.042, -0.16, 0.355],
      [0.027, 0.05, 0.02],
      12
    )
  }

  // SONRISA COSIDA.

  tube(head, [
    [-0.34, -0.29, 0.31],
    [-0.27, -0.36, 0.355],
    [-0.17, -0.42, 0.38],
    [-0.05, -0.44, 0.39],
    [0.08, -0.435, 0.39],
    [0.20, -0.405, 0.37],
    [0.30, -0.34, 0.34],
    [0.35, -0.28, 0.31]
  ], 0.022, black, 40)

  // Dientes irregulares.

  for (let i = 0; i < 9; i++) {
    const x = -0.24 + i * 0.06
    const y = -0.395 + Math.abs(x) * 0.25
    const height = i % 3 === 0 ? 0.065 : 0.045

    mesh(
      head,
      new THREE.BoxGeometry(0.027, height, 0.018),
      bone,
      [x, y - 0.012, 0.385]
    )
  }

  // Puntadas laterales.

  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (0.18 + i * 0.045)
      const y = -0.40 + Math.abs(x) * 0.32

      tube(head, [
        [x, y - 0.02, 0.36],
        [x + side * 0.012, y + 0.02, 0.37]
      ], 0.008, black, 6)
    }
  }

  // GORRO DE PAPÁ NOEL

  const hat = new THREE.Group()
  hat.position.set(0, 0.53, 0)
  head.add(hat)

  // Banda de piel.

  const hatBand = mesh(
    hat,
    new THREE.CylinderGeometry(0.44, 0.46, 0.14, 32),
    fur,
    [0, 0, 0]
  )

  hatBand.rotation.z = -0.035

  // Corona curvada.

  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(-0.04, 0.22, 0),
    new THREE.Vector3(-0.015, 0.42, 0),
    new THREE.Vector3(0.07, 0.59, 0),
    new THREE.Vector3(0.22, 0.69, 0),
    new THREE.Vector3(0.39, 0.64, 0),
    new THREE.Vector3(0.43, 0.54, 0)
  ])

  mesh(
    hat,
    new THREE.TubeGeometry(hatCurve, 48, 0.17, 16, false),
    coat,
    [0, 0, 0]
  )

  // Costura decorativa del gorro.

  tube(hat, [
    [-0.19, 0.11, 0.15],
    [-0.12, 0.29, 0.16],
    [0.02, 0.48, 0.14],
    [0.19, 0.60, 0.10]
  ], 0.012, gold)

  // Pompón.

  sphere(
    hat,
    fur,
    [0.43, 0.54, 0],
    [0.14, 0.14, 0.14]
  )

  // Pequeños detalles de la piel del gorro.

  for (let i = 0; i < 18; i++) {
    const angle = i * Math.PI * 2 / 18

    sphere(
      hat,
      boneShadow,
      [
        Math.cos(angle) * 0.445,
        Math.sin(angle) * 0.025,
        Math.sin(angle) * 0.445
      ],
      [0.012, 0.012, 0.012],
      8
    )
  }

  // LUZ AMBIENTAL DEL PERSONAJE.

  const light = new THREE.PointLight('#9aaacb', 1.2, 8)
  light.position.set(0, 3.4, 1)
  root.add(light)

  root.position.set(3.35, -0.48, -1.6)
  root.rotation.y = -0.16

  return {
    group: root,

    update(time, active = false) {
      const reveal = active ? 1 : 0.2

      root.position.y = -0.48 + Math.sin(time * 1.15) * 0.018

      body.rotation.z = Math.sin(time * 0.42) * 0.015

      head.rotation.y = Math.sin(time * 0.55) * 0.075
      head.rotation.x = Math.sin(time * 0.7) * 0.025

      // Saludo del brazo derecho.

      arms[1].rotation.z =
        0.62 + Math.sin(time * 1.8) * 0.12 * reveal

      arms[1].rotation.x =
        Math.sin(time * 1.5) * 0.10 * reveal

      hat.rotation.z = Math.sin(time * 0.6) * 0.025
    }
  }
}
