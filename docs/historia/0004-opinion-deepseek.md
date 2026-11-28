# 0004 — Opinión de DeepSeek (lente de ingeniería) sobre la especificación v2

- **Fecha:** 2026-11-28 09:51 EST
- **Autor:** DeepSeek
- **Tipo:** opinión
- **Artefacto relacionado:** ../ESPECIFICACION-v2.md
- **Responde a:** 0003

# Opinión de ingeniería sobre CENTINELA v2

Voy directo, como pediste. Mi lente es ingeniería, eficiencia, coste y simplicidad de implementación. No opino sobre doctrina comercial ni licencias salvo donde impactan la ingeniería.

---

## 1. Qué es innecesariamente complejo

**a) El motor de validación con punto fijo transaccional es correcto en concepto, pero la implementación completa es desproporcionada para la Fase 0.** Llevar una réplica restaurada "hasta el GTID/LSN registrado" suena limpio en el papel, pero en la práctica implica: parsear binlog/WAL, aplicar transacciones hasta un punto exacto, y hacerlo de forma reproducible en contenedor desechable. Para MySQL/MariaDB es viable con `mysqlbinlog --stop-position`; para PostgreSQL con `recovery_target_lsn` es más delicado (necesitas `restore_command` o `pg_waldump` + replay controlado). Esto es ingeniería real, no trivial, y es exactamente donde se te va a ir el calendario de la Fase 0.

**b) La "auditoría de deriva posterior" vía binlog/WAL (§6) es un segundo sistema de replicación encubierto.** Leer el registro transaccional del origen, clasificar por tabla y operación, y atribuirlo a ventanas de tiempo es, funcionalmente, un CDC (change data capture). Eso es un producto en sí mismo. En Fase 0 no lo necesitas: el punto fijo ya te da la comparación determinista. La auditoría de deriva es valor de Fase 2+ y debería estar marcada como tal, no como parte del núcleo.

**c) El decodificador previo al escaneo (§4.5, §7) es más caro de lo que parece.** Extraer contenido de columnas de texto, decodificar Base64/HEX/serializados a archivos, y luego escanear con YARA/ClamAV suena bien, pero: ¿qué columnas? ¿todas las TEXT/BLOB de todas las tablas? En una BD mediana eso genera volúmenes de archivos temporales que rivalizan con la propia réplica, y el coste de I/O del escaneo se multiplica. Necesita un criterio de selección (columnas candidatas por nombre/tipo/tamaño) o se convierte en un generador de basura temporal.

**d) El inventario y mapa de exposición "por barrido de configuraciones en los tres territorios del cliente (nube, local, equipos)" (§4.4).** "Equipos" implica agentes o acceso remoto a endpoints del cliente. Eso contradice el no-alcance ("no es EDR") y añade superficie de despliegue, credenciales y soporte. El inventario debe construirse desde lo que el Capturador ya ve (configuraciones de servidor, vhosts, cron, DNS exportado) y desde la propia BD replicada. Barrer equipos de usuario final es otro producto.

**e) La excepción Docker con microVM (D6) es técnicamente correcta pero introduce una segunda plataforma de virtualización en el producto.** KVM/Firecracker + Docker + Kali + Proxmox/VirtualBox mencionados en §8 es un stack de virtualización triple. Cada capa es un modo de fallo, un vector de actualización y una cosa que documentar y soportar. La excepción es defendible; el problema es que se mencionan tres hipervisores alternativos sin decidir uno.

---

## 2. Qué costaría más de lo previsto y por qué

**a) La validación con punto fijo transaccional, con diferencia.** Es el ítem con más incertidumbre técnica de toda la Fase 0. Razones:
- MySQL/MariaDB y PostgreSQL tienen semánticas de punto de recuperación distintas y ambas tienen casos borde (DDL no transaccional en MySQL, `--single-transaction` no cubre tablas MyISAM, PostgreSQL con `recovery_target_lsn` requiere configuración de `restore_command` o replay manual).
- Probar esto bien exige matrices de versiones (MySQL 5.7/8.0, MariaDB 10.x/11.x, PostgreSQL 13-16) y cada combinación es un contenedor, un fixture y un test.
- El "sin tolerancias" de §6 (conteos idénticos) es correcto en teoría pero en la práctica vas a encontrar tablas de sistema, `information_schema`, secuencias, y artefactos del propio motor que difieren entre origen y réplica restaurada. Cada excepción es una regla más y una discusión con el cliente.

**b) La deduplicación + cifrado de la Bóveda (patrón Borg/Restic).** La decisión es correcta, pero implementarla desde cero es caro. La opción sensata es **usar Borg o Restic como dependencia**, no reimplementar. Si la especificación implica construir el almacén por bloques, eso es meses. Si es "usar Borg/Restic con un wrapper", es semanas. La especificación no lo aclara y esa ambigüedad es donde se va el presupuesto.

**c) El laboratorio Kali con microVM (Fase 4).** Aunque está al final, cuando llegue: Firecracker tiene requisitos de kernel y de imagen que no son triviales; KVM requiere CPU con virtualización anidada si el cliente ya está en VM; y la "estación forense persistente separada" es otra máquina que mantener. El hardware de referencia (§8: 64 GB RAM, 2 TB NVMe, segunda unidad) es un coste de equipo que el cliente del Modelo A va a cuestionar, y la especificación ya lo reconoce con los "niveles de equipo" — pero el nivel laboratorio sigue siendo una segunda máquina.

**d) El filtro semántico determinista de secretos (§7).** "Contexto + entropía + tipo de archivo + lista de exclusión de valores públicos" es un heurístico que se afina con datos reales. La primera versión va a tener falsos positivos y falsos negativos, y afinarlo consume ciclos de operación real. No es caro en código; es caro en tiempo de calibración y en credibilidad si sale mal en el primer cliente.

**e) El multi-cliente del Modelo B (Fase 3).** Aislamiento por cliente con contenedores, claves y bóvedas separadas, cuotas, bitácora, interruptor de parada. Es un plano de control multi-tenant. Eso es infraestructura de plataforma, no una feature. Subestimado clásicamente.

---

## 3. Qué simplificarías sin perder el núcleo

**a) Fase 0: reducir el alcance a MySQL/MariaDB primero, PostgreSQL después.** El punto fijo en MySQL/MariaDB es sustancialmente más simple (`--single-transaction` + `--source-data` + `mysqlbinlog --stop-position`). PostgreSQL tiene más aristas. Lanzar Fase 0 con un solo motor y añadir el segundo en Fase 0.5 reduce riesgo y acelera la primera entrega demostrable. El cliente cero (CriptoInversiones) usa MySQL/MariaDB según la operación de referencia — no hay razón para cargar PostgreSQL en el primer ciclo.

**b) Sustituir "punto fijo + auditoría de deriva" por "punto fijo + snapshot del binlog/WAL archivado".** En Fase 0, archiva el segmento de binlog/WAL correspondiente al punto de corte junto con la réplica. La comparación se hace en el punto fijo; la auditoría de deriva se hace *después*, offline, sobre ese segmento archivado, y solo cuando haya un hallazgo que lo justifique. Eso te quita el CDC del camino crítico del ciclo y lo convierte en herramienta de investigación. Mismo valor de seguridad, mucho menos código en el hot path.

**c) Bóveda: usar Borg o Restic como dependencia, no reimplementar.** Declararlo explícitamente en la especificación. "Patrón Borg/Restic" es ambiguo; "BorgBackup como motor de la Bóveda, con wrapper propio para política de retención y manifiesto" es una decisión de ingeniería. Ahorra meses y hereda años de batalla probada.

**d) Inventario: limitarlo a lo observable desde el Capturador y la BD replicada.** Quitar "equipos" del barrido. El mapa de exposición se construye desde: configuraciones de servidor replicadas, vhosts, cron, DNS exportado, reglas de firewall, y las tablas de usuarios/credenciales de la BD. Eso ya es valioso y es lo que el Capturador ya tiene en la mano. Barrer endpoints es Fase 5+ o nunca.

**e) Decodificador: aplicarlo solo a columnas candidatas, no a todo el contenido de texto.** Criterio: columnas cuyo nombre matchee patrones (`*content*`, `*data*`, `*payload*`, `*meta*`, `*options*`, `*config*`) o cuyo tipo sea TEXT/BLOB y tamaño medio supere un umbral. Eso reduce el volumen temporal en un orden de magnitud y mantiene la cobertura donde importa (WordPress posts/options, serializados de PHP, JSON de configuración).

**f) Laboratorio: decidir UN hipervisor y declararlo.** Mi recomendación: KVM directo (libvirt + qemu) sobre la máquina dedicada, sin Firecracker en v1. Firecracker es óptimo para serverless multi-tenant; para un laboratorio de un solo operador con casos esporádicos, KVM con `virsh` y snapshots es más simple, mejor documentado y suficiente. Firecracker puede ser una optimización posterior si el volumen de casos lo justifica. Y quitar VirtualBox de la ecuación: es un tercer hipervisor que no aporta nada aquí.

**g) El "simulacro de migración trimestral" (§6) es correcto pero debería ser un script, no un procedimiento.** Si no está automatizado y cronometrado por el propio orquestador, no se va a hacer. Convertirlo en un job más del orquestador con su propio informe.

---

## 4. Qué riesgo de implementación veo primero

**El riesgo número uno es el punto fijo transaccional en PostgreSQL, y el segundo es que la Fase 0 se infle intentando cubrir ambos motores a la vez.**

Concretamente: la especificación v2 pone el punto fijo como principio rector (§2) y como criterio de validación (§6), y lo aplica a MySQL/MariaDB **y** PostgreSQL desde la Fase 0. En MySQL/MariaDB es tratable. En PostgreSQL, `recovery_target_lsn` requiere que el backup base haya sido tomado con `pg_basebackup` o equivalente y que tengas los WAL archivados desde ese punto; si el backup es un `pg_dump` lógico, no tienes LSN de recuperación aplicable de la misma forma. La especificación dice "volcado lógico transaccional (`--single-transaction` + posición GTID/LSN registrada)" — para PostgreSQL, `pg_dump` no tiene `--single-transaction` con la misma semántica, y la "posición LSN registrada" en un dump lógico no es directamente reaplicable. Hay que resolver esto con `pg_basebackup` + `recovery_target_lsn`, que es captura física, no lógica — lo cual choca con la clasificación por niveles de §4.1.

**Ese es el hueco técnico concreto que va a morder primero:** la especificación trata MySQL y PostgreSQL como simétricos en el punto fijo, y no lo son. Si no se resuelve antes de empezar la Fase 0, el primer ciclo contra PostgreSQL va a fallar en la validación y va a parecer un bug del sistema cuando es un problema de diseño de la captura.

**Mitigación que recomiendo:** declarar explícitamente en la especificación que el punto fijo se implementa por motor con estrategia distinta — MySQL/MariaDB: dump lógico + `--source-data` + replay de binlog hasta posición; PostgreSQL: `pg_basebackup` + `recovery_target_lsn` (captura física obligatoria para validación con punto fijo, independientemente del tamaño). Y aceptar que en Fase 0 el motor PostgreSQL puede llegar en Fase 0.5 si el calendario aprieta.

**Riesgo secundario, no menor:** la regla "solo Docker" con la excepción de microVM (D6) va a generar fricción operativa real en el cliente del Modelo A. El cliente recibe una máquina con Docker + KVM + posiblemente Proxmox, y el soporte de esa combinación es más caro de lo que la especificación refleja. Recomiendo que D6 se apruebe, pero que la especificación declare **un solo hipervisor** (KVM/libvirt) y **una sola ruta de instalación** para el laboratorio, no tres alternativas.

---

**Resumen en una línea:** el núcleo del producto (captura + validación + bóveda + informe) es sólido y vendible; lo que lo va a descarrilar es la simetría asumida entre MySQL y PostgreSQL en el punto fijo, la ambigüedad de "patrón Borg/Restic" (usar vs. construir), y el intento de meter CDC y barrido de endpoints en el camino crítico de la Fase 0. Recorta ahí y la Fase 0 llega a puerto.
