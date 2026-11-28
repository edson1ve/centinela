# ESPECIFICACIÓN v3 — CENTINELA (nombre de trabajo, a confirmar por Edson)

**Sistema de Réplicas Aisladas, Validación y Análisis de Seguridad para infraestructura en la nube**

Autor: Edson Manuel Solorzano Belisario · CriptoInversiones
Fecha: 2026-11-28 · Estado: propuesta especificada, pendiente de aprobación para pasar a proyecto
Licencia prevista del producto: GPLv3 o posterior (estándar de la casa)
**v2**: revisada con la evaluación independiente de Gemini (2026-11-28, vía Vertex) como base de análisis. El registro completo de qué se aceptó, qué se rechazó y por qué está en el Anexo A; la evaluación íntegra se conserva en `EVALUACION-GEMINI-2026-11-28.md`.
**v3**: revisada con la primera ronda del panel completo (DeepSeek + NVIDIA Nemotron, 2026-11-28) según el método del panel interdisciplinario. Tratamiento en el Anexo B; opiniones íntegras en `historia/0004` y `historia/0005`, síntesis en `historia/0006`.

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
- **Punto de corte transaccional** (v2): toda captura de base de datos fija su posición transaccional exacta (GTID en MySQL/MariaDB, LSN en PostgreSQL). La validación compara la réplica **en ese punto fijo**, nunca contra el origen vivo: así la deriva natural deja de ser ambigüedad y toda diferencia es señal.
- **La bóveda deduplica y cifra** (v2): almacenamiento por bloques con deduplicación y cifrado (patrón Borg/Restic). Guardar volcados enteros sin deduplicar agota cualquier disco en semanas; eso no es una bóveda, es un basurero caro.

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

1. **Capturador** — trabajos programados que extraen de cada fuente con su manifiesto firmado: bases de datos por **niveles según tamaño** (v2) — volcado lógico transaccional (`--single-transaction` + posición GTID registrada) para bases pequeñas y medianas; captura física o por instantánea (mariabackup/Percona XtraBackup, snapshots de volumen) para bases grandes, donde el volcado lógico haría inviable el ciclo —; espejos de archivos por rsync/rclone con verificación de hash, clones Git completos (con historial), exportaciones de configuración. **Estrategia por motor** (v3): la simetría MySQL/PostgreSQL no se asume — en MySQL/MariaDB el punto fijo es GTID con replay de binlog; en PostgreSQL el punto fijo exige captura física (`pg_basebackup` + `recovery_target_lsn`), porque su volcado lógico no ofrece un LSN reaplicable equivalente. La Fase 0 cubre solo MySQL/MariaDB (§13).
2. **Bóveda local** — repositorio en el equipo del cliente: almacenamiento por bloques con **deduplicación y cifrado**, retención por política (diaria/semanal/mensual), y una copia **fuera de línea** rotativa (disco externo o partición desmontada) como capa inmutable ante ransomware. (v3: Borg o Restic se adoptan como **dependencia declarada** del sistema — se integra y se configura, no se reimplementa un motor de deduplicación propio.)
3. **Validador** — restaura cada réplica en contenedores desechables (MariaDB/PostgreSQL/PHP/Node según la fuente) **con contrato de recursos garantizados** (v3: reserva de CPU, memoria e I/O por cgroups, no solo límites máximos — el ciclo jamás congela la máquina del cliente ni se degrada en silencio), la lleva hasta el punto transaccional fijado en la captura y compara estructura y conteos **en ese punto**, ejecuta la aplicación restaurada en red interna sin salida y registra el veredicto: ÍNTEGRA / DEFECTUOSA. **Si la restauración no cierra dentro de su ventana con los recursos garantizados, el veredicto es DEFECTUOSA (fallo duro) y se alerta** — nunca «se reintenta mañana» en silencio. (v2: desaparece el veredicto «íntegra con deriva explicada» — con punto fijo, la deriva entre captura y comparación es cero por construcción; la deriva posterior se audita aparte, §6.) La defectuosa dispara recaptura y alerta.
4. **Inventario y mapa de exposición** — registro vivo fuente↔consumidor↔credencial (por huella)↔exposición, construido por barrido de configuraciones en los territorios del cliente (nube y servidores locales), como el inventario construido a mano en la operación de referencia. (v3: el inventario se limita a lo que el Capturador y las propias bases ya ven — servidores y nube —; **no barre equipos de usuario**, coherente con el no-alcance de §3: CENTINELA no es un EDR.)
5. **Analizador de seguridad** (§7) — batería de escaneos deterministas sobre la réplica montada en solo lectura, con **etapa previa de decodificación** (v2): el contenido de columnas de texto se extrae y decodifica (Base64, HEX, objetos serializados) a archivos antes de escanear — las firmas sobre el volcado crudo son ciegas a lo que la base guarda codificado. (v3: el decodificador trabaja **solo sobre columnas candidatas**, seleccionadas por nombre, tipo y tamaño — decodificar cada texto de la base es un coste sin sentido.)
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

- Restauración en contenedor desechable de la misma familia y versión mayor del motor de origen, con límites de CPU/memoria/I/O fijados por política.
- **Comparación en el punto fijo** (v2): la réplica restaurada se lleva hasta el GTID/LSN registrado en la captura y se compara ahí: conjunto de tablas/vistas (debe coincidir 100%), conteos por tabla (idénticos, sin tolerancias) y suma de verificación por muestreo de filas en tablas críticas.
- **Auditoría de deriva posterior** (v2, reubicada en v3): los cambios del origen después del punto de corte se leen de su registro transaccional (binlog/WAL) y se clasifican por tabla y operación — una escritura inesperada en una tabla volátil (sesiones, usuarios, opciones) entre ciclos queda visible y atribuible a una ventana de tiempo. (v3: el segmento de registro se **archiva junto a la réplica** y la auditoría corre **a demanda o ante un hallazgo**, fuera del camino crítico del ciclo: auditar cada segmento en cada ciclo es un sistema CDC encubierto y su coste crece sin aportar al veredicto de la réplica.)
- **Escala** (v2): el ciclo declara su presupuesto de tiempo por fuente. Si una base crece hasta que su restauración lógica excede la ventana, el Capturador la promueve al nivel físico/instantánea (§4.1) automáticamente y el informe lo registra: la periodicidad del ciclo no se sacrifica por el tamaño.
- Prueba funcional mínima cuando la fuente es una aplicación: el sitio restaurado responde en red interna y sus rutas principales devuelven 200.
- Simulacro de migración periódico: una vez por trimestre, la réplica se levanta en una máquina distinta ejecutando solo los scripts de despliegue, cronometrado y registrado — la replicabilidad se prueba, no se declara. De ese simulacro sale la cifra comercial del producto: el **RTO medido** del cliente (§12). (v3: el simulacro es un **trabajo automático del Orquestador determinista**, no un procedimiento manual que alguien deba recordar.)

## 7. Motor de análisis de seguridad (fuera de línea, sobre la réplica)

- **Malware y troyanos**: ClamAV con firmas actualizadas en el ciclo; reglas **YARA** propias y de la comunidad sobre archivos y volcados; búsqueda de shells web y patrones de exploit conocidos en código y en contenido de BD (posts, opciones, usuarios).
- **Integridad**: diff de archivos contra la réplica anterior y contra la distribución oficial cuando exista (p. ej. núcleos de WordPress/plugins): todo archivo nuevo, modificado o eliminado queda listado con su hash.
- **Secretos y exposición**: barrido de credenciales hardcodeadas, claves y tokens en código y configuraciones (la clase de hallazgo que la auditoría línea a línea de la operación de referencia cazó: tokens en archivos de configuración, contraseñas por defecto en scripts, identificadores de cuenta en documentación), con identificación por huella, jamás en claro en los informes. **Filtro semántico determinista previo al informe** (v2): ningún candidato se reporta sin pasar contexto (¿está en posición de asignación de credencial?), entropía calculada, tipo de archivo y lista de exclusión de valores públicos conocidos (claves públicas, hashes de contraseñas de usuarios, UUID de sesión). Un escáner que grita cientos de falsos positivos entrena al cliente a ignorarlo: la precisión es una función de seguridad, no de cosmética.
- **Configuración peligrosa**: permisos laxos en archivos de secretos, bases con acceso remoto abierto (el caso «Any IP»), paneles expuestos, versiones con CVE conocidos del inventario de software detectado.
- **Forense de registros**: análisis de logs replicados (accesos web, autenticación, correo) buscando indicadores: intentos de explotación, escaneos, inicios anómalos, con línea de tiempo del ciclo.
- **Cuentas y persistencia**: usuarios nuevos o elevados en las BD replicadas, tareas cron desconocidas, claves SSH autorizadas nuevas — comparados contra la réplica anterior.
- Cada hallazgo sale con: evidencia (archivo/tabla/hash), clasificación, explicación en lenguaje claro y mitigación recomendada. Nada se «repara» solo en producción.

## 8. Laboratorio Kali Linux (la máquina de pruebas aisladas)

**Función**: el lugar donde lo sospechoso se ejecuta, se observa y se estudia, y donde la réplica restaurada recibe pruebas de penetración intensivas sin riesgo para el servicio vivo.

**Aislamiento (requisito, no opción)**:
- Red propia sin ruta a producción ni a la LAN del cliente y **sin salida a internet de ninguna clase** (v2: se elimina la «salida controlada para actualizaciones» de la v1 — un entorno que detona malware no tiene ninguna puerta, ni siquiera registrada: el malware sofisticado sale por DNS, ICMP o HTTP de apariencia legítima). Las firmas y herramientas se actualizan **fuera** del entorno de detonación y entran como volumen de solo lectura preparado y verificado por hash.
- **La detonación nunca ocurre en contenedores de kernel compartido** (v2): lo desconocido se ejecuta en **VM desechables** sobre red virtual sin interfaz física. Esto es una excepción expresa y documentada a la regla «solo Docker»: la regla gobierna los servicios del producto (orquestación, captura, validación, panel), que siguen siendo contenedores; el laboratorio es una frontera de seguridad, y detonar en contenedor compartido sería negligente. La excepción queda registrada aquí y requiere la confirmación de Edson (Anexo A). (v3: **un solo hipervisor, KVM/libvirt** — nada de mantener dos o tres pilas de virtualización en la primera versión del laboratorio.)
- La réplica entra al laboratorio como imagen/disco en solo lectura + copia de trabajo desechable; al terminar el estudio, el entorno se destruye y se recrea desde plantilla (nada persiste entre casos salvo los informes y las muestras archivadas cifradas). La estación de análisis forense (Kali persistente y endurecida, separada del entorno de detonación) conserva sus herramientas estables: Volatility y Ghidra no se tratan como piezas efímeras.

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

- Cuentas de réplica **de solo lectura** en cada fuente, creadas para el sistema, con claves en bóveda, nunca en el código ni en los informes. (v3: en el equipo del cliente, las credenciales de réplica y la clave de la Bóveda se **sellan con TPM2 (systemd-creds)** en vez de vivir como archivos 600 en el mismo host que las usa; el disco externo de la capa fuera de línea va cifrado con LUKS2. Si el equipo no tiene TPM2 funcional, no pasa la puerta de aptitud del Modelo A, §12.)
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
- **Lo que el cliente compra, en su idioma** (v2): (1) un **RTO documentado y medido** — «si mañana tu hosting amanece cifrado por ransomware, estás operando en X horas, y aquí está el simulacro cronometrado que lo prueba» —; (2) un **certificado de réplica limpia por ciclo**, el documento que las aseguradoras de ciberriesgo y los auditores de cumplimiento sí entienden y a veces exigen; (3) el mapa de exposición con sus hallazgos en lenguaje claro. La evidencia técnica es el medio; el producto vendido es recuperación garantizada con papel.
- **Niveles de equipo** (v2): el requisito de hardware se escalona por el tamaño de lo replicado — nivel ligero (fuentes pequeñas: la misma máquina del cliente de la oferta vigente basta), nivel estándar (el de §8 sin laboratorio) y nivel laboratorio (segunda máquina). Nadie queda fuera por no necesitar el nivel mayor.
- **Puerta de aptitud del Modelo A** (v3): el Modelo A solo se vende a quien supera una checklist verificable en la instalación — benchmark de restauración real superado en su equipo, un técnico designado que recibe la formación, TPM2 funcional y segundo disco verificado. Quien no la supera va al Modelo B o no se le vende: un CENTINELA abandonado en un equipo que no lo sostiene (el «shelfware» que el panel anticipa) daña al cliente y a la casa más que una venta perdida.
- **Paquete legal inseparable del producto** (v2): contrato con (a) autorización escrita y auditable del cliente para replicar, escanear y — en el laboratorio — ejecutar herramientas ofensivas solo contra su réplica; (b) cláusula de tratamiento de datos: la réplica contiene datos personales y el operador actúa como encargado del tratamiento, con cifrado, retención limitada y destrucción certificada al terminar el contrato; (c) limitación de responsabilidad: el sistema detecta y evidencia, no garantiza inmunidad (§15 se le muestra al cliente antes de firmar, no después).

## 13. Fases (reordenadas en v2)

- **Fase 0 — Producto mínimo desde lo ya probado**: empaquetar en contenedores el procedimiento de la operación de referencia, ya con el estándar v2/v3: captura transaccional con punto fijo GTID de BD **MySQL/MariaDB** + manifiesto SHA-256 + bóveda con deduplicación y cifrado (Borg/Restic como dependencia) + restauración desechable con contrato de recursos y fallo duro + comparación en el punto fijo + inventario base↔consumidor + informe. Es, deliberadamente, lo que ya funcionó el 2026-11-28, convertido en sistema. **Fase 0.5**: PostgreSQL con su estrategia física propia (§4.1) — no entra en la Fase 0 para no fingir una simetría que no existe.
- **Fase 1 — Archivos, código y la evidencia vendible**: espejos de sitios y repos Git con manifiesto, diff de integridad entre ciclos, barrido de secretos con filtro semántico, y el **informe ejecutivo con RTO medido y certificado de réplica limpia** (§12): lo que el cliente enseña a su aseguradora y a su dirección, no solo a su técnico.
- **Fase 2 — Analizador completo**: decodificador de contenido de BD + ClamAV + YARA + forense de logs + detección de persistencia, con clasificación e informes por hallazgo.
- **Fase 3 — Comercialización gestionada**: multi-cliente, panel, cuotas, bitácora y empaquetado de los modelos A y B con su documentación de entrega (PDF/MD y vídeo de instalación, como manda la oferta de la casa) y el paquete legal (§12).
- **Fase 4 — Laboratorio Kali** (al final, por diseño v2): plantilla de microVM aislada sin salida, flujo de detonación y extracción de indicadores que realimentan la Fase 2. Se construye cuando ya hay clientes y casos reales que lo alimenten: un laboratorio sin casos es un coste estéril, y la detonación automática temprana aporta más fragilidad que valor.

## 14. Criterios de aceptación por fase

- Toda fase se demuestra corriendo **en Docker**, sobre infraestructura propia primero (la de CriptoInversiones como cliente cero), con un ciclo completo de punta a punta y su informe.
- Ninguna fase se declara lista sin su simulacro de restauración/migración cronometrado.
- La Fase 3 exige además la prueba de aislamiento: desde el laboratorio no se alcanza producción ni por error de configuración evidente.

## 15. Riesgos y límites honestos

- El análisis fuera de línea detecta lo que la réplica contiene: un ataque que no dejó rastro en lo replicado (o que ocurrió y se limpió entre ciclos) puede no verse. Se mitiga con ciclos frecuentes y forense de logs, y se declara así al cliente.
- **Ceguera declarada** (v2): el análisis sobre réplica ve persistencia pasiva (archivos, cuentas, tareas, contenido), pero **no** ve lo que vive solo en memoria o en el kernel del sistema vivo (rootkits en RAM, técnicas living-off-the-land sin artefacto en disco). CENTINELA no se vende como detector de lo que no puede ver: esta frase va en el material comercial, no solo aquí.
- **Datos personales en custodia** (v2): replicar es copiar datos de terceros (clientes del cliente). Eso crea obligaciones reales de tratamiento y un daño reputacional y legal si la bóveda se compromete; el paquete legal de §12 y el cifrado de §10 son parte del producto, no anexos opcionales.
- **Licencia GPLv3 y bifurcación** (v2, riesgo asumido a sabiendas): en el Modelo A el cliente recibe el código y puede legalmente bifurcarlo. La defensa comercial de la casa no es la licencia: es la ingeniería, la instalación, la formación, la gestión y el flujo continuo de reglas e indicadores (un servicio, no un archivo). Quien compre solo el código se queda sin el ciclo que lo mantiene vivo. La alternativa que propuso Gemini (núcleo abierto + componentes cerrados, o solo Modelo B) queda registrada en el Anexo A como decisión de Edson, no adoptada en esta versión.
- Las firmas y reglas detectan lo conocido y lo parecido; el laboratorio reduce, no elimina, lo desconocido.
- Kali y las herramientas ofensivas se usan solo en el laboratorio y sobre activos del cliente con autorización escrita: cláusula expresa del contrato.
- La réplica de sistemas vivos tiene deriva natural entre captura y comparación: el sistema la documenta, no la disfraza de error ni de éxito.

## 16. Decisiones abiertas para Edson

- D1: nombre del producto (CENTINELA es nombre de trabajo).
- D2: arrancar la Fase 0 como proyecto con cliente cero = CriptoInversiones (su propia infraestructura ya es el banco de pruebas probado).
- D3: la máquina Kali, ¿equipo físico dedicado o plantilla de VM sobre el segundo equipo del cliente? (Recomendación: plantilla de VM primero; físico para el servicio intensivo propio.)
- D4: precios y encaje con la ingeniería vigente de la casa (la especificación propone modelos, no cifras).
- D5: publicar la especificación como repositorio de solo especificación (patrón del portafolio) o mantenerla interna hasta la Fase 0.

- D6: excepción Docker del laboratorio (§8): los servicios del producto corren solo en Docker, pero la detonación va en microVM KVM/Firecracker. (Recomendación de Muse: aprobar la excepción — detonar en kernel compartido es indefendible técnicamente.)
- D7: licencia: mantener GPLv3 con monetización por servicios (posición de esta v2) o adoptar el esquema mixto que propone Gemini. (Recomendación: mantener GPLv3, es el estándar de la casa y el modelo ya cobra ingeniería y gestión, no licencias.)
- D8: orden comercial: Modelo A primero (doctrina vigente de la casa, que esta v2 mantiene) frente a Modelo B primero (propuesta de Gemini por fricción de hardware en pymes). (Recomendación: A primero con los niveles de equipo de §12; B llega en la Fase 3 con la plataforma.)

---

## Anexo A — Evaluación de Gemini (2026-11-28) y su tratamiento en esta v2

Evaluación solicitada por orden de Edson, ejecutada vía Vertex (el gateway de evaluación del panel) sobre la v1, coste US$0,037 del presupuesto Vertex. Texto íntegro: `EVALUACION-GEMINI-2026-11-28.md`. Tratamiento del autor:

**Aceptado e incorporado:**
1. Punto de corte transaccional GTID/LSN y captura `--single-transaction`; la comparación contra el origen vivo desaparece (§2, §4.1, §4.3, §6). Era el punto más débil de la v1 y coincide con la deriva real observada en la operación de referencia.
2. Deduplicación + cifrado en la Bóveda (§2, §4.2).
3. Límites de CPU/memoria/I/O en los contenedores de validación (§4.3, §6).
4. Captura por niveles: el volcado lógico no escala a bases grandes; nivel físico/instantánea y promoción automática por ventana de ciclo (§4.1, §6).
5. Auditoría de la deriva posterior vía binlog/WAL como instrumento de seguridad (§6).
6. Decodificador previo al escaneo de BD: Base64/HEX/serializados se extraen a archivos antes de YARA/ClamAV (§4.5, §13 Fase 2).
7. Filtro semántico determinista contra la tormenta de falsos positivos en secretos (§7).
8. Laboratorio sin ninguna salida a internet; firmas por volumen de solo lectura verificado (§8).
9. Detonación en microVM, nunca en contenedor de kernel compartido; estación forense persistente separada (§8) — con la excepción Docker registrada como decisión D6.
10. Ceguera ante ataques en memoria/kernel declarada en §15 y en el material comercial.
11. Obligaciones por datos personales y paquete legal contractual (§12, §15).
12. Venta por RTO medido y certificado de réplica limpia, no por «evidencia técnica» (§6, §12); niveles de equipo contra la fricción de hardware (§12).
13. Reordenación de fases: el laboratorio pasa al final y el informe ejecutivo vendible se adelanta a la Fase 1 (§13).

**Aceptado parcialmente:**
14. «Adelantar el Modelo B»: se adelanta el informe/panel vendible, pero el Modelo A sigue primero por doctrina de la casa (la oferta vigente ya vende máquina + ingeniería + formación; el cliente de CENTINELA v1 es ese mismo cliente, no la pyme genérica sin equipo). La discrepancia queda como decisión D8 con ambos argumentos.

**Rechazado, con motivo:**
15. Abandonar GPLv3 (su mejora 3 y parte del punto 5): el riesgo de bifurcación es real y queda declarado en §15, pero la licencia es estándar deliberado de la casa y el ingreso del modelo es servicios e ingeniería, no renta de licencia. Cambiarla es decisión de Edson (D7), no una corrección técnica.

**Nota de la vía:** la evaluación se obtuvo con el modelo `gemini-3.8-flash` por Vertex tras constatar que los modelos por defecto del gateway (2.5-flash-lite/2.5-flash) no existen para el proyecto en ubicación global; coste total de la comisión ≈ US$0,037.

---

## Anexo B — Primera ronda del panel completo (2026-11-28) y su tratamiento en esta v3

Ronda ejecutada bajo el método del panel interdisciplinario (orden de Edson del mismo día): DeepSeek y NVIDIA Nemotron opinaron en paralelo e independientes, sin verse entre sí ni conocer la evaluación de Gemini. Textos íntegros: `historia/0004-opinion-deepseek.md` y `historia/0005-opinion-nvidia.md`; síntesis del director: `historia/0006-sintesis-panel.md`.

**De DeepSeek (ingeniería/coste), aceptado:** estrategia por motor y Fase 0 solo MySQL/MariaDB con PostgreSQL a Fase 0.5 (§4.1, §13); auditoría de binlog fuera del camino crítico (§6); Borg/Restic como dependencia, no reimplementación (§4.2); inventario sin barrido de equipos (§4.4); decodificador solo sobre columnas candidatas (§4.5); un solo hipervisor KVM/libvirt (§8); simulacro como trabajo automático del orquestador (§6).

**De NVIDIA Nemotron (seguridad/operación), aceptado:** contrato de recursos garantizados con veredicto de fallo duro ante restauración fuera de ventana (§4.3); sellado TPM2/systemd-creds de credenciales y clave de bóveda, disco externo LUKS2 (§10); puerta comercial de aptitud del Modelo A (§12).

**Concordancia destacada:** sin leerse, ambos consejeros señalaron la realidad del equipo del cliente como el punto débil del Modelo A — la respuesta incorporada es la puerta de aptitud y el contrato de recursos, no el abandono del modelo (D8 sigue en manos de Edson).

**Sustituido:** Firecracker sale del diseño del laboratorio (queda KVM/libvirt único). **Rechazado:** nada en esta ronda.

---
*Fin de la especificación v3. Versión pública saneada: se omiten deliberadamente identificadores de infraestructura, credenciales, rutas internas y datos operativos; el diseño y las decisiones se publican íntegros.*
