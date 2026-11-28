# ESPECIFICACIÓN v1 — CENTINELA (nombre de trabajo, a confirmar por Edson)

**Sistema de Réplicas Aisladas, Validación y Análisis de Seguridad para infraestructura en la nube**

Autor: Edson Manuel Solorzano Belisario · CriptoInversiones
Fecha: 2026-11-28 · Estado: propuesta especificada, pendiente de aprobación para pasar a proyecto
Licencia prevista del producto: GPLv3 o posterior (estándar de la casa)

---

## 1. Propósito

Las empresas con infraestructura en la nube (hosting compartido, VPS, servidores dedicados, SaaS propio) tienen copias de seguridad, pero casi ninguna tiene **prueba** de que esas copias restauran, ni un lugar seguro donde examinarlas buscando el daño que ya pudo ocurrir. Un respaldo sin restaurar es una esperanza; una réplica sin analizar es un archivo ciego.

CENTINELA sistematiza el procedimiento probado en operación real el 2026-11-27/28 sobre la infraestructura de CriptoInversiones (seis bases de datos de un cliente real (el propio operador) replicadas al servidor del operador, restauradas en contenedores desechables, verificadas tabla a tabla contra el origen, con inventario base↔consumidor y mapa de exposición) y lo convierte en un sistema automático y comercializable:

1. **Replicar** bases de datos, archivos, repositorios de código y configuraciones desde la nube a un repositorio local del cliente, íntegros y con manifiesto criptográfico.
2. **Validar** cada réplica restaurándola en un entorno desechable y comparándola contra el origen: una réplica no probada no cuenta como réplica.
3. **Analizar fuera de línea**, sobre la réplica y nunca sobre el servicio vivo, buscando rastros de ataques, exploits, troyanos, secretos expuestos y configuraciones peligrosas.
4. **Detonar y estudiar** lo sospechoso en un laboratorio aislado con Kali Linux, sin tocar jamás la producción.
5. **Convertir cada hallazgo en una regla** que endurece la detección futura y en una recomendación de mitigación para el sistema vivo.

No es un programa de copias. Es un sistema de **evidencia**: cada ciclo produce prueba verificable de que el cliente puede recuperarse y de qué tan limpio está lo que recuperaría.

## 2. Principios rectores (las reglas de la casa, sistematizadas)

- **Migrar antes de decidir**: nada se borra ni se reconecta en origen hasta tener réplica probada e inventario de consumidores.
- **Restauración probada o no existe**: todo respaldo se restaura en entorno desechable como parte del ciclo, no como favor ocasional.
- **El análisis nunca toca producción**: todo examen, escaneo y detonación ocurre sobre la réplica, en red aislada.
- **Determinismo primero**: la vigilancia, la captura, la validación y el escaneo son scripts y reglas fijas, coste cero en modelos. El juicio (agente/operador) entra solo a demanda, cuando una regla detecta lo que no sabe clasificar.
- **Solo Docker**: toda versión del sistema corre en contenedores, con imagen versionada junto al proyecto (regla de Edson, 2026-11-28).
- **Replicable y portable**: despliegue idempotente con script, manifiesto de dependencias, configuración y secretos fuera del código, datos en formatos portables (SQLite/JSONL/CSV).
- **Fallo seguro**: ante la duda, el sistema se detiene y alerta; nunca sigue operando sobre estado dudoso.
- **Un cliente, un aislamiento**: los datos, claves y réplicas de cada cliente viven separados; ningún cliente ve ni toca lo de otro.

## 3. Alcance

**Dentro:**
- Réplicas programadas de: bases de datos MySQL/MariaDB y PostgreSQL; sitios y aplicaciones web (archivos + configuración); repositorios Git; contenedores (imágenes y volúmenes declarados); configuraciones de servidor (vhosts, cron, DNS exportado, reglas de firewall).
- Manifiesto por réplica: SHA-256 por artefacto, fecha, origen, tamaño, versión de esquema y resultado de validación.
- Validación por restauración en contenedores desechables con comparación estructural y de conteos contra el origen (con tolerancia declarada para tablas volátiles de sistemas vivos).
- Análisis de seguridad fuera de línea (§7) y laboratorio Kali (§8).
- Inventario vivo: qué base/sitio consume qué, desde dónde, con qué credencial (identificada por huella, nunca en claro) y qué nivel de exposición tiene.
- Informes por ciclo y alertas deterministas (canal de avisos/correo) ante: réplica fallida, restauración fallida, divergencia inesperada, hallazgo de seguridad.
- Panel del operador y vista del cliente (solo su perímetro).

**Fuera (no alcance):**
- No es antivirus de endpoint ni EDR: no se instala en los equipos de los usuarios del cliente.
- No opera ni modifica la producción del cliente: la remediación en vivo es decisión y acto del cliente (o servicio aparte con orden expresa).
- No es un SOC 24/7 con analistas humanos: es un sistema automático con escalado a demanda.
- No custodia credenciales de producción más allá de las cuentas de réplica de solo lectura creadas para el sistema (§10).

## 4. Arquitectura por componentes

Todo en contenedores Docker, desplegables en la máquina local del cliente (modelo A) o en la plataforma (modelo B, §12):

1. **Capturador** — trabajos programados que extraen de cada fuente: volcados lógicos de BD (con su manifiesto), espejos de archivos por rsync/rclone con verificación de hash, clones Git completos (con historial), exportaciones de configuración. Cada captura nace con su manifiesto firmado.
2. **Bóveda local** — repositorio en el equipo del cliente: almacenamiento por contenido con hash, retención por política (diaria/semanal/mensual), cifrado en reposo, y una copia **fuera de línea** rotativa (disco externo o partición desmontada) como capa inmutable ante ransomware.
3. **Validador** — restaura cada réplica en contenedores desechables (MariaDB/PostgreSQL/PHP/Node según la fuente), compara estructura y conteos con el origen, ejecuta la aplicación restaurada en red interna sin salida y registra el veredicto: ÍNTEGRA / ÍNTEGRA CON DERIVA EXPLICADA / DEFECTUOSA. La defectuosa dispara recaptura y alerta.
4. **Inventario y mapa de exposición** — registro vivo fuente↔consumidor↔credencial (por huella)↔exposición, construido por barrido de configuraciones en los tres territorios del cliente (nube, local, equipos), como el inventario construido a mano en la operación de referencia.
5. **Analizador de seguridad** (§7) — batería de escaneos deterministas sobre la réplica montada en solo lectura.
6. **Laboratorio Kali** (§8) — máquina o conjunto de VM/contenedores aislados para detonación, forense y pruebas de penetración contra la réplica restaurada.
7. **Orquestador determinista** — planificador (cron/systemd) que encadena captura → validación → análisis → informe, con estado en archivos y bitácora completa. Los flujos repetitivos se ejecutan sin modelos; lo que exige criterio escala por alerta.
8. **Panel e informes** — estado por fuente (última réplica, veredicto, hallazgos), historial de ciclos, y el informe ejecutivo por ciclo en lenguaje claro: qué se replicó, qué se probó, qué se encontró, qué se recomienda.

## 5. Flujo de un ciclo (automático)

1. Captura de todas las fuentes según calendario → manifiestos.
2. Restauración desechable y validación de cada réplica → veredictos.
3. Escaneo de seguridad sobre las réplicas íntegras → hallazgos clasificados (crítico/alto/medio/bajo) con evidencia.
4. Lo sospechoso ejecutable pasa al laboratorio Kali para detonación y estudio.
5. Informe del ciclo + alertas inmediatas si algo es crítico o una réplica falló.
6. Las reglas de detección se actualizan con los hallazgos confirmados (con aprobación del operador en el modelo gestionado).
7. La producción del cliente no se toca en ningún paso.

## 6. Motor de validación (detalle)

- Restauración en contenedor desechable de la misma familia y versión mayor del motor de origen.
- Comparación: conjunto de tablas/vistas (debe coincidir 100%), conteos por tabla (idénticos en tablas estables; deriva documentada y acotada en tablas volátiles declaradas), suma de verificación por muestreo de filas en tablas críticas.
- Prueba funcional mínima cuando la fuente es una aplicación: el sitio restaurado responde en red interna y sus rutas principales devuelven 200.
- Simulacro de migración periódico: una vez por trimestre, la réplica se levanta en una máquina distinta ejecutando solo los scripts de despliegue, cronometrado y registrado — la replicabilidad se prueba, no se declara.

## 7. Motor de análisis de seguridad (fuera de línea, sobre la réplica)

- **Malware y troyanos**: ClamAV con firmas actualizadas en el ciclo; reglas **YARA** propias y de la comunidad sobre archivos y volcados; búsqueda de shells web y patrones de exploit conocidos en código y en contenido de BD (posts, opciones, usuarios).
- **Integridad**: diff de archivos contra la réplica anterior y contra la distribución oficial cuando exista (p. ej. núcleos de WordPress/plugins): todo archivo nuevo, modificado o eliminado queda listado con su hash.
- **Secretos y exposición**: barrido de credenciales hardcodeadas, claves y tokens en código y configuraciones (la clase de hallazgo que la auditoría línea a línea de la operación de referencia cazó: tokens en archivos de configuración, contraseñas por defecto en scripts, identificadores de cuenta en documentación), con identificación por huella, jamás en claro en los informes.
- **Configuración peligrosa**: permisos laxos en archivos de secretos, bases con acceso remoto abierto (el caso «Any IP»), paneles expuestos, versiones con CVE conocidos del inventario de software detectado.
- **Forense de registros**: análisis de logs replicados (accesos web, autenticación, correo) buscando indicadores: intentos de explotación, escaneos, inicios anómalos, con línea de tiempo del ciclo.
- **Cuentas y persistencia**: usuarios nuevos o elevados en las BD replicadas, tareas cron desconocidas, claves SSH autorizadas nuevas — comparados contra la réplica anterior.
- Cada hallazgo sale con: evidencia (archivo/tabla/hash), clasificación, explicación en lenguaje claro y mitigación recomendada. Nada se «repara» solo en producción.

## 8. Laboratorio Kali Linux (la máquina de pruebas aisladas)

**Función**: el lugar donde lo sospechoso se ejecuta, se observa y se estudia, y donde la réplica restaurada recibe pruebas de penetración intensivas sin riesgo para el servicio vivo.

**Aislamiento (requisito, no opción)**:
- Red propia sin ruta a producción ni a la LAN del cliente: segmento separado, sin puerta por defecto a internet (o salida controlada y registrada solo para actualizar firmas/herramientas), y prohibición técnica de alcanzar las IPs de producción.
- La réplica entra al laboratorio como imagen/disco en solo lectura + copia de trabajo desechable; al terminar el estudio, el entorno se destruye y se recrea desde plantilla (nada persiste entre casos salvo los informes y las muestras archivadas cifradas).

**Hardware de referencia** (máquina dedicada, alineada con el modelo de equipo de la casa):
- CPU Intel Core i7 / AMD Ryzen 7 o superior; 64 GB de RAM recomendados (32 mínimo); 2 TB NVMe (réplicas de trabajo + VM); segunda unidad para la capa fuera de línea.
- Virtualización completa (KVM/Proxmox o VirtualBox endurecido) para VM desechables por caso; soporte de snapshots.
- En el modelo gestionado puede ser la segunda máquina del cliente junto a su equipo principal, con la misma lógica de instalación y entrega de la oferta vigente.

**Software**: Kali Linux como base del laboratorio: YARA, ClamAV, Volatility (forense de memoria), The Sleuth Kit/Autopsy (forense de disco), Ghidra (análisis de binarios), Wireshark/tcpdump (tráfico de la detonación), Nmap y Metasploit (validación ofensiva SOLO contra la réplica en el laboratorio), John/Hashcat para probar la fortaleza de las credenciales encontradas (sobre hashes, en el laboratorio). Todo uso ofensivo queda confinado al laboratorio y a activos del propio cliente: es la condición comercial y legal del producto.

**Salidas del laboratorio**: informe por muestra/caso (comportamiento observado, indicadores de compromiso extraídos en formato portable JSON/CSV) que alimenta las reglas del Analizador (§7) y la mitigación recomendada para producción.

## 9. Automatización y gestión

- **Núcleo determinista**: ciclos, validaciones y escaneos corren por reglas fijas con estado en archivo; alertas por el canal de avisos y el correo institucional del operador.
- **Capa agente→flujo**: lo repetido ≥3 veces o programado se convierte en flujo fijo (patrón agente→n8n de la casa); el agente solo diseña, atiende alertas escaladas y firma los informes. En la plataforma, la coordinación entre instancias sigue el protocolo Muse Hub: notificación previa antes de tocar recursos compartidos, aprobaciones según criticidad.
- **Gestión multi-cliente (modelo B)**: aislamiento por cliente (contenedores, claves y bóvedas separados), cuotas por plan, bitácora completa de actividad, interruptor de parada por cliente, y la regla de oro de la plataforma: el cliente paga sus propios recursos de cómputo/modelos cuando aplique.
- **Bitácora y evidencia**: cada acción automática queda registrada (qué, cuándo, sobre qué manifiesto) y es auditable por el cliente.

## 10. Seguridad del propio sistema

- Cuentas de réplica **de solo lectura** en cada fuente, creadas para el sistema, con claves en bóveda (archivos 600 / gestor de secretos), nunca en el código ni en los informes.
- Transporte cifrado (SSH/TLS) y verificación de hash extremo a extremo; manifiesto firmado por ciclo.
- La Bóveda cifra en reposo; la capa fuera de línea es la defensa ante ransomware que también alcance a la máquina local.
- Superficie mínima: el panel no se expone a internet en el modelo A (acceso local o por red privada); en el modelo B, acceso autenticado y registrado.
- El propio CENTINELA se respalda con su procedimiento de restauración probada: predica con el ejemplo o no se vende.

## 11. Replicabilidad

- Instalación por script idempotente + manifiesto de dependencias; imágenes Docker versionadas; procedimiento de migración escrito y probado en simulacro antes de la primera entrega a un cliente.
- Formatos portables en todo lo que el cliente pueda necesitar para irse: manifiestos JSON, inventarios CSV/JSONL, informes MD/PDF. Sin cautiverio: si el cliente cancela, sus réplicas y su historial son suyos y legibles sin el sistema.

## 12. Modelo comercial (propuesta, precios a fijar por Edson)

- **Modelo A — en el equipo del cliente (recomendado, como la oferta vigente)**: CENTINELA instalado en la máquina del cliente (y la máquina Kali como segundo equipo cuando contrate el laboratorio), ingeniería + instalación + formación incluidas, sin cuotas de plataforma; el cliente es dueño de su bóveda.
- **Modelo B — gestionado en plataforma**: réplicas cifradas en infraestructura del operador con aislamiento por cliente y cuotas por plan; pensado para clientes sin equipo propio.
- **Servicio de ciclo intensivo**: análisis profundo con laboratorio Kali por encargo (por incidente o trimestral), sobre la réplica del cliente, con informe firmado.
- **Público**: empresas con su negocio sobre hosting/VPS (tiendas, academias, medios, despachos) que hoy solo tienen «el respaldo del hosting» y ninguna prueba de restauración ni de limpieza.
- **Argumento de venta central**: no vendemos copias; vendemos la **prueba periódica de que puedes recuperarte y de que lo que recuperarías está limpio**, con el mapa de exposición que hoy ninguna de esas empresas tiene.

## 13. Fases

- **Fase 0 — Producto mínimo desde lo ya probado**: empaquetar en contenedores el procedimiento de la operación de referencia (captura de BD MySQL/MariaDB + manifiesto SHA-256 + restauración desechable + comparación de conteos + inventario base↔consumidor + informe). Es, deliberadamente, lo que ya funcionó el 2026-11-28, convertido en sistema.
- **Fase 1 — Archivos y código**: espejos de sitios y repos Git con manifiesto, diff de integridad entre ciclos y barrido de secretos/exposición.
- **Fase 2 — Analizador completo**: ClamAV + YARA + forense de logs + detección de persistencia, con clasificación e informes por hallazgo.
- **Fase 3 — Laboratorio Kali**: plantilla de máquina/VM aislada, flujo de detonación y extracción de indicadores que realimentan la Fase 2.
- **Fase 4 — Comercialización gestionada**: multi-cliente, panel, cuotas, bitácora y empaquetado de los modelos A y B con su documentación de entrega (PDF/MD y vídeo de instalación, como manda la oferta de la casa).

## 14. Criterios de aceptación por fase

- Toda fase se demuestra corriendo **en Docker**, sobre infraestructura propia primero (la de CriptoInversiones como cliente cero), con un ciclo completo de punta a punta y su informe.
- Ninguna fase se declara lista sin su simulacro de restauración/migración cronometrado.
- La Fase 3 exige además la prueba de aislamiento: desde el laboratorio no se alcanza producción ni por error de configuración evidente.

## 15. Riesgos y límites honestos

- El análisis fuera de línea detecta lo que la réplica contiene: un ataque que no dejó rastro en lo replicado (o que ocurrió y se limpió entre ciclos) puede no verse. Se mitiga con ciclos frecuentes y forense de logs, y se declara así al cliente.
- Las firmas y reglas detectan lo conocido y lo parecido; el laboratorio reduce, no elimina, lo desconocido.
- Kali y las herramientas ofensivas se usan solo en el laboratorio y sobre activos del cliente con autorización escrita: cláusula expresa del contrato.
- La réplica de sistemas vivos tiene deriva natural entre captura y comparación: el sistema la documenta, no la disfraza de error ni de éxito.

## 16. Decisiones abiertas para Edson

- D1: nombre del producto (CENTINELA es nombre de trabajo).
- D2: arrancar la Fase 0 como proyecto con cliente cero = CriptoInversiones (su propia infraestructura ya es el banco de pruebas probado).
- D3: la máquina Kali, ¿equipo físico dedicado o plantilla de VM sobre el segundo equipo del cliente? (Recomendación: plantilla de VM primero; físico para el servicio intensivo propio.)
- D4: precios y encaje con la ingeniería vigente de la casa (la especificación propone modelos, no cifras).
- D5: publicar la especificación como repositorio de solo especificación (patrón del portafolio) o mantenerla interna hasta la Fase 0.

---
*Fin de la especificación v1. Versión pública saneada: se omiten deliberadamente identificadores de infraestructura, credenciales, rutas internas y datos operativos; el diseño y las decisiones se publican íntegros.*
