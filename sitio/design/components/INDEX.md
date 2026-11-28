# Indice de componentes — Sitio CENTINELA (Ingenieria de agentes)

Regla: antes de crear un componente, buscar aqui. Al crear/modificar uno, actualizar su fila en el mismo commit.

| Nombre | Nivel | Archivo | Props / parametros | Usado en | Notas |
|---|---|---|---|---|---|
| Badge | atom | src/components/atoms/Badge.js | text, variant (neutral/ok/warn/error/gold) | RoleCard, TimelineItem, CreditsBlock | Etiqueta corta de rol, estado o fuente |
| Button | atom | src/components/atoms/Button.js | label, variant (primary/ghost), size (sm/md/lg), href | SiteNav, ContactCta | Si href viene, renderiza enlace con la misma clase |
| Heading | atom | src/components/atoms/Heading.js | title, lead | (disponible) | Titular de seccion con bajada; los organisms actuales rinden su propio h2 y lo adoptaran al crecer |
| Stat | atom | src/components/atoms/Stat.js | value, label | StatStrip, ResultCard | Value vacio muestra «—»: nunca inventa una cifra |
| SiteNav | molecule | src/components/molecules/SiteNav.js | items [{label, href}], cta {label, href} | Header | Enlaces + Button ghost de contacto |
| StatStrip | molecule | src/components/molecules/StatStrip.js | stats [{value, label}] | Hero | Fila de cifras de portada |
| RoleCard | molecule | src/components/molecules/RoleCard.js | badge, badgeVariant, name, provider, text | PanelGrid | Tarjeta de un miembro del panel |
| TimelineItem | molecule | src/components/molecules/TimelineItem.js | version, author, text | CaseTimeline | Un hito del hilo del caso |
| ResultCard | molecule | src/components/molecules/ResultCard.js | stat {value, label}, title, text | ResultsGrid | Tarjeta de resultado verificable |
| PriceRow | molecule | src/components/molecules/PriceRow.js | concept, includes, cost, highlight | PricingSection | Fila de la tabla financiera; highlight marca el total |
| ContactCta | molecule | src/components/molecules/ContactCta.js | text, email, buttonLabel | PricingSection | CTA al correo institucional |
| CreditsBlock | molecule | src/components/molecules/CreditsBlock.js | authorLine, licenseText, licenseVariant | Footer | Bloque de creditos de la casa |
| Header | organism | src/components/organisms/Header.js | brand, tagline, nav | SiteLayout | Solo compone SiteNav |
| Hero | organism | src/components/organisms/Hero.js | badge, title, text, stats | SiteLayout | Portada; solo compone StatStrip |
| PanelGrid | organism | src/components/organisms/PanelGrid.js | title, lead, roles, principlesTitle, principles | SiteLayout | El metodo: tarjetas del panel + principios |
| CaseTimeline | organism | src/components/organisms/CaseTimeline.js | title, intro, statusTitle, statusText, items | SiteLayout | El caso CENTINELA y su hilo v1-v3 |
| ResultsGrid | organism | src/components/organisms/ResultsGrid.js | title, lead, results | SiteLayout | Resultados reales verificables |
| PricingSection | organism | src/components/organisms/PricingSection.js | title, lead, rows, conditionsTitle, conditions, cta | SiteLayout | Oferta: tabla financiera + condiciones + contacto |
| Footer | organism | src/components/organisms/Footer.js | credits, note, extraLines | SiteLayout | Solo compone CreditsBlock |
| SiteLayout | template | src/components/templates/SiteLayout.js | brand, tagline, nav, hero, panel, caso, resultados, oferta, credits, footerNote, footerLines | HomePage | Layout sin contenido real propio |
| HomePage | page | src/components/pages/HomePage.js | (sin props: exporta HomePage()) | index.html | Unico nivel que conoce el contenido real y publico del sitio |

## Pendientes / decisiones
- 2026-11-28: el sitio usa los tokens Casa de Moneda de la plantilla sin ajuste: es la identidad visual publica de CriptoInversiones.
- 2026-11-28: contenido saneado para publicacion (ver logs/): sin IPs, sin rutas internas, sin nombres de servidores ni de archivos de claves, sin identificadores de cuenta de hosting.
- El despliegue (dominio y ventana) queda a orden expresa de Edson; esta entrega es construccion y verificacion local.
