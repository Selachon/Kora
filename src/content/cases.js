/* ────────────────────────────────────────────────────────────
   CASE STUDIES, long-form copy for the /caso/* pages, keyed by
   slug. Split out of site.js so this text ships with the lazily
   loaded case pages instead of the initial bundle.
   ──────────────────────────────────────────────────────────── */

export const CASES = {
    fares: {
      es: {
        eyebrow: "Caso FARES",
        title: "Cuatro etapas, una relación de años.",
        sub: "Empezó como un sitio web. Después vino el portal de inspecciones, la app móvil para trabajo en campo y, al final, la infraestructura que hoy unifica el acceso a todo.",
        tags: ["React (Vite)", "Node.js / Express", "React Native (Expo)", "Offline-first", "Railway", "Windows Server", "Active Directory", "LDAPS", "Python"],
        meta: [
          { k: "ETAPAS", v: "Web · Portal · Móvil · Infra" },
          { k: "STACK", v: "React · Node · React Native" },
          { k: "DOMINIO", v: "fares.local" },
          { k: "ESTADO", v: "En producción" },
        ],
        summary:
          "Con FARES no hubo un proyecto, hubo cuatro, cada uno abriendo la puerta al siguiente. Empezamos por la web, seguimos con el portal que reemplazó el registro manual de inspecciones, lo llevamos al campo con una app móvil que funciona sin señal y terminamos montando el dominio corporativo que hoy le da una sola identidad a todo el sistema.",
        sections: [
          {
            idx: "01",
            t: "La web",
            body: "El punto de partida fue una presencia web real. La empresa tenía un sitio informativo en WordPress que ya no representaba lo que hacía ni cómo trabajaba.",
            bullets: [
              "Sitio nuevo, con foco en claridad y velocidad.",
              "Primera base de confianza para todo lo que vino después.",
            ],
          },
          {
            idx: "02",
            t: "El portal de inspecciones",
            body: "Con la web resuelta, apareció el problema de verdad: la operación diaria vivía en planillas. Sin trazabilidad, sin saber quién registró qué, y consultar el histórico dependía de personas.",
            bullets: [
              "Frontend en React (Vite) para uso diario y rápido.",
              "Backend en Node.js / Express con la lógica de negocio.",
              "Roles y permisos: cada perfil ve y hace solo lo suyo.",
              "Despliegue en Railway, con evolución continua.",
            ],
          },
          {
            idx: "03",
            t: "La app móvil, pensada para trabajar sin señal",
            body: "Las inspecciones no ocurren en un escritorio, y muchas veces tampoco donde hay cobertura. La app se construyó offline-first: el inspector registra todo sin conexión y el sistema se encarga de sincronizar cuando vuelve la red.",
            bullets: [
              "App en React Native (Expo), consumiendo el mismo backend del portal.",
              "Inspecciones y fotos capturadas sin conexión, en el sitio donde ocurren.",
              "Cola de sincronización persistente, con reintentos y sin registros duplicados.",
              "Autenticación por dispositivo: credenciales en el llavero del teléfono, no en la app.",
            ],
          },
          {
            idx: "04",
            t: "La infraestructura",
            body: "Con el software funcionando, quedó a la vista el problema de abajo: cada computador era una isla. Cuentas locales, unidades de red mapeadas a mano y dar de baja a un empleado significaba recorrer los escritorios.",
            bullets: [
              "Controlador de dominio `FLI-DC` sobre Windows Server.",
              "Dominio `fares.local` con DNS y servicios de directorio.",
              "Estructura de OUs alineada a las áreas de la empresa.",
              "GPOs para el mapeo automático de unidades de red.",
            ],
          },
          {
            idx: "05",
            t: "La pieza que cierra el círculo",
            body: "Habiendo montado el directorio yo mismo, no tenía sentido mantener una segunda base de usuarios. Integré el portal contra ese mismo Active Directory, mediante un módulo de sincronización en Python sobre LDAPS.",
            bullets: [
              "Módulo `ad_sync.py` que sincroniza usuarios desde el directorio.",
              "Conexión cifrada vía LDAPS, sin exponer credenciales a la aplicación.",
              "El empleado entra al portal con la misma cuenta de su computador.",
              "Altas y bajas en un único lugar. Quien sale, sale de todo.",
            ],
          },
          {
            idx: "06",
            t: "Resultado",
            body: "La operación pasó del papel a una herramienta de trabajo real, y la administración pasó de ser máquina por máquina a ser centralizada.",
            bullets: [
              "Inspecciones centralizadas, con trazabilidad de quién hizo qué.",
              "Captura en campo desde el móvil, sin repetir el trabajo.",
              "Una sola identidad corporativa para el equipo y para el sistema.",
              "Base modular lista para crecer sin rehacer lo existente.",
            ],
          },
          {
            idx: "07",
            t: "Seguimos trabajando",
            body: "Ninguna de las cuatro etapas fue una entrega y adiós. La relación sigue activa, con mejoras iterativas y soporte según el uso real del equipo.",
            bullets: [
              "Correcciones y mejoras a partir de feedback real.",
              "Evolución por módulos para proteger la estabilidad.",
              "Acompañamiento técnico continuo en producción.",
            ],
          },
        ],
      },
      en: {
        eyebrow: "FARES case",
        title: "Four stages, a multi-year relationship.",
        sub: "It started as a website. Then came the inspection portal, the mobile app for fieldwork, and finally the infrastructure that now unifies access to everything.",
        tags: ["React (Vite)", "Node.js / Express", "React Native (Expo)", "Offline-first", "Railway", "Windows Server", "Active Directory", "LDAPS", "Python"],
        meta: [
          { k: "STAGES", v: "Web · Portal · Mobile · Infra" },
          { k: "STACK", v: "React · Node · React Native" },
          { k: "DOMAIN", v: "fares.local" },
          { k: "STATE", v: "In production" },
        ],
        summary:
          "With FARES there was not one project but four, each opening the door to the next. We started with the website, moved on to the portal that replaced manual inspection logging, took it into the field with a mobile app that works without signal, and finally deployed the corporate domain that today gives the whole system a single identity.",
        sections: [
          {
            idx: "01",
            t: "The website",
            body: "The starting point was a real web presence. The company had an informational WordPress site that no longer reflected what it did or how it worked.",
            bullets: [
              "A new site, focused on clarity and speed.",
              "The first foundation of trust for everything that followed.",
            ],
          },
          {
            idx: "02",
            t: "The inspection portal",
            body: "With the site resolved, the real problem surfaced: daily operations lived in paper forms. No traceability, no record of who logged what, and searching history depended on specific people.",
            bullets: [
              "React (Vite) frontend for fast daily use.",
              "Node.js / Express backend holding the business logic.",
              "Roles and permissions: each profile sees and does only its part.",
              "Deployed on Railway, with continuous evolution.",
            ],
          },
          {
            idx: "03",
            t: "The mobile app, built to work without signal",
            body: "Inspections do not happen at a desk, and often not where there is coverage either. The app was built offline-first: the inspector records everything without a connection, and the system syncs once the network returns.",
            bullets: [
              "React Native (Expo) app, consuming the same backend as the portal.",
              "Inspections and photos captured offline, where the work happens.",
              "Persistent sync queue, with retries and no duplicate records.",
              "Device-based auth: credentials live in the phone's keychain, not in the app.",
            ],
          },
          {
            idx: "04",
            t: "The infrastructure",
            body: "With the software running, the problem underneath became visible: every computer was an island. Local accounts, network drives mapped by hand, and offboarding an employee meant a tour of every desk.",
            bullets: [
              "`FLI-DC` domain controller on Windows Server.",
              "`fares.local` domain with DNS and directory services.",
              "OU structure aligned to the company's departments.",
              "GPOs for automatic network drive mapping.",
            ],
          },
          {
            idx: "05",
            t: "The piece that closes the loop",
            body: "Having deployed the directory myself, maintaining a second user database made no sense. I integrated the portal against that same Active Directory, through a Python sync module over LDAPS.",
            bullets: [
              "An `ad_sync.py` module syncing users from the directory.",
              "Encrypted LDAPS connection, without exposing credentials to the app.",
              "Employees sign in to the portal with the same account they use on their computer.",
              "Onboarding and offboarding in one place. Who leaves, leaves everything.",
            ],
          },
          {
            idx: "06",
            t: "Outcome",
            body: "Operations went from paper to a real work tool, and administration went from machine-by-machine to centralized.",
            bullets: [
              "Centralized inspections with traceability of who did what.",
              "Field capture from mobile, without repeating the work.",
              "One corporate identity for the team and for the system.",
              "A modular base ready to grow without rework.",
            ],
          },
          {
            idx: "07",
            t: "Still working together",
            body: "None of the four stages was a deliver-and-leave. The relationship is active, with iterative improvements and support driven by real team usage.",
            bullets: [
              "Fixes and improvements driven by real feedback.",
              "Module-based evolution to protect stability.",
              "Ongoing technical ownership in production.",
            ],
          },
        ],
      },
    },
    contago: {
      es: {
        eyebrow: "Caso ContaGO",
        title: "Del sitio web al portal de herramientas contables.",
        sub: "Trabajo en curso con una firma contable. Ellos ponen el criterio contable; yo lo convierto en software que les ahorra horas cada semana.",
        tags: ["Express / TypeScript", "React (Vite)", "Google Drive & Sheets API", "Siigo API", "Automatización", "En producción"],
        meta: [
          { k: "ROL", v: "Desarrollo + arquitectura" },
          { k: "STACK", v: "React · Express · TypeScript" },
          { k: "MODELO", v: "Co-diseño con su equipo" },
          { k: "ESTADO", v: "En producción" },
        ],
        summary:
          "Empezamos por la web y terminamos construyendo juntos un portal de herramientas internas. Yo no soy contador: el equipo de ContaGO define qué debe hacer cada herramienta y por qué, y yo me encargo de que exista, funcione y no se caiga.",
        sections: [
          {
            idx: "01",
            t: "El punto de partida: la web",
            body: "El primer encargo fue el sitio corporativo: comunicar con claridad quiénes son y qué servicios prestan, con una base técnica rápida e indexable.",
            bullets: [
              "Sitio estático rápido, ligero y con estructura SEO limpia.",
              "Arquitectura de información y páginas de servicios.",
              "Componentes reutilizables para crecer en contenido.",
            ],
          },
          {
            idx: "02",
            t: "El portal de herramientas",
            body: "Con la web en marcha, la conversación se movió hacia adentro: qué partes de su trabajo diario podían dejar de hacerse a mano. De ahí nació el portal interno.",
            bullets: [
              "Frontend en React (Vite); backend en Express + TypeScript.",
              "Autenticación y acceso controlado a las herramientas internas.",
              "Cada herramienta nace de un proceso que su equipo ya hacía manualmente.",
            ],
          },
          {
            idx: "03",
            t: "Automatizar la causación de documentos",
            body: "Su proceso de causación implicaba cruzar documentos a mano, unirlos y archivarlos uno por uno. Lo convertimos en un flujo automático de principio a fin.",
            bullets: [
              "Cruce automático entre el documento recibido y su registro en hoja de cálculo.",
              "Consolidación de los PDF correspondientes en un único documento final.",
              "Archivado automático en Drive, en la estructura de año y mes que ya usaban.",
              "El flujo se dispara desde un asistente interno del equipo, sin tocar el servidor.",
            ],
          },
          {
            idx: "04",
            t: "Integrar el software contable que ya usan",
            body: "Una herramienta interna que no habla con el sistema contable de la firma obliga a digitar dos veces. Construí la integración contra Siigo para cerrar esa brecha.",
            bullets: [
              "Servicio de integración dedicado, con sus rutas aisladas del resto del portal.",
              "Autenticación por token para el acceso desde el portal y desde el asistente interno.",
              "Base preparada para nuevas operaciones sin rehacer la integración.",
            ],
          },
          {
            idx: "05",
            t: "Cómo trabajamos",
            body: "Este caso es el mejor ejemplo de cómo trabajo cuando el dominio no es mío. No pretendo entender de causación, retenciones ni cumplimiento tributario mejor que un contador. Lo que hago es escuchar, modelar el proceso y construirlo.",
            bullets: [
              "Ellos definen la regla contable; yo la traduzco a código y la valido con ellos.",
              "Iteraciones cortas sobre procesos reales, no sobre supuestos.",
              "Si una herramienta no le ahorra tiempo a alguien, no se construye.",
            ],
          },
          {
            idx: "06",
            t: "En curso",
            body: "El portal está en producción y su equipo lo usa a diario. Sigue creciendo: cada tanto aparece otro proceso manual que vale la pena automatizar, y esa es exactamente la forma en la que quiero trabajar con mis clientes.",
            bullets: [
              "Nuevas herramientas priorizadas por el tiempo que ahorran.",
              "Mantenimiento y soporte continuo del portal y las integraciones.",
            ],
          },
        ],
      },
      en: {
        eyebrow: "ContaGO case",
        title: "From the website to a portal of accounting tools.",
        sub: "Ongoing work with an accounting firm. They bring the accounting judgment; I turn it into software that saves them hours every week.",
        tags: ["Express / TypeScript", "React (Vite)", "Google Drive & Sheets API", "Siigo API", "Automation", "In production"],
        meta: [
          { k: "ROLE", v: "Development + architecture" },
          { k: "STACK", v: "React · Express · TypeScript" },
          { k: "MODEL", v: "Co-designed with their team" },
          { k: "STATE", v: "In production" },
        ],
        summary:
          "We started with the website and ended up building a portal of internal tools together. I am not an accountant: the ContaGO team defines what each tool must do and why, and I make sure it exists, works, and stays up.",
        sections: [
          {
            idx: "01",
            t: "The starting point: the website",
            body: "The first engagement was the corporate site: communicate clearly who they are and what they offer, on a fast, indexable technical base.",
            bullets: [
              "Fast, light static site with clean SEO structure.",
              "Information architecture and service pages.",
              "Reusable components to grow in content.",
            ],
          },
          {
            idx: "02",
            t: "The tools portal",
            body: "With the site live, the conversation moved inward: which parts of their daily work could stop being done by hand. That is where the internal portal came from.",
            bullets: [
              "React (Vite) frontend; Express + TypeScript backend.",
              "Authentication and controlled access to the internal tools.",
              "Every tool comes from a process their team already did manually.",
            ],
          },
          {
            idx: "03",
            t: "Automating document filing",
            body: "Their filing process meant cross-referencing documents by hand, merging them and archiving them one by one. We turned it into an automatic end-to-end flow.",
            bullets: [
              "Automatic matching between an incoming document and its spreadsheet record.",
              "Merging the corresponding PDFs into a single final document.",
              "Automatic archiving to Drive, in the year/month structure they already used.",
              "The flow is triggered from an internal team assistant, without touching the server.",
            ],
          },
          {
            idx: "04",
            t: "Integrating the accounting software they already use",
            body: "An internal tool that does not talk to the firm's accounting system forces double data entry. I built the Siigo integration to close that gap.",
            bullets: [
              "A dedicated integration service, with routes isolated from the rest of the portal.",
              "Token-based authentication for access from the portal and the internal assistant.",
              "A base ready for new operations without redoing the integration.",
            ],
          },
          {
            idx: "05",
            t: "How we work",
            body: "This case is the clearest example of how I work when the domain is not mine. I do not claim to understand filing, withholdings or tax compliance better than an accountant. What I do is listen, model the process, and build it.",
            bullets: [
              "They define the accounting rule; I translate it into code and validate it with them.",
              "Short iterations over real processes, not assumptions.",
              "If a tool does not save someone time, it does not get built.",
            ],
          },
          {
            idx: "06",
            t: "Ongoing",
            body: "The portal is in production and their team uses it daily. It keeps growing: every so often another manual process shows up that is worth automating, and that is exactly how I want to work with my clients.",
            bullets: [
              "New tools prioritized by the time they save.",
              "Ongoing maintenance and support of the portal and its integrations.",
            ],
          },
        ],
      },
    },
  };

export default CASES;
