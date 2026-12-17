/* ────────────────────────────────────────────────────────────
   CONTENT, all copy (ES/EN) + project data
   Ported from the Kora "Operations Console" design bundle.
   `routeKey` values map to ROUTE_PATHS so navigation stays
   locale-aware in this react-router app.
   Spanish copy uses neutral tuteo (no voseo, no regionalisms).
   ──────────────────────────────────────────────────────────── */

export const CONTENT = {
  nav: {
    es: { projects: "Casos", about: "Sobre mí", contact: "Contacto", demos: "Demos" },
    en: { projects: "Cases", about: "About", contact: "Contact", demos: "Demos" },
  },

  // ──────────────────────────────────────────────
  home: {
    es: {
      titleLine1: "Tu sistema interno,",
      titleItalic: "funcionando en semanas",
      titleLine2: ".",
      sub: "Dashboards, backends y automatizaciones a medida para empresas que hoy operan en Excel o en papel.",
      ctaPrimary: "Cotizar por WhatsApp",
      ctaSecondary: "Ver casos reales",
      stats: [
        { k: "Entrega típica", v: "2-4 semanas" },
        { k: "Desde", v: "$400 USD" },
        { k: "Modelo", v: "Precio cerrado" },
        { k: "Cobertura", v: "Remoto · LATAM" },
      ],
      servicesTitle: "Dos formas de trabajar conmigo.",
      services: [
        {
          idx: "01",
          tag: "SITIO WEB",
          t: "Una web que te representa, lista en días",
          b: "Un sitio informativo claro y rápido que se ve bien en el celular: para presentar tu negocio, tus servicios y cómo te contactan. Diseño a medida, sin plantillas genéricas ni funciones que no vas a usar.",
          bullets: [
            "Sitio informativo o landing, desde $400 USD",
            "Diseño propio, rápido y optimizado para buscadores",
            "Listo en días, no en semanas",
          ],
        },
        {
          idx: "02",
          tag: "SISTEMA INTERNO",
          t: "El sistema interno que tu equipo necesita",
          b: "Dashboards, backends, paneles de gestión y automatizaciones construidos alrededor de tu proceso real, no de una plantilla. Autenticación por roles, reportes y las integraciones que ya usas.",
          bullets: [
            "Automatización o integración puntual, desde $500 USD",
            "Sistema completo (dashboard, backend y auth), desde $1.500 USD",
            "Entrega típica: 2 a 4 semanas, no 6 meses",
          ],
        },
      ],
      whyTitle: "La velocidad no es un atajo.",
      feats: [
        {
          idx: "01",
          tag: "MÉTODO",
          t: "Negocio primero",
          b: "Primero entiendo el proceso y el objetivo. Después diseño la solución más simple que lo resuelve. Casi nunca es la más grande.",
        },
        {
          idx: "02",
          tag: "IA",
          t: "3-5x más rápido, mismo estándar",
          b: "Uso Claude Code y herramientas de IA para investigar, implementar y validar. Eso comprime el calendario, no la calidad: arquitectura, QA y estabilidad las decido y las respondo yo.",
        },
        {
          idx: "03",
          tag: "OPERACIÓN",
          t: "Vengo de sostener producción",
          b: "Mi base es soporte técnico e infraestructura en producción: incidentes reales, mantenimiento y decisiones con impacto. Construyo pensando en el día 200, no en la demo.",
        },
      ],
      proofEyebrow: "Casos en producción",
      demosEyebrow: "Demos interactivas",
      demosTitle: "Pruébalo, no te lo cuento.",
      demosText: "Cuatro flujos reales que puedes abrir ahora mismo. Corren sobre datos simulados en tu navegador.",
      demosCta: "Abrir demo",
      closingTitle: "¿Tu equipo sigue peleando con Excel?",
      closingText: "Cuéntame qué proceso te está costando tiempo. Te digo si se puede resolver, cuánto cuesta y en cuánto lo tienes, sin compromiso.",
      closingCta: "Cotizar por WhatsApp",
    },
    en: {
      titleLine1: "Your internal system,",
      titleItalic: "running in weeks",
      titleLine2: ".",
      sub: "Custom dashboards, backends and automations for companies still running on spreadsheets or paper.",
      ctaPrimary: "Get a quote on WhatsApp",
      ctaSecondary: "See real cases",
      stats: [
        { k: "Typical delivery", v: "2-4 weeks" },
        { k: "Starting at", v: "$400 USD" },
        { k: "Model", v: "Fixed price" },
        { k: "Coverage", v: "Remote · LATAM" },
      ],
      servicesTitle: "Two ways to work with me.",
      services: [
        {
          idx: "01",
          tag: "WEBSITE",
          t: "A site that represents you, live in days",
          b: "A clear, fast informational site that looks right on a phone: to present your business, your services and how to reach you. Custom design, no generic templates and no features you won't use.",
          bullets: [
            "Informational site or landing page, from $400 USD",
            "Custom design, fast and search-optimized",
            "Ready in days, not weeks",
          ],
        },
        {
          idx: "02",
          tag: "INTERNAL SYSTEM",
          t: "The internal system your team actually needs",
          b: "Dashboards, backends, admin panels and automations built around your real process, not a template. Role-based auth, reporting, and the integrations you already depend on.",
          bullets: [
            "One-off automation or integration, from $500 USD",
            "Full system (dashboard, backend and auth), from $1,500 USD",
            "Typical delivery: 2 to 4 weeks, not 6 months",
          ],
        },
      ],
      whyTitle: "Speed is not a shortcut.",
      feats: [
        {
          idx: "01",
          tag: "METHOD",
          t: "Business first",
          b: "I start with the process and the goal. Then I design the simplest solution that solves it. It's rarely the biggest one.",
        },
        {
          idx: "02",
          tag: "AI",
          t: "3-5x faster, same standard",
          b: "I use Claude Code and AI tooling to research, implement and validate. That compresses the calendar, not the quality: architecture, QA and stability stay my call and my responsibility.",
        },
        {
          idx: "03",
          tag: "OPERATIONS",
          t: "I come from keeping production alive",
          b: "My foundation is technical support and production infrastructure: real incidents, real maintenance, decisions with consequences. I build for day 200, not for the demo.",
        },
      ],
      proofEyebrow: "Production cases",
      demosEyebrow: "Interactive demos",
      demosTitle: "Try it instead of reading about it.",
      demosText: "Four real flows you can open right now. They run on simulated data inside your browser.",
      demosCta: "Open demo",
      closingTitle: "Still fighting with spreadsheets?",
      closingText: "Tell me which process is costing you time. I'll tell you if it can be solved, what it costs, and when you'd have it, no commitment.",
      closingCta: "Message me on WhatsApp",
    },
  },

  // ──────────────────────────────────────────────
  projects: {
    es: {
      eyebrow: "Casos",
      title: "Sistemas en producción.",
      sub: "Software e infraestructura que hoy sostienen la operación diaria de una empresa. No son maquetas: están en uso.",
      featuredLabel: "Casos de producción",
      labLabel: "Laboratorio",
      labText: "Proyectos propios para experimentar y validar ideas antes de llevarlas a un cliente.",
    },
    en: {
      eyebrow: "Cases",
      title: "Systems in production.",
      sub: "Software and infrastructure currently running a company's daily operation. Not mockups: they are in use.",
      featuredLabel: "Production cases",
      labLabel: "Lab",
      labText: "Personal projects used to experiment and validate ideas before taking them to a client.",
    },
  },

  // PROJECT ITEMS
  items: [
    {
      slug: "fares",
      featured: true,
      live: "https://faresbcs.com/",
      title: { es: "FARES: de la web al portal, la app móvil y la infraestructura", en: "FARES: from website to portal, mobile app and infrastructure" },
      desc: {
        es: "Relación de años en cuatro etapas: sitio web, portal de inspecciones, app móvil offline-first para trabajo en campo y, finalmente, el dominio corporativo que hoy unifica el acceso a todo.",
        en: "A multi-year relationship in four stages: website, inspection portal, offline-first mobile app for fieldwork, and finally the corporate domain that now unifies access to everything.",
      },
      tags: ["React (Vite)", "Node.js / Express", "React Native (Expo)", "Offline-first", "Windows Server", "Active Directory"],
      routeKey: "caseFares",
    },
    {
      slug: "contago",
      featured: true,
      live: "https://contago.com.co/",
      title: { es: "ContaGO: portal de herramientas contables", en: "ContaGO: accounting tools portal" },
      desc: {
        es: "Trabajo en curso con una firma contable: sitio web y un portal donde automatizamos su proceso de causación de documentos e integramos su software contable. Ellos ponen el criterio contable; yo lo convierto en sistema.",
        en: "Ongoing work with an accounting firm: website plus a portal automating their document-filing process and integrating their accounting software. They bring the accounting judgment; I turn it into a system.",
      },
      tags: ["Express / TypeScript", "React (Vite)", "Google Drive & Sheets API", "Siigo API", "En producción"],
      routeKey: "caseContaGo",
    },
    {
      slug: "automation-scripts",
      featured: false,
      title: { es: "Automatizaciones: scripts y utilidades", en: "Automations: scripts and utilities" },
      desc: {
        es: "Herramientas pequeñas para tareas repetitivas: validaciones, formatos, integraciones y sincronización entre sistemas.",
        en: "Small tools for repetitive tasks: validations, formatting, integrations and system-to-system syncing.",
      },
      tags: ["Node.js", "Python", "Scripting"],
      routeKey: null,
    },
  ],

  // ──────────────────────────────────────────────
  about: {
    es: {
      eyebrow: "Sobre mí",
      title: "Jose, alias Sela.",
      sub: "Quién soy, qué representa Sela y cómo trabajo Kora como servicio.",
      p1: "Soy Jose. Sela no es solo un apodo: es mi marca personal y mi firma de trabajo, la forma en la que estructuro y ejecuto proyectos de principio a fin.",
      p2: "Con Kora construyo desde sitios web informativos hasta sistemas internos completos. Trabajo con dos tipos de cliente: el que necesita una presencia web clara y rápida para su negocio, y el que necesita reemplazar un proceso manual por un sistema hecho a su medida.",
      p3: "Mi base viene del soporte técnico y de operar sistemas en producción: incidentes reales, mantenimiento continuo y decisiones con impacto. No soy experto en el negocio de mis clientes, y no pretendo serlo: cuando el dominio es especializado, construyo junto a quien sí lo domina. Mi trabajo es traducir ese conocimiento a un sistema que funcione.",
      originBtn: "Ver origen de Kora",
      originTitle: "Origen de Kora",
      originParas: [
        "El nombre Kora nace de core: el núcleo digital que sostiene un negocio. Mi enfoque es construir primero ese núcleo con orden y luego escalarlo sin perder claridad.",
        "También nace de ora, del ahora. Porque las ideas no viven en espera. Con el uso estratégico de IA se obtienen resultados de alta calidad en tiempos oportunos.",
        "Y, al final, también hay algo de (Kora)zón. Porque detrás de cada sistema, cada automatización y cada estructura, hay intención.",
        "Kora es núcleo, es presente y es propósito. Estructura con dirección. Tecnología con sentido.",
      ],
      workTitle: "Cómo trabajo",
      bullets: [
        "Alcance y precio cerrados antes de empezar. Sin sorpresas por hora.",
        "Iteraciones cortas: ves algo funcionando en la primera semana.",
        "Uso IA para acelerar el proceso, no para delegar la responsabilidad.",
        "Después de entregar, ofrezco soporte mensual si lo quieres.",
      ],
      ctaTitle: "¿Tienes un proceso que te está costando tiempo?",
      ctaText: "Cuéntame cuál es y te digo si se puede resolver, cuánto cuesta y en cuánto lo tienes.",
      ctaBtn: "Hablemos",
    },
    en: {
      eyebrow: "About",
      title: "Jose, aka Sela.",
      sub: "Who I am, what Sela represents and how I run Kora as a service.",
      p1: "I am Jose. Sela is not just a nickname; it is my personal brand and professional signature, the way I structure and execute projects end to end.",
      p2: "Through Kora I build everything from informational websites to complete internal systems. I work with two kinds of client: the one who needs a clear, fast web presence for their business, and the one who needs to replace a manual process with a system built to fit.",
      p3: "My foundation comes from technical support and production operations: real incidents, ongoing maintenance and high-impact decisions. I am not an expert in my clients' business, and I don't pretend to be: when the domain is specialized, I build alongside the people who own it. My job is to translate that knowledge into a system that works.",
      originBtn: "See Kora origin",
      originTitle: "Kora origin",
      originParas: [
        "The name Kora comes from core: the digital nucleus that sustains a business. My approach is to build that nucleus first, with structure and clarity, then scale it without losing direction.",
        "It also echoes ora, the now. Because ideas should not wait. Through the strategic use of AI, high-quality results are delivered at the right time.",
        "And finally, there is a subtle reference to heart. Because behind every system, every automation, and every structure, there is intention.",
        "Kora stands for core, now and heart. Structure with direction. Technology with purpose.",
      ],
      workTitle: "How I work",
      bullets: [
        "Scope and price fixed before we start. No hourly surprises.",
        "Short iterations: you see something working in the first week.",
        "I use AI to accelerate execution, not to outsource accountability.",
        "After delivery, ongoing monthly support if you want it.",
      ],
      ctaTitle: "Is a manual process eating your team's time?",
      ctaText: "Tell me which one, and I'll tell you if it can be solved, what it costs, and when you'd have it.",
      ctaBtn: "Let's talk",
    },
  },

  // ──────────────────────────────────────────────
  contact: {
    info: {
      email: "info@korabysela.dev",
      linkedin: "https://www.linkedin.com/in/josep99/",
      whatsapp: "https://wa.me/573505550445",
      whatsappDisplay: "+57 350 555 0445",
    },
    es: {
      eyebrow: "Contacto",
      title: "Cotiza tu sistema.",
      sub: "Cuéntame qué proceso quieres resolver y te respondo con alcance, precio y tiempo de entrega. Si no es para mí, te lo digo directamente.",
      labels: {
        email: "CORREO",
        response: "TIEMPO DE RESPUESTA",
        scope: "COBERTURA",
        linkedin: "LINKEDIN",
        whatsapp: "WHATSAPP",
        availability: "DISPONIBILIDAD",
      },
      values: {
        response: "Normalmente <24h",
        scope: "Remoto · Colombia · LATAM · INT",
        availability: "Aceptando proyectos · Q3 2026",
      },
      cta: "Escribir por correo",
      ctaWa: "Cotizar por WhatsApp",
      whatsappPrefill:
        "Hola Jose, vi tu portafolio de Kora by Sela.\n\n· Proceso que quiero resolver:\n· Cómo lo manejamos hoy (Excel, papel, otro software):\n· Cuántas personas lo usarían:\n\nMe gustaría una cotización.",
      scopeTitle: "Qué necesito saber para cotizarte",
      scopeText: "Con estos tres datos te doy un rango de precio y tiempo en la primera respuesta:",
      scopeBullets: [
        "Qué proceso quieres resolver o automatizar.",
        "Cómo lo manejan hoy (Excel, papel, un software que no les sirve).",
        "Cuántas personas van a usar el sistema.",
      ],
    },
    en: {
      eyebrow: "Contact",
      title: "Get a quote.",
      sub: "Tell me which process you want to solve and I'll reply with scope, price and delivery time. If it's not a fit, I'll say so upfront.",
      labels: {
        email: "EMAIL",
        response: "RESPONSE TIME",
        scope: "COVERAGE",
        linkedin: "LINKEDIN",
        whatsapp: "WHATSAPP",
        availability: "AVAILABILITY",
      },
      values: {
        response: "Usually <24h",
        scope: "Remote · Colombia · LATAM · INT",
        availability: "Accepting projects · Q3 2026",
      },
      cta: "Send email",
      ctaWa: "Quote via WhatsApp",
      whatsappPrefill:
        "Hi Jose, I found your Kora by Sela portfolio.\n\n· Process I want to solve:\n· How we handle it today (spreadsheets, paper, other software):\n· How many people would use it:\n\nI'd like a quote.",
      scopeTitle: "What I need in order to quote you",
      scopeText: "With these three details I can give you a price and time range in my first reply:",
      scopeBullets: [
        "Which process you want to solve or automate.",
        "How you handle it today (spreadsheets, paper, software that doesn't fit).",
        "How many people will use the system.",
      ],
    },
  },

  // ──────────────────────────────────────────────
  // CASE STUDIES, keyed by slug
  // CASE STUDIES live in ./cases.js so their copy loads with the case pages.
  // ──────────────────────────────────────────────
  demos: {
    es: {
      eyebrow: "Demos",
      title: "Cómo se ve lo que construyo.",
      sub: "Flujos interactivos que muestran el tipo de sistema interno que entrego: paneles, roles y automatizaciones. Datos locales de simulación.",
    },
    en: {
      eyebrow: "Demos",
      title: "What I build, in miniature.",
      sub: "Interactive flows showing the kind of internal system I deliver: dashboards, roles and automations. Local simulated data.",
    },
    items: [
      {
        id: "dashboard",
        routeKey: "demoDashboard",
        title: { es: "Dashboard operativo", en: "Operations dashboard" },
        desc: {
          es: "KPIs, serie temporal con lectura al pasar el cursor, reparto de fuentes y vista de tabla.",
          en: "KPIs, a time series with hover readout, source split and a table view.",
        },
      },
      {
        id: "automation",
        routeKey: "demoAutomation",
        title: { es: "Automatización", en: "Automation" },
        desc: {
          es: "Disparador, pasos con su duración e historial de ejecuciones, incluido el camino de fallo.",
          en: "Trigger, steps with their durations and a run history, failure path included.",
        },
      },
      {
        id: "auth",
        routeKey: "demoLogin",
        title: { es: "Auth por roles", en: "Role-based auth" },
        desc: {
          es: "Login con dos perfiles (admin / user). Acceso condicionado a vistas y acciones según rol.",
          en: "Login with two profiles (admin / user). View and action access scoped by role.",
        },
      },
      {
        id: "blog",
        routeKey: "demoBlog",
        title: { es: "Blog CMS", en: "Blog CMS" },
        desc: {
          es: "Crear, editar, publicar y borrar artículos, con guardado automático en el navegador.",
          en: "Create, edit, publish and delete articles, auto-saved in the browser.",
        },
      },
    ],
  },

  // demo credentials note
  demoCreds: {
    es: "Credenciales demo · admin@korabysela.dev / kora-admin-2026  ·  user@korabysela.dev / kora-user-2026",
    en: "Demo credentials · admin@korabysela.dev / kora-admin-2026  ·  user@korabysela.dev / kora-user-2026",
  },

  notFound: {
    es: {
      eyebrow: "Error 404",
      title: "Esta página no existe.",
      sub: "La dirección que abriste no corresponde a ninguna sección del sitio. Puede que el enlace esté roto o que la página haya cambiado de nombre.",
      suggestTitle: "A dónde ir desde aquí",
      links: [
        { routeKey: "home", label: "Inicio", desc: "Qué construyo, para quién y en cuánto tiempo." },
        { routeKey: "projects", label: "Casos en producción", desc: "Sistemas que hoy sostienen la operación diaria de empresas reales." },
        { routeKey: "demos", label: "Demos interactivas", desc: "Dashboard, automatización, roles y CMS, con datos simulados." },
        { routeKey: "about", label: "Sobre mí", desc: "Quién está detrás de Kora y cómo trabajo." },
        { routeKey: "contact", label: "Contacto", desc: "Cuéntame tu proceso y te respondo con alcance, precio y tiempo." },
      ],
      cta: "Volver al inicio",
    },
    en: {
      eyebrow: "Error 404",
      title: "This page does not exist.",
      sub: "The address you opened does not match any section of the site. The link may be broken, or the page may have been renamed.",
      suggestTitle: "Where to go from here",
      links: [
        { routeKey: "home", label: "Home", desc: "What I build, who I build it for and how long it takes." },
        { routeKey: "projects", label: "Production cases", desc: "Systems currently running the daily operation of real companies." },
        { routeKey: "demos", label: "Interactive demos", desc: "Dashboard, automation, roles and CMS, on simulated data." },
        { routeKey: "about", label: "About", desc: "Who is behind Kora and how I work." },
        { routeKey: "contact", label: "Contact", desc: "Tell me your process and I reply with scope, price and timeline." },
      ],
      cta: "Back to home",
    },
  },

  footer: {
    es: { line: "Kora by Sela, construido por Jose. 2026", op: "Aceptando proyectos para Q3 2026" },
    en: { line: "Kora by Sela, built by Jose. 2026", op: "Taking on projects for Q3 2026" },
  },
};

export default CONTENT;
