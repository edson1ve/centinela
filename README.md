# Ingeniería de agentes — Caso CENTINELA

**Empresa Agéntica · CriptoInversiones**

Construimos proyectos reales conectando modelos de distintos proveedores bajo
una sola dirección: Muse coordina el trabajo, un panel de modelos lo evalúa
desde lentes distintas, y todo queda documentado y verificado. Este repositorio
es la réplica pública del caso **CENTINELA**, desarrollado en abierto como
demostración del método.

**Sitio en vivo:** https://centinela.criptoinversiones.org

## El método: un panel de modelos, una dirección

Ningún modelo trabaja solo ni a ciegas. Cada propuesta se somete a un panel
donde cada miembro opina desde su lente, de forma independiente y sin
confrontación; una sola dirección sintetiza, decide y responde del resultado.

| Miembro | Proveedor | Lente |
|---|---|---|
| **Muse** | Anthropic | Dirección y ejecución: diseña, coordina al panel y a los agentes, sintetiza y decide. Verifica en vivo antes de afirmar que algo funciona |
| **Gemini** | Google | Evaluador principal: crítica exigente de arquitectura, solidez, riesgos y viabilidad |
| **DeepSeek** | DeepSeek | Ingeniería y coste: qué sobra, qué costará más de lo previsto, qué simplificar |
| **NVIDIA Nemotron** | NVIDIA | Seguridad y operación: modos de fallo, huecos del diseño y la realidad del cliente |

**Las reglas del panel**

- Opiniones independientes y en paralelo: ningún modelo lee la opinión de otro
  antes de dar la suya. No hay debate ni confrontación; hay lentes.
- La historia del proyecto funciona como un **git interno de documentación**:
  entradas numeradas con la propuesta, las opiniones íntegras, la síntesis y
  las decisiones motivadas. Cualquiera puede reconstruir cómo se llegó a cada
  versión.
- Automatización determinista: lo que se repite se convierte en flujo fijo con
  reglas, sin coste de modelos. El juicio entra solo cuando una regla detecta
  lo que no sabe clasificar.
- Verificación en vivo: ningún resultado se declara sin comprobarlo en el
  sistema real. Un respaldo no probado no cuenta como respaldo.

## El caso: CENTINELA

CENTINELA es un sistema de **réplicas aisladas** para empresas con
infraestructura en la nube. No es un programa de copias: cada réplica se valida
restaurándola en un entorno desechable y comparándola contra el origen, y
después se analiza **fuera de línea** — nunca sobre el servicio en vivo —
buscando rastros de ataques, programas maliciosos y configuraciones
peligrosas, con un laboratorio aislado para estudiar lo sospechoso.

### Estado, con honestidad total

La especificación de CENTINELA ya va por su **versión 3**, tras tres rondas del
panel. La arquitectura completa — en especial el laboratorio de análisis —
requiere una máquina dedicada que hoy está fuera de nuestro presupuesto, y lo
decimos así, sin maquillarlo. Por eso este caso se desarrolla en público: no
tenemos aún la máquina, pero sí el método, y el método es el producto.

### El hilo v1 → v2 → v3

- **v1 · Propuesta (Muse).** La especificación completa se redactó a partir de
  una operación real ya ejecutada: seis bases de datos propias replicadas,
  restauradas en entornos desechables y comparadas tabla a tabla contra el
  origen, con inventario de qué consume cada una. El diseño nace de un
  procedimiento probado, no de la teoría.
- **v2 · Evaluación de Gemini.** Crítica en ocho puntos, con cambios reales
  incorporados: la comparación pasa a hacerse en un punto de corte
  transaccional fijo en vez de contra el origen vivo; la bóveda incorpora
  deduplicación y cifrado; el análisis gana una etapa previa de decodificación;
  el laboratorio pierde toda salida a internet; y la venta se formula como
  tiempo de recuperación medido y certificado de réplica limpia. Coste de esta
  evaluación: aproximadamente **US$0,04**, de un presupuesto con tope de US$40.
- **v3 · Panel completo (DeepSeek + NVIDIA).** Sin leerse entre sí, ambos
  consejeros señalaron el mismo punto débil: la realidad del equipo del
  cliente. Cambios incorporados: la primera fase cubre un solo motor de base de
  datos y el segundo pasa a una fase propia con su estrategia; la validación
  gana un contrato de recursos con **fallo duro** — si una restauración no
  cierra en su ventana, el veredicto es defecto y se alerta —; las credenciales
  se sellan con el chip de seguridad del equipo; y se añade una puerta de
  «cliente apto»: el sistema solo se instala donde puede sostenerse.

## Documentación

La documentación de arquitectura completa del proyecto está en [](docs/README.md): las especificaciones v1, v2 y v3, la evaluación íntegra de Gemini y la historia del proyecto entrada a entrada (propuesta, opiniones del panel, síntesis y decisiones). Se publican el método y las decisiones íntegros; se omiten deliberadamente identificadores de infraestructura, credenciales, rutas internas y datos operativos.

## Resultados reales

Todo lo de esta sección existe y es verificable: es trabajo ya ejecutado con el
mismo método que ofrecemos.

- **6 bases de datos** replicadas, restauradas en contenedores desechables y
  comparadas tabla a tabla contra el origen, con el mapa de qué sitio consume
  cada una. De esa operación nace el diseño de CENTINELA.
- **Un proyecto completo corriendo solo en Docker**: Balance GOLDT v2,
  construido con este método y con el estándar de componentes de la casa,
  consumiendo en vivo los datos de nuestro Oráculo de precios.
- **3 herramientas vivas** que publican cada hora datos del Oráculo (pulso de
  precios, tendencia de 24 horas y señales de mercado con su descargo),
  convertidas en flujos fijos sin coste de modelos.
- **6 entradas de historia** en el caso CENTINELA: la propuesta, tres opiniones
  íntegras de modelos de proveedores distintos y dos síntesis con las
  decisiones motivadas. Ese es el formato que entregamos en cada proyecto.

## La oferta

Si usted tiene conocimientos técnicos sólidos y una infraestructura — aunque
sea un solo VPS —, podemos construir su proyecto con este método.

| Concepto | Qué incluye | Coste |
|---|---|---|
| **Desarrollo — Ingeniería de agentes** | Diseño del proyecto según especificaciones, coordinación del panel de modelos (Muse dirige; Gemini evalúa; DeepSeek y NVIDIA opinan desde su lente), ejecución por fases con historia documentada del proyecto y verificación de resultados en vivo | **Desde US$1.500** (mínimo de contratación) |
| **Infraestructura — VPS** | Aporte de un VPS de Hostinger como base de ejecución del proyecto del cliente | **Incluido por 24 meses** |
| **Capacitación** | Transferencia del método durante **7 días**: cómo queda montado su sistema, cómo se coordina el panel, cómo se lee y se continúa la historia de su proyecto | **Incluida** |
| **Total mínimo del paquete** | Desarrollo + VPS por 24 meses + capacitación de 7 días | **Desde US$1.500** |

### Condiciones honestas

- **Requisito del interesado: conocimientos técnicos sólidos.** Este producto
  transfiere un método de ingeniería; la capacitación de 7 días supone que el
  cliente puede operar su propio VPS y seguir documentación técnica.
- El mínimo de US$1.500 cubre el desarrollo base de un proyecto con
  especificación cerrada. Alcances mayores se cotizan por especificación antes
  de empezar, sin sorpresas a mitad de camino.
- El cliente trabaja sobre **su** infraestructura y con **sus** cuentas de
  proveedores de modelos; los consumos de cada proveedor son del cliente, con
  presupuestos y topes declarados desde el diseño.
- Sin cautiverio: la documentación, la historia del proyecto y los artefactos
  son del cliente, en formatos portables.
- Punto de partida típico: un cliente con solo un VPS de Hostinger puede
  contratarnos para mejorar sus desarrollos desde esa base.

**Contacto:** contacto@criptoinversiones.net

## Créditos

Desarrollado por Edson Manuel Solorzano Belisario · CriptoInversiones
Donaciones: https://paypal.me/Edson1usd
Billetera de desarrollador verificada (BABT · BNB Chain): 0x1C59F50EF273f4C940Fd184097C19aDE92433F49
Licencia: GPLv3 o posterior
