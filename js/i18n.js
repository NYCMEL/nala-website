/**
 * ============================================================
 * i18n.js  —  NALA Website Internationalisation Engine
 * https://github.com/NYCMEL/nala-website
 *
 * HOW IT WORKS
 * ─────────────
 * 1. Load this file BEFORE any component scripts.
 * 2. Add  data-i18n="key"           to any element whose textContent to translate.
 *    Add  data-i18n-placeholder="key" to translate placeholder attributes.
 *    Add  data-i18n-aria="key"       to translate aria-label attributes.
 *    Add  data-i18n-alt="key"        to translate image alt attributes.
 * 3. Call  i18n.setLang('es')  /  i18n.setLang('en')  at any time.
 * 4. Component config objects are patched automatically via  i18n.applyConfig()
 *    — each config key is looked up in the dictionary and overwritten if found.
 *
 * LANGUAGE DETECTION ORDER
 * ─────────────────────────
 *   1. ?lang=  query-string parameter
 *   2. localStorage item  nala_lang
 *   3. Browser navigator.language  (es-* → 'es', else 'en')
 *   4. Default: 'en'
 * ============================================================
 */

(function (global) {
  'use strict';

  var SPANISH_VIDEO_IDS = {
    0: '827172758',
    1: '827172775',
    2: '827172790',
    3: '827172802',
    4: '827172812',
    5: '827172826',
    6: '827172882',
    7: '827172895',
    8: '827172911',
    9: '827172966',
    10: '827172987',
    11: '827173006',
    12: '827173025',
    13: '827173046',
    14: '827173093',
    15: '827173112',
    16: '827173134',
    17: '827173161',
    18: '827173190',
    19: '827173215',
    20: '827173240',
    21: '827173263',
    22: '827173280',
    23: '827173291',
    24: '827173312',
    25: '827173333',
    26: '827173360',
    27: '827173380',
    28: '827173397',
    29: '827173420',
    30: '827173446',
    31: '827173477',
    32: '827173495',
    33: '827173521',
    34: '827173573',
    35: '827173592',
    36: '827173614',
    37: '827173639',
    38: '827173656',
    39: '827173675',
    40: '827173693',
    41: '827173726',
    42: '827173759',
    43: '827173776',
    44: '827173793'
  };

  var SPANISH_HIERARCHY = {
    parts: {
      'Introduction to Locksmithing': 'Introducción a la cerrajería',
      'Residential Locksmithing': 'Cerrajería residencial',
      'Rekeying & Master Keys': 'Rekeyado y llaves maestras',
      'Automotive Locksmithing': 'Cerrajería automotriz',
      'Commercial Locksmithing': 'Cerrajería comercial',
      'The Business of Locksmithing and Certification': 'El negocio de la cerrajería y la certificación'
    },
    modules: {
      'Foundations of Locksmithing': 'Fundamentos de la cerrajería',
      'Residential Lock Cylinders': 'Cilindros de cerraduras residenciales',
      'Keys and Key Machines': 'Llaves y máquinas duplicadoras',
      'Commercial Hardware and High-Security Locks': 'Herrajes comerciales y cerraduras de alta seguridad',
      'Rekeying Fundamentals': 'Fundamentos del rekeyado',
      'Advanced Rekeying': 'Rekeyado avanzado',
      'Impressioning and Lockout Service': 'Impresionado de llaves y servicio de aperturas',
      'Lockout, Safe, and Auto Entry': 'Aperturas, cajas fuertes y acceso vehicular',
      'Automotive Electronics': 'Electrónica automotriz',
      'Automotive Codes, Wafers, and Programming': 'Códigos, wafers y programación automotriz',
      'The Business of Locksmithing': 'El negocio de la cerrajería',
      'Certification and Course Completion': 'Certificación y finalización del curso'
    },
    lessons: {
      0:  { title: 'Introducción a tu instructor y al curso', description: 'Introducción a tu instructor y al curso' },
      1:  { title: 'Las herramientas que necesitas en tu kit', description: 'Lección 1 - Las herramientas que necesitas en tu kit' },
      2:  { title: 'Los diferentes grados en que se clasifica una cerradura', description: 'Lección 2 - Los diferentes grados en que se clasifica una cerradura' },
      3:  { title: 'Cómo funciona el cerrojo y cómo instalarlo', description: 'Lección 3 - Cómo funciona el cerrojo y cómo instalarlo' },
      4:  { title: 'Cómo funciona la perilla y cómo instalarla', description: 'Lección 4 - Cómo funciona la perilla y cómo instalarla' },
      5:  { title: 'Panorama general de las puertas residenciales y comerciales', description: 'Lección 5 - Panorama general de las puertas residenciales y comerciales' },
      6:  { title: 'Cómo funcionan los cilindros de pines', description: 'Lección 6 - Cómo funcionan los cilindros de pines' },
      7:  { title: 'Introducción al cilindro KIK', description: 'Lección 7 - Introducción al cilindro KIK' },
      8:  { title: 'Introducción al cilindro de mortaja', description: 'Lección 8 - Introducción al cilindro de mortaja' },
      9:  { title: 'La diferencia entre los cilindros de sobreponer y de mortaja', description: 'Lección 9 - La diferencia entre los cilindros de sobreponer y de mortaja' },
      10: { title: 'Introducción al cilindro de perfil', description: 'Lección 10 - Introducción al cilindro de perfil' },
      11: { title: 'Introducción a la cerradura de buzón', description: 'Lección 11 - Introducción a la cerradura de buzón' },
      12: { title: 'Cómo instalar un cerrojo con teclado', description: 'Lección 12 - Cómo instalar un cerrojo con teclado' },
      13: { title: 'Introducción a la tecnología SmartKey de Kwikset', description: 'Lección 13 - Introducción a la tecnología SmartKey de Kwikset' },
      14: { title: 'Las llaves de uso diario más comunes', description: 'Lección 14 - Las llaves de uso diario más comunes' },
      15: { title: 'Cómo duplicar una llave', description: 'Lección 15 - Cómo duplicar una llave' },
      16: { title: 'Introducción a las máquinas de corte por código - HPC BLITZ', description: 'Lección 16 - Introducción a las máquinas de corte por código - HPC BLITZ' },
      17: { title: 'Cómo completar una instalación nueva', description: 'Lección 17 - Cómo completar una instalación nueva' },
      18: { title: 'Introducción a la cerradura Adams Rite', description: 'Lección 18 - Introducción a la cerradura Adams Rite' },
      19: { title: 'Introducción a las cerraduras de alta seguridad', description: 'Lección 19 - Introducción a las cerraduras de alta seguridad' },
      20: { title: 'Introducción a las barras antipánico y los dispositivos de salida', description: 'Lección 20 - Introducción a las barras antipánico y los dispositivos de salida' },
      21: { title: 'Introducción a tu kit de rekeyado', description: 'Lección 21 - Introducción a tu kit de rekeyado' },
      22: { title: 'Cómo rekeyar un cerrojo', description: 'Lección 22 - Cómo rekeyar un cerrojo' },
      23: { title: 'Cómo preparar una perilla para rekeyar el cilindro', description: 'Lección 23 - Cómo preparar una perilla para rekeyar el cilindro' },
      24: { title: 'Introducción al sistema de llaves maestras', description: 'Lección 24 - Introducción al sistema de llaves maestras' },
      25: { title: 'Sistema de progresión para llaves maestras', description: 'Lección 25 - Sistema de progresión para llaves maestras' },
      26: { title: 'Sistema hold-and-vary de llaves maestras', description: 'Lección 26 - Sistema hold-and-vary de llaves maestras' },
      27: { title: 'Introducción al ganzuado', description: 'Lección 27 - Introducción al ganzuado' },
      28: { title: 'Uso de una lámina para retirar el plug del cilindro', description: 'Lección 28 - Uso de una lámina para retirar el plug del cilindro' },
      29: { title: 'Introducción a la extracción de llaves', description: 'Lección 29 - Introducción a la extracción de llaves' },
      30: { title: 'Impresionado de llaves', description: 'Lección 30 - Impresionado de llaves' },
      31: { title: 'Qué hacer antes y después de un servicio de apertura', description: 'Lección 31 - Qué hacer antes y después de un servicio de apertura' },
      32: { title: 'Cómo perforar un cerrojo', description: 'Lección 32 - Cómo perforar un cerrojo' },
      33: { title: 'Un excelente método para abrir una perilla', description: 'Lección 33 - Un excelente método para abrir una perilla' },
      34: { title: 'Qué esperar en una apertura de unidad de almacenamiento', description: 'Lección 34 - Qué esperar en una apertura de unidad de almacenamiento' },
      35: { title: 'Cómo perforar una caja fuerte pequeña y económica', description: 'Lección 35 - Cómo perforar una caja fuerte pequeña y económica' },
      36: { title: 'Cómo abrir un automóvil', description: 'Lección 36 - Cómo abrir un automóvil' },
      37: { title: 'Cómo abrir la cajuela de un Toyota', description: 'Lección 37 - Cómo abrir la cajuela de un Toyota' },
      38: { title: 'Introducción a las llaves automotrices', description: 'Lección 38 - Introducción a las llaves automotrices' },
      39: { title: 'Introducción a la herramienta LISHI', description: 'Lección 39 - Introducción a la herramienta LISHI' },
      40: { title: 'Cómo localizar el código en un Toyota', description: 'Lección 40 - Cómo localizar el código en un Toyota' },
      41: { title: 'Cómo localizar el código en un Honda', description: 'Lección 41 - Cómo localizar el código en un Honda' },
      42: { title: 'Decodificación de wafers Toyota', description: 'Lección 42 - Decodificación de wafers Toyota' },
      43: { title: 'Cómo programar un código PIN 20 de Nissan con el AutoProPAD', description: 'Lección 43 - Cómo programar un código PIN 20 de Nissan con el AutoProPAD' },
      44: { title: 'Cómo y dónde empezar a anunciarte como cerrajero', description: 'Lección 44 - Cómo y dónde empezar a anunciarte como cerrajero' },
      101: { title: 'Examen del módulo: Fundamentos de la cerrajería', description: 'Examen del módulo: Fundamentos de la cerrajería' },
      102: { title: 'Examen del módulo: Cilindros de cerraduras residenciales', description: 'Examen del módulo: Cilindros de cerraduras residenciales' },
      103: { title: 'Examen del módulo: Llaves y máquinas duplicadoras', description: 'Examen del módulo: Llaves y máquinas duplicadoras' },
      104: { title: 'Examen del módulo: Herrajes comerciales y cerraduras de alta seguridad', description: 'Examen del módulo: Herrajes comerciales y cerraduras de alta seguridad' },
      105: { title: 'Examen del módulo: Fundamentos del rekeyado', description: 'Examen del módulo: Fundamentos del rekeyado' },
      106: { title: 'Examen del módulo: Rekeyado avanzado', description: 'Examen del módulo: Rekeyado avanzado' },
      107: { title: 'Examen del módulo: Impresionado de llaves y servicio de aperturas', description: 'Examen del módulo: Impresionado de llaves y servicio de aperturas' },
      108: { title: 'Examen del módulo: Aperturas, cajas fuertes y acceso vehicular', description: 'Examen del módulo: Aperturas, cajas fuertes y acceso vehicular' },
      109: { title: 'Examen del módulo: Electrónica automotriz', description: 'Examen del módulo: Electrónica automotriz' },
      110: { title: 'Examen del módulo: Códigos, wafers y programación automotriz', description: 'Examen del módulo: Códigos, wafers y programación automotriz' },
      certification: { title: 'Recibe tu certificación', description: 'Recibe tu certificación' }
    }
  };

  // ── Dictionary ─────────────────────────────────────────────────
  var DICT = {

    // ── GLOBAL / LOADING ──────────────────────────────────────────
    'loading.message': {
      en: 'Loading in progress. Please wait...',
      es: 'Cargando, por favor espere...'
    },

    // ── HEADER – PUBLIC ───────────────────────────────────────────
    'nav.home': {
      en: 'Home',
      es: 'Inicio'
    },
    'nav.register': {
      en: 'Register',
      es: 'Registrarse'
    },
    'nav.login': {
      en: 'Log in',
      es: 'Iniciar sesión'
    },
    'nav.news': {
      en: 'About',
      es: 'Acerca de'
    },
    'nav.contact': {
      en: 'Contact',
      es: 'Contacto'
    },
    'nav.toggle': {
      en: 'Toggle navigation',
      es: 'Alternar navegación'
    },

    // ── HEADER – PRIVATE ──────────────────────────────────────────
    'nav.dashboard': {
      en: 'Dashboard',
      es: 'Panel'
    },
    'nav.curriculum': {
      en: 'Curriculum',
      es: 'Currículo'
    },
    'nav.profileSettings': {
      en: 'Profile Settings',
      es: 'Configuración del perfil'
    },
    'nav.businessBox': {
      en: 'Business in a Box',
      es: 'Negocio en una Caja'
    },
    'nav.logout': {
      en: 'Logout',
      es: 'Cerrar Sesión'
    },
    'nav.businessAccessOnly': {
      en: 'Business in a Box is only available for users with Business access.',
      es: 'Negocio en una Caja solo está disponible para usuarios con acceso Business.'
    },
    'alerts.title': { en: 'Alerts', es: 'Alertas' },
    'alerts.unread': { en: 'Unread', es: 'No leídas' },
    'alerts.archived': { en: 'Archived', es: 'Archivadas' },
    'alerts.markRead': { en: 'Mark as Read', es: 'Marcar como leída' },
    'alerts.archive': { en: 'Archive', es: 'Archivar' },
    'alerts.delete': { en: 'Delete', es: 'Eliminar' },
    'alerts.noUnread': { en: 'No unread alerts', es: 'No hay alertas sin leer' },
    'alerts.noArchived': { en: 'No archived alerts', es: 'No hay alertas archivadas' },
    'alerts.confirmDelete': { en: 'Delete this alert?', es: '¿Eliminar esta alerta?' },
    'alerts.back': { en: 'Back to Alerts', es: 'Volver a alertas' },
    'alerts.viewArchived': { en: 'View Archived', es: 'Ver archivadas' },
    'alerts.viewUnread': { en: 'View Unread', es: 'Ver no leídas' },
    'alerts.date': { en: 'Date', es: 'Fecha' },
    'alerts.message': { en: 'Message', es: 'Mensaje' },
    'alerts.actions': { en: 'Actions', es: 'Acciones' },
    'contact.success': {
      en: 'Your message was sent. We will get back to you shortly.',
      es: 'Tu mensaje fue enviado. Te responderemos pronto.'
    },
    'contact.error': {
      en: 'Could not send your message. Please try again.',
      es: 'No se pudo enviar tu mensaje. Inténtalo de nuevo.'
    },
    'contact.name': { en: 'Name *', es: 'Nombre *' },
    'contact.email': { en: 'Email *', es: 'Correo electrónico *' },
    'contact.phone': { en: 'Phone', es: 'Teléfono' },
    'contact.title': { en: 'Contact us.', es: 'Contáctanos.' },
    'contact.requiredNote': { en: 'Fields marked with an asterisk (*) are required.', es: 'Los campos marcados con un asterisco (*) son obligatorios.' },
    'contact.subject': { en: 'Subject *', es: 'Asunto *' },
    'contact.message': { en: 'Message *', es: 'Mensaje *' },
    'contact.send': { en: 'Send message', es: 'Enviar mensaje' },
    'contact.validation.message': { en: 'Please enter a message.', es: 'Escribe un mensaje.' },
    'contact.status.sending': { en: 'Sending...', es: 'Enviando...' },
    'contact.status.sent': { en: 'Message sent.', es: 'Mensaje enviado.' },
    'home.story.training.eyebrow': { en: 'Online training platform', es: 'Plataforma de capacitación en línea' },
    'home.story.training.heading': { en: 'Learn modern locksmithing with a clear digital path.', es: 'Aprende cerrajería moderna con una ruta digital clara.' },
    'home.story.training.body': { en: 'NALA brings the lessons, tools, smart-lock concepts, and practical course flow into one guided student experience you can follow at your own pace.', es: 'NALA reúne las lecciones, las herramientas, los conceptos de cerraduras inteligentes y el contenido práctico en una experiencia guiada que puedes seguir a tu propio ritmo.' },
    'home.story.training.cta': { en: 'Start learning', es: 'Comienza a aprender' },
    'home.story.curriculum.eyebrow': { en: 'What you will learn', es: 'Lo que aprenderás' },
    'home.story.curriculum.heading': { en: 'Build practical skill across real locksmith services.', es: 'Desarrolla habilidades prácticas para servicios reales de cerrajería.' },
    'home.story.curriculum.body': { en: 'The course path introduces core work areas, from residential hardware and smart locks to automotive tools, cylinders, key duplication, safes, and commercial systems.', es: 'La ruta del curso presenta áreas de trabajo esenciales, desde herrajes residenciales y cerraduras inteligentes hasta herramientas automotrices, cilindros, duplicado de llaves, cajas fuertes y sistemas comerciales.' },
    'home.story.curriculum.cta': { en: 'See the course', es: 'Ver el curso' },
    'home.story.career.eyebrow': { en: 'Career opportunity', es: 'Oportunidad profesional' },
    'home.story.career.heading': { en: 'Turn training into services people need.', es: 'Convierte tu capacitación en servicios que la gente necesita.' },
    'home.story.career.body': { en: 'Students learn skills that can support real customer work, local service calls, and a flexible path toward independent business ownership.', es: 'Los estudiantes adquieren habilidades para atender clientes reales, realizar servicios locales y avanzar con flexibilidad hacia la creación de su propio negocio.' },
    'home.story.career.cta': { en: 'Build your path', es: 'Construye tu camino' },
    'home.story.technology.eyebrow': { en: 'Modern locksmithing', es: 'Cerrajería moderna' },
    'home.story.technology.heading': { en: 'Smart technology made practical and approachable.', es: 'Tecnología inteligente, práctica y accesible.' },
    'home.story.technology.body': { en: 'NALA helps students understand modern access hardware, smart locks, and everyday locksmith technology in a way that feels clear, hands-on, and usable.', es: 'NALA ayuda a los estudiantes a comprender los sistemas modernos de acceso, las cerraduras inteligentes y la tecnología cotidiana de cerrajería de una forma clara, práctica y útil.' },
    'home.story.technology.cta': { en: 'Get started', es: 'Comenzar' },
    'dashboard.biabSetupTitle': {
      en: 'Complete Business in a Box setup',
      es: 'Completa la configuración de Negocio en una Caja'
    },
    'dashboard.biabSetupPrompt': {
      en: 'Your Business in a Box setup still needs a few details before your website and tools are ready.',
      es: 'Tu configuración de Negocio en una Caja todavía necesita algunos detalles antes de que tu sitio web y herramientas estén listos.'
    },
    'dashboard.biabSetupButton': {
      en: 'Continue setup',
      es: 'Continuar configuración'
    },

    // ── HERO ──────────────────────────────────────────────────────
    'hero.title': {
      en: 'Master the art of professional locksmithing',
      es: 'Domina el arte de la cerrajería profesional'
    },
    'hero.description': {
      en: 'Learn modern security technology through bilingual courses and practical, hands-on training.',
      es: 'Aprende tecnología de seguridad moderna mediante cursos bilingües y capacitación práctica.'
    },
    'hero.cta': {
      en: 'Get Started',
      es: 'Comenzar'
    },
    'hero.watchVideos': {
      en: 'Watch Videos',
      es: 'Ver videos'
    },
    'hero.registerNow': {
      en: 'Register Now',
      es: 'Regístrate ahora'
    },
    'hero.registerAria': {
      en: 'Register for NALA',
      es: 'Registrarse en NALA'
    },

    'home.biab.title': {
      en: 'Your Business in a Box',
      es: 'Tu Negocio en una Caja'
    },
    'home.biab.eyebrow': {
      en: 'Guided launch system',
      es: 'Sistema de lanzamiento guiado'
    },
    'home.biab.heading': {
      en: 'Everything to launch your locksmith business.',
      es: 'Todo para lanzar tu negocio de cerrajería.'
    },
    'home.biab.body': {
      en: 'Website, logo, cards, Google setup, invoices, and reviews in one place.',
      es: 'Sitio web, logo, tarjetas, Google, facturas y reseñas en un solo lugar.'
    },
    'home.biab.benefitWebsiteTitle': {
      en: 'Free Website',
      es: 'Sitio web gratis'
    },
    'home.biab.benefitWebsiteBody': {
      en: 'Website customized for your business.',
      es: 'Sitio web personalizado para tu negocio.'
    },
    'home.biab.benefitLogoTitle': {
      en: 'Custom Logo',
      es: 'Logo personalizado'
    },
    'home.biab.benefitLogoBody': {
      en: 'Receive a custom logo for your business.',
      es: 'Recibe un logo personalizado para tu negocio.'
    },
    'home.biab.benefitInvoiceTitle': {
      en: 'Business Cards',
      es: 'Tarjetas de presentación'
    },
    'home.biab.benefitInvoiceBody': {
      en: 'Cards with your logo and contact details.',
      es: 'Tarjetas con tu logo y datos de contacto.'
    },
    'home.biab.benefitSetupTitle': {
      en: 'Google Setup',
      es: 'Configuración de Google'
    },
    'home.biab.benefitSetupBody': {
      en: 'Step-by-step Google setup.',
      es: 'Configuración de Google paso a paso.'
    },
    'home.biab.benefitLockpickTitle': {
      en: 'Invoices & Reviews',
      es: 'Facturas y reseñas'
    },
    'home.biab.benefitLockpickBody': {
      en: 'Send invoices and request reviews.',
      es: 'Envía facturas y solicita reseñas.'
    },
    'home.biab.benefitDiscountTitle': {
      en: 'Lockpick Kit',
      es: 'Kit de ganzúas'
    },
    'home.biab.benefitDiscountBody': {
      en: 'Lockpick tool set included.',
      es: 'Set de ganzúas incluido.'
    },
    'home.biab.point1': {
      en: 'Save your business details once.',
      es: 'Guarda los datos de tu negocio una vez.'
    },
    'home.biab.point2': {
      en: 'Choose your logo and business card.',
      es: 'Elige tu logo y tarjeta de presentación.'
    },
    'home.biab.point3': {
      en: 'Start using your tools right away.',
      es: 'Empieza a usar tus herramientas de inmediato.'
    },
    'home.biab.cta': {
      en: 'Make it your own',
      es: 'Hazlo tuyo'
    },
    'home.biab.caption': {
      en: 'Business in a Box setup preview.',
      es: 'Vista previa de configuración de Negocio en una Caja.'
    },
    'home.biab.imageAlt': {
      en: 'NALA Business in a Box visual with branded locksmith tools, training dashboard, smart lock technology, phone, and business launch materials',
      es: 'Imagen de NALA Business in a Box con herramientas de cerrajería de marca, panel de capacitación, tecnología de cerradura inteligente, teléfono y materiales para lanzar el negocio'
    },
    'home.ofirImage.heroAlt': {
      en: 'NALA homepage hero visual showing a NALA locksmith using a smart lock beside NALA branding',
      es: 'Imagen principal de NALA que muestra a un cerrajero de NALA usando una cerradura inteligente junto a la marca NALA'
    },
    'home.ofirImage.onlineTrainingAlt': {
      en: 'NALA online training visual with a locksmith course interface on a laptop, a smart cylinder diagram, tools, and professional training materials',
      es: 'Imagen de capacitación en línea de NALA con una interfaz de curso de cerrajería en una laptop, diagrama de cilindro inteligente, herramientas y materiales de capacitación profesional'
    },
    'home.ofirImage.curriculumAlt': {
      en: 'NALA course curriculum visual showing a premium cylinder, smart lock, automotive key fob, home safe, key duplication tool, commercial lock hardware, and NALA branding',
      es: 'Imagen del currículo de NALA que muestra cilindro premium, cerradura inteligente, llave automotriz, caja fuerte, herramienta de duplicación de llaves, herraje comercial y marca NALA'
    },
    'home.ofirImage.certificationAlt': {
      en: 'NALA certification and professional credibility visual with framed certificate, verified credential, mobile certificate view, and credential card',
      es: 'Imagen de certificación y credibilidad profesional de NALA con certificado enmarcado, credencial verificada, vista móvil del certificado y tarjeta de credencial'
    },
    'home.ofirImage.paymentAlt': {
      en: 'NALA locksmith payment visual reading learn, earn, build your future, with payment received for four hundred eighty-five dollars',
      es: 'Imagen de pago de cerrajería de NALA con el texto aprende, gana, construye tu futuro, y pago recibido por cuatrocientos ochenta y cinco dólares'
    },
    'home.ofirImage.technologyAlt': {
      en: 'NALA modern locksmithing technology visual with a smart lock, hands using a cylinder, automotive key fob, access device, and NALA branding sign',
      es: 'Imagen de tecnología moderna de cerrajería de NALA con cerradura inteligente, manos usando un cilindro, llave automotriz, dispositivo de acceso y letrero de marca NALA'
    },
    'home.ofirImage.careerFitAlt': {
      en: 'NALA men and women locksmith career visual with trainees, smart locks, a cylinder lock, keys, and NALA branding',
      es: 'Imagen de carrera de cerrajería de NALA para hombres y mujeres con estudiantes, cerraduras inteligentes, cilindro de cerradura, llaves y marca NALA'
    },
    'home.ofirImage.finalVisionAlt': {
      en: 'NALA final vision and closing CTA visual showing a locksmith beside a smart lock, NALA branding, city skyline, sunset, and professional tool pouch',
      es: 'Imagen final de visión y llamado a la acción de NALA que muestra a un cerrajero junto a una cerradura inteligente, marca NALA, horizonte de ciudad, atardecer y bolsa profesional de herramientas'
    },
    'home.careerFit.eyebrow': {
      en: 'Career path',
      es: 'Camino profesional'
    },
    'home.careerFit.heading': {
      en: 'A career path for everyone.',
      es: 'Un camino profesional para todos.'
    },
    'home.careerFit.body': {
      en: 'NALA is designed for people who want a practical trade, flexible work, and a clear path into locksmith services without needing previous experience.',
      es: 'NALA está diseñado para personas que quieren un oficio práctico, trabajo flexible y un camino claro hacia los servicios de cerrajería sin necesitar experiencia previa.'
    },
    'home.careerFit.benefitInclusive': {
      en: 'Men & women welcome',
      es: 'Hombres y mujeres bienvenidos'
    },
    'home.careerFit.benefitSchedule': {
      en: 'Flexible schedule',
      es: 'Horario flexible'
    },
    'home.careerFit.benefitBoss': {
      en: 'Be your own boss',
      es: 'Sé tu propio jefe'
    },
    'home.careerFit.benefitIncome': {
      en: 'High income potential',
      es: 'Alto potencial de ingresos'
    },
    'home.careerFit.benefitSkills': {
      en: 'Real skills',
      es: 'Habilidades reales'
    },
    'home.careerFit.benefitCareer': {
      en: 'Real career',
      es: 'Carrera real'
    },
    'home.careerFit.note': {
      en: 'No experience needed. We teach you. You build your future.',
      es: 'No se necesita experiencia. Te enseñamos. Tú construyes tu futuro.'
    },
    'home.careerFit.cta': {
      en: 'Start your future',
      es: 'Empieza tu futuro'
    },

    // ── STATS ─────────────────────────────────────────────────────
    'stats.students': {
      en: 'Students Trained',
      es: 'Estudiantes Capacitados'
    },
    'stats.placement': {
      en: 'Job Placement',
      es: 'Inserción Laboral'
    },
    'stats.experience': {
      en: 'Years of Experience',
      es: 'Años de Experiencia'
    },

    // ── CAROUSEL SECTION ──────────────────────────────────────────
    'carousel.heading': {
      en: 'Paths to Success',
      es: 'Caminos hacia el Éxito'
    },
    'carousel.intro': {
      en: 'Our locksmith course is built to take you from curiosity to real-world readiness with a clear, practical approach. Whether you are new to the trade or sharpening existing skills, the course focuses on what matters on the job. You learn how locks work, how to diagnose issues quickly, and how to handle common residential, commercial, and automotive services with confidence.',
      es: 'Nuestro curso de cerrajería está diseñado para llevarte de la curiosidad a la preparación para el mundo real con un enfoque claro y práctico. Ya sea que seas nuevo en el oficio o estés perfeccionando habilidades existentes, el curso se enfoca en lo que importa en el trabajo. Aprenderás cómo funcionan las cerraduras, cómo diagnosticar problemas rápidamente y cómo manejar con confianza los servicios residenciales, comerciales y automotrices más comunes.'
    },
    'carousel.btn.prev': {
      en: 'Previous',
      es: 'Anterior'
    },
    'carousel.btn.next': {
      en: 'Next',
      es: 'Siguiente'
    },

    // Carousel slides
    'carousel.slide1.title': {
      en: 'Career Switcher',
      es: 'Cambio de Carrera'
    },
    'carousel.slide1.body': {
      en: 'Someone leaving an office or retail job uses the program to learn residential and commercial locksmithing fundamentals. By following the structured lessons and practicing alongside the videos, they build confidence handling basic service calls and entry-level jobs.',
      es: 'Alguien que deja un trabajo de oficina o tienda utiliza el programa para aprender los fundamentos de cerrajería residencial y comercial. Siguiendo las lecciones estructuradas y practicando junto a los videos, desarrolla confianza para manejar llamadas de servicio básicas y trabajos de nivel inicial.'
    },
    'carousel.slide2.title': {
      en: 'Handyman Expanding Services',
      es: 'Técnico de mantenimiento que amplía sus servicios'
    },
    'carousel.slide2.body': {
      en: 'A general handyman uses the program to add locksmithing as a paid service. Residential rekeying, deadbolt installation, and keypad locks become add-on services that increase the value of each job.',
      es: 'Un técnico de mantenimiento utiliza el programa para sumar la cerrajería como servicio adicional. El reclave residencial, la instalación de cerrojos y las cerraduras con teclado se convierten en servicios complementarios que aumentan el valor de cada trabajo.'
    },
    'carousel.slide3.title': {
      en: 'Automotive Focus',
      es: 'Enfoque Automotriz'
    },
    'carousel.slide3.body': {
      en: 'A learner with an interest in cars focuses on the automotive sections of the program to understand vehicle entry methods, key types, and modern locking systems, using the training as a foundation for further hands-on experience.',
      es: 'Un estudiante con interés en los automóviles se enfoca en las secciones automotrices del programa para comprender métodos de acceso a vehículos, tipos de llaves y sistemas de bloqueo modernos, usando el entrenamiento como base para mayor experiencia práctica.'
    },
    'carousel.slide4.title': {
      en: 'Business Builder',
      es: 'Emprendedor'
    },
    'carousel.slide4.body': {
      en: 'Someone with technical skills but no business background follows the business modules to understand pricing, licensing considerations, customer communication, and marketing fundamentals before launching a locksmith service.',
      es: 'Alguien con habilidades técnicas pero sin experiencia empresarial sigue los módulos de negocios para entender precios, consideraciones de licencias, comunicación con clientes y fundamentos de marketing antes de lanzar un servicio de cerrajería.'
    },
    'carousel.slide5.title': {
      en: 'Supplemental Trade Skill',
      es: 'Habilidad Comercial Complementaria'
    },
    'carousel.slide5.body': {
      en: 'An electrician or security technician uses the program to better understand locks, doors, and access control hardware, allowing them to coordinate more effectively on job sites and offer broader solutions.',
      es: 'Un electricista o técnico de seguridad usa el programa para comprender mejor cerraduras, puertas y hardware de control de acceso, permitiéndoles coordinarse de manera más efectiva en obras y ofrecer soluciones más amplias.'
    },

    // ── ABOUT / BENEFITS ──────────────────────────────────────────
    'about.title1': {
      en: 'Locksmith training',
      es: 'Entrenamiento en cerrajería'
    },
    'about.body1': {
      en: 'Professional locksmith training online: structured, measurable, and practical. This step-by-step program covers residential, commercial, safe, and automotive fundamentals, with US-style exams throughout the course.',
      es: 'Entrenamiento profesional en cerrajería en línea: estructurado y medible. Un programa paso a paso que cubre los fundamentos de cerrajería residencial, comercial, cajas fuertes y automotriz, con exámenes al estilo estadounidense a lo largo del curso.'
    },
    'about.cta.start': {
      en: 'Get Started',
      es: 'Comenzar'
    },
    'about.cta.program': {
      en: 'Our Program',
      es: 'Nuestro Programa'
    },
    'about.title2': {
      en: 'Who will benefit',
      es: '¿Quién se beneficia?'
    },
    'about.body2a': {
      en: 'This program is designed for beginners and learners who want a clear, structured path to professional growth. Progress is measured through US-style exams built directly into the course, confirming real understanding along the way.',
      es: 'Este programa está diseñado para principiantes y personas que desean un camino claro y estructurado hacia el crecimiento profesional. El progreso se mide a través de exámenes al estilo estadounidense integrados directamente en el curso, confirmando una comprensión real en cada etapa.'
    },
    'about.body2b': {
      en: 'The entire program is fully online and self-paced, allowing you to learn at your own speed and replay lessons anytime. Please note that the program does not replace licensing requirements, which vary by state or city, so it is important to verify your local regulations.',
      es: 'Todo el programa es completamente en línea y a tu propio ritmo, lo que te permite aprender a tu velocidad y repetir las lecciones cuando quieras. Ten en cuenta que el programa no reemplaza los requisitos de licencia, los cuales varían según el estado o ciudad, por lo que es importante verificar las regulaciones locales.'
    },

    // ── TILE / WHY CHOOSE ─────────────────────────────────────────
    'tile.heading': {
      en: 'Why Choose Our Program',
      es: 'Por qué elegir nuestro programa'
    },
    'tile.subheading': {
      en: 'Online. Self-Paced. Exams Included.',
      es: 'En línea · A tu propio ritmo · Exámenes incluidos'
    },
    'tile.back.title': {
      en: 'What you will learn',
      es: 'Lo que aprenderás'
    },
    'tile.1.front': {
      en: 'Training Built for Real Service Calls',
      es: 'Capacitación para servicios reales'
    },
    'tile.1.back': {
      en: 'Lessons are structured around real locksmith tasks such as rekeying, lock installation, hardware replacement, and troubleshooting, helping learners understand how concepts apply in the field.',
      es: 'Las lecciones están estructuradas en torno a tareas reales de cerrajería como reclave, instalación de cerraduras, reemplazo de hardware y resolución de problemas, ayudando a los estudiantes a entender cómo se aplican los conceptos en el campo.'
    },
    'tile.2.front': {
      en: 'Step-by-Step Videos with Clear Instructions',
      es: 'Videos paso a paso con instrucciones claras'
    },
    'tile.2.back': {
      en: 'Each topic is broken down into focused lessons with visual demonstrations, allowing students to pause, review, and revisit techniques as often as needed.',
      es: 'Cada tema se divide en lecciones enfocadas con demostraciones visuales, permitiendo a los estudiantes pausar, revisar y repasar técnicas tantas veces como sea necesario.'
    },
    'tile.3.front': {
      en: 'Residential, Commercial & Automotive Coverage',
      es: 'Cobertura Residencial, Comercial y Automotriz'
    },
    'tile.3.back': {
      en: 'The program spans multiple locksmithing disciplines, giving learners exposure to the most common job types encountered in residential, commercial, and automotive work.',
      es: 'El programa abarca múltiples disciplinas de cerrajería, brindando a los estudiantes exposición a los tipos de trabajo más comunes en cerrajería residencial, comercial y automotriz.'
    },
    'tile.4.front': {
      en: 'Bilingual Learning Environment',
      es: 'Entorno de Aprendizaje Bilingüe'
    },
    'tile.4.back': {
      en: 'All lessons are available in English and Spanish, supporting individuals and teams who prefer or require bilingual instruction.',
      es: 'Todas las lecciones están disponibles en inglés y español, apoyando a personas y equipos que prefieren o requieren instrucción bilingüe.'
    },
    'tile.5.front': {
      en: 'Self-Paced Structured Curriculum',
      es: 'Plan de estudios estructurado y a tu ritmo'
    },
    'tile.5.back': {
      en: 'Students progress through a clearly organized curriculum at their own pace, making it possible to balance learning with work or other commitments.',
      es: 'Los estudiantes avanzan a través de un currículo claramente organizado a su propio ritmo, haciendo posible equilibrar el aprendizaje con el trabajo u otros compromisos.'
    },
    'tile.6.front': {
      en: 'Business & Professional Foundations Included',
      es: 'Incluye bases de negocio y profesionalismo'
    },
    'tile.6.back': {
      en: 'In addition to technical skills, the program introduces business concepts such as licensing considerations, pricing, customer relations, and service presentation.',
      es: 'Además de las habilidades técnicas, el programa introduce conceptos de negocios como consideraciones de licencias, precios, relaciones con clientes y presentación de servicios.'
    },

    // ── ABOUT / NEWS PAGE ────────────────────────────────────────
    'aboutPage.title': { en: 'About', es: 'Acerca de NALA' },
    'aboutPage.subtitle': {
      en: 'Videos, news, and articles from NALA',
      es: 'Videos, noticias y artículos de NALA'
    },
    'aboutPage.videos.title': { en: 'Videos', es: 'Videos' },
    'aboutPage.videos.subtitle': {
      en: 'Watch the latest program videos.',
      es: 'Mira los videos más recientes del programa.'
    },
    'aboutPage.articles.title': { en: 'News & Articles', es: 'Noticias y Artículos' },
    'aboutPage.articles.subtitle': {
      en: 'Browse recent updates and industry notes.',
      es: 'Explora novedades recientes y notas de la industria.'
    },
    'aboutPage.video.safe': { en: 'Master Safe Lockout Skills', es: 'Domina la apertura de cajas fuertes' },
    'aboutPage.video.career': { en: 'Build Your Locksmith Career Online', es: 'Construye tu carrera de cerrajería en línea' },
    'aboutPage.video.pace': { en: 'Learn at Your Own Pace', es: 'Aprende a tu propio ritmo' },
    'aboutPage.video.work': { en: 'Train for Real Locksmith Work', es: 'Prepárate para trabajos reales de cerrajería' },
    'aboutPage.video.cta': { en: 'Join Now', es: 'Únete ahora' },
    'aboutPage.video.prev': { en: 'Previous video', es: 'Video anterior' },
    'aboutPage.video.next': { en: 'Next video', es: 'Video siguiente' },
    'aboutPage.article.prev': { en: 'Previous article', es: 'Artículo anterior' },
    'aboutPage.article.next': { en: 'Next article', es: 'Artículo siguiente' },
    'aboutPage.article.readMore': { en: 'Read More', es: 'Leer más' },
    'aboutPage.article.back': { en: 'Back to News', es: 'Volver a noticias' },

    // ── BUSINESS IN A BOX ─────────────────────────────────────────
    'biz.heading': {
      en: 'Your business in a box',
      es: 'Tu negocio en una caja'
    },
    'biz.cta': {
      en: 'Make it your own',
      es: 'Hazlo tuyo'
    },

    // ── COURSES ───────────────────────────────────────────────────
    'courses.title': {
      en: 'Included in the Program',
      es: 'Incluido en el Programa'
    },
    'courses.description': {
      en: 'One complete locksmith training program, organized into five connected parts that build practical skills from the fundamentals through business readiness.',
      es: 'Un programa completo de cerrajería, organizado en cinco partes conectadas que desarrollan habilidades prácticas desde los fundamentos hasta la preparación empresarial.'
    },
    'courses.p1.level': { en: 'Part I',   es: 'Parte I' },
    'courses.p1.title': { en: 'Introduction to Locksmithing', es: 'Introducción a la Cerrajería' },
    'courses.p1.description': {
      en: 'Learn the foundations of locksmithing, including essential tools, common lock types, door hardware basics, and safe professional work practices.',
      es: 'Aprende los fundamentos de la cerrajería, incluyendo herramientas esenciales, tipos comunes de cerraduras, conceptos básicos de herrajes para puertas y prácticas profesionales seguras.'
    },
    'courses.p1.f1': { en: 'Core tools, lock types & terminology', es: 'Herramientas básicas, tipos de cerraduras y terminología' },
    'courses.p1.f2': { en: 'Door hardware and installation basics', es: 'Herrajes para puertas y conceptos de instalación' },
    'courses.p1.f3': { en: 'Preparation for hands-on locksmith work', es: 'Preparación para el trabajo práctico de cerrajería' },
    'courses.p2.level': { en: 'Part II',  es: 'Parte II' },
    'courses.p2.title': { en: 'Residential Locksmithing', es: 'Cerrajería Residencial' },
    'courses.p2.description': {
      en: 'Build practical skills for residential service work, covering cylinders, rekeying fundamentals, deadbolts, and common home lock hardware.',
      es: 'Desarrolla habilidades prácticas para servicios residenciales, incluyendo cilindros, fundamentos de reclave, cerrojos y hardware común para el hogar.'
    },
    'courses.p2.f1': { en: 'Residential cylinders and rekeying concepts', es: 'Cilindros residenciales y conceptos de reclave' },
    'courses.p2.f2': { en: 'Deadbolts, knobs & home hardware',           es: 'Cerrojos, perillas y hardware del hogar' },
    'courses.p2.f3': { en: 'Common residential service scenarios',        es: 'Situaciones comunes de servicio residencial' },
    'courses.p3.level': { en: 'Part III', es: 'Parte III' },
    'courses.p3.title': { en: 'Commercial Locksmithing', es: 'Cerrajería Comercial' },
    'courses.p3.description': {
      en: 'Understand commercial door and lock systems, including door types, keying concepts, and the basics of access control used in commercial environments.',
      es: 'Comprende los sistemas de puertas y cerraduras comerciales, incluyendo tipos de puertas, conceptos de llavería y los fundamentos del control de acceso en entornos comerciales.'
    },
    'courses.p3.f1': { en: 'Commercial doors and hardware',              es: 'Puertas y herrajes comerciales' },
    'courses.p3.f2': { en: 'Key systems and master key concepts',         es: 'Sistemas de llaves y conceptos de llave maestra' },
    'courses.p3.f3': { en: 'Introduction to access control components',   es: 'Introducción a componentes de control de acceso' },
    'courses.p4.level': { en: 'Part IV',  es: 'Parte IV' },
    'courses.p4.title': { en: 'Automotive Locksmithing', es: 'Cerrajería Automotriz' },
    'courses.p4.description': {
      en: 'Learn the fundamentals of automotive locksmithing, including vehicle entry principles, key types, and modern automotive security systems.',
      es: 'Aprende los fundamentos de la cerrajería automotriz, incluyendo principios de acceso a vehículos, tipos de llaves y sistemas modernos de seguridad automotriz.'
    },
    'courses.p4.f1': { en: 'Vehicle entry principles',                   es: 'Principios de acceso a vehículos' },
    'courses.p4.f2': { en: 'Automotive key types and technologies',       es: 'Tipos y tecnologías de llaves automotrices' },
    'courses.p4.f3': { en: 'Modern car locking systems',                  es: 'Sistemas modernos de bloqueo de automóviles' },
    'courses.p5.level': { en: 'Part V',   es: 'Parte V' },
    'courses.p5.title': { en: 'Building a Locksmith Business', es: 'Construyendo un Negocio de Cerrajería' },
    'courses.p5.description': {
      en: 'Learn the essentials of starting and operating a locksmith business, including licensing considerations, pricing fundamentals, customer communication, and marketing basics.',
      es: 'Aprende los fundamentos para iniciar y operar un negocio de cerrajería, incluyendo consideraciones de licencias, precios básicos, comunicación con clientes y marketing básico.'
    },
    'courses.p5.f1': { en: 'Licensing and business setup considerations', es: 'Consideraciones de licencias y configuración del negocio' },
    'courses.p5.f2': { en: 'Pricing and service presentation',            es: 'Precios y presentación de servicios' },
    'courses.p5.f3': { en: 'Customer relations and basic marketing',       es: 'Relaciones con clientes y marketing básico' },
    'courses.cta': { en: 'Get Started', es: 'Comenzar' },

    // ── PATH / PRICING ────────────────────────────────────────────
    'path.heading': {
      en: 'Choose Your Training Package',
      es: 'Elige Tu Paquete de Entrenamiento'
    },
    'path.subheading': {
      en: 'Pick the option that fits your goals—start free, upgrade anytime, or launch with Business in a Box.',
      es: 'Selecciona la opción que mejor se adapte a tus metas: comienza gratis, mejora en cualquier momento o despega con Negocio en una Caja.'
    },
    'path.trial.title':       { en: 'Trial',              es: 'Prueba Gratuita' },
    'path.trial.description': {
      en: 'Explore the program with a small preview before you commit.',
      es: 'Explora el programa con una pequeña vista previa antes de comprometerte.'
    },
    'path.trial.f1': { en: 'Introduction to Locksmithing',    es: 'Introducción a la Cerrajería' },
    'path.trial.f2': { en: '3 free lessons',                  es: '3 lecciones gratuitas' },
    'path.trial.f3': { en: 'Preview the learning platform',   es: 'Vista previa de la plataforma de aprendizaje' },
    'path.trial.f4': { en: 'Upgrade anytime',                 es: 'Mejora en cualquier momento' },
    'path.premium.title':       { en: 'Premium', es: 'Premium' },
    'path.premium.period': {
      en: 'one-time price; financing options may appear at checkout',
      es: 'precio único; pueden aparecer opciones de financiamiento al pagar'
    },
    'path.totalPrice': {
      en: 'Total price {price}',
      es: 'Precio total {price}'
    },
    'path.premium.addOnNote': {
      en: 'Add Business in a Box during checkout and the $200 bundle discount applies.',
      es: 'Agrega Negocio en una Caja durante el pago y se aplica el descuento de paquete de $200.'
    },
    'path.business.discountNote': {
      en: '{discount} bundle discount included. Regular total {regular}.',
      es: 'Descuento de paquete de {discount} incluido. Total regular {regular}.'
    },
    'path.bonusLabel': {
      en: 'Included bonus',
      es: 'Bono incluido'
    },
    'path.premium.bonus': {
      en: 'A car lockout kit is included with your course purchase.',
      es: 'Un kit de apertura de autos está incluido con la compra del curso.'
    },
    'path.premium.description': {
      en: 'Full program access with a certificate of completion.',
      es: 'Acceso completo al programa con certificado de finalización.'
    },
    'path.premium.f1': { en: 'Full program access (all 5 parts)', es: 'Acceso completo al programa (las 5 partes)' },
    'path.premium.f2': { en: 'Full access included',               es: 'Acceso total incluido' },
    'path.premium.f3': { en: 'Certificate of completion',          es: 'Certificado de finalización' },
    'path.premium.f4': { en: 'Learn at your own pace',             es: 'Aprende a tu propio ritmo' },
    'path.premium.f5': { en: 'Car lockout kit included',           es: 'Kit de apertura de autos incluido' },
    'path.business.title':       { en: 'Business in a Box',       es: 'Negocio en una Caja' },
    'path.business.period': {
      en: 'one-time price; financing options may appear at checkout',
      es: 'precio único; pueden aparecer opciones de financiamiento al pagar'
    },
    'path.business.bonus': {
      en: 'A lock pick tool set is included with your Business in a Box purchase.',
      es: 'Un juego de herramientas de ganzúas está incluido con la compra de Negocio en una Caja.'
    },
    'path.business.description': {
      en: 'Premium plus the Business in a Box add-on to help you launch your locksmith business, with a $200 bundle discount when purchased together.',
      es: 'Premium más el complemento Negocio en una Caja para ayudarte a lanzar tu negocio de cerrajería, con un descuento de paquete de $200 cuando se compran juntos.'
    },
    'path.business.f1': { en: 'Everything included in Premium',       es: 'Todo incluido en Premium' },
    'path.business.f2': { en: 'Pre-built locksmith website',           es: 'Sitio web de cerrajería listo para usar' },
    'path.business.f3': { en: 'Business card and branding templates',  es: 'Plantillas de tarjetas de presentación y marca' },
    'path.business.f4': { en: 'Service pricing starter framework',     es: 'Marco inicial de precios de servicios' },
    'path.business.f5': { en: 'Lock pick tool set included',           es: 'Juego de herramientas de ganzúas incluido' },
    'path.badgePopular': { en: 'Most Popular', es: 'Más popular' },
    'path.cta': { en: 'Get Started', es: 'Comenzar' },

    // ── CERTIFICATION ─────────────────────────────────────────────
    'cert.section.title': {
      en: 'NALA Certification',
      es: 'Certificación NALA'
    },
    'cert.about.title': {
      en: 'About Our Certification',
      es: 'Sobre Nuestra Certificación'
    },
    'cert.about.body': {
      en: 'The NALA Certification recognizes successful completion of a structured, skills-focused locksmith training program designed to prepare students for real-world professional work. This certification confirms that the holder has demonstrated competency across core locksmith disciplines, including residential, commercial, and automotive services. Unlike purely theoretical credentials, the NALA Certification emphasizes practical understanding, industry terminology, and correct professional procedures. Graduates complete guided instruction, applied exercises, and assessments that reflect the standards expected in the field. Earning this certification signals commitment to professional development and readiness to operate with confidence, safety, and technical accuracy. It serves as a meaningful milestone for individuals entering the locksmith trade or advancing their existing skills.',
      es: 'La Certificación NALA reconoce la finalización exitosa de un programa de entrenamiento en cerrajería estructurado y orientado a las habilidades, diseñado para preparar a los estudiantes para el trabajo profesional en el mundo real. Esta certificación confirma que el titular ha demostrado competencia en las principales disciplinas de cerrajería, incluyendo servicios residenciales, comerciales y automotrices. A diferencia de las credenciales puramente teóricas, la Certificación NALA enfatiza la comprensión práctica, la terminología de la industria y los procedimientos profesionales correctos. Los graduados completan instrucción guiada, ejercicios aplicados y evaluaciones que reflejan los estándares esperados en el campo. Obtener esta certificación es una señal de compromiso con el desarrollo profesional y de estar preparado para operar con confianza, seguridad y precisión técnica. Sirve como un hito significativo para las personas que ingresan al oficio de cerrajero o que están avanzando en sus habilidades existentes.'
    },
    'cert.path.eyebrow': {
      en: 'Certification included',
      es: 'Certificación incluida'
    },
    'cert.path.title': {
      en: 'How you earn your NALA certification',
      es: 'Cómo obtienes tu certificación NALA'
    },
    'cert.path.lead': {
      en: 'Your certification is earned by completing the training path, passing the required exams, and finishing the final certification step inside your student dashboard.',
      es: 'Obtienes tu certificación al completar la ruta de entrenamiento, aprobar los exámenes requeridos y finalizar el paso de certificación dentro de tu panel de estudiante.'
    },
    'cert.path.step1.title': {
      en: 'Complete the program',
      es: 'Completa el programa'
    },
    'cert.path.step1.body': {
      en: 'Work through the locksmith lessons, practice material, and required exams at your own pace.',
      es: 'Avanza por las lecciones de cerrajería, el material de práctica y los exámenes requeridos a tu propio ritmo.'
    },
    'cert.path.step2.title': {
      en: 'Confirm your completion details',
      es: 'Confirma tus datos de finalización'
    },
    'cert.path.step2.body': {
      en: 'At the end, choose the email address where you want your certificate sent.',
      es: 'Al final, elige la dirección de correo electrónico a la que quieres que se envíe tu certificado.'
    },
    'cert.path.step3.title': {
      en: 'Receive your certificate',
      es: 'Recibe tu certificado'
    },
    'cert.path.step3.body': {
      en: 'NALA sends your certificate of completion so you can keep it for your records and present it professionally.',
      es: 'NALA envía tu certificado de finalización para que puedas guardarlo en tus registros y presentarlo profesionalmente.'
    },
    'cert.path.sampleAlt': {
      en: 'Sample NALA certificate of completion',
      es: 'Muestra de certificado de finalización de NALA'
    },
    'cert.path.sampleCaption': {
      en: 'Sample certificate shown for preview. Your certificate is issued after successful completion.',
      es: 'Certificado de muestra para vista previa. Tu certificado se emite después de completar el programa correctamente.'
    },
    'cert.cards.title': {
      en: 'Industry-Recognized Certifications',
      es: 'Certificaciones Reconocidas por la Industria'
    },
    'cert.cards.subtitle': {
      en: 'Earn credentials that employers trust and value',
      es: 'Obtén credenciales en las que empleadores confían y valoran'
    },
    'cert.c1.title': { en: 'Certified Locksmith Technician',  es: 'Técnico Cerrajero Certificado' },
    'cert.c1.description': {
      en: 'Entry-level certification covering fundamental locksmithing skills, ethics, and safety protocols.',
      es: 'Certificación de nivel inicial que cubre habilidades fundamentales de cerrajería, ética y protocolos de seguridad.'
    },
    'cert.c1.f1': { en: 'Basic lock mechanisms',    es: 'Mecanismos básicos de cerraduras' },
    'cert.c1.f2': { en: 'Key cutting and duplication', es: 'Corte y duplicación de llaves' },
    'cert.c1.f3': { en: 'Professional standards',   es: 'Estándares profesionales' },
    'cert.c2.title': { en: 'Advanced Security Professional', es: 'Profesional Avanzado en Seguridad' },
    'cert.c2.description': {
      en: 'Comprehensive certification for commercial security systems and access control.',
      es: 'Certificación integral para sistemas de seguridad comercial y control de acceso.'
    },
    'cert.c2.f1': { en: 'Master key systems',          es: 'Sistemas de llave maestra' },
    'cert.c2.f2': { en: 'Electronic access control',   es: 'Control de acceso electrónico' },
    'cert.c2.f3': { en: 'Security consulting',          es: 'Consultoría en seguridad' },
    'cert.c3.title': { en: 'Automotive Locksmith Specialist', es: 'Especialista en Cerrajería Automotriz' },
    'cert.c3.description': {
      en: 'Specialized training in modern vehicle security systems and key programming.',
      es: 'Entrenamiento especializado en sistemas de seguridad modernos para vehículos y programación de llaves.'
    },
    'cert.c3.f1': { en: 'Transponder programming', es: 'Programación de transponder' },
    'cert.c3.f2': { en: 'Ignition repair',          es: 'Reparación de encendido' },
    'cert.c3.f3': { en: 'Smart key systems',        es: 'Sistemas de llave inteligente' },
    'cert.c4.title': { en: 'Safe & Vault Technician', es: 'Técnico de Cajas Fuertes y Bóvedas' },
    'cert.c4.description': {
      en: 'Expert-level certification for working with safes, vaults, and high-security locks.',
      es: 'Certificación de nivel experto para trabajar con cajas fuertes, bóvedas y cerraduras de alta seguridad.'
    },
    'cert.c4.f1': { en: 'Safe opening techniques', es: 'Técnicas de apertura de cajas fuertes' },
    'cert.c4.f2': { en: 'Combination changes',      es: 'Cambios de combinación' },
    'cert.c4.f3': { en: 'High-security systems',    es: 'Sistemas de alta seguridad' },

    // ── READY / CTA SECTION ───────────────────────────────────────
    'ready.title': {
      en: 'Ready to start your locksmith career?',
      es: '¿Listo para comenzar tu carrera como cerrajero?'
    },
    'ready.description': {
      en: 'Join NALA today and unlock your potential with industry-leading training and support.',
      es: 'Únete a NALA hoy y desbloquea tu potencial con capacitación líder en la industria y apoyo continuo.'
    },
    'ready.cta': {
      en: 'Get Started Today',
      es: 'Empieza hoy'
    },

    // ── FOOTER ───────────────────────────────────────────────────
    'footer.contact.title': { en: 'Contact Information',  es: 'Información de Contacto' },
    'footer.social.title':  { en: 'Social Media',         es: 'Redes Sociales' },
    'footer.brand.desc': {
      en: 'NALA empowers locksmith professionals through education, certification, and industry leadership. 2026 All rights reserved.',
      es: 'NALA empodera a los profesionales cerrajeros a través de educación, certificación y liderazgo en la industria. 2026 Todos los derechos reservados'
    },
    'footer.copyright': {
      en: '2026 NALA - North American Locksmith Association',
      es: '2026 NALA - Asociación Norteamericana de Cerrajeros'
    },

    // ── LOGIN ─────────────────────────────────────────────────────
    'login.title':               { en: 'Welcome back',            es: 'Bienvenido de nuevo' },
    'login.email.label':         { en: 'Email',                   es: 'Correo electrónico' },
    'login.email.placeholder':   { en: 'Enter your email',        es: 'Ingresa tu correo' },
    'login.password.label':      { en: 'Password',                es: 'Contraseña' },
    'login.password.placeholder':{ en: 'Enter your password',     es: 'Ingresa tu contraseña' },
    'login.submit':              { en: 'Log in',                  es: 'Iniciar sesión' },
    'login.forgot':              { en: 'Forgot password?',        es: '¿Olvidaste tu contraseña?' },
    'login.register':            { en: "Don't have an account? Register", es: '¿No tienes cuenta? Regístrate' },
    'login.forgot.title':        { en: 'Reset your password',     es: 'Restablecer tu contraseña' },
    'login.forgot.emailLabel':   { en: 'Enter your email address', es: 'Ingresa tu correo electrónico' },
    'login.forgot.placeholder':  { en: 'Enter your email',        es: 'Ingresa tu correo' },
    'login.forgot.helpText':     { en: 'If an account matches that email, we will send password reset instructions.', es: 'Si una cuenta coincide con ese correo, enviaremos instrucciones para restablecer la contraseña.' },
    'login.forgot.submit':       { en: 'Submit',                  es: 'Enviar' },
    'login.forgot.cancel':       { en: 'Cancel',                  es: 'Cancelar' },

    // Login validation
    'login.error.email.required': { en: 'Email is required',     es: 'El correo es obligatorio' },
    'login.error.email.invalid':  { en: 'Invalid email format',  es: 'Formato de correo inválido' },
    'login.error.password.required': { en: 'Password is required', es: 'La contraseña es obligatoria' },
    'login.error.credentials': { en: 'Unable to sign in with those credentials.', es: 'No se pudo iniciar sesión con esas credenciales.' },
    'login.reset.sentGeneric': { en: 'If this email exists, a reset link will be emailed to you.', es: 'Si este correo existe, enviaremos un enlace de restablecimiento por correo.' },
    'error.generic': { en: 'Something went wrong. Please try again.', es: 'Algo salió mal. Inténtalo de nuevo.' },
    'account.error.create': { en: 'Could not create the account. Please try again.', es: 'No se pudo crear la cuenta. Inténtalo de nuevo.' },

    // ── REGISTER ──────────────────────────────────────────────────
    'register.title':          { en: 'NALA Registration Form',         es: 'Formulario de Registro NALA' },
    'register.name.label':     { en: 'Name',                           es: 'Nombre' },
    'register.name.helper':    { en: 'First Name, Middle Initial, Last Name', es: 'Nombre, inicial del segundo nombre y apellido' },
    'register.email.label':    { en: 'Your Email',                     es: 'Tu Correo' },
    'register.email.helper':   { en: 'example@example.com',            es: 'ejemplo@ejemplo.com' },
    'register.email2.label':   { en: 'Repeat Email',                   es: 'Repetir Correo' },
    'register.email2.helper':  { en: '',                               es: '' },
    'register.phone.label':    { en: 'Contact Phone Number',           es: 'Número de Teléfono de Contacto' },
    'register.phone.helper':   { en: 'Phone Number',                   es: 'Número de Teléfono' },
    'register.submit':         { en: 'Register',                       es: 'Registrarse' },
    'register.required':       { en: '*',                              es: '*' },

    // Register validation errors
    'register.error.name.length': { en: 'Name must be at least 3 characters', es: 'El nombre debe tener al menos 3 caracteres' },
    'register.error.email.invalid': { en: 'Enter a valid email address', es: 'Ingresa una dirección de correo válida' },
    'register.error.email.mismatch': { en: 'Emails do not match',       es: 'Los correos no coinciden' },
    'register.error.phone.invalid': { en: 'Enter a valid phone number',  es: 'Ingresa un número de teléfono válido' },
    'register.error.requiredFields': { en: 'Please fill in all required fields.', es: 'Por favor completa todos los campos obligatorios.' },
    'register.error.exists':      { en: 'Registration could not be completed. Please check your information and try again.', es: 'No se pudo completar el registro. Revisa tu información e inténtalo de nuevo.' },
    'register.error.server':      { en: 'Registration failed. Please try again.', es: 'El registro falló. Inténtalo de nuevo.' },
    'register.success':           { en: 'If registration can be completed, we will email the next steps.', es: 'Si el registro se puede completar, enviaremos los próximos pasos por correo.' },

    // ── DASHBOARD ─────────────────────────────────────────────────
    'dashboard.continue':        { en: 'Continue with Program',         es: 'Continuar con el programa' },
    'dashboard.resetBiab':       { en: 'Reset Business in a Box',       es: 'Restablecer Negocio en una Caja' },
    'dashboard.progress.label':  { en: 'Your progress to date:',       es: 'Tu progreso hasta la fecha:' },
    'dashboard.course.title':    { en: 'NALA locksmith course',       es: 'Curso de cerrajería de NALA' },
    'dashboard.chooseNext':      { en: 'Choose your next step:',        es: 'Elige tu siguiente paso:' },
    'dashboard.activeProducts':  { en: 'Your active products',          es: 'Tus productos activos' },
    'dashboard.price.active':    { en: 'Active',                        es: 'Activo' },
    'dashboard.option.premium.title': { en: 'Premium',                  es: 'Premium' },
    'dashboard.option.premium.description': { en: 'Full premium locksmith course access.', es: 'Acceso completo al curso premium de cerrajería.' },
    'dashboard.option.premium.active': { en: 'Your Premium locksmith training access is active.', es: 'Tu acceso a la capacitación premium de cerrajería está activo.' },
    'dashboard.option.premium.button': { en: 'Purchase Premium', es: 'Comprar Premium' },
    'dashboard.option.business.title': { en: 'Business in a Box',       es: 'Negocio en una Caja' },
    'dashboard.option.business.description': { en: 'Premium plus the Business in a Box add-on.', es: 'Premium más el complemento Negocio en una Caja.' },
    'dashboard.option.business.active': { en: 'Your Business in a Box package is active.', es: 'Tu paquete Negocio en una Caja está activo.' },
    'dashboard.option.business.addOn': { en: 'Add Business in a Box to your Premium access.', es: 'Agrega Negocio en una Caja a tu acceso Premium.' },
    'dashboard.option.business.purchaseOnly': { en: 'Purchase Business in a Box services.', es: 'Compra los servicios de Negocio en una Caja.' },
    'dashboard.option.business.purchaseWithPremium': { en: 'Add Premium and Business in a Box together and save $200.', es: 'Agrega Premium y Negocio en una Caja juntos y ahorra $200.' },
    'dashboard.option.business.buttonOnly': { en: 'Purchase Business in a Box', es: 'Comprar Negocio en una Caja' },
    'dashboard.option.business.buttonBundle': { en: 'Purchase Premium + Business in a Box', es: 'Comprar Premium + Negocio en una Caja' },
    'dashboard.option.business.viewCta': { en: 'View Business in a Box.', es: 'Ver Negocio en una Caja.' },
    'dashboard.gift.title': { en: 'Track your lockout kit', es: 'Rastrear tu kit de apertura' },
    'dashboard.gift.description': { en: 'View the status of your complimentary lockout kit order.', es: 'Consulta el estado del pedido de tu kit de apertura incluido.' },
    'dashboard.gift.pending': { en: 'Your complimentary lockout kit is tied to your Premium purchase. Tracking will appear here after the order is created.', es: 'Tu kit de apertura incluido está ligado a tu compra Premium. El rastreo aparecerá aquí cuando se cree el pedido.' },
    'dashboard.gift.trackShipment': { en: 'Track Shipment', es: 'Rastrear envío' },
    'dashboard.gift.viewOrder': { en: 'View Order Status', es: 'Ver estado del pedido' },
    'dashboard.lockpick.title': { en: 'Track your lockpick kit', es: 'Rastrear tu kit de ganzúas' },
    'dashboard.lockpick.description': { en: 'View the status of your Business in a Box lock pick tool set.', es: 'Consulta el estado del juego de ganzúas de tu paquete Negocio en una Caja.' },
    'dashboard.lockpick.pending': { en: 'Your lock pick tool set is tied to your Business in a Box purchase. Tracking will appear here after the order is created.', es: 'Tu juego de ganzúas está ligado a tu compra de Negocio en una Caja. El rastreo aparecerá aquí cuando se cree el pedido.' },
    'dashboard.hero.eyebrow':   { en: 'NALA Operator Dashboard', es: 'Panel de Operaciones NALA' },
    'dashboard.hero.text':      { en: 'Training progress, business launch tools, and customer-ready assets in one guided workspace.', es: 'Progreso de capacitación, herramientas de lanzamiento y materiales listos para tus clientes en un solo espacio guiado.' },
    'dashboard.signal.tools':   { en: 'BIAB launch tools', es: 'herramientas BIAB' },
    'dashboard.signal.logos':   { en: 'logo choices', es: 'opciones de logo' },
    'dashboard.signal.setup':   { en: 'guided setup', es: 'configuración guiada' },
    'dashboard.sectionHint':    { en: 'Pick up exactly where your business launch needs attention.', es: 'Continúa justo donde tu lanzamiento de negocio necesita atención.' },
    'dashboard.subs.title':      { en: 'You can also subscribe to our premium features:', es: 'También puedes suscribirte a nuestras funciones premium:' },
    'dashboard.sub1.title':      { en: 'Premium Courses',               es: 'Cursos Premium' },
    'dashboard.sub1.description':{ en: 'Access advanced courses and certifications', es: 'Accede a cursos avanzados y certificaciones' },
    'dashboard.sub1.price':      { en: '$29.99/month',                  es: '$29.99/mes' },
    'dashboard.sub2.title':      { en: '1-on-1 Mentorship',             es: 'Mentoría personalizada' },
    'dashboard.sub2.description':{ en: 'Get personalized guidance from experts', es: 'Obtén orientación personalizada de expertos' },
    'dashboard.sub2.price':      { en: '$99.99/month',                  es: '$99.99/mes' },
    'dashboard.sub3.title':      { en: 'Career Services',               es: 'Servicios profesionales' },
    'dashboard.sub3.description':{ en: 'Resume review, interview prep, and job matching', es: 'Revisión de currículum, preparación para entrevistas y búsqueda de empleo' },
    'dashboard.sub3.price':      { en: '$49.99/month',                  es: '$49.99/mes' },

    // ── SETTINGS ──────────────────────────────────────────────────
    'settings.title':            { en: 'Profile Settings',              es: 'Configuración del perfil' },
    'settings.privacyTitle':     { en: 'Personal Information',          es: 'Información personal' },
    'settings.userName':         { en: 'Full Name',                     es: 'Nombre completo' },
    'settings.userEmail':        { en: 'Email Address',                 es: 'Correo electrónico' },
    'settings.currentPassword':  { en: 'Current Password',              es: 'Contraseña actual' },
    'settings.newPassword':      { en: 'New Password',                  es: 'Nueva contraseña' },
    'settings.newPasswordPlaceholder': { en: 'Enter new password',      es: 'Ingresa una nueva contraseña' },
    'settings.confirmPassword':  { en: 'Confirm New Password',          es: 'Confirmar nueva contraseña' },
    'settings.confirmPasswordPlaceholder': { en: 'Re-enter new password', es: 'Vuelve a ingresar la nueva contraseña' },
    'settings.passwordStrength': { en: 'Password strength:',            es: 'Seguridad de la contraseña:' },
    'settings.updateButton':     { en: 'Update',                        es: 'Actualizar' },
    'settings.saveButton':       { en: 'Save Changes',                  es: 'Guardar cambios' },
    'settings.cancelButton':     { en: 'Cancel',                        es: 'Cancelar' },

    // Settings validation strings (from mtk-settings.js)
    'settings.error.minLength':  { en: 'Minimum {n} characters',        es: 'Mínimo {n} caracteres' },
    'settings.error.uppercase':  { en: 'Must contain uppercase letter', es: 'Debe contener una letra mayúscula' },
    'settings.error.lowercase':  { en: 'Must contain lowercase letter', es: 'Debe contener una letra minúscula' },
    'settings.error.number':     { en: 'Must contain number',           es: 'Debe contener un número' },
    'settings.error.currentPassword': { en: 'Could not update password. Check the fields and try again.', es: 'No se pudo actualizar la contraseña. Revisa los campos e inténtalo de nuevo.' },
    'settings.error.passwordMismatch': { en: 'Passwords do not match',  es: 'Las contraseñas no coinciden' },
    'settings.error.noEmail':    { en: 'Could not start password reset from this session.', es: 'No se pudo iniciar el restablecimiento de contraseña desde esta sesión.' },
    'settings.success.reset':    { en: 'Password reset email sent. Please check your inbox.', es: 'Correo de restablecimiento enviado. Por favor revisa tu bandeja de entrada.' },
    'settings.error.resetFail':  { en: 'Could not send reset link.',    es: 'No se pudo enviar el enlace de restablecimiento.' },
    'settings.success.saved':    { en: 'Settings saved.',               es: 'Configuración guardada.' },
    'settings.error.requiredFields': { en: 'Fill in every field marked with an asterisk (*), then click Save again.', es: 'Completa todos los campos marcados con asterisco (*) y luego haz clic en Guardar otra vez.' },
    'settings.error.servicesRequired': { en: 'Check at least one service you offer, or click Add another service, type the service name, leave it checked, and click Save services offered.', es: 'Marca al menos un servicio que ofreces, o haz clic en Agregar otro servicio, escribe el nombre, deja la casilla marcada y haz clic en Guardar servicios ofrecidos.' },

    // ── PURCHASE FLOW ────────────────────────────────────────────
    'purchase.loginRequired':    { en: 'Please log in before purchasing.', es: 'Por favor inicia sesión antes de comprar.' },
    'purchase.notAvailable':     { en: 'That purchase option is not available for your current account.', es: 'Esa opción de compra no está disponible para tu cuenta actual.' },
    'purchase.shippingTitle':    { en: 'Lockout Kit Shipping Details', es: 'Detalles de envío del kit de apertura' },
    'purchase.shippingIntroBusiness': { en: 'Business in a Box includes Premium, the car lockout kit, and the lock pick tool set. The $200 bundle discount is included when Business in a Box is bought together with Premium, so we need the shipping address before opening Stripe Checkout.', es: 'Negocio en una Caja incluye Premium, el kit de apertura de autos y el juego de herramientas de ganzúas. El descuento de paquete de $200 se incluye cuando Negocio en una Caja se compra junto con Premium, así que necesitamos la dirección de envío antes de abrir Stripe Checkout.' },
    'purchase.premiumShippingTitle': { en: 'Premium Shipping Details', es: 'Detalles de envío de Premium' },
    'purchase.premiumShippingIntro': { en: 'Premium includes the car lockout kit. If you add Business in a Box during checkout, the $200 bundle discount applies, so we need the shipping address before opening Stripe Checkout.', es: 'Premium incluye el kit de apertura de autos. Si agregas Negocio en una Caja durante el pago, se aplica el descuento de paquete de $200, así que necesitamos la dirección de envío antes de abrir Stripe Checkout.' },
    'purchase.recipientName':    { en: 'Recipient Name', es: 'Nombre del destinatario' },
    'purchase.recipientName.short': { en: 'recipient name', es: 'nombre del destinatario' },
    'purchase.address1':         { en: 'Address Line 1', es: 'Dirección línea 1' },
    'purchase.address1.short':   { en: 'address line 1', es: 'dirección línea 1' },
    'purchase.address2':         { en: 'Address Line 2', es: 'Dirección línea 2' },
    'purchase.city':             { en: 'City', es: 'Ciudad' },
    'purchase.city.short':       { en: 'city', es: 'ciudad' },
    'purchase.state':            { en: 'State', es: 'Estado' },
    'purchase.state.short':      { en: 'state', es: 'estado' },
    'purchase.selectState':      { en: 'Select state', es: 'Selecciona un estado' },
    'purchase.postalCode':       { en: 'ZIP / Postal Code', es: 'Código postal' },
    'purchase.postalCode.short': { en: 'ZIP / postal code', es: 'código postal' },
    'purchase.country':          { en: 'Country', es: 'País' },
    'purchase.cancel':           { en: 'Cancel', es: 'Cancelar' },
    'purchase.continueCheckout': { en: 'Continue to Checkout', es: 'Continuar al pago' },
    'purchase.completeFields':   { en: 'Please complete:', es: 'Por favor completa:' },
    'purchase.checkoutMissing':  { en: 'Stripe checkout URL was not returned.', es: 'No se devolvió la URL de pago de Stripe.' },
    'purchase.checkoutFailed':   { en: 'Unable to start checkout.', es: 'No se pudo iniciar el pago.' },
    'biab.error.save':           { en: 'We could not save this step. Check the required fields, then click Save again.', es: 'No pudimos guardar este paso. Revisa los campos obligatorios y luego haz clic en Guardar otra vez.' },
    'biab.error.request':        { en: 'We could not send this request. Check the information on the page, then click the button again.', es: 'No pudimos enviar esta solicitud. Revisa la información de la página y luego haz clic en el botón otra vez.' },
    'biab.error.generic':        { en: 'We could not finish that step. Check the information on the page, then try again.', es: 'No pudimos terminar ese paso. Revisa la información de la página y vuelve a intentarlo.' },
    'biab.error.reviewRequest':  { en: 'We could not send the review request email. Check that the customer email is correct, then save the invoice again.', es: 'No pudimos enviar el correo de solicitud de reseña. Revisa que el correo del cliente sea correcto y luego guarda la factura otra vez.' },
    'biab.error.reviewsSave':    { en: 'Could not save review display settings.', es: 'No se pudo guardar la configuración de reseñas.' },

    // BIAB, settings, invoice, and business card literals
    'biab.pageTitle': { en: 'Business in a Box', es: 'Negocio en una Caja' },
    'biab.pageSubtitle': { en: 'Complete each setup step in order.', es: 'Completa cada paso de configuración en orden.' },
    'biab.startSetup': { en: 'Start this step', es: 'Comenzar este paso' },
    'biab.currentSelection': { en: 'Current selection', es: 'Selección actual' },
    'biab.closeSetup': { en: 'Close setup', es: 'Cerrar configuración' },
    'biab.introduction.desc': { en: 'Complete the checklist in order. Finish one item, then come back for the next.', es: 'Completa la lista en orden. Termina un elemento y vuelve para el siguiente.' },
    'biab.introduction.next': { en: 'Start with Business profile setup. Add your business name, phone number, email, website, service area, and services, then click Save.', es: 'Empieza con la información del negocio. Agrega el nombre del negocio, teléfono, correo, sitio web, área de servicio y servicios, y luego haz clic en Guardar.' },
    'biab.includedHeading': { en: 'Your setup checklist', es: 'Tu lista de configuración' },
    'biab.website.title': { en: 'Website Builder', es: 'Creador de sitio web' },
    'biab.website.desc': { en: 'Preview the website your customers will see.', es: 'Revisa el sitio web que verán tus clientes.' },
    'biab.website.body': { en: 'Click Start this step to open the website preview. If something is missing, go back to Profile & Settings and save the missing business information.', es: 'Haz clic en Comenzar este paso para abrir la vista previa del sitio web. Si falta algo, vuelve a Perfil y configuración y guarda la información que falta.' },
    'biab.website.next': { en: 'Click Start this step to open the website. Review the phone number, email, website link, services, and service area.', es: 'Haz clic en Comenzar este paso para abrir el sitio web. Revisa el teléfono, correo, enlace del sitio, servicios y área de servicio.' },
    'biab.website.previewLink': { en: 'Open your website preview', es: 'Abrir la vista previa de tu sitio' },
    'biab.card.title': { en: 'Business Card', es: 'Tarjeta de presentación' },
    'biab.card.desc': { en: 'Choose the business card you will receive.', es: 'Elige la tarjeta de presentación que recibirás.' },
    'biab.card.body': { en: 'Click Start this step. Pick one card design, check the contact details, then click Order this business card. After the card is ordered, this section is locked.', es: 'Haz clic en Comenzar este paso. Elige un diseño, revisa los datos de contacto y luego haz clic en Pedir esta tarjeta. Después de pedirla, esta sección queda bloqueada.' },
    'biab.card.next': { en: 'Click Start this step, choose one design, then click Order this business card. On the next screen, check every field before you submit.', es: 'Haz clic en Comenzar este paso, elige un diseño y luego haz clic en Pedir esta tarjeta. En la siguiente pantalla, revisa cada campo antes de enviarlo.' },
    'biab.card.select': { en: 'Choose one business card', es: 'Elige una tarjeta de presentación' },
    'biab.card.selectHelp': { en: 'Click the card design you like. A check mark will show your choice. Then click Order this business card.', es: 'Haz clic en el diseño que te gusta. Una marca mostrará tu elección. Luego haz clic en Pedir esta tarjeta.' },
    'biab.card.order': { en: 'Order this business card', es: 'Pedir esta tarjeta' },
    'biab.card.editorHelp': { en: 'Check each line below. If something is wrong, type the correct information, then click Save and order this card.', es: 'Revisa cada línea abajo. Si algo está mal, escribe la información correcta y luego haz clic en Guardar y pedir esta tarjeta.' },
    'biab.card.backChoices': { en: 'Go back to card choices', es: 'Volver a las opciones de tarjeta' },
    'biab.card.saveOrder': { en: 'Save and order this card', es: 'Guardar y pedir esta tarjeta' },
    'biab.card.lockedHelp': { en: 'This business card was already ordered. No more action is needed.', es: 'Esta tarjeta ya se pidió. No necesitas hacer nada más.' },
    'biab.card.savedLocked': { en: 'Saved. Your business card order is now locked.', es: 'Guardado. Tu pedido de tarjeta ya está bloqueado.' },
    'biab.googleSeo.title': { en: 'Google Setup', es: 'Configuración de Google' },
    'biab.googleSeo.label': { en: 'Google SEO', es: 'SEO de Google' },
    'biab.googleSeo.search': { en: 'Search', es: 'Búsqueda' },
    'biab.googleSeo.desc': { en: 'Send yourself a simple email that explains how to approve the Google steps so customers can find the business more easily.', es: 'Envíate un correo sencillo que explica cómo aprobar los pasos de Google para que los clientes puedan encontrar el negocio más fácilmente.' },
    'biab.googleSeo.body': { en: 'Google setup helps connect the business website and business details to Google. Click Send Google setup email, then follow the simple instructions. NALA support will also get the business details needed for the next steps.', es: 'La configuración de Google ayuda a conectar el sitio web y los datos del negocio con Google. Haz clic en Enviar correo de configuración de Google y sigue las instrucciones sencillas. El soporte de NALA también recibirá los datos del negocio necesarios para los siguientes pasos.' },
    'biab.googleSeo.next': { en: 'Click Send Google setup email. Then open the email from NALA and follow the steps in order.', es: 'Haz clic en Enviar correo de configuración de Google. Luego abre el correo de NALA y sigue los pasos en orden.' },
    'biab.googleAuthorization': { en: 'Google authorization', es: 'Autorización de Google' },
    'biab.googleAuthorizationDesc': { en: 'Authorize or invite NALA to the business Google account when you want us to submit Search Console and Google Business Profile updates for you.', es: 'Autoriza o invita a NALA a la cuenta comercial de Google cuando quieras que enviemos por ti las actualizaciones de Search Console y del Perfil de Negocio de Google.' },
    'biab.googleHostedSeo': { en: 'Hosted website SEO', es: 'SEO del sitio alojado' },
    'biab.googleHostedSeoDesc': { en: 'Titles, descriptions, local business schema, review schema, internal links, and sitemap-ready URLs are generated from the business profile.', es: 'Los títulos, descripciones, esquema de negocio local, esquema de reseñas, enlaces internos y URL listas para el mapa del sitio se generan desde el perfil comercial.' },
    'biab.googleHostedSeoPreparedDesc': { en: 'NALA has prepared title tags, meta descriptions, local business schema, review schema, sitemap-ready URLs, and internal links from the saved profile.', es: 'NALA preparó etiquetas de título, metadescripciones, esquema de negocio local, esquema de reseñas, URLs listas para el mapa del sitio y enlaces internos desde el perfil guardado.' },
    'biab.googleSearchConsole': { en: 'Search Console sitemap', es: 'Mapa del sitio en Search Console' },
    'biab.googleSearchConsoleDesc': { en: 'After the Google account has access to the website property, NALA can submit the sitemap through the Search Console API.', es: 'Después de que la cuenta de Google tenga acceso a la propiedad del sitio web, NALA puede enviar el mapa del sitio mediante la API de Search Console.' },
    'biab.googleSearchConsoleAuthorizeThenSubmitDesc': { en: 'You approve Google access; then NALA can finish the Google website step for you.', es: 'Apruebas el acceso de Google; después NALA puede terminar el paso del sitio web en Google por ti.' },
    'biab.googleSearchConsoleAuthorizationDesc': { en: 'You have been emailed the Google setup steps. After you approve access, NALA can finish the Google website step for you.', es: 'Recibiste por correo los pasos de configuración de Google. Después de aprobar el acceso, NALA puede terminar el paso del sitio web en Google por ti.' },
    'biab.googleBusinessProfile': { en: 'Google Business Profile', es: 'Perfil de Negocio de Google' },
    'biab.googleBusinessProfileDesc': { en: 'The owner must claim or verify the profile, then NALA can prepare and manage eligible location details with approved access.', es: 'El dueño debe reclamar o verificar el perfil; después NALA puede preparar y administrar los datos de ubicación elegibles con acceso aprobado.' },
    'biab.googleBusinessProfileOwnerVerificationDesc': { en: 'The owner must claim or verify the profile and add NALA as a manager before eligible location details can be managed.', es: 'El dueño debe reclamar o verificar el perfil y agregar a NALA como administrador antes de poder manejar los datos de ubicación elegibles.' },
    'biab.googleBusinessProfileVerificationDesc': { en: 'You have been asked to claim or verify the Business Profile and add NALA as a manager so we can help with the next steps.', es: 'Se te pidió reclamar o verificar el Perfil de Negocio y agregar a NALA como administrador para que podamos ayudar con los siguientes pasos.' },
    'biab.localSeoPackage': { en: 'Local SEO data package', es: 'Paquete de datos de SEO local' },
    'biab.localSeoPackageDesc': { en: 'Name, phone, website, service area, hours, services, and description are kept consistent for listings and citation work.', es: 'El nombre, teléfono, sitio web, área de servicio, horario, servicios y descripción se mantienen consistentes para listados y citas.' },
    'biab.localSeoPreparedDesc': { en: 'NALA keeps the public name, phone, website, service area, hours, services, and description consistent for Google and local citation work.', es: 'NALA mantiene el nombre público, teléfono, sitio web, área de servicio, horario, servicios y descripción consistentes para Google y citas locales.' },
    'biab.googlePreparedButton': { en: 'Prepare Google SEO', es: 'Preparar SEO de Google' },
    'biab.googleSeo.preparedSuccess': { en: 'Google setup information saved. Next, send the Google setup email.', es: 'Información de configuración de Google guardada. Ahora envía el correo de configuración de Google.' },
    'biab.googleSeo.authorizationSent': { en: 'Google setup email sent. Open the email from NALA and follow each step in order.', es: 'Correo de configuración de Google enviado. Abre el correo de NALA y sigue cada paso en orden.' },
    'biab.googleSeo.startAuthorization': { en: 'Send Google setup email', es: 'Enviar correo de configuración de Google' },
    'biab.googleSeo.googleProfileLink': { en: 'Open Google Business Profile setup', es: 'Abrir configuración del Perfil de Negocio de Google' },
    'biab.googleSeo.statusHeading': { en: 'Google setup status', es: 'Estado de configuración de Google' },
    'biab.googleSeo.statusHelp': { en: 'After you click the email button, the status below shows what is ready and what you still need to do.', es: 'Después de hacer clic en el botón de correo, el estado de abajo muestra qué está listo y qué necesitas hacer todavía.' },
    'biab.googleData': { en: 'Business details NALA will use', es: 'Datos del negocio que NALA usará' },
    'biab.lastPrepared': { en: 'Last prepared', es: 'Preparado por última vez' },
    'biab.authorizationEmailSent': { en: 'Authorization email sent', es: 'Correo de autorización enviado' },
    'biab.to': { en: 'to', es: 'a' },
    'biab.notProvided': { en: 'Not provided yet', es: 'Todavía no proporcionado' },
    'biab.automatic': { en: 'Automatic', es: 'Automático' },
    'biab.needsAuthorization': { en: 'Needs authorization', es: 'Requiere autorización' },
    'biab.needsGoogleAuthorization': { en: 'Needs Google authorization', es: 'Requiere autorización de Google' },
    'biab.needsOwnerVerification': { en: 'Needs owner verification', es: 'Requiere verificación del dueño' },
    'biab.authorizationEmailSentStatus': { en: 'Authorization email sent', es: 'Correo de autorización enviado' },
    'biab.clientVerificationRequested': { en: 'Google verification requested', es: 'Verificación de Google solicitada' },
    'biab.googleSetupEmailedDesc': { en: 'You have been emailed the Google setup steps. Open the email from NALA and follow each step in order.', es: 'Recibiste por correo los pasos de configuración de Google. Abre el correo de NALA y sigue cada paso en orden.' },
    'biab.prepared': { en: 'Prepared', es: 'Preparado' },
    'biab.ready': { en: 'Ready', es: 'Listo' },
    'biab.needsCustomerAction': { en: 'Needs your action', es: 'Requiere tu acción' },
    'biab.thingsYouNeedToDo': { en: 'Things you need to do', es: 'Cosas que debes hacer' },
    'biab.thingsNalaHandles': { en: 'Things NALA handles for you', es: 'Cosas que NALA hace por ti' },
    'biab.done': { en: 'Done', es: 'Listo' },
    'biab.notDoneYet': { en: 'Not done yet', es: 'Todavía no está listo' },
    'biab.helpfulLinks': { en: 'Helpful links', es: 'Enlaces útiles' },
    'biab.opensNewTab': { en: '(opens in a new tab)', es: '(se abre en una pestaña nueva)' },
    'biab.googleStepWebsite': { en: 'Website information', es: 'Información del sitio web' },
    'biab.googleStepWebsiteDesc': { en: 'NALA uses the saved business information to prepare the website for Google.', es: 'NALA usa la información guardada del negocio para preparar el sitio web para Google.' },
    'biab.googleStepApproval': { en: 'Google access', es: 'Acceso de Google' },
    'biab.googleStepApprovalDesc': { en: 'You must approve Google access before NALA can finish the Google steps.', es: 'Debes aprobar el acceso de Google antes de que NALA pueda terminar los pasos de Google.' },
    'biab.googleStepVerification': { en: 'Business verification', es: 'Verificación del negocio' },
    'biab.googleStepVerificationDesc': { en: 'Google may ask you to verify by email, phone, text, video, or postcard. The email explains what to do.', es: 'Google puede pedirte que verifiques por correo, teléfono, texto, video o postal. El correo explica qué hacer.' },
    'biab.googleStepListing': { en: 'Local listing details', es: 'Datos para listados locales' },
    'biab.googleStepListingDesc': { en: 'NALA keeps the business name, phone, website, service area, hours, services, and description ready for listings.', es: 'NALA mantiene listos el nombre del negocio, teléfono, sitio web, área de servicio, horario, servicios y descripción para los listados.' },
    'biab.businessName': { en: 'Business Name', es: 'Nombre del negocio' },
    'biab.legalBusinessName': { en: 'Legal Business Name', es: 'Nombre legal del negocio' },
    'biab.ownerName': { en: 'Owner Name', es: 'Nombre del dueño' },
    'biab.websiteUrl': { en: 'Website Url', es: 'Enlace del sitio web' },
    'biab.sitemapUrl': { en: 'Sitemap Url', es: 'Enlace interno para Google' },
    'biab.serviceAreaLabel': { en: 'Service Area', es: 'Área de servicio' },
    'biab.googleApiHostedSeoDesc': { en: 'NALA prepares title tags, meta descriptions, local business schema, review schema, sitemap-ready URLs, and internal links from the saved profile.', es: 'NALA prepara etiquetas de título, metadescripciones, esquema de negocio local, esquema de reseñas, URL listas para el mapa del sitio y enlaces internos desde el perfil guardado.' },
    'biab.googleApiSearchConsoleDesc': { en: 'After you authorize the correct Google account or add NALA to the property, NALA can submit the sitemap through the Search Console API.', es: 'Después de que autorices la cuenta de Google correcta o agregues a NALA a la propiedad, NALA puede enviar el mapa del sitio mediante la API de Search Console.' },
    'biab.googleApiBusinessProfileDesc': { en: 'Google requires the owner to claim or verify the Business Profile. Once access is granted, NALA can prepare and manage eligible location details.', es: 'Google requiere que el dueño reclame o verifique el Perfil de Negocio. Una vez aprobado el acceso, NALA puede preparar y administrar los datos de ubicación elegibles.' },
    'biab.googleApiLocalSeoDesc': { en: 'NALA keeps the public name, phone, website, service area, hours, services, and description consistent for Google and citation work.', es: 'NALA mantiene el nombre público, teléfono, sitio web, área de servicio, horario, servicios y descripción consistentes para Google y el trabajo de citas.' },
    'biab.introduction': { en: 'Introduction', es: 'Introducción' },
    'biab.startHere': { en: 'Start here', es: 'Empieza aquí' },
    'biab.gettingStarted': { en: 'Getting started', es: 'Primeros pasos' },
    'biab.brand': { en: 'Brand', es: 'Marca' },
    'biab.website.eyebrow': { en: 'Website', es: 'Sitio web' },
    'biab.operations': { en: 'Operations', es: 'Operaciones' },
    'biab.businessProfileSetup': { en: 'Enter your business information', es: 'Ingresa la información del negocio' },
    'biab.businessProfileSetupDesc': { en: 'Enter the information customers should see, such as your business name, phone number, email, website, and hours. Click Save when you are done.', es: 'Ingresa la información que los clientes deben ver, como el nombre del negocio, teléfono, correo, sitio web y horario. Haz clic en Guardar cuando termines.' },
    'biab.servicesOfferedSetup': { en: 'Choose your services', es: 'Elige tus servicios' },
    'biab.servicesOfferedSetupDesc': { en: 'Enter your service area, check every service you offer, then click Save services offered.', es: 'Ingresa tu área de servicio, marca cada servicio que ofreces y luego haz clic en Guardar servicios ofrecidos.' },
    'biab.businessCardChoice': { en: 'Choose your business card', es: 'Elige tu tarjeta de presentación' },
    'biab.businessCardChoiceDesc': { en: 'Choose the card you want, check the name, phone, email, website, and service area, then click Order this business card.', es: 'Elige la tarjeta que quieres, revisa el nombre, teléfono, correo, sitio web y área de servicio, y luego haz clic en Pedir esta tarjeta.' },
    'biab.googleAuthorizationAction': { en: 'Send your Google setup email', es: 'Envía tu correo de configuración de Google' },
    'biab.googleAuthorizationActionDesc': { en: 'Click the button in the Google section. You will receive step-by-step instructions for approving Google setup.', es: 'Haz clic en el botón de la sección de Google. Recibirás instrucciones paso a paso para aprobar la configuración de Google.' },
    'biab.basicWebsiteStructure': { en: 'Website pages', es: 'Páginas del sitio web' },
    'biab.basicWebsiteStructureDesc': { en: 'NALA creates your website pages for you. This is checked after your business name, phone, email, and services are saved.', es: 'NALA crea las páginas de tu sitio para ti. Esto se marca después de guardar el nombre del negocio, teléfono, correo y servicios.' },
    'biab.contactInformationConfiguration': { en: 'Contact details shared across BIAB', es: 'Datos de contacto compartidos en BIAB' },
    'biab.contactInformationConfigurationDesc': { en: 'After you save your phone number, email, and website, NALA uses them on the website, business cards, invoices, and review requests.', es: 'Después de guardar tu teléfono, correo y sitio web, NALA los usa en el sitio, tarjetas, facturas y solicitudes de reseña.' },
    'biab.serviceListingTemplate': { en: 'Service list', es: 'Lista de servicios' },
    'biab.serviceListingTemplateDesc': { en: 'Choose the locksmith services you offer in Profile & Settings. NALA uses that list on your website and business materials.', es: 'Elige los servicios de cerrajería que ofreces en Perfil y configuración. NALA usa esa lista en tu sitio web y materiales del negocio.' },
    'biab.customerReviewWorkflow': { en: 'Review requests', es: 'Solicitudes de reseña' },
    'biab.customerReviewWorkflowDesc': { en: 'When you save an invoice, NALA automatically asks the customer for a review. You do not need to check a box.', es: 'Cuando guardas una factura, NALA pide automáticamente una reseña al cliente. No necesitas marcar ninguna casilla.' },
    'biab.googleWebsiteSetup': { en: 'Google website setup', es: 'Configuración del sitio para Google' },
    'biab.googleWebsiteSetupDesc': { en: 'NALA prepares your website for Google. This is checked after the Google setup email is sent.', es: 'NALA prepara tu sitio para Google. Esto se marca después de enviar el correo de configuración de Google.' },
    'biab.localListingInfo': { en: 'Local listing information', es: 'Información para listados locales' },
    'biab.localListingInfoDesc': { en: 'NALA keeps your business name, phone, website, hours, service area, and services ready for local business listings.', es: 'NALA mantiene listos el nombre del negocio, teléfono, sitio web, horario, área de servicio y servicios para los listados locales.' },
    'biab.field.businessName': { en: 'Business name', es: 'Nombre del negocio' },
    'biab.field.contactName': { en: 'Contact name', es: 'Nombre de contacto' },
    'biab.field.phone': { en: 'Phone', es: 'Teléfono' },
    'biab.field.email': { en: 'Email', es: 'Correo electrónico' },
    'biab.field.website': { en: 'Website', es: 'Sitio web' },
    'biab.status': { en: 'Status', es: 'Estado' },
    'biab.newInvoice': { en: 'Create a new invoice', es: 'Crear una factura nueva' },
    'biab.editInvoice': { en: 'Edit this invoice', es: 'Editar esta factura' },
    'biab.invoicePageHelp': { en: 'Fill in the customer and job details, then click Save invoice. NALA sends the review request automatically.', es: 'Completa los datos del cliente y del trabajo, y luego haz clic en Guardar factura. NALA envía la solicitud de reseña automáticamente.' },
    'biab.invoices.title': { en: 'Invoices', es: 'Facturas' },
    'biab.invoices.desc': { en: 'Create invoices and send review requests.', es: 'Crea facturas y envía solicitudes de reseña.' },
    'biab.invoices.body': { en: 'Click Create a new invoice to enter the customer and job details. When you save the invoice, NALA automatically sends the customer a review request.', es: 'Haz clic en Crear una factura nueva para ingresar los datos del cliente y del trabajo. Cuando guardes la factura, NALA enviará automáticamente una solicitud de reseña al cliente.' },
    'biab.invoices.next': { en: 'Click Create a new invoice. Fill in the customer name, customer email, job details, and price, then click Save invoice.', es: 'Haz clic en Crear una factura nueva. Completa el nombre del cliente, correo del cliente, detalles del trabajo y precio, y luego haz clic en Guardar factura.' },
    'biab.invoices.sortTip': { en: 'Tip: click a column name to sort the invoices. Click the same column again to reverse the order.', es: 'Consejo: haz clic en el nombre de una columna para ordenar las facturas. Haz clic otra vez en la misma columna para invertir el orden.' },
    'biab.reviews.title': { en: 'Customer Reviews', es: 'Reseñas de clientes' },
    'biab.reviews.desc': { en: 'See the reviews customers have sent in.', es: 'Mira las reseñas que enviaron los clientes.' },
    'biab.reviews.body': { en: 'After an invoice is saved, NALA asks that customer for a review automatically. Check this page to see the reviews that came in.', es: 'Después de guardar una factura, NALA le pide automáticamente una reseña a ese cliente. Revisa esta página para ver las reseñas recibidas.' },
    'biab.reviews.next': { en: 'To get a new review, go to Invoices and click Create a new invoice. Saving the invoice sends the review request.', es: 'Para recibir una nueva reseña, ve a Facturas y haz clic en Crear una factura nueva. Al guardar la factura se envía la solicitud de reseña.' },
    'biab.reviews.help': { en: 'New reviews appear here after customers answer the review request email.', es: 'Las reseñas nuevas aparecen aquí después de que los clientes respondan el correo de solicitud de reseña.' },
    'biab.genericSetupHelp': { en: 'This step is ready. Follow the instructions on this page, then click the main button when you are done.', es: 'Este paso está listo. Sigue las instrucciones de esta página y luego haz clic en el botón principal cuando termines.' },
    'settings.accountManagement': { en: 'Account Management', es: 'Administración de cuenta' },
    'settings.profileAndSettings': { en: 'Profile & Settings', es: 'Perfil y configuración' },
    'settings.privacy': { en: 'Personal Information', es: 'Información personal' },
    'settings.privacyDesc': { en: 'Enter the personal contact details NALA should use if we need to reach you. These details are for your account, not for customers.', es: 'Ingresa los datos personales que NALA debe usar si necesitamos contactarte. Estos datos son para tu cuenta, no para los clientes.' },
    'settings.privacyNext': { en: 'Fill in your name and email address, then click Save personal information.', es: 'Completa tu nombre y correo electrónico, y luego haz clic en Guardar información personal.' },
    'settings.fullName': { en: 'Full Name', es: 'Nombre completo' },
    'settings.emailAddress': { en: 'Email Address', es: 'Correo electrónico' },
    'settings.phone': { en: 'Contact Phone Number', es: 'Teléfono de contacto' },
    'settings.password': { en: 'Password', es: 'Contraseña' },
    'settings.changePassword': { en: 'Change Password', es: 'Cambiar contraseña' },
    'settings.save': { en: 'Save', es: 'Guardar' },
    'settings.savePersonal': { en: 'Save personal information', es: 'Guardar información personal' },
    'settings.saveBusiness': { en: 'Save business information', es: 'Guardar información del negocio' },
    'settings.saveServices': { en: 'Save services offered', es: 'Guardar servicios ofrecidos' },
    'settings.enterFullName': { en: 'Enter your full name', es: 'Ingresa tu nombre completo' },
    'settings.enterEmail': { en: 'Enter your email address', es: 'Ingresa tu correo electrónico' },
    'settings.enterPhone': { en: 'Enter your phone number', es: 'Ingresa tu número de teléfono' },
    'settings.enterPassword': { en: 'Enter your password', es: 'Ingresa tu contraseña' },
    'settings.businessInfo': { en: 'Business Information', es: 'Información del negocio' },
    'settings.businessInfoDesc': { en: 'Enter the business details customers should see on your website, invoices, business card, and Google setup email.', es: 'Ingresa los datos del negocio que los clientes deben ver en tu sitio web, facturas, tarjeta y correo de configuración de Google.' },
    'settings.businessNext': { en: 'Fill in the required fields marked with an asterisk, then click Save business information. Next, open Services Offered.', es: 'Completa los campos obligatorios marcados con asterisco y luego haz clic en Guardar información del negocio. Después abre Servicios ofrecidos.' },
    'settings.customerFacingName': { en: 'Customer-facing business name', es: 'Nombre comercial para clientes' },
    'settings.legalName': { en: 'Legal business name', es: 'Nombre legal del negocio' },
    'settings.ownerName': { en: 'Owner or responsible party name', es: 'Nombre del dueño o responsable' },
    'settings.businessPhone': { en: 'Business phone', es: 'Teléfono del negocio' },
    'settings.businessEmail': { en: 'Business email', es: 'Correo del negocio' },
    'settings.businessHours': { en: 'Business hours', es: 'Horario del negocio' },
    'settings.services': { en: 'Services Offered', es: 'Servicios ofrecidos' },
    'settings.servicesDesc': { en: 'Tell customers where you work and which locksmith services you offer.', es: 'Diles a los clientes dónde trabajas y qué servicios de cerrajería ofreces.' },
    'settings.servicesNext': { en: 'Enter your service area, check every service you offer, then click Save services offered.', es: 'Ingresa tu área de servicio, marca cada servicio que ofreces y luego haz clic en Guardar servicios ofrecidos.' },
    'settings.serviceArea': { en: 'Service area', es: 'Área de servicio' },
    'settings.launchServices': { en: 'Services offered', es: 'Servicios ofrecidos' },
    'settings.customServices': { en: 'Add custom services', es: 'Agregar servicios personalizados' },
    'settings.addService': { en: 'Add another service', es: 'Agregar otro servicio' },
    'settings.removeService': { en: 'Remove checked services', es: 'Eliminar servicios marcados' },
    'settings.serviceName': { en: 'Type the service name', es: 'Escribe el nombre del servicio' },
    'settings.help.fullName': { en: 'Use your real first and last name.', es: 'Usa tu nombre y apellido reales.' },
    'settings.help.emailAddress': { en: 'Use the email address where NALA can contact you.', es: 'Usa el correo donde NALA pueda contactarte.' },
    'settings.help.contactPhone': { en: 'Use a number where NALA can reach you if we need help with your setup.', es: 'Usa un número donde NALA pueda contactarte si necesitamos ayuda con tu configuración.' },
    'settings.help.password': { en: 'Your password is hidden. Click the eye icon if you need to see it.', es: 'Tu contraseña está oculta. Haz clic en el icono del ojo si necesitas verla.' },
    'settings.help.customerFacingName': { en: 'Enter the business name customers should see.', es: 'Ingresa el nombre del negocio que los clientes deben ver.' },
    'settings.help.legalName': { en: 'If your legal name is different from the customer-facing name, enter it here.', es: 'Si el nombre legal es diferente del nombre que ven los clientes, ingrésalo aquí.' },
    'settings.help.ownerName': { en: 'Enter the person responsible for this business.', es: 'Ingresa la persona responsable de este negocio.' },
    'settings.help.businessPhone': { en: 'Enter the phone number customers should call.', es: 'Ingresa el teléfono al que deben llamar los clientes.' },
    'settings.help.businessEmail': { en: 'Enter the email customers and Google should use for this business.', es: 'Ingresa el correo que los clientes y Google deben usar para este negocio.' },
    'settings.help.businessWebsite': { en: 'The BIAB Website URL step will save the short NALA URL here. Type a different website only if you already use one.', es: 'El paso de URL del sitio web de BIAB guardará aquí el enlace corto de NALA. Escribe otro sitio web solo si ya usas uno.' },
    'settings.help.businessHours': { en: 'Enter the hours customers should expect, for example: Mon-Fri 8am-6pm.', es: 'Ingresa el horario que deben esperar los clientes, por ejemplo: Lun-Vie 8am-6pm.' },
    'settings.help.serviceArea': { en: 'List the cities, neighborhoods, or counties where you want customers to call you.', es: 'Escribe las ciudades, vecindarios o condados donde quieres que te llamen los clientes.' },
    'settings.help.launchServices': { en: 'Check every service you want customers to see. If a service is missing, click Add service below.', es: 'Marca cada servicio que quieres que vean los clientes. Si falta un servicio, haz clic en Agregar servicio abajo.' },
    'settings.help.customServices': { en: 'Click Add another service to add one blank line. Type the service name and leave the box checked if you offer it.', es: 'Haz clic en Agregar otro servicio para añadir una línea en blanco. Escribe el nombre del servicio y deja la casilla marcada si lo ofreces.' },
    'settings.success.personalSaved': { en: 'Saved. Next, open Business Information and enter the details customers should see.', es: 'Guardado. Ahora abre Información del negocio e ingresa los datos que deben ver los clientes.' },
    'settings.success.businessSaved': { en: 'Saved. Next, open Services Offered and check the services you provide.', es: 'Guardado. Ahora abre Servicios ofrecidos y marca los servicios que prestas.' },
    'settings.success.servicesSaved': { en: 'Saved. Next, return to Business in a Box and choose the next setup step.', es: 'Guardado. Ahora vuelve a Negocio en una Caja y elige el siguiente paso de configuración.' },
    'invoice.title': { en: 'Locksmith Invoice', es: 'Factura de cerrajería' },
    'invoice.subtitle': { en: 'Create a quick service invoice.', es: 'Crea una factura rápida de servicio.' },
    'invoice.print': { en: 'Print', es: 'Imprimir' },
    'invoice.save': { en: 'Save Invoice', es: 'Guardar factura' },
    'invoice.customer': { en: 'Customer', es: 'Cliente' },
    'invoice.serviceDetails': { en: 'Service Details', es: 'Detalles del servicio' },
    'invoice.totals': { en: 'Totals', es: 'Totales' },
    'invoice.customerEmail': { en: 'Customer Email', es: 'Correo del cliente' },
    'invoice.customerName': { en: 'Customer Name', es: 'Nombre del cliente' },
    'invoice.success.reviewSent': { en: 'Invoice saved. Review request email sent automatically.', es: 'Factura guardada. La solicitud de reseña se envió automáticamente.' },

    // ── CLIENT ───────────────────────────────────────────────────
    'client.locked.title':       { en: 'Business in a Box', es: 'Negocio en una Caja' },
    'client.locked.accessTitle': { en: 'Business in a Box Access', es: 'Acceso a Negocio en una Caja' },
    'client.profile.loadError':  { en: 'Could not load Business in a Box profile.', es: 'No se pudo cargar el perfil de Negocio en una Caja.' },
    'client.review.submitError': { en: 'Could not submit review. Please try again.', es: 'No se pudo enviar la reseña. Inténtalo de nuevo.' },

    // ── HIERARCHY ────────────────────────────────────────────────
    'hierarchy.empty':           { en: 'Select a resource to view its content', es: 'Selecciona un recurso para ver su contenido' },

    // ── FINAL / CERTIFICATE ───────────────────────────────────────
    'final.successHeading':      { en: 'Congratulations!',              es: '¡Felicitaciones!' },
    'final.successSubheading':   { en: 'You have successfully completed the course.', es: 'Has completado el curso exitosamente.' },
    'final.currentEmailLabel':   { en: 'Your current email address',    es: 'Tu dirección de correo actual' },
    'final.optionKeep':          { en: 'Send certificate to my current email', es: 'Enviar certificado a mi correo actual' },
    'final.optionNew':           { en: 'Send certificate to a different email', es: 'Enviar certificado a un correo diferente' },
    'final.newEmailLabel':       { en: 'New email address',             es: 'Nueva dirección de correo' },
    'final.newEmailHint':        { en: 'Enter a valid email address',   es: 'Ingresa una dirección de correo válida' },
    'final.confirmEmailLabel':   { en: 'Confirm new email address',     es: 'Confirmar nueva dirección de correo' },
    'final.confirmEmailHint':    { en: 'Re-enter your new email address', es: 'Vuelve a ingresar tu nueva dirección de correo' },
    'final.submitLabel':         { en: 'Send My Certificate',           es: 'Enviar Mi Certificado' },
    'final.successToast':        { en: 'Certificate sent! Check your inbox.', es: '¡Certificado enviado! Revisa tu bandeja de entrada.' },
    'final.requiredError':       { en: 'This field is required.',       es: 'Este campo es obligatorio.' },
    'final.invalidEmailError':   { en: 'Please enter a valid email address.', es: 'Por favor ingresa una dirección de correo válida.' },
    'final.mismatchError':       { en: 'Email addresses do not match.', es: 'Las direcciones de correo no coinciden.' },
    'final.matchConfirmed':      { en: 'Emails match!',                 es: '¡Los correos coinciden!' },
    'final.error.certificate':   { en: 'Could not send certificate. Please try again.', es: 'No se pudo enviar el certificado. Inténtalo de nuevo.' },

    // ── QUIZ ──────────────────────────────────────────────────────
    'quiz.title':     { en: 'Exam',     es: 'Examen' },
    'quiz.module':    { en: 'Module:',  es: 'Módulo:' },
      'quiz.questions': { en: 'Questions', es: 'Preguntas' },
      'quiz.session':   { en: 'Session:', es: 'Sesión:' },
      'quiz.progress':  { en: 'Progress', es: 'Progreso' },
      'hierarchy.upgradePrompt': {
        en: 'This lesson is part of the paid course. Upgrade to Premium to continue with the full locksmith training program.',
        es: 'Esta lección forma parte del curso de pago. Mejora a Premium para continuar con el programa completo de capacitación en cerrajería.'
      },
      'hierarchy.upgradeButton': { en: 'View Course Options', es: 'Ver opciones del curso' },
      'quiz.cancel':    { en: 'Cancel',   es: 'Cancelar' },
    'quiz.clearAll':  { en: 'Clear All', es: 'Borrar Todo' },
    'quiz.testFirst': { en: 'Test (Select First)', es: 'Probar (Seleccionar Primero)' },
    'quiz.submit':    { en: 'Submit Exam', es: 'Enviar Examen' },
    'quiz.error.submit': { en: 'Could not submit exam. Please try again.', es: 'No se pudo enviar el examen. Inténtalo de nuevo.' },
    'quiz.error.submissionFailed': { en: 'Exam submission failed. Please try again.', es: 'Falló el envío del examen. Inténtalo de nuevo.' },
    'quiz.error.load': { en: 'Could not load exam. Please try again.', es: 'No se pudo cargar el examen. Inténtalo de nuevo.' },

    // ── DIALOG ────────────────────────────────────────────────────
    'dialog.title':   { en: 'Confirm Action', es: 'Confirmar Acción' },
    'dialog.message': {
      en: 'Are you sure you want to proceed with this action? This cannot be undone.',
      es: '¿Estás seguro de que deseas continuar con esta acción? Esta operación no se puede deshacer.'
    },
    'dialog.cancel':  { en: 'Cancel',  es: 'Cancelar' },
    'dialog.delete':  { en: 'Delete',  es: 'Eliminar' },
    'dialog.confirm': { en: 'Confirm', es: 'Confirmar' },

    // ── GIFT / LOCKOUT KIT ────────────────────────────────────────
    'gift.title':          { en: 'Your Free Lockout Kit',          es: 'Tu kit gratuito de apertura' },
    'gift.subtitle':       { en: "We'll ship it right to your door — completely free.", es: 'Lo enviamos directo a tu puerta — completamente gratis.' },
    'gift.addressLabel':   { en: 'Where do you want us to send your free Lockout Kit?', es: '¿A dónde quieres que enviemos tu kit gratuito de apertura?' },
    'gift.field.fullName': { en: 'Full Name',                      es: 'Nombre completo' },
    'gift.field.address1': { en: 'Street Address',                 es: 'Dirección' },
    'gift.field.address2': { en: 'Apt, Suite, Unit (optional)',    es: 'Apto, Suite, Unidad (opcional)' },
    'gift.field.city':     { en: 'City',                           es: 'Ciudad' },
    'gift.field.state':    { en: 'State',                          es: 'Estado' },
    'gift.field.zip':      { en: 'ZIP Code',                       es: 'Código Postal' },
    'gift.submit':         { en: 'Send My Kit',                    es: 'Enviar Mi Kit' },
    'gift.cancel':         { en: 'Cancel',                         es: 'Cancelar' },
    'gift.success':        { en: 'Your free Lockout Kit is on the way! 🎁', es: '¡Tu kit gratuito de apertura ya va en camino! 🎁' },
    'gift.error':          { en: 'Please fill in all required fields.', es: 'Por favor completa todos los campos requeridos.' },
    'gift.error.submit':   { en: 'Could not submit gift request. Please try again.', es: 'No se pudo enviar la solicitud del kit. Inténtalo de nuevo.' },
    'gift.cancelled':      { en: 'Request cancelled.',             es: 'Solicitud cancelada.' },

    // ── SET PASSWORD ──────────────────────────────────────────────
    'setPassword.error.generic': { en: 'Could not set password. Please check the fields and try again.', es: 'No se pudo configurar la contraseña. Revisa los campos e inténtalo de nuevo.' },

    // ── MSGS / SYSTEM MESSAGES ────────────────────────────────────
    'msg.info':      { en: 'This is an informational message',           es: 'Este es un mensaje informativo' },
    'msg.warning':   { en: 'Warning: Please review your settings',       es: 'Advertencia: Por favor revisa tu configuración' },
    'msg.error':     { en: 'Error: Something went wrong',                es: 'Error: Algo salió mal' },
    'msg.success':   { en: 'Success: Operation completed',               es: 'Éxito: Operación completada' },
    'msg.autoInfo':  { en: 'This message will close automatically',      es: 'Este mensaje se cerrará automáticamente' },
    'msg.block':     { en: 'Screen is blocked while this message shows', es: 'La pantalla está bloqueada mientras se muestra este mensaje' },
    'msg.block2':    { en: 'Processing... Screen stays blocked after close', es: 'Procesando... La pantalla permanece bloqueada después de cerrar' },
    'msg.btn.learn': { en: 'Learn More',    es: 'Más Información' },
    'msg.btn.review':{ en: 'Review',        es: 'Revisar' },
    'msg.btn.dismiss':{ en: 'Dismiss',      es: 'Descartar' },
    'msg.btn.retry': { en: 'Retry',         es: 'Reintentar' },
    'msg.btn.close': { en: 'Close Message', es: 'Cerrar Mensaje' },

    // ── CURRICULUM PAGE ───────────────────────────────────────────
    'curriculum.welcome':   { en: 'Welcome to NALA locksmith training', es: 'Bienvenido a la capacitación de cerrajería de NALA' },
    'curriculum.overview':  {
      en: 'Our comprehensive locksmith program combines online education, hands-on workshops, national certification, and business launch preparation. Designed for beginners and professionals, this program ensures you gain both practical skills and professional knowledge.',
      es: 'Nuestro programa completo de cerrajería combina educación en línea, talleres prácticos, certificación nacional y preparación para el lanzamiento de negocios. Diseñado para principiantes y profesionales, este programa garantiza que adquieras tanto habilidades prácticas como conocimiento profesional.'
    },
    'curriculum.duration':  { en: 'Duration: 6–12 months',                       es: 'Duración: 6 a 12 meses' },
    'curriculum.format':    { en: 'Format: Hybrid (Online + Hands-On)',           es: 'Formato: Híbrido (En línea + Práctico)' },
    'curriculum.languages': { en: 'Languages: English & Spanish',                es: 'Idiomas: Inglés y Español' },
    'curriculum.outcome':   { en: 'Outcome: National Certification + Business Readiness', es: 'Resultado: Certificación Nacional + Preparación Empresarial' },
    'curriculum.modules':   { en: 'Course Modules',                              es: 'Módulos del Curso' },
    'curriculum.contact':   { en: 'Contact Us',                                  es: 'Contáctanos' },
    'curriculum.enroll':    { en: 'Enroll Now',                                  es: 'Inscríbete Ahora' },
    'curriculum.enroll.body': {
      en: 'Ready to start your locksmith career? Fill out our enrollment form or contact us for more information.',
      es: '¿Listo para comenzar tu carrera como cerrajero? Completa nuestro formulario de inscripción o contáctanos para más información.'
    },
    'curriculum.enroll.btn': { en: 'Enroll Today', es: 'Inscríbete Hoy' },

    // ── CURRICULUM MODULE DETAIL ───────────────────────────────────
    'curriculum.m1.title':    { en: 'Module 1: Introduction to Locksmithing',              es: 'Módulo 1: Introducción a la Cerrajería' },
    'curriculum.m1.duration': { en: '2 weeks',                                             es: '2 semanas' },
    'curriculum.m1.f1':       { en: 'History of locksmithing',                             es: 'Historia de la cerrajería' },
    'curriculum.m1.f2':       { en: 'Ethics and legal regulations',                        es: 'Ética y regulaciones legales' },
    'curriculum.m1.f3':       { en: 'Overview of locksmith tools',                         es: 'Descripción general de las herramientas del cerrajero' },
    'curriculum.m1.f4':       { en: 'Safety protocols',                                    es: 'Protocolos de seguridad' },
    'curriculum.m1.f5':       { en: 'Types of locks and terminology',                      es: 'Tipos de cerraduras y terminología' },
    'curriculum.m1.f6':       { en: 'Professionalism and customer service',                es: 'Profesionalismo y servicio al cliente' },

    'curriculum.m2.title':    { en: 'Module 2: Residential Locks & Security',              es: 'Módulo 2: Cerraduras Residenciales y Seguridad' },
    'curriculum.m2.duration': { en: '3 weeks',                                             es: '3 semanas' },
    'curriculum.m2.f1':       { en: 'Pin tumbler locks, wafer locks, deadbolts',           es: 'Cerraduras de pines, cerraduras de paletas y cerrojos' },
    'curriculum.m2.f2':       { en: 'Key duplication and key impressioning',               es: 'Duplicación de llaves e impresión de llaves' },
    'curriculum.m2.f3':       { en: 'Lock repair and maintenance',                         es: 'Reparación y mantenimiento de cerraduras' },
    'curriculum.m2.f4':       { en: 'Installing residential security systems',             es: 'Instalación de sistemas de seguridad residencial' },
    'curriculum.m2.f5':       { en: 'Emergency lockout procedures',                        es: 'Procedimientos de emergencia por cierre de puertas' },

    'curriculum.m3.title':    { en: 'Module 3: Commercial Locks & Advanced Mechanisms',    es: 'Módulo 3: Cerraduras Comerciales y Mecanismos Avanzados' },
    'curriculum.m3.duration': { en: '4 weeks',                                             es: '4 semanas' },
    'curriculum.m3.f1':       { en: 'High-security locks and master key systems',          es: 'Cerraduras de alta seguridad y sistemas de llave maestra' },
    'curriculum.m3.f2':       { en: 'Access control systems and electronic locks',         es: 'Sistemas de control de acceso y cerraduras electrónicas' },
    'curriculum.m3.f3':       { en: 'Safe locks and vaults',                               es: 'Cerraduras para cajas fuertes y bóvedas' },
    'curriculum.m3.f4':       { en: 'Lock picking and bypass techniques (legal)',          es: 'Técnicas de ganzúa y bypass (legales)' },

    'curriculum.m4.title':    { en: 'Module 4: Automotive Locksmithing',                   es: 'Módulo 4: Cerrajería Automotriz' },
    'curriculum.m4.duration': { en: '3 weeks',                                             es: '3 semanas' },
    'curriculum.m4.f1':       { en: 'Car locks and ignition systems',                      es: 'Cerraduras de automóviles y sistemas de encendido' },
    'curriculum.m4.f2':       { en: 'Transponder keys and key programming',                es: 'Llaves con transpondedor y programación de llaves' },
    'curriculum.m4.f3':       { en: 'Emergency car lockout procedures',                    es: 'Procedimientos de emergencia por cierre de automóviles' },
    'curriculum.m4.f4':       { en: 'Advanced diagnostic tools',                           es: 'Herramientas de diagnóstico avanzadas' },

    'curriculum.m5.title':    { en: 'Module 5: Locksmith Business & Certification',        es: 'Módulo 5: Negocio de Cerrajería y Certificación' },
    'curriculum.m5.duration': { en: '2 weeks',                                             es: '2 semanas' },
    'curriculum.m5.f1':       { en: 'Business setup and marketing for locksmiths',        es: 'Configuración del negocio y marketing para cerrajeros' },
    'curriculum.m5.f2':       { en: 'Customer service best practices',                     es: 'Mejores prácticas de servicio al cliente' },
    'curriculum.m5.f3':       { en: 'State licensing and national certification preparation', es: 'Licencias estatales y preparación para certificación nacional' },
    'curriculum.m5.f4':       { en: 'Professional ethics and ongoing education',           es: 'Ética profesional y educación continua' },

    'curriculum.duration.label': { en: 'Duration:', es: 'Duración:' },
    'curriculum.contact.email':  { en: 'Email: info@nala-locksmith.com',                   es: 'Correo: info@nala-locksmith.com' },
    'curriculum.contact.addr':   { en: 'Address: P.O. Box 1835, Bluefield WV, 24701', es: 'Dirección: P.O. Box 1835, Bluefield WV, 24701' },

    // ── TOP / SCROLL BUTTON ────────────────────────────────────────
    'top.scrollBtn': { en: 'Scroll to top', es: 'Volver arriba' }

  }; // end DICT


  // ── Engine ─────────────────────────────────────────────────────

  var _lang = 'en';

  function buildVimeoEmbed(id) {
    return 'https://player.vimeo.com/video/' + id + '?title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479';
  }

  function localizeHierarchyVideos(parts) {
    if (!Array.isArray(parts)) return parts;

    parts.forEach(function (part) {
      if (_lang === 'es') {
        var spanishPartTitle = SPANISH_HIERARCHY.parts[part.title];
        if (spanishPartTitle) part.title = spanishPartTitle;
      }

      (part.modules || []).forEach(function (module) {
        if (_lang === 'es') {
          var spanishModuleTitle = SPANISH_HIERARCHY.modules[module.title];
          if (spanishModuleTitle) module.title = spanishModuleTitle;
        }

        (module.lessons || []).forEach(function (lesson) {
          var lessonKey = lesson.lesson_no;
          var lessonNo = Number(lesson.lesson_no);
          var spanishLesson = SPANISH_HIERARCHY.lessons[lessonKey];
          var spanishId = SPANISH_VIDEO_IDS[lessonNo];

          if (_lang === 'es' && spanishLesson) {
            if (spanishLesson.title) lesson.title = spanishLesson.title;
            if (lesson.badge && lesson.badge.text === 'Unlocked') {
              lesson.badge.text = 'Desbloqueado';
            }
          }

          if (!Array.isArray(lesson.resources)) return;

          lesson.resources.forEach(function (resource) {
            if (_lang === 'es') {
              if (resource.type === 'video') {
                if (spanishLesson && spanishLesson.description) {
                  resource.description = spanishLesson.description;
                }
                if (spanishId) {
                  resource.url = buildVimeoEmbed(spanishId);
                }
                return;
              }

              if (resource.type === 'photo' && resource.description === 'Photo') {
                resource.description = 'Foto';
              }
            }
          });
        });
      });
    });

    return parts;
  }

  /**
   * Detect the preferred language from all sources.
   */
  function detectLang() {
    // 1. ?lang= query string
    var match = location.search.match(/[?&]lang=(en|es)/);
    if (match) return match[1];

    // 2. localStorage
    try {
      var stored = localStorage.getItem('nala_lang');
      if (stored === 'en' || stored === 'es') return stored;
    } catch (e) {}

    // 3. Browser language
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return nav.startsWith('es') ? 'es' : 'en';
  }

  /**
   * Look up a key in the dictionary for the current language.
   * Returns the English string as fallback.
   */
  function t(key) {
    var entry = DICT[key];
    if (!entry) {
      console.warn('[i18n] missing key:', key);
      return key;
    }
    return entry[_lang] || entry['en'] || key;
  }

  function translateLiteral(value) {
    if (typeof value !== 'string') return value;
    for (var key in DICT) {
      if (Object.prototype.hasOwnProperty.call(DICT, key) && DICT[key] && (DICT[key].en === value || DICT[key].es === value)) {
        return DICT[key][_lang] || DICT[key].en || value;
      }
    }
    return value;
  }

  /**
   * Apply translations to the DOM.
   * Processes data-i18n, data-i18n-placeholder, data-i18n-aria.
   * Safe to call multiple times (re-applies on lang change).
   */
  function applyDOM(root) {
    var ctx = root || document;

    // textContent
    ctx.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (val !== key) el.textContent = val;
    });

    // placeholder attribute
    ctx.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      var val = t(key);
      if (val !== key) el.setAttribute('placeholder', val);
    });

    // aria-label attribute
    ctx.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      var val = t(key);
      if (val !== key) el.setAttribute('aria-label', val);
    });

    // title attribute
    ctx.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-title');
      var val = t(key);
      if (val !== key) el.setAttribute('title', val);
    });

    // alt attribute
    ctx.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-alt');
      var val = t(key);
      if (val !== key) el.setAttribute('alt', val);
    });
  }

  /**
   * Patch a config object — deeply walk all string values and replace
   * any that match a dictionary key.  This lets component configs stay
   * in English in source and get translated at runtime.
   *
   * Usage in a config file:
   *   window.app.hero = [{ title: 'hero.title', description: 'hero.description', ... }];
   *   i18n.applyConfig(window.app.hero);
   *
   * Or patch a flat object:
   *   i18n.applyConfig(window.app['mtk-login']);
   */
  function applyConfig(obj) {
    if (!obj) return obj;
    if (Array.isArray(obj)) {
      obj.forEach(function (item) { applyConfig(item); });
    } else if (typeof obj === 'object') {
      Object.keys(obj).forEach(function (k) {
        var v = obj[k];
        if (typeof v === 'string' && DICT[v]) {
          obj[k] = t(v);
        } else if (typeof v === 'string') {
          obj[k] = translateLiteral(v);
        } else if (typeof v === 'object' || Array.isArray(v)) {
          applyConfig(v);
        }
      });
    }
    return obj;
  }

  /**
   * Patch ALL known window.app config objects that are already loaded.
   * Call after setLang() to update configs that have already initialised.
   */
  function applyAllConfigs() {
    var app = global.window && window.app;
    if (!app) return;

    // Login
    var login = app['mtk-login'];
    if (login) {
      login.title                          = t('login.title');
      login.email.label                    = t('login.email.label');
      login.email.placeholder              = t('login.email.placeholder');
      login.password.label                 = t('login.password.label');
      login.password.placeholder           = t('login.password.placeholder');
      login.submit.label                   = t('login.submit');
      login.links.forgotPassword           = t('login.forgot');
      login.links.register                 = t('login.register');
      login.forgotPassword.title           = t('login.forgot.title');
      login.forgotPassword.emailLabel      = t('login.forgot.emailLabel');
      login.forgotPassword.emailPlaceholder= t('login.forgot.placeholder');
      login.forgotPassword.helpText        = t('login.forgot.helpText');
      login.forgotPassword.submitLabel     = t('login.forgot.submit');
      login.forgotPassword.cancelLabel     = t('login.forgot.cancel');
    }

    // Footer
    if (app.footer) {
      if (app.footer.contact) app.footer.contact.title = t('footer.contact.title');
      if (app.footer.social)  app.footer.social.title  = t('footer.social.title');
      if (app.footer.copyright) app.footer.copyright.text = t('footer.copyright');
      if (app.footer.brand)   app.footer.brand.description = t('footer.brand.desc');
    }

    // Path / Pricing
    if (app.path && app.path.plans) {
      app.path.heading    = t('path.heading');
      app.path.subheading = t('path.subheading');
      var planKeys = { trial: 'trial', premium: 'premium', business: 'business' };
      app.path.plans.forEach(function (plan) {
        var k = planKeys[plan.id] || plan.id;
        if (t('path.' + k + '.title') !== 'path.' + k + '.title') {
          plan.title       = t('path.' + k + '.title');
          plan.description = t('path.' + k + '.description');
          if (plan.period) plan.period = t('path.' + k + '.period');
          plan.cta         = t('path.cta');
        }
      });
    }

    // Dashboard
    var dash = global.window && window.mtkDashboardConfig;
    if (dash) {
      if (dash.progress)      { dash.progress.label     = t('dashboard.progress.label'); dash.progress.courseTitle = t('dashboard.course.title'); }
      if (dash.subscriptions) { dash.subscriptions.title = t('dashboard.subs.title'); }
    }

    // Settings
    var sett = global.window && window.mtkSettingsConfig;
    if (sett && sett.labels) {
      sett.labels.title           = t('settings.title');
      sett.labels.privacyTitle    = t('settings.privacyTitle');
      sett.labels.userName        = t('settings.userName');
      sett.labels.userEmail       = t('settings.userEmail');
      sett.labels.currentPassword = t('settings.currentPassword');
      sett.labels.newPassword     = t('settings.newPassword');
      sett.labels.confirmPassword = t('settings.confirmPassword');
      sett.labels.updateButton    = t('settings.updateButton');
      sett.labels.saveButton      = t('settings.saveButton');
      sett.labels.cancelButton    = t('settings.cancelButton');
    }

    // Final / Certificate
    var fin = global.window && window.MTK_FINAL_CONFIG;
    if (fin && fin.strings) {
      fin.strings.successHeading    = t('final.successHeading');
      fin.strings.successSubheading = t('final.successSubheading');
      fin.strings.currentEmailLabel = t('final.currentEmailLabel');
      fin.strings.optionKeep        = t('final.optionKeep');
      fin.strings.optionNew         = t('final.optionNew');
      fin.strings.newEmailLabel     = t('final.newEmailLabel');
      fin.strings.newEmailHint      = t('final.newEmailHint');
      fin.strings.confirmEmailLabel = t('final.confirmEmailLabel');
      fin.strings.confirmEmailHint  = t('final.confirmEmailHint');
      fin.strings.submitLabel       = t('final.submitLabel');
      fin.strings.successToast      = t('final.successToast');
      fin.strings.requiredError     = t('final.requiredError');
      fin.strings.invalidEmailError = t('final.invalidEmailError');
      fin.strings.mismatchError     = t('final.mismatchError');
      fin.strings.matchConfirmed    = t('final.matchConfirmed');
    }

    // ── Rebuild JS-rendered component data objects ─────────────────
    // carousel, tiles, courses, path, certification each have a
    // _buildXxx() factory that regenerates all translated strings.
    // Calling them here ensures applyAllConfigs() is a one-stop patch.

    // Carousel slides
    if (typeof _buildCarouselSlides === 'function' && app.carousel) {
      app.carousel.slides = _buildCarouselSlides();
    }

    // Tiles
    if (typeof _buildTiles === 'function') {
      app.tiles = _buildTiles();
    }

    // Courses
    if (typeof _buildCourses === 'function') {
      app.courses = _buildCourses();
    }

    // Path / Pricing plans
    if (typeof _buildPath === 'function') {
      app.path = _buildPath();
    }

    // Certification cards
    if (typeof _buildCertification === 'function') {
      app.certification = _buildCertification();
    }

    // Stats labels
    if (app.stats) {
      var statLabelMap = {
        students:   'stats.students',
        placement:  'stats.placement',
        experience: 'stats.experience'
      };
      app.stats.forEach(function (s) {
        if (statLabelMap[s.id]) s.label = t(statLabelMap[s.id]);
      });
    }

    // Hero
    if (app.hero) {
      app.hero.forEach(function (h) {
        h.title       = t('hero.title');
        h.description = t('hero.description');
        h.cta         = t('hero.cta');
      });
      // Re-apply hero data to DOM immediately after patching config
      var heroBtn = document.querySelector('#MTK-hero .btn.btn-primary') ||
                    document.querySelector('#MTK-hero button');
      if (heroBtn) heroBtn.textContent = t('hero.cta');
    }

    // Ready
    if (app.ready) {
      app.ready.title             = t('ready.title');
      app.ready.description       = t('ready.description');
      if (app.ready.button) app.ready.button.label = t('ready.cta');
    }
  }

  /**
   * Set language, persist it, update the DOM, patch all configs.
   */
  function setLang(lang) {
    if (lang !== 'en' && lang !== 'es') {
      console.warn('[i18n] unsupported language:', lang);
      return;
    }
    _lang = lang;
    try { localStorage.setItem('nala_lang', lang); } catch (e) {}

    document.documentElement.setAttribute('lang', lang);

    if (global.window && global.window.app && Array.isArray(global.window.app.hierarchy)) {
      localizeHierarchyVideos(global.window.app.hierarchy);
    }
    if (global.window && global.window.wc && global.window.wc.session && global.window.wc.session.hierarchy && Array.isArray(global.window.wc.session.hierarchy.parts)) {
      localizeHierarchyVideos(global.window.wc.session.hierarchy.parts);
    }

    // 1. Translate the top-level document
    applyDOM();

    // 2. Translate every already-injected <wc-include> fragment.
    document.querySelectorAll('wc-include').forEach(function (el) {
      applyDOM(el);
    });

    // 3. Re-patch all window.app.* config objects
    applyAllConfigs();

    // 4. Fire i18n:changed so config listeners rebuild their data objects
    document.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang: lang } }));

    // 5. After config listeners have rebuilt data, fire component rebuild events
    //    so JS-rendered content (slides, tiles, cards, plans) fully redraws.
    setTimeout(function () {
      applyDOM();
      var rebuildEvents = [
        'hero:rebuild', 'carousel:rebuild', 'tiles:rebuild', 'courses:rebuild',
        'path:rebuild', 'certification:rebuild', 'gift:rebuild', 'final:rebuild'
      ];
      rebuildEvents.forEach(function (evtName) {
        document.dispatchEvent(new CustomEvent(evtName));
      });
    }, 50);
  }

  /**
   * Return current language code.
   */
  function getLang() { return _lang; }

  // ── Bootstrap ──────────────────────────────────────────────────

  // Auto-detect and apply on DOMContentLoaded
  _lang = detectLang();
  document.documentElement.setAttribute('lang', _lang);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      applyDOM();
      applyAllConfigs();
    });
  } else {
    applyDOM();
    applyAllConfigs();
  }

  // ── wc-include integration ─────────────────────────────────────
  //
  // <wc-include> fetches HTML asynchronously via AJAX and injects it
  // AFTER the initial applyDOM() has already run.  Every time a
  // fragment lands in the DOM we must re-translate it.
  //
  // The custom element fires  include:loaded  (bubbles: true) on itself
  // immediately after  $(self).html(data).  We listen at document level
  // so we never miss an event regardless of where the element lives.
  //
  document.addEventListener('include:loaded', function (e) {
    // e.target is the <wc-include> element that just received content
    var fragment = e.target;
    if (!fragment) return;

    // --- Pass 1: immediate ---
    // Translate data-i18n nodes already present in the injected HTML.
    applyDOM(fragment);

    // --- Pass 2: deferred (150 ms) ---
    // Component scripts (carousel.js, tile.js, courses.js, path.js, etc.)
    // use polling loops / waitFor that resolve asynchronously AFTER
    // include:loaded fires.  We wait long enough for those renders to
    // finish, then rebuild configs + fire component rebuild events.
    setTimeout(function () {
      // 1. Rebuild all config objects with current language strings
      applyAllConfigs();

      // 2. Re-translate data-i18n nodes (static HTML + any injected by scripts)
      applyDOM(fragment);
      applyDOM(document);

      // 3. Fire per-component rebuild events so JS-rendered content redraws
      var rebuildEvents = [
        'hero:rebuild', 'carousel:rebuild', 'tiles:rebuild', 'courses:rebuild',
        'path:rebuild', 'certification:rebuild', 'gift:rebuild', 'final:rebuild'
      ];
      rebuildEvents.forEach(function (evtName) {
        document.dispatchEvent(new CustomEvent(evtName));
      });
    }, 150);

    // --- Pass 3: safety net (600 ms) ---
    // A second sweep catches components whose polling loops (e.g. waitFor 500ms
    // in courses.js) haven't resolved yet at 150 ms.
    setTimeout(function () {
      applyAllConfigs();
      applyDOM(document);
      var rebuildEvents = [
        'hero:rebuild', 'carousel:rebuild', 'tiles:rebuild', 'courses:rebuild',
        'path:rebuild', 'certification:rebuild', 'gift:rebuild', 'final:rebuild'
      ];
      rebuildEvents.forEach(function (evtName) {
        document.dispatchEvent(new CustomEvent(evtName));
      });
    }, 600);

    // --- Pass 4: final safety net (1500 ms) ---
    // Handles any components on slow connections or that use long poll intervals.
    setTimeout(function () {
      applyAllConfigs();
      applyDOM(document);
    }, 1500);
  });

  // ── MutationObserver safety net ────────────────────────────────
  // Some wc-include fragments nest further wc-includes or add nodes
  // dynamically (e.g. tiles rendered by tile.js, course cards by
  // courses.js).  We watch for new [data-i18n] nodes being added
  // anywhere and translate them on the fly.
  (function watchDynamicNodes() {
    if (typeof MutationObserver === 'undefined') return;
    var obs = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;          // elements only
          // Translate the node itself and all its descendants
          if (node.hasAttribute && (
              node.hasAttribute('data-i18n') ||
              node.hasAttribute('data-i18n-placeholder') ||
              node.hasAttribute('data-i18n-aria') ||
              node.hasAttribute('data-i18n-title') ||
              node.hasAttribute('data-i18n-alt')
          )) {
            applyDOM(node.parentElement || node);
          } else if (node.querySelector) {
            var hasSubs = node.querySelector(
              '[data-i18n],[data-i18n-placeholder],[data-i18n-aria],[data-i18n-title],[data-i18n-alt]'
            );
            if (hasSubs) applyDOM(node);
          }
        });
      });
    });
    // Start observing once the body exists
    var startObs = function () {
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
      } else {
        document.addEventListener('DOMContentLoaded', function () {
          obs.observe(document.body, { childList: true, subtree: true });
        });
      }
    };
    startObs();
  })();

  // ── Public API ─────────────────────────────────────────────────
  global.i18n = {
    t            : t,
    setLang      : setLang,
    getLang      : getLang,
    translateLiteral: translateLiteral,
    applyDOM     : applyDOM,
    applyConfig  : applyConfig,
    applyAllConfigs: applyAllConfigs,
    localizeHierarchyVideos: localizeHierarchyVideos,
    dict         : DICT       // expose for extension / inspection
  };

}(typeof globalThis !== 'undefined' ? globalThis : window));

