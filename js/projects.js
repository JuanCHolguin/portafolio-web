/**
 * Catálogo escalable de proyectos del portafolio.
 *
 * Para agregar un nuevo proyecto:
 * 1. Duplica uno de los objetos dentro de `PROJECTS`.
 * 2. Completa los campos bilingües (`es` y `en`), `category`, `stack`, `demoUrl`, `repoUrl`, `presentationUrl` y `media`.
 * 3. Cambia `visible: true` cuando el proyecto esté validado y listo para mostrarse en el DOM.
 */
const PROJECTS = [
  {
    id: 'ruta-conaltura',
    visible: true,
    category: 'fullstack',
    year: '2026',
    accent: 'primary',
    categoryLabel: {
      es: 'WEB FULL-STACK · 2026',
      en: 'FULL-STACK WEB · 2026',
    },
    title: {
      es: 'RUTA — Gestión de Inventario, Traslados y Activos (Conaltura)',
      en: 'RUTA — Inventory, Transfers & Asset Management (Conaltura)',
    },
    summary: {
      es: 'Conaltura carecía de una herramienta centralizada para controlar mobiliario, decoración, electrodomésticos y equipos en salas de ventas, apartamentos modelo y bodegas, generando pérdidas y compras duplicadas. Se construyó RUTA: una plataforma web con control por roles, aprobación formal, trazabilidad de traslados, sugerencias de reutilización antes de comprar, saldos/bajas sin perder historial y carga/exportación en Excel.',
      en: 'Conaltura lacked a centralized system to track furniture, decor, appliances, and equipment across sales galleries, model apartments, and warehouses—causing losses and duplicate purchases. I built RUTA: a role-based web platform featuring formal approvals, transfer tracking, reuse-before-buy recommendations, asset disposal history, and Excel import/export.',
    },
    architectureNotes: {
      es: 'Arquitectura modular ES6+ con persistencia atómica en Firestore, control granular por rol e importación/exportación XLSX validada en cliente.',
      en: 'Modular ES6+ architecture with atomic Firestore persistence, granular role-based permissions, and client-side validated XLSX import/export.',
    },
    stack: ['HTML5', 'CSS3', 'JavaScript ES6+', 'Firebase Auth', 'Firestore', 'SheetJS'],
    demoUrl: 'https://ruta-conaltura.vercel.app/',
    repoUrl: 'https://github.com/JuanCHolguin/RUTA-Conaltura',
    repoPrivate: true,
    presentationUrl: '',
    media: {
      image: '',
      alt: {
        es: 'Vista previa de RUTA — Gestión de Inventario, Traslados y Activos para Conaltura',
        en: 'Preview of RUTA — Inventory, Transfers & Asset Management for Conaltura',
      },
      uxPreview: {
        headerLeft: {
          es: 'OPERACIÓN MULTI-SEDE · 5 ROLES',
          en: 'MULTI-SITE OPERATIONS · 5 ROLES',
        },
        badge: {
          es: 'Producción',
          en: 'Live App',
        },
        bullets: {
          es: [
            '5 roles operativos: Vendedor, Bodeguista, Coordinador, Compras y Administrador',
            'Flujo de traslados: Solicitado → Aprobado → En tránsito → Recibido',
            'Reutilización previa a compras, registro fotográfico, saldos/bajas, valoración de activos y reportes en Excel',
          ],
          en: [
            '5 operational roles: Sales Rep, Warehouse Keeper, Coordinator, Procurement & Admin',
            'Transfer workflow: Requested → Approved → In Transit → Received',
            'Reuse-before-buy recommendations, photo logging, disposals/write-offs, asset valuation & Excel reports',
          ],
        },
      },
      archPreview: {
        headerLeft: {
          es: 'ARQUITECTURA MODULAR Y DATOS',
          en: 'MODULAR ARCHITECTURE & DATA',
        },
        headerRight: {
          es: 'Firebase + SheetJS',
          en: 'Firebase + SheetJS',
        },
        bullets: {
          es: [
            'Módulos ES6 desacoplados con capa de datos centralizada en datos.js',
            'Persistencia con Firebase Auth y Firestore usando lotes writeBatch',
            'Validación fila por fila e importación/exportación XLSX con SheetJS',
            'Protección contra inyección XSS (escapar()) y control de permisos por rol',
          ],
          en: [
            'Decoupled ES6 modules with a centralized data layer in datos.js',
            'Persistence with Firebase Auth and Firestore using writeBatch operations',
            'Row-by-row validation and XLSX import/export powered by SheetJS',
            'XSS injection protection (escapar()) and role-based permission control',
          ],
        },
      },
    },
  },
  {
    id: 'no-caiga-pues',
    visible: true,
    category: 'python',
    categories: ['python', 'fullstack'],
    year: '2026',
    accent: 'secondary',
    categoryLabel: {
      es: 'WEB APP EDUCATIVA · FLASK · 2026',
      en: 'EDUCATIONAL WEB APP · FLASK · 2026',
    },
    title: {
      es: '¡No Caiga Pues! — Prevención y Análisis de Mensajes Digitales',
      en: '¡No Caiga Pues! — Digital Message Scam Awareness & Analyzer',
    },
    summary: {
      es: 'Muchas personas enfrentan mensajes engañosos (suplantación, urgencia, cobros, enlaces o códigos privados) con poca guía práctica para detenerse y verificar antes de actuar. Se construyó ¡No Caiga Pues!: una plataforma web educativa en Python y Flask con análisis local por señales, método PARE, práctica guiada, Trivia Segura y privacidad sin almacenamiento de mensajes.',
      en: 'People frequently face deceptive messages (impersonation, urgency, payment requests, links, or verification codes) without practical guidance to pause and verify before acting. I built ¡No Caiga Pues!: an educational Python/Flask web platform with local rule-based signal detection, the PARE method, guided practice, competency trivia, and zero message storage.',
    },
    architectureNotes: {
      es: 'Backend en Python + Flask con análisis local por regex, frontend modular ES6+ con Jinja2 y sessionStorage, y verificación automatizada mediante verificar_mvp.py.',
      en: 'Python + Flask backend with local regex signal analysis, modular JS + Jinja2 frontend using sessionStorage, and automated validation via verificar_mvp.py.',
    },
    stack: ['Python', 'Flask', 'Gunicorn', 'JavaScript', 'HTML5', 'CSS3', 'Render'],
    demoUrl: 'https://no-caiga-pues.onrender.com/',
    repoUrl: '',
    repoPrivate: false,
    presentationUrl: '',
    media: {
      image: '',
      alt: {
        es: 'Vista previa de ¡No Caiga Pues! — Prevención y Análisis de Mensajes Digitales',
        en: 'Preview of ¡No Caiga Pues! — Digital Message Scam Awareness & Analyzer',
      },
      uxPreview: {
        headerLeft: {
          es: 'EDUCACIÓN DIGITAL · MÉTODO PARE',
          en: 'DIGITAL LITERACY · PARE METHOD',
        },
        badge: {
          es: 'Cero Almacenamiento',
          en: 'Zero Storage',
        },
        bullets: {
          es: [
            'Recorrido de 10–15 min (diagnóstico inicial, método PARE, práctica guiada, revisión de mensajes, Trivia Segura y cierre) más acceso directo a revisar mensajes',
            'Lenguaje accesible para jóvenes, personas adultas y adultas mayores, con niveles Azul, Naranja y Rojo, fragmentos detectados y preguntas de verificación',
            'Privacidad por diseño: sin registro, sin guardar mensajes en base de datos y con limpieza de claves temporales al finalizar la sesión',
          ],
          en: [
            '10–15 min learning flow (initial diagnostic, PARE method, guided practice, message analyzer, Trivia Segura & wrap-up) plus direct access to message review',
            'Accessible language for youth, adults, and older adults, featuring Blue, Orange, and Red risk levels, highlighted fragments & verification prompts',
            'Privacy by design: no sign-up required, zero database message storage, and automatic cleanup of temporary keys on session end',
          ],
        },
      },
      archPreview: {
        headerLeft: {
          es: 'ARQUITECTURA FLASK Y PRIVACIDAD',
          en: 'FLASK ARCHITECTURE & PRIVACY',
        },
        headerRight: {
          es: 'Gunicorn · Render',
          en: 'Gunicorn · Render',
        },
        bullets: {
          es: [
            'Backend en Python + Flask con endpoint POST /api/analizar-mensaje, límite de 16 KB y ruta /salud, desplegado con Gunicorn en Render',
            'Motor de análisis local mediante expresiones regulares categorizadas (urgencia, dinero, datos privados, enlaces, premios, suplantación y amenazas)',
            'Frontend modular en JavaScript (diagnostico.js, practica_guiada.js, revisar_mensaje.js, trivia_segura.js, resultado_final.js) y plantillas Jinja2 con sessionStorage y textContent',
            'Verificación automatizada de rutas, plantillas, privacidad y CSS mediante verificar_mvp.py',
          ],
          en: [
            'Python + Flask backend exposing POST /api/analizar-mensaje (16 KB payload limit) and /salud healthcheck, deployed with Gunicorn on Render',
            'Local rule-based analyzer powered by categorized regular expressions (urgency, money, private data, links, prizes, impersonation & threats)',
            'Modular JavaScript frontend (diagnostico.js, practica_guiada.js, revisar_mensaje.js, trivia_segura.js, resultado_final.js) and Jinja2 templates using sessionStorage and textContent',
            'Automated route, template, privacy, and CSS verification via verificar_mvp.py',
          ],
        },
      },
    },
  },
  {
    id: 'citypulse',
    visible: true,
    category: 'python',
    year: '2025',
    accent: 'secondary',
    categoryLabel: {
      es: 'PYTHON Y SIMULACIÓN · 2025',
      en: 'PYTHON & SIMULATION · 2025',
    },
    title: {
      es: 'CityPulse — Simulador de Tráfico Medellín',
      en: 'CityPulse — Medellín Traffic Simulator',
    },
    summary: {
      es: 'Evaluar cuellos de botella en intersecciones de Medellín requiere telemetría visual. Se diseñó un simulador de tráfico multi-agente en Python y Pygame con máquinas de estado finitas adaptativas para semáforos.',
      en: 'Evaluating intersection bottlenecks in Medellín requires visual telemetry. Engineered a Python & Pygame multi-agent traffic simulator with adaptive signal state machines.',
    },
    architectureNotes: {
      es: 'Motor de eventos discretos sobre grafos dirigidos ponderados O(V log V), bucle determinista en Pygame a 60 FPS y controlador FSM para optimizar tiempos de espera.',
      en: 'Discrete-event engine over weighted directed graphs O(V log V), deterministic 60 FPS Pygame loop, and FSM signal controller optimizing intersection wait times.',
    },
    stack: ['Python 3.12', 'Pygame', 'Graph Algorithms', 'FSM'],
    demoUrl: 'https://github.com/JuanCHolguin',
    repoUrl: 'https://github.com/JuanCHolguin',
    repoPrivate: false,
    presentationUrl: '',
    media: {
      image: '',
      alt: {
        es: 'Vista previa de CityPulse Simulador de Tráfico Medellín',
        en: 'Preview of CityPulse Medellín Traffic Simulator',
      },
      uxPreview: {
        headerLeft: {
          es: 'Av. El Poblado · Tick 60 FPS',
          en: 'Av. El Poblado · Tick 60 FPS',
        },
        badge: {
          es: '142 Agentes Activos',
          en: '142 Agents Active',
        },
        bullets: {
          es: [
            'Simulación en tiempo real de corredores viales en Medellín a 60 FPS',
            'Telemetría visual de flujo vehicular (38.4 km/h promedio) y reducción del 24% en espera',
            'Control interactivo de fases semafóricas y densidad de tráfico en vivo',
          ],
          en: [
            'Real-time simulation of Medellín traffic corridors at 60 FPS',
            'Live telemetry of traffic flow (38.4 km/h avg) and 24% reduction in wait times',
            'Interactive control of traffic light phases and live vehicle density',
          ],
        },
      },
      archPreview: {
        headerLeft: {
          es: 'MOTOR DE EVENTOS DISCRETOS',
          en: 'DISCRETE-EVENT ENGINE',
        },
        headerRight: {
          es: 'O(V log V)',
          en: 'O(V log V)',
        },
        bullets: {
          es: [
            'Grafo vial dirigido y ponderado para rutas dinámicas de agentes',
            'Bucle determinista de renderizado y física vehicular en Pygame',
            'Máquina de estados finitos (FSM) adaptativa para fases semafóricas',
          ],
          en: [
            'Weighted directed road graph for dynamic agent routing',
            'Deterministic rendering and vehicle physics loop in Pygame',
            'Adaptive Finite State Machine (FSM) for traffic signal phases',
          ],
        },
      },
    },
  },

  /* ========================================================================
     Plantilla lista para activar: cambia `visible: false` a `visible: true`
     cuando termines de validar este caso de estudio.
     ======================================================================== */
  {
    id: 'ookini',
    visible: false,
    category: 'ux',
    year: '2025',
    accent: 'primary',
    categoryLabel: {
      es: 'WEB FULL-STACK · UI/UX',
      en: 'FULL-STACK WEB · UI/UX',
    },
    title: {
      es: 'Ookini — Experiencia de Café de Especialidad',
      en: 'Ookini — Specialty Coffee Experience',
    },
    summary: {
      es: 'Los compradores de café de especialidad suelen tener dificultades para calibrar lotes de origen único. Se diseñó una experiencia web editorial con calculadora interactiva de ratio y rendimiento sin dependencias pesadas.',
      en: 'Specialty coffee buyers struggle to dial in single-origin lots. Designed an editorial web experience with an interactive brew-ratio calculator and zero-bundle-bloat performance.',
    },
    architectureNotes: {
      es: 'Entrega estática en Vercel CDN con HTML5 semántico, motor de cálculo en ES6+ puro y puntuación 100 en Lighthouse.',
      en: 'Static edge delivery on Vercel CDN with semantic HTML5, pure ES6+ brew calculator engine, and 100 Lighthouse performance.',
    },
    stack: ['HTML5', 'CSS3 Grid', 'JS ES6+', 'Vercel'],
    demoUrl: 'https://vercel.com',
    repoUrl: 'https://github.com/JuanCHolguin',
    repoPrivate: false,
    presentationUrl: '',
    media: {
      image: '',
      alt: {
        es: 'Vista previa de Ookini Café de Especialidad',
        en: 'Preview of Ookini Specialty Coffee Experience',
      },
      uxPreview: {
        headerLeft: {
          es: 'Huila Pink Bourbon · 1,850m',
          en: 'Huila Pink Bourbon · 1,850m',
        },
        badge: {
          es: 'Ratio 1:16',
          en: 'Ratio 1:16',
        },
        bullets: {
          es: [
            'Guía interactiva de extracción con temperatura y tiempo recomendados',
            'Perfil sensorial editorial (Jazmín · Bergamota · Panela)',
            'Calculadora instantánea de ratio café/agua en ES6+',
          ],
          en: [
            'Interactive brew guide with recommended temperature and timing',
            'Editorial tasting profile (Jasmine · Bergamot · Panela)',
            'Instant coffee-to-water ratio calculator in ES6+',
          ],
        },
      },
      archPreview: {
        headerLeft: {
          es: 'ENTREGA ESTÁTICA EN EDGE',
          en: 'STATIC EDGE DELIVERY',
        },
        headerRight: {
          es: '100 Lighthouse',
          en: '100 Lighthouse',
        },
        bullets: {
          es: [
            'HTML5 semántico con CSS3 Grid fluido y cero dependencias externas',
            'Motor de cálculo de extracción en JavaScript ES6+ modular',
            'Despliegue global estático en Vercel CDN',
          ],
          en: [
            'Semantic HTML5 with fluid CSS3 Grid and zero external bundle bloat',
            'Modular ES6+ brew calculation engine',
            'Global static edge deployment on Vercel CDN',
          ],
        },
      },
    },
  },
];
