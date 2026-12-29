import './styles/main.css'
import { createExperience } from './core/experience.js'

const app = document.querySelector('#app')

app.innerHTML = `
  <main class="experience" id="experience">
    <canvas id="world" aria-label="Paisaje gótico invernal tridimensional"></canvas>
    <div class="film-grain" aria-hidden="true"></div>
    <div class="vignette" aria-hidden="true"></div>

    <section class="orientation-gate" id="orientation-gate" aria-label="Instrucciones de orientación del teléfono">
      <div class="orientation-gate__frame">
        <span class="orientation-gate__eyebrow">ANTES DE COMENZAR</span>

        <div class="orientation-gate__ornament" aria-hidden="true">
          <span></span>
          <i>✦</i>
          <span></span>
        </div>

        <div class="orientation-gate__phone" aria-hidden="true">
          <div class="orientation-gate__phone-device">
            <span class="orientation-gate__phone-speaker"></span>
            <span class="orientation-gate__phone-screen"></span>
            <span class="orientation-gate__phone-button"></span>
          </div>
        </div>

        <h2 class="orientation-gate__title">GIRA TU TELÉFONO</h2>

        <p class="orientation-gate__text">
          Para disfrutar de esta experiencia,<br>
          coloca tu móvil en horizontal.
        </p>

        <span class="orientation-gate__footer">GARCÍA ORVIZ · THE MIDNIGHT OF 2027</span>
      </div>
    </section>
    <section class="intro" id="intro">
      <div class="intro__topline">
        <span>UNA PRODUCCIÓN FAMILIAR</span>
        <i></i>
        <span>ASTURIAS · 2026</span>
      </div>

      <p class="intro__eyebrow">GARCÍA ORVIZ PRESENTA</p>

      <h1 class="intro__title">
        THE LAST<br>
        <em>MIDNIGHT</em>
      </h1>

      <p class="intro__year">31 — XII — 2026 <b>/</b> 01 — I — 2027</p>

      <div class="intro__rule"><span></span></div>

      <p class="intro__subtitle">
        Toda historia extraordinaria comienza<br>
        cuando termina esta noche.
      </p>

      <div class="intro__signature">
        LIA <i>·</i> ALBERTO <i>·</i> EVA
      </div>
    </section>

    <div class="hud" id="hud">
      <span class="hud__brand">G / O</span>
      <span class="hud__location">EL UMBRAL DE 2027</span>
      <span class="hud__date">31.12.2026</span>
    </div>

    <div class="scene-caption" id="scene-caption">
      UNA NOCHE · UN NUEVO COMIENZO
    </div>
  </main>
`

createExperience()






// Registro de la aplicación instalable
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js")
      .catch(error => console.error("Error registrando PWA:", error))
  })
}
