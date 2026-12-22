import { normalizeSiteUrl } from "@/lib/seo/site-url";
import { title } from "node:process";

const phoneNumber = "+59893817504";

export const siteConfig = {
  name: "BPR Soluciones",
  domain: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  description:
    "Desarrollo web, automatización con inteligencia artificial y software a medida para empresas en Uruguay. Soluciones digitales para generar consultas y ahorrar tiempo.",
  phoneNumber,
  whatsappUrl: `https://wa.me/${phoneNumber.slice(1)}`,
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? null,
  email: process.env.NEXT_PUBLIC_EMAIL?.trim() || "info@bprsoluciones.uy",
  calendarUrl:
    process.env.NEXT_PUBLIC_CALENDAR_URL ?? "https://cal.com/bprsoluciones",
};

export const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/diseno-web-uruguay", label: "Diseño web" },
  { href: "/desarrollo-web-uruguay", label: "Desarrollo web" },
  { href: "/proyectos", label: "Nuestros proyectos" },
  { href: "/sobre-bpr", label: "Sobre BPR" },
  { href: "/preguntas-frecuentes", label: "FAQs" },
  { href: "/blog", label: "Blog" },

  { href: "/contacto", label: "Contacto" },
];

export const services = [
  {
    name: "Starter",
    price: "USD 150",
    estimatedTime: "3 a 7 días hábiles",
    description: "Landing simple, rápida, optimizada y analítica.",
    features: [
      "Hosting por un año",
      "Diseñada para vender más",
      "Optimizada para Google",
      "Carga rápida",
    ],
  },
  {
    name: "Business",
    price: "USD 450",
    estimatedTime: "2 a 3 semanas",
    description:
      "Web corporativa con posicionamiento en Google, secciones comerciales y analítica.",
    features: [
      "Todo lo de Starter",
      "Hosting por un año",
      "Arquitectura comercial",
      "Máximo rendimiento",
      "Medición de resultados",
      "Comportamiento de usuarios",
    ],
  },
  {
    name: "Premium",
    price: "USD 1000",
    estimatedTime: "4 a 6 semanas",
    description:
      "Web completa con posicionamiento en Google, automatización, métricas y arquitectura escalable.",
    features: [
      "Todo lo de Starter + Business",
      "Hosting por un año",
      "Automatización (IA)",
      "Sistema escalable",
    ],
  },
  {
    name: "A medida",
    price: "Presupuesto",
    estimatedTime: "A definir",
    description:
      "Si tu proyecto necesita algo único, diseñamos una solución adaptada a tu forma de trabajar.",
    features: [
      "Conecta tus herramientas",
      "Personaliza tus paneles",
      "Automatiza con IA",
    ],
  },
];

export const serviceDetails = [
  {
    name: "Starter",
    price: "USD 150",
    estimatedTime: "3 a 7 días hábiles",
    tagline: "Para lanzar tu negocio online de forma rápida y profesional. ",
    description:
      "Ideal para profesionales, comercios y empresas que necesitan una página clara, rápida y preparada para generar consultas desde el primer día.",
    includes: [
      "Diseño adaptable a celulares, tablets y PC",
      "Estructura pensada para generar más consultas",
      "Preparada para aparecer en Google",
      "Botón de WhatsApp, formulario o agenda online",
      "Estadísticas para conocer visitas",
      "Hosting por un año",
    ],
    bestFor:
      "Profesionales, comercios, servicios y emprendimientos que necesitan empezar a vender online.",
  },
  {
    name: "Business",
    price: "USD 450",
    estimatedTime: "2 a 3 semanas",
    tagline:
      "Para empresas que quieren generar más oportunidades desde su web.",
    description:
      "Ideal para negocios que buscan mostrar sus servicios de forma profesional, aparecer mejor en Google.",
    includes: [
      "Todo lo de Starter",
      "Web corporativa con diseño profesional",
      "Secciones para servicios, empresa y contacto",
      "Optimización para Google",
      "Sitio rápido y preparado para celulares",
      "Estadísticas, medición de resultados y comportamiento de usuarios",
      "Hosting por un año",
    ],
    bestFor:
      "Empresas de servicios, consultoras, estudios y pymes en crecimiento.",
  },
  {
    name: "Premium",
    price: "USD 1000",
    estimatedTime: "4 a 6 semanas",
    tagline:
      "Para empresas que quieren crecer con una estrategia digital completa.",
    description:
      "Pensado para empresas que buscan atraer más clientes, automatizar tareas y tomar decisiones con datos reales, todo sobre una plataforma preparada para crecer.",
    includes: [
      "Todo lo de Starter + Business",
      "Sitio web preparado para crecer con tu negocio",
      "Páginas y landing pages enfocadas en generar clientes",
      "Automatización de consultas y procesos",
      "Estadísticas y paneles de resultados",
      "Conexión con las herramientas que ya utilizás",
      "Hosting por un año",
    ],
    bestFor:
      "Empresas que ya venden y quieren conseguir más clientes, optimizar procesos y crecer.",
  },
  {
    name: "Soluciones a medida",
    price: "Proyecto",
    estimatedTime: "A definir",
    tagline:
      "Para automatizar tareas y crear herramientas adaptadas a tu negocio.",
    description:
      "Si una web no alcanza, desarrollamos soluciones personalizadas para ahorrar tiempo, organizar la información y simplificar el trabajo de tu equipo.",
    includes: [
      "Análisis de necesidades y procesos",
      "Conexión con las herramientas que ya utilizás",
      "Automatización de tareas y procesos",
      "Paneles para visualizar la información de tu negocio",
      "Solución preparada para crecer y mantenerse en el tiempo",
    ],
    bestFor:
      "Empresas que quieren ahorrar tiempo, reducir tareas manuales y trabajar de forma más eficiente.",
  },
];

// Short, comparable summaries derived from the full plan descriptions.
export const planHighlights: Record<string, string[]> = {
  Starter: ["Landing de una página", "SEO básico y contacto", "Hosting por un año"],
  Business: ["Todo lo de Starter", "Web corporativa con secciones", "Medición y comportamiento"],
  Premium: ["Todo lo de Business", "Automatización e integraciones", "Paneles y métricas"],
  "A medida": ["Herramientas conectadas", "Paneles personalizados", "Automatización de procesos"],
  "Soluciones a medida": ["Herramientas conectadas", "Paneles personalizados", "Automatización de procesos"],
};

export const differentiators = [
  {
    title: "SEO desde el inicio",
    description: "Tu sitio nace preparado para aparecer en Google.",
  },
  {
    title: "Performance extrema",
    description: "Carga rápido para mejorar la experiencia.",
  },
  {
    title: "Diseño orientado a resultados",
    description: "Pensada para convertir visitas en clientes.",
  },
  {
    title: "Automatización con IA",
    description: "Responde más rápido, genera más ventas.",
  },
  {
    title: "Métricas reales",
    description:
      "Medí visitas y el comportamiento de usuarios con datos reales.",
  },
  {
    title: "Arquitectura moderna y escalable",
    description: "Preparados para acompañar tu crecimiento.",
  },
];

export const processSteps = [
  {
    number: "01",
    title: "Diagnóstico",
    description: "Entendemos tu negocio, objetivos y necesidades.",
  },
  {
    number: "02",
    title: "Estrategia",
    description: "Definimos la mejor forma de atraer y convertir clientes.",
  },
  {
    number: "03",
    title: "Diseño",
    description: "Creamos una experiencia clara, moderna y profesional.",
  },
  {
    number: "04",
    title: "Desarrollo",
    description: "Construimos un sitio rápido, seguro y preparado para crecer.",
  },
  {
    number: "05",
    title: "Optimización para Google",
    description: "Preparamos tu web para que pueda posicionarse mejor.",
  },
  {
    number: "06",
    title: "Lanzamiento y seguimiento",
    description: "Publicamos el sitio y medimos sus resultados.",
  },
] as const;

export const blogPosts = [
  {
    slug: "web-rapida-vs-web-linda",
    title: "Web rápida vs. web linda: cuál convierte más?",
    category: "Performance y conversión",
    excerpt: "El diseño atrae, la velocidad y los datos hacen que funcione.",
  },
  {
    slug: "seo-tecnico-desde-el-dia-uno",
    title: "Por qué tu empresa necesita SEO técnico desde el día uno",
    category: "SEO técnico",
    excerpt:
      "La base de tu web es lo que permite que Google la encuentre, la entienda y la muestre a más personas.",
  },
  {
    slug: "seo-score",
    title: "SEO Score: qué es y cómo usarlo para mejorar tu posicionamiento",
    category: "SEO y posicionamiento",
    excerpt:
      "Qué mide un SEO Score y cómo interpretar sus resultados para priorizar mejoras de indexación, velocidad y contenido en tu web.",
  },
  {
    slug: "automatizacion-ia-pymes-primeros-pasos",
    title: "Automatización con IA para pymes: primeros pasos",
    category: "Automatización e IA",
    excerpt:
      "Cómo detectar tareas repetitivas, conectar herramientas y medir el impacto antes de escalar.",
  },
  {
    slug: "cuanto-cuesta-pagina-web-uruguay",
    title: "Cuánto cuesta una página web en Uruguay y qué conviene incluir",
    category: "Páginas web para empresas",
    excerpt:
      "Qué cambia el precio de una web y cómo elegir un alcance útil para tu negocio sin pagar de más.",
  },
  {
    slug: "como-elegir-desarrollo-web-uruguay",
    title: "Cómo elegir un servicio de desarrollo web en Uruguay",
    category: "Desarrollo web",
    excerpt:
      "Una guía para comparar propuestas de desarrollo web según objetivos, alcance y posibilidades de crecimiento.",
  },
  {
    slug: "web-instagram",
    title: "Por qué tu negocio necesita una página web si ya tiene Instagram?",
    category: "Desarrollo web",
    excerpt:
      "Instagram te da visibilidad; una página web te ayuda a aparecer en Google y transformar el interés en consultas.",
  },
];

export const blogArticles = [
  {
    slug: "seo-tecnico-desde-el-dia-uno",
    title: "Por qué tu empresa necesita SEO técnico desde el día uno",
    category: "SEO técnico",
    readingTime: "4 min de lectura",
    lead: "El SEO técnico no es un agregado para cuando una web ya está publicada. Es la base que permite que los buscadores la encuentren, la entiendan y la muestren a las personas correctas.",
    sections: [
      {
        title: "Google necesita entender antes de recomendar",
        paragraphs: [
          "Una web puede tener buenos servicios y un diseño cuidado, pero si sus páginas no se pueden rastrear o sus títulos no explican de qué tratan, Google tiene menos señales para mostrarla en una búsqueda relevante.",
          "La arquitectura, los enlaces internos, los encabezados y los metadatos ordenan esa información. Prepararlos desde el inicio evita tener que reconstruir páginas enteras cuando querés posicionarte.",
        ],
      },
      {
        title: "La velocidad también forma parte del SEO",
        paragraphs: [
          "Un sitio lento perjudica la experiencia de quien llega desde Google y puede hacer que abandone antes de consultar. Por eso las imágenes optimizadas, el código liviano y una carga estable son decisiones comerciales, no solo técnicas.",
          "Trabajar el rendimiento desde el desarrollo ayuda a que cada visita tenga una experiencia consistente, especialmente desde celulares y conexiones móviles.",
        ],
      },
      {
        title: "Corregir tarde suele costar más",
        paragraphs: [
          "Cuando la estructura se define sin SEO técnico, aparecen páginas duplicadas, URLs poco claras o contenidos difíciles de ampliar. Resolverlo después implica redirecciones, revisiones y riesgo de perder visibilidad ya ganada.",
          "Pensar la base antes de publicar permite crecer de forma ordenada: sumar servicios, casos de éxito o artículos sin desarmar lo que ya funciona.",
        ],
      },
    ],
    conclusion:
      "El SEO técnico no promete resultados instantáneos: construye las condiciones para que tu contenido, tu propuesta y tus futuras mejoras puedan posicionarse. Empezar bien es la forma más eficiente de sostener el crecimiento.",
  },
  {
    slug: "seo-score",
    title: "SEO Score: qué es y cómo usarlo para mejorar tu posicionamiento",
    category: "SEO y posicionamiento",
    readingTime: "3 min de lectura",
    lead: "Un SEO Score resume señales técnicas de un sitio para detectar oportunidades de mejora. Sirve como punto de partida para priorizar, no como una nota definitiva sobre la calidad de tu negocio o de tu contenido.",
    sections: [
      {
        title: "Qué suele medir una evaluación SEO",
        paragraphs: [
          "Estas herramientas revisan aspectos como títulos y descripciones, enlaces, encabezados, versión móvil, velocidad, seguridad y posibilidad de indexación. Son señales que ayudan a los buscadores a interpretar una página.",
          "Un resultado bajo no significa que una web esté perdida; indica dónde conviene investigar primero. Un resultado alto tampoco reemplaza una estrategia de contenidos ni una propuesta comercial clara.",
        ],
      },
      {
        title: "Usalo para ordenar prioridades",
        paragraphs: [
          "Empezá por los problemas que impiden ser encontrado: páginas bloqueadas, errores de carga, enlaces rotos o títulos duplicados. Después seguí por mejoras de rendimiento y estructura que afecten a muchas páginas a la vez.",
          "No hace falta corregir todo en un día. Elegir unas pocas acciones de alto impacto permite medir qué cambió y evitar trabajo técnico sin una razón comercial.",
        ],
      },
      {
        title: "Medí junto a datos reales de negocio",
        paragraphs: [
          "El score es útil cuando se conecta con visitas, consultas y páginas que generan interés. Si una mejora técnica hace que una página importante cargue más rápido o aparezca mejor en búsquedas, ahí se vuelve relevante.",
          "Revisalo de manera periódica, especialmente después de publicar nuevas secciones, cambiar una plataforma o detectar una caída en la visibilidad.",
        ],
      },
    ],
    conclusion:
      "Un SEO Score es un tablero de control, no el destino. Úsalo para detectar fricciones, priorizar correcciones y comprobar que tu sitio sigue preparado para ser encontrado y convertir visitas.",
  },
  {
    slug: "web-rapida-vs-web-linda",
    title: "Web rápida vs. web linda: cuál convierte más?",
    category: "Performance y conversión",
    readingTime: "4 min de lectura",
    lead: "Una web atractiva puede captar atención. Pero si tarda en cargar, confunde o no guía a la persona hacia una acción, esa atención se pierde antes de convertirse en una consulta.",
    sections: [
      {
        title: "El diseño abre la puerta; la velocidad decide si entran",
        paragraphs: [
          "El diseño comunica confianza, ordena la información y ayuda a que una empresa se vea profesional. Es importante, pero no alcanza por sí solo.",
          "Cuando una página demora, salta mientras carga o responde lento en celular, la persona abandona antes de conocer la propuesta. Una web rápida reduce esa fricción y permite que el diseño haga su trabajo.",
        ],
      },
      {
        title: "La conversión no es una elección entre estética y rendimiento",
        paragraphs: [
          "La pregunta útil no es si conviene una web linda o una rápida. Convierte mejor una web que combina ambas cosas: identidad clara, textos entendibles, carga ágil y un camino simple para contactar.",
          "En la práctica, esto significa priorizar imágenes optimizadas, tipografías ligeras, botones visibles y formularios breves. Cada decisión debe ayudar a que el visitante entienda qué ofrecés y qué tiene que hacer después.",
        ],
      },
      {
        title: "En móvil, cada segundo y cada acción pesan más",
        paragraphs: [
          "Gran parte de las visitas llega desde un teléfono, con una conexión que no siempre es ideal. Ahí una animación pesada, un video automático o una imagen sin optimizar pueden costar una oportunidad real.",
          "La experiencia móvil tiene que ser directa: contenido principal visible rápido, navegación clara y acceso inmediato al canal de contacto que usa tu negocio.",
        ],
      },
    ],
    conclusion:
      "Una web que convierte no sacrifica diseño por velocidad: usa el diseño para generar confianza y el rendimiento para que la intención no se enfríe. Medir carga, interacción y consultas permite mejorar con datos, no con intuición.",
  },
  {
    slug: "automatizacion-ia-pymes-primeros-pasos",
    title: "Automatización con IA para pymes: primeros pasos",
    category: "Automatización e IA",
    readingTime: "4 min de lectura",
    lead: "La automatización con IA aporta valor cuando resuelve una tarea concreta y repetitiva. El mejor primer paso no es automatizar todo, sino elegir un proceso que hoy consume tiempo y se puede medir.",
    sections: [
      {
        title: "Buscá tareas repetitivas, no ideas de moda",
        paragraphs: [
          "Las mejores oportunidades suelen estar en consultas que se responden siempre igual, datos que se copian entre herramientas, seguimientos manuales o información que el equipo busca una y otra vez.",
          "Describir el proceso actual ayuda a decidir si conviene automatizarlo: qué lo inicia, quién interviene, qué datos necesita y cómo sabrás que el resultado fue correcto.",
        ],
      },
      {
        title: "Conectá lo que ya usa tu negocio",
        paragraphs: [
          "Una automatización útil no obliga a cambiar todas las herramientas. Puede conectar el formulario web con el correo, una planilla, un CRM o un calendario para que la información llegue al lugar correcto sin repetirla.",
          "La IA puede clasificar consultas, resumir mensajes o preparar una respuesta inicial, pero las reglas importantes y la revisión humana deben seguir claras.",
        ],
      },
      {
        title: "Probá, medí y recién después escalá",
        paragraphs: [
          "Empezá con un flujo pequeño y definí una métrica simple: tiempo ahorrado, consultas respondidas más rápido, menos errores de carga o más reuniones agendadas.",
          "Cuando el proceso demuestra valor, es más fácil ampliar la automatización con datos reales y sin sumar complejidad innecesaria al equipo.",
        ],
      },
    ],
    conclusion:
      "La IA no reemplaza una operación desordenada: la hace más rápida. Elegir un problema puntual, conectarlo bien y medir el resultado permite automatizar con criterio y construir sobre una base útil.",
  },
  {
    slug: "cuanto-cuesta-pagina-web-uruguay",
    title: "Cuánto cuesta una página web en Uruguay y qué conviene incluir",
    category: "Páginas web para empresas",
    readingTime: "4 min de lectura",
    lead: "En BPR Soluciones, una landing parte de USD 150, una web corporativa de USD 450 y una web con automatización de USD 1.000. Son precios iniciales: el presupuesto final depende de las secciones, los contenidos y las integraciones que necesites.",
    comparison: {
      title: "Compará los planes de páginas web",
      rows: [
        {
          name: "Starter",
          price: "USD 150",
          includes: "Landing para presentar un servicio, con una vía de contacto y estadísticas de visitas.",
        },
        {
          name: "Business",
          price: "USD 450",
          includes: "Web corporativa con secciones de empresa, servicios y contacto, base SEO y analítica.",
        },
        {
          name: "Premium",
          price: "USD 1.000",
          includes: "Web con automatización de consultas y procesos, integraciones y paneles de resultados.",
        },
      ],
      note: "Los tres planes incluyen hosting por un año. Antes de contratar, confirmá cuánto cuesta renovarlo y si el dominio, su renovación o el mantenimiento se presupuestan aparte.",
    },
    sections: [
      {
        title: "Empezá por el objetivo, no por una lista de funciones",
        paragraphs: [
          "Una landing para presentar un servicio, generar consultas o validar una propuesta necesita una estructura distinta a una web corporativa con varias áreas, contenidos y procesos internos.",
          "Definir qué querés lograr permite elegir un alcance útil. Así evitás pagar por herramientas que no vas a usar o quedarte corto con una web que no explica bien tu oferta.",
        ],
      },
      {
        title: "Qué suele estar incluido en una web profesional",
        paragraphs: [
          "Una base sólida contempla diseño adaptable a celulares, una estructura clara, velocidad de carga, canales de contacto y medición de visitas. Son elementos que ayudan a que el sitio funcione como una herramienta comercial.",
          "También conviene revisar quién prepara los textos, las imágenes, el dominio y el soporte posterior. Tener esos puntos claros desde el inicio evita costos o demoras inesperadas.",
        ],
      },
      {
        title: "Elegí una inversión que acompañe el crecimiento",
        paragraphs: [
          "Una página económica puede ser un buen punto de partida si resuelve una necesidad concreta y está preparada para evolucionar. El precio más bajo no siempre representa el menor costo si después hay que rehacer todo.",
          "Compará propuestas por lo que aportan a tu negocio: claridad para quien visita, facilidad para contactar, rendimiento y capacidad de sumar mejoras cuando haga falta.",
        ],
      },
    ],
    conclusion:
      "La mejor inversión no es una cifra aislada: es una web alineada con tu objetivo actual, con un alcance transparente y una base que te permita crecer sin empezar de cero.",
  },
  {
    slug: "como-elegir-desarrollo-web-uruguay",
    title: "Cómo elegir un servicio de desarrollo web en Uruguay",
    category: "Desarrollo web",
    readingTime: "4 min de lectura",
    lead: "Elegir un servicio de desarrollo web implica mucho más que comparar diseños. Una buena decisión conecta lo que tu empresa quiere lograr con una experiencia clara para sus futuros clientes.",
    sections: [
      {
        title: "Buscá una propuesta que entienda tu negocio",
        paragraphs: [
          "Antes de hablar de tecnología, una propuesta útil debería preguntar qué vendés, a quién querés llegar y qué acción esperás que realice quien visita la web.",
          "Ese diagnóstico ayuda a ordenar prioridades: mostrar servicios, captar consultas, agendar reuniones, vender online o simplificar un proceso que hoy demanda tiempo del equipo.",
        ],
      },
      {
        title: "Revisá el alcance y las responsabilidades",
        paragraphs: [
          "Compará qué incluye cada alternativa: arquitectura de contenidos, diseño, versión móvil, carga inicial, analítica, SEO técnico e integraciones. Lo importante es saber qué se entrega y cómo se medirá que funciona.",
          "También consultá por los tiempos, las instancias de revisión y el mantenimiento. Una comunicación clara durante el proyecto suele evitar que las decisiones importantes queden para el final.",
        ],
      },
      {
        title: "Pensá en el lanzamiento como el comienzo",
        paragraphs: [
          "Publicar la web es el inicio de una etapa de aprendizaje. Las visitas, las consultas y el comportamiento de las personas muestran dónde conviene mejorar el contenido o el recorrido.",
          "Elegir una base rápida y ordenada facilita sumar nuevas páginas, contenidos y automatizaciones a medida que el negocio lo necesita.",
        ],
      },
    ],
    conclusion:
      "Un buen desarrollo web combina criterio comercial, una ejecución técnica cuidada y una forma de trabajo transparente. Elegí una propuesta que te ayude a resolver lo que importa hoy y a construir lo que sigue.",
  },
  {
    slug: "web-instagram",
    title: "Por qué tu negocio necesita una página web si ya tiene Instagram?",
    category: "Desarrollo web",
    readingTime: "2 min de lectura",
    lead: "Cuántos clientes podrías estar perdiendo porque no te encuentran en Google?",
    leadBullet: true,
    sections: [
      {
        title:
          "Instagram te da visibilidad. Una página web te ayuda a transformar el interés en consultas.",
        paragraphs: [],
        bullets: [
          "Instagram te permite mostrar tus productos y conectar con seguidores.",
          "Una web te ayuda a ordenarlos",
          "Tus próximos clientes también buscan servicios en Google, comparan opciones y necesitan información antes de contratar.",
        ],
      },
      {
        title: "Tus clientes te están buscando. Te encuentran?",
        paragraphs: [
          "Imaginá que tenés una gomería en Las Piedras. Alguien busca «gomería cerca de mí» en Google.",
          "Una página web optimizada para SEO local puede aumentar tus oportunidades de aparecer en búsquedas relevantes y facilitar que esa persona te contacte.",
          "Lo mismo sucede con comercios, profesionales y empresas de servicios en Uruguay.",
        ],
      },
      {
        title: "Más confianza. Más oportunidades.",
        paragraphs: [
          "Una web profesional permite que tus potenciales clientes:",
        ],
        bullets: [
          "Encuentren tus servicios y precios fácilmente.",
          "Conozcan tus trabajos y tu empresa.",
          "Soliciten informacion directamente por WhatsApp.",
          "Accedan a información sin depender de Instagram.",
        ],
      },
      {
        title: "Tu página web profesional desde USD 150",
        paragraphs: [
          "En BPR Soluciones diseñamos páginas web rápidas, modernas y pensadas para generar consultas.",
          "No necesitás invertir miles de dólares para comenzar a fortalecer tu presencia digital.",
        ],
      },
    ],
    conclusion:
      "No necesitás elegir entre Instagram y una web. Necesitás que trabajen juntos. Tu próximo cliente podría estar buscándote ahora. Va a encontrar tu negocio?",
  },
] as const;
