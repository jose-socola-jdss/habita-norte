import { gsap } from "gsap";

document.addEventListener("DOMContentLoaded", () => {
  // Mobile Nav Toggle
  const menuToggle = document.getElementById("menu-button");
  const navMenu = document.getElementById("nav-menu");
  const header = document.querySelector(".site-header");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      header.classList.toggle("menu-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        header.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Footer Year
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  // GSAP Entrance Motion
  gsap.from(".hero-layout-japandi .kicker-mono, .hero-layout-japandi .hero-title, .hero-layout-japandi .hero-lead, .hero-layout-japandi .hero-actions", {
    y: 35,
    opacity: 0,
    duration: 1.3,
    stagger: 0.16,
    ease: "power3.out",
  });

  // Grow isometric wireframe structure lines in Hero
  const structuralPaths = document.querySelectorAll(".iso-structure");
  if (structuralPaths.length > 0) {
    gsap.set(structuralPaths, { strokeDasharray: 300, strokeDashoffset: 300 });
    gsap.to(structuralPaths, {
      strokeDashoffset: 0,
      duration: 2.4,
      ease: "power2.inOut",
      delay: 0.4
    });
  }

  // Scroll reveal with scroll triggers/intersection observer
  const revealItems = document.querySelectorAll(".linear-item, .cta-card");
  if (revealItems.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          gsap.from(entry.target, {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "power2.out"
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealItems.forEach((el) => observer.observe(el));
  }
});

// Custom Web Component for Floor Plan Blueprint Selector
class HabitaBlueprint extends HTMLElement {
  constructor() {
    super();
    this.activeRoom = "estar";
    this.roomData = {
      estar: {
        name: "Estar y Contemplación",
        desc: "Diseñado para fomentar la pausa y el diálogo silencioso. La orientación maximiza el ingreso de luz natural indirecta por la tarde, creando un ambiente de calidez envolvente. El mobiliario a baja altura enfatiza la escala humana y la sensación de espacio aéreo.",
        materials: ["Madera de roble claro", "Piedra caliza abujardada", "Lino natural grueso", "Mortero de arcilla"],
        metrics: { luz: 85, silencio: 95, flexibilidad: 75 }
      },
      estudio: {
        name: "Estudio y Concentración",
        desc: "Un espacio de aislamiento visual y acústico pensado para el trabajo reflexivo. Diseñado con proporciones compactas que favorecen el enfoque mental profundo. Los paneles de nogal oscuro actúan como absorbentes acústicos y reguladores térmicos naturales.",
        materials: ["Nogal oscuro mate", "Paneles de corcho prensado", "Acero pavonado", "Papel washi"],
        metrics: { luz: 70, silencio: 98, flexibilidad: 60 }
      },
      comedor: {
        name: "Cocina y Comensalidad",
        desc: "El núcleo social y nutritivo del hogar. Integrado de forma fluida con las áreas de estar mediante un sistema de paneles deslizantes. La isla central de piedra actúa como monolito funcional que organiza el tránsito y la preparación activa.",
        materials: ["Mármol travertino", "Roble ahumado", "Microcemento texturizado", "Cobre cepillado"],
        metrics: { luz: 90, silencio: 80, flexibilidad: 85 }
      },
      dormitorio: {
        name: "Dormitorio de Descanso",
        desc: "Reducido a lo esencial. Una atmósfera desprovista de ruido visual donde la textura de las paredes y la suavidad de las fibras naturales guían la transición hacia la calma profunda. Iluminación indirecta integrada y control acústico absoluto.",
        materials: ["Mortero de cal texturado", "Lana bouclé", "Cedro natural", "Fibras de ratán"],
        metrics: { luz: 45, silencio: 99, flexibilidad: 50 }
      }
    };
  }

  connectedCallback() {
    this.render();
    this.setupListeners();
    this.updatePanel(true);
  }

  render() {
    this.innerHTML = `
      <div class="blueprint-grid">
        <div class="blueprint-visual">
          <svg class="floorplan-svg" viewBox="0 0 320 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Exterior Walls -->
            <rect x="15" y="15" width="290" height="210" class="fp-wall" />
            <rect x="16" y="16" width="288" height="208" class="fp-wall-inner" />
            
            <!-- Interior Partitions -->
            <line x1="160" y1="16" x2="160" y2="224" class="fp-wall" />
            <line x1="16" y1="120" x2="160" y2="120" class="fp-wall" />
            <line x1="160" y1="140" x2="304" y2="140" class="fp-wall" />
            
            <!-- Doors (dotted open gaps) -->
            <path d="M 160 80 A 40 40 0 0 1 120 120" class="fp-door" />
            <path d="M 210 140 A 50 50 0 0 1 160 190" class="fp-door" />

            <!-- Room Clickable Backgrounds -->
            <!-- Top Left: Cocina / Comedor -->
            <rect id="rect-comedor" x="20" y="20" width="136" height="96" class="fp-room-bg" data-room="comedor" />
            <text x="88" y="70" class="fp-label">COCINA</text>

            <!-- Bottom Left: Dormitorio -->
            <rect id="rect-dormitorio" x="20" y="124" width="136" height="96" class="fp-room-bg" data-room="dormitorio" />
            <text x="88" y="176" class="fp-label">DORMITORIO</text>

            <!-- Top Right: Estudio -->
            <rect id="rect-estudio" x="164" y="20" width="136" height="116" class="fp-room-bg" data-room="estudio" />
            <text x="232" y="80" class="fp-label">ESTUDIO</text>

            <!-- Bottom Right: Estar / Living -->
            <rect id="rect-estar" x="164" y="144" width="136" height="76" class="fp-room-bg" data-room="estar" />
            <text x="232" y="186" class="fp-label">ESTAR</text>

            <!-- Interactive Hotspots (Pulsing indicators) -->
            <g class="hotspot" data-room="comedor">
              <circle cx="50" cy="50" r="12" class="hotspot-pulse" />
              <circle cx="50" cy="50" r="4" class="hotspot-circle" />
            </g>
            <g class="hotspot" data-room="dormitorio">
              <circle cx="50" cy="150" r="12" class="hotspot-pulse" />
              <circle cx="50" cy="150" r="4" class="hotspot-circle" />
            </g>
            <g class="hotspot" data-room="estudio">
              <circle cx="270" cy="50" r="12" class="hotspot-pulse" />
              <circle cx="270" cy="50" r="4" class="hotspot-circle" />
            </g>
            <g class="hotspot" data-room="estar">
              <circle cx="270" cy="195" r="12" class="hotspot-pulse" />
              <circle cx="270" cy="195" r="4" class="hotspot-circle" />
            </g>
          </svg>
        </div>

        <div class="blueprint-details">
          <div class="details-header">
            <span class="kicker">Estancia Seleccionada</span>
            <h3 id="room-name">Cargando...</h3>
          </div>
          <div class="details-body">
            <p id="room-desc">Cargando...</p>
            <div class="materials-tag-list" id="room-materials">
              <!-- Materials tags -->
            </div>
          </div>

          <div class="metrics-box">
            <div class="metric-bar-item">
              <div class="m-label-val">
                <span>Luz Natural</span>
                <span id="val-luz">0%</span>
              </div>
              <div class="m-bar-bg">
                <div class="m-bar-fill" id="fill-luz" style="width: 0%"></div>
              </div>
            </div>
            
            <div class="metric-bar-item">
              <div class="m-label-val">
                <span>Aislamiento Acústico (Silencio)</span>
                <span id="val-silencio">0%</span>
              </div>
              <div class="m-bar-bg">
                <div class="m-bar-fill" id="fill-silencio" style="width: 0%"></div>
              </div>
            </div>

            <div class="metric-bar-item">
              <div class="m-label-val">
                <span>Flexibilidad del Espacio</span>
                <span id="val-flex">0%</span>
              </div>
              <div class="m-bar-bg">
                <div class="m-bar-fill" id="fill-flex" style="width: 0%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Infinite pulsing pulse loops
    const pulses = this.querySelectorAll(".hotspot-pulse");
    if (pulses.length > 0) {
      gsap.to(pulses, {
        scale: 1.8,
        opacity: 0,
        duration: 1.8,
        repeat: -1,
        ease: "sine.out"
      });
    }
  }

  setupListeners() {
    const roomBgs = this.querySelectorAll(".fp-room-bg");
    const hotspots = this.querySelectorAll(".hotspot");

    const selectRoom = (roomKey) => {
      if (this.activeRoom === roomKey) return;
      this.activeRoom = roomKey;
      
      // Toggle active states in SVG backgrounds
      roomBgs.forEach((bg) => {
        if (bg.dataset.room === roomKey) {
          bg.classList.add("active");
        } else {
          bg.classList.remove("active");
        }
      });

      this.updatePanel(false);
    };

    // Initialize first styling state
    this.querySelector(`#rect-${this.activeRoom}`).classList.add("active");

    roomBgs.forEach((bg) => {
      bg.addEventListener("click", () => selectRoom(bg.dataset.room));
    });

    hotspots.forEach((hs) => {
      hs.addEventListener("click", () => selectRoom(hs.dataset.room));
    });
  }

  updatePanel(isInitial = false) {
    const data = this.roomData[this.activeRoom];
    if (!data) return;

    this.querySelector("#room-name").textContent = data.name;
    this.querySelector("#room-desc").textContent = data.desc;

    // Render Material tags
    const tagsContainer = this.querySelector("#room-materials");
    tagsContainer.innerHTML = "";
    data.materials.forEach((mat) => {
      const span = document.createElement("span");
      span.className = "material-tag";
      span.textContent = mat;
      tagsContainer.appendChild(span);
    });

    // Animate tags entrance
    gsap.fromTo(tagsContainer.children, 
      { opacity: 0, y: 5 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power1.out" }
    );

    // Update textual numbers
    this.querySelector("#val-luz").textContent = `${data.metrics.luz}%`;
    this.querySelector("#val-silencio").textContent = `${data.metrics.silencio}%`;
    this.querySelector("#val-flex").textContent = `${data.metrics.flexibilidad}%`;

    // Animate blueprint bars
    const fillLuz = this.querySelector("#fill-luz");
    const fillSilencio = this.querySelector("#fill-silencio");
    const fillFlex = this.querySelector("#fill-flex");

    gsap.killTweensOf([fillLuz, fillSilencio, fillFlex]);

    gsap.to(fillLuz, {
      width: `${data.metrics.luz}%`,
      duration: isInitial ? 1 : 0.45,
      ease: "power2.out"
    });

    gsap.to(fillSilencio, {
      width: `${data.metrics.silencio}%`,
      duration: isInitial ? 1 : 0.45,
      ease: "power2.out",
      delay: isInitial ? 0.15 : 0
    });

    gsap.to(fillFlex, {
      width: `${data.metrics.flexibilidad}%`,
      duration: isInitial ? 1 : 0.45,
      ease: "power2.out",
      delay: isInitial ? 0.3 : 0
    });
  }
}

customElements.define("habita-blueprint", HabitaBlueprint);
