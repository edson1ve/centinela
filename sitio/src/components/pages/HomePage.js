// Page: HomePage — sitio publico «Ingenieria de agentes», caso CENTINELA.
// Unico nivel que conoce el contenido real del proyecto. Solo compone el template.
// Todo el contenido es publico y saneado: metodo, caso, resultados generales,
// cifras comerciales y correo institucional. Sin datos de infraestructura privada.
import { SiteLayout } from "../templates/SiteLayout.js";

const CONTENT = {
  brand: "Ingeniería de agentes",
  tagline: "Empresa Agéntica · CriptoInversiones",
  nav: {
    items: [
      { label: "El método", href: "#metodo" },
      { label: "Caso CENTINELA", href: "#caso" },
      { label: "Resultados", href: "#resultados" },
      { label: "Oferta", href: "#oferta" },
    ],
    cta: { label: "contacto@criptoinversiones.net", href: "mailto:contacto@criptoinversiones.net" },
  },
  hero: {
    badge: "Empresa Agéntica · CriptoInversiones",
    title: "Ingeniería de agentes",
    text: "Construimos proyectos reales conectando modelos de distintos proveedores bajo una sola dirección: Muse coordina el trabajo, un panel de modelos lo evalúa desde lentes distintas, y todo queda documentado y verificado. Este sitio es la demostración en vivo de ese método, con un caso real desarrollado en público.",
    stats: [
      { value: "4", label: "modelos en el panel, cada uno con su lente" },
      { value: "3", label: "rondas de evaluación documentadas en el caso vivo" },
      { value: "≈US$0,04", label: "coste de la evaluación principal, con presupuesto topado" },
      { value: "100%", label: "del hilo del proyecto, documentado y auditable" },
    ],
  },
  panel: {
    title: "El método: un panel de modelos, una dirección",
    lead: "Ningún modelo trabaja solo ni a ciegas. Cada propuesta se somete a un panel donde cada miembro opina desde su lente, de forma independiente y sin confrontación; una sola dirección sintetiza, decide y responde del resultado.",
    roles: [
      {
        badge: "Dirección",
        badgeVariant: "gold",
        name: "Muse",
        provider: "Anthropic",
        text: "Diseña el proyecto y escribe las especificaciones, coordina al panel y a los agentes que ejecutan, sintetiza las opiniones y decide. Verifica en vivo antes de afirmar que algo funciona.",
      },
      {
        badge: "Evaluador principal",
        badgeVariant: "ok",
        name: "Gemini",
        provider: "Google",
        text: "Recibe cada propuesta y la somete a una crítica exigente: arquitectura, solidez, riesgos y viabilidad comercial. Su evaluación queda íntegra en la historia del proyecto.",
      },
      {
        badge: "Ingeniería y coste",
        badgeVariant: "neutral",
        name: "DeepSeek",
        provider: "DeepSeek",
        text: "Opina desde la ingeniería: qué sobra, qué costará más de lo previsto y qué puede simplificarse sin perder el núcleo del sistema.",
      },
      {
        badge: "Seguridad y operación",
        badgeVariant: "warn",
        name: "NVIDIA Nemotron",
        provider: "NVIDIA",
        text: "Opina desde la seguridad y la operación real: modos de fallo, huecos del diseño y qué ocurre cuando el sistema llega a manos de un cliente sin técnico propio.",
      },
    ],
    principlesTitle: "Las reglas del panel",
    principles: [
      "Opiniones independientes y en paralelo: ningún modelo lee la opinión de otro antes de dar la suya. No hay debate ni confrontación; hay lentes.",
      "La historia del proyecto funciona como un git interno de documentación: entradas numeradas con la propuesta, las opiniones íntegras, la síntesis y las decisiones motivadas. Cualquiera puede reconstruir cómo se llegó a cada versión.",
      "Automatización determinista: lo que se repite se convierte en flujo fijo con reglas, sin coste de modelos. El juicio entra solo cuando una regla detecta lo que no sabe clasificar.",
      "Verificación en vivo: ningún resultado se declara sin comprobarlo en el sistema real. Un respaldo no probado no cuenta como respaldo; una afirmación no verificada no cuenta como resultado.",
    ],
  },
  caso: {
    title: "Caso en vivo: CENTINELA",
    intro: "CENTINELA es un sistema de réplicas aisladas para empresas con infraestructura en la nube. No es un programa de copias: cada réplica se valida restaurándola en un entorno desechable y comparándola contra el origen, y después se analiza fuera de línea — nunca sobre el servicio en vivo — buscando rastros de ataques, programas maliciosos y configuraciones peligrosas, con un laboratorio aislado para estudiar lo sospechoso.",
    statusTitle: "Estado, con honestidad total",
    statusText: "La especificación de CENTINELA ya va por su versión 3, tras tres rondas del panel. La arquitectura completa — en especial el laboratorio de análisis — requiere una máquina dedicada que hoy está fuera de nuestro presupuesto, y lo decimos así, sin maquillarlo. Por eso este caso se desarrolla en público: no tenemos aún la máquina, pero sí el método, y el método es el producto. Cada ronda nueva del panel se publicará en este hilo.",
    items: [
      {
        version: "v1 · Propuesta",
        author: "Muse",
        text: "La especificación completa se redactó a partir de una operación real ya ejecutada: seis bases de datos propias replicadas, restauradas en entornos desechables y comparadas tabla a tabla contra el origen, con inventario de qué consume cada una. El diseño nace de un procedimiento probado, no de la teoría.",
      },
      {
        version: "v2 · Evaluación de Gemini",
        author: "Gemini",
        text: "Crítica en ocho puntos, con cambios reales incorporados: la comparación pasa a hacerse en un punto de corte transaccional fijo en vez de contra el origen vivo; la bóveda incorpora deduplicación y cifrado; el análisis de bases de datos gana una etapa previa de decodificación; el laboratorio pierde toda salida a internet; y la venta se formula como tiempo de recuperación medido y certificado de réplica limpia. Coste de esta evaluación: aproximadamente US$0,04, de un presupuesto con tope de US$40.",
      },
      {
        version: "v3 · Panel completo",
        author: "DeepSeek + NVIDIA",
        text: "Sin leerse entre sí, ambos consejeros señalaron el mismo punto débil: la realidad del equipo del cliente. Cambios incorporados: la primera fase cubre un solo motor de base de datos y el segundo pasa a una fase propia con su estrategia; la validación gana un contrato de recursos con fallo duro — si una restauración no cierra en su ventana, el veredicto es defecto y se alerta, nunca se degrada en silencio —; las credenciales se sellan con el chip de seguridad del equipo; y se añade una puerta de «cliente apto»: el sistema solo se instala donde puede sostenerse.",
      },
    ],
  },
  resultados: {
    title: "Resultados reales",
    lead: "Todo lo de esta sección existe y es verificable: es trabajo ya ejecutado con el mismo método que ofrecemos.",
    results: [
      {
        stat: { value: "6", label: "bases de datos" },
        title: "Réplicas restauradas y comparadas",
        text: "Operación real sobre nuestra propia infraestructura: seis bases de datos replicadas, restauradas en contenedores desechables y comparadas tabla a tabla contra el origen, con el mapa de qué sitio consume cada una. De esa operación nace el diseño de CENTINELA.",
      },
      {
        stat: { value: "Docker", label: "único runtime" },
        title: "Un proyecto completo, solo en contenedores",
        text: "Balance GOLDT v2: una aplicación construida con este método y con el estándar de componentes de la casa, corriendo únicamente en Docker y consumiendo en vivo los datos de nuestro Oráculo de precios. Cada versión nueva de la casa nace así: su artefacto es su contenedor.",
      },
      {
        stat: { value: "3", label: "herramientas vivas" },
        title: "Automatización publicando cada hora",
        text: "Tres herramientas automáticas publican cada hora datos de nuestro Oráculo: el pulso de precios, la tendencia de 24 horas y las señales de mercado con su descargo. Lo que se repitió se convirtió en flujo fijo: funcionan sin coste de modelos.",
      },
      {
        stat: { value: "6", label: "entradas de historia" },
        title: "El panel, documentado de punta a punta",
        text: "La historia del caso CENTINELA suma seis entradas numeradas: la propuesta, tres opiniones íntegras de modelos de proveedores distintos y dos síntesis con las decisiones motivadas. Ese es el formato de historia que entregamos en cada proyecto de cliente.",
      },
    ],
  },
  oferta: {
    title: "La oferta: ingeniería de agentes para su proyecto",
    lead: "Si usted tiene conocimientos técnicos sólidos y una infraestructura — aunque sea un solo VPS —, podemos construir su proyecto con este método: especificación evaluada por un panel, ejecución por fases, historia completa y verificación en vivo. Estos son los precios de partida, sin letra pequeña.",
    rows: [
      {
        concept: "Desarrollo — Ingeniería de agentes",
        includes: "Diseño del proyecto según especificaciones, coordinación del panel de modelos (Muse dirige; Gemini evalúa; DeepSeek y NVIDIA opinan desde su lente), ejecución por fases con historia documentada del proyecto y verificación de resultados en vivo",
        cost: "Desde US$1.500",
      },
      {
        concept: "Infraestructura — VPS",
        includes: "Aporte de un VPS de Hostinger como base de ejecución del proyecto del cliente",
        cost: "Incluido por 24 meses",
      },
      {
        concept: "Capacitación",
        includes: "Transferencia del método durante 7 días: cómo queda montado su sistema, cómo se coordina el panel, cómo se lee y se continúa la historia de su proyecto",
        cost: "Incluida",
      },
      {
        concept: "Total mínimo del paquete",
        includes: "Desarrollo + VPS por 24 meses + capacitación de 7 días",
        cost: "Desde US$1.500",
        highlight: true,
      },
    ],
    conditionsTitle: "Condiciones honestas",
    conditions: [
      "Requisito del interesado: conocimientos técnicos sólidos. Este producto transfiere un método de ingeniería; la capacitación de 7 días supone que el cliente puede operar su propio VPS y seguir documentación técnica.",
      "El mínimo de US$1.500 cubre el desarrollo base de un proyecto con especificación cerrada. Alcances mayores — más fases, más sistemas, un laboratorio dedicado — se cotizan por especificación antes de empezar, sin sorpresas a mitad de camino.",
      "El cliente trabaja sobre su infraestructura y con sus cuentas de proveedores de modelos: la ingeniería conecta los mecanismos y construye el proyecto; los consumos de cada proveedor son del cliente, con presupuestos y topes declarados desde el diseño.",
      "Sin cautiverio: la documentación, la historia del proyecto y los artefactos son del cliente, en formatos portables.",
      "Punto de partida típico: un cliente con solo un VPS de Hostinger puede contratarnos para mejorar sus desarrollos desde esa base.",
    ],
    cta: {
      text: "Cuéntenos su proyecto y su punto de partida. Respondemos desde el correo institucional:",
      email: "contacto@criptoinversiones.net",
      buttonLabel: "Escribir a contacto@criptoinversiones.net",
    },
  },
  credits: {
    authorLine: "Desarrollado por Edson Manuel Solorzano Belisario · CriptoInversiones",
    licenseText: "GPLv3 o posterior",
    licenseVariant: "gold",
  },
  footerLines: [
    "Donaciones: https://paypal.me/Edson1usd",
    "Billetera de desarrollador verificada (BABT · BNB Chain): 0x1C59F50EF273f4C940Fd184097C19aDE92433F49",
    "Licencia: GPLv3 o posterior — https://www.gnu.org/licenses/gpl-3.0.html",
  ],
  footerNote: "Este sitio es un caso en desarrollo público: describe trabajo real y verificable. El laboratorio de CENTINELA se construirá cuando el presupuesto lo permita, y su construcción se documentará en este mismo hilo.",
};

export function HomePage() {
  return SiteLayout(CONTENT);
}
