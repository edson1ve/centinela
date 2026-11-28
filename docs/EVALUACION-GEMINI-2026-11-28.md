# EVALUACIÓN DE GEMINI — Especificación CENTINELA v1

- **Fecha/hora:** 2026-11-28 09:27 EST (America/New_York)
- **Vía:** el gateway de evaluación del panel, ruta `vertex` (Vertex AI)
- **Modelo:** `gemini-3.8-flash` (el modelo por defecto del gateway, `gemini-2.5-flash-lite`, no está disponible para el proyecto en la ubicación `global`; tampoco `gemini-2.5-flash`. Se verificó la ruta con una llamada mínima y se envió una única evaluación)
- **Coste:** el gasto Vertex acumulado pasó de US$0.000324 a US$0.037142; coste atribuible a esta evaluación ≈ **US$0.0368** (tope duro de la bolsa: US$40)
- **Nota:** el texto que sigue es la respuesta de Gemini; la cabecera operativa de esta ficha fue generalizada para su publicación (sin identificadores de infraestructura) y el cuerpo de la evaluación se reproduce íntegro.

---

Evaluación técnica, operativa y comercial de la especificación **CENTINELA v1**.

---

### 1. Solidez técnica de la arquitectura y motores

* **Contradicción nuclear de diseño:** Se impone la regla no negociable *«todo corre solo en Docker»* (§2), pero en el §8 se especifica virtualización completa (*KVM/Proxmox/VirtualBox*) para el laboratorio Kali. Detonar artefactos desconocidos en contenedores Docker compartiendo el kernel del host es negligente (fugas por escape de contenedor); requerir hipervisor rompe la regla de *«solo Docker»*. Debe definirse: o Docker para orquestación y Validador con VM estricta para detonación, o asumir el riesgo técnico.
* **Qué está mal planteado:** 
  * La captura mediante volcados lógicos (`mysqldump`, `pg_dump`) para sistemas vivos bloquea tablas o produce inconsistencias transaccionales si no se usan flags estrictos (`--single-transaction`, `--master-data`/GTID). 
  * Comparar conteos tabla a tabla contra el origen vivo genera falsos negativos continuos por la escritura concurrente natural.
* **Qué falta:** 
  * Integración con puntos de coherencia transaccional (LSN en PostgreSQL, GTID en MariaDB/MySQL) para fijar el corte exacto de comparación.
  * Estrategia de deduplicación a nivel de bloque en la Bóveda Local (ZFS/Btrfs o Borg/Restic). Almacenar volcados enteros sin deduplicación colapsará los 2 TB NVMe en semanas.
* **Qué sobra:** 
  * La detonación dinámica automática en fases tempranas. Agrega fragilidad orquestal desproporcionada frente al valor entregado.

---

### 2. Validación por restauración a escala real

* **Inviabilidad del volcado lógico en bases >50 GB:** Restaurar un dump SQL descomprimiendo índices en un contenedor desechable toma horas. En bases medianas/grandes, el RTO de la prueba destruye la periodicidad del ciclo.
* **Cuello de botella de I/O:** Comparar estructuras y hacer muestreo de filas en contenedores efímeros compite ferozmente por IOPS contra la máquina anfitriona. Sin control de límites de I/O en Docker (`blkio-weight`), el ciclo congelará el equipo del cliente.
* **Manejo de la deriva:** La *«tolerancia declarada»* es un parche frágil. Si no se audita el log binario del origen, una diferencia en conteos no permite distinguir entre registros legítimos nuevos y una inyección maliciosa en tablas volátiles (como sesiones o carritos).

---

### 3. Cobertura del análisis fuera de línea y falsos positivos

* **Ceguera de YARA/ClamAV en volcados SQL:** Analizar volcados de BD con firmas de archivos planos falla ante datos comprimidos, serializados (PHP objects) o codificados en Base64/HEX dentro de columnas de texto. No detecta inyecciones complejas ni web shells embebidas en base de datos sin un preprocesador que interprete los campos.
* **Tormenta de falsos positivos en secretos:** Un barrido por expresiones regulares sobre volcados arroja cientos de alertas falsas (hashes de contraseñas de usuarios legítimos, identificadores de sesión, UUIDs, claves públicas). Sin un filtro semántico determinista que verifique contexto (asignación variable, entropía calculada y tipo de archivo), el cliente ignorará los informes por saturación.
* **Falso sentido de seguridad:** El análisis *offline* no audita procesos en memoria ni conexiones de red activas en el origen. Detecta persistencia pasiva, pero es ciego a rootkits en kernel o ataques *living-off-the-land* que operan en RAM.

---

### 4. Diseño del laboratorio Kali y aislamiento

* **Brecha crítica en la política de red:** Permitir *«salida controlada y registrada solo para actualizar firmas/herramientas»* (§8) en la misma máquina que detona malware es una falla de contención. El malware sofisticado puede usar túneles DNS, ICMP o peticiones HTTP aparentemente legítimas para conectarse a infraestructura de comando y control (C2).
* **Solución de aislamiento real:** Red 100% aislada (*air-gapped* lógico / interfaz `dummy` o host-only). Las actualizaciones de firmas y herramientas deben inyectarse mediante un volumen montado de solo lectura preparado fuera del entorno de detonación.
* **Contenedor Kali insuficiente:** Las herramientas forenses de memoria y binarios (Volatility, Ghidra) exigen entornos estables y persistencia controlada de dependencias. Tratar a Kali como un contenedor efímero más degrada la fidelidad del análisis.

---

### 5. Riesgos legales y de responsabilidad

* **Custodia y tratamiento de datos protegidos:** Al replicar bases enteras al equipo del cliente o a la plataforma gestionada, se copian datos personales (PII), financieros y sensibles. Esto traslada al operador obligaciones de cumplimiento normativo estricto (responsable o encargado del tratamiento, GDPR/regulaciones locales), con penalizaciones severas si la bóveda se ve comprometida.
* **Herramientas de ataque sobre activos:** Ejecutar escaneos de vulnerabilidades, Metasploit o ataques a credenciales (John/Hashcat) sobre datos de clientes —incluso en réplica— expone al operador si una credencial reutilizada se expone o si el cliente alega que el análisis facilitó una brecha. Se exige contrato de exención, limitación estricta de responsabilidad y consentimiento explícito auditable.
* **Riesgo GPLv3 en el Modelo A:** Distribuir el software bajo GPLv3 al cliente (entregado en su máquina) implica entregar el código fuente. El cliente tiene el derecho legal irrenunciable de bifurcar, modificar y revender la herramienta sin pagarte licencias recurrentes.

---

### 6. Viabilidad comercial y barreras de adopción

* **Fricción por requerimientos de hardware:** Exigir un procesador i7/Ryzen 7 con 32–64 GB de RAM y 2 TB NVMe excluye a más del 80% de las PYMES que usan hostings compartidos o VPS económicos precisamente para evitar costos de infraestructura local.
* **Objeción del «ya tengo backup»:** Las PYMES no entienden la diferencia entre un archivo `.tar.gz` en cPanel y una restauración validada. No pagarán por *«evidencia técnica»*; pagarán únicamente por:
  1. Garantía documentada de tiempo de recuperación (RTO).
  2. Certificado de copia limpia exigido por aseguradoras de ciberriesgo o cumplimiento legal.
* **Propuesta inviable para el Modelo A:** Las PYMES no quieren operar ni albergar una máquina dedicada en su oficina con Docker y Kali; carecen de personal técnico para mantenerla. El único camino comercialmente escalable para este segmento es el **Modelo B (100% gestionado)**.

---

### 7. Evaluación y reordenación de fases

* **Qué retrasar:**
  * **Fase 3 (Laboratorio Kali):** Debe retrasarse al final. El valor transaccional inmediato está en la replicación, la prueba de restauración y la detección de secretos/desconfiguraciones. Construir un entorno de detonación sin clientes activos es un costo operativo estéril.
* **Qué adelantar:**
  * **Fase 4 (Empaquetado multi-cliente y Modelo B):** Debe pasar al inicio junto a la Fase 0/1. Sin plataforma centralizada, vender la Fase 0 exige desplazamiento físico o acceso remoto invasivo a máquinas del cliente que no cumplen con los requisitos de hardware.
* **Secuencia corregida:**
  1. **Fase 0:** Núcleo de captura transaccional, restauración en contenedor y reporte determinista (MySQL/Postgres).
  2. **Fase 1:** Almacenamiento eficiente (deduplicación/cifrado), barrido de secretos y diff de integridad de archivos.
  3. **Fase 2:** Modelo B (plataforma gestionada multi-inquilino) con panel mínimo y reportes ejecutivos.
  4. **Fase 3:** Analizador determinista de logs y malware en disco (YARA sobre archivos extraídos).
  5. **Fase 4:** Laboratorio avanzado (VM/Kali aislado para servicio intensivo forense).

---

### 8. Tres mejoras concretas de mayor impacto (cambios aplicables)

1. **Sustituir el corte arbitrario por sincronización basada en registros transaccionales:**
   * *Cambio:* Eliminar la comparación por conteo directo contra origen vivo. Implementar captura que registre la posición transaccional fija (GTID en MySQL/MariaDB o LSN en PostgreSQL). La validación se considerará íntegra si la réplica alcanza dicho punto exacto sin errores de aplicación de logs, eliminando la ambigüedad de la «deriva declarada».
2. **Aislamiento estricto y desacoplado del entorno de análisis de riesgo:**
   * *Cambio:* Reescribir la arquitectura del laboratorio: prohibir contenedores compartidos para detonación. El motor de análisis correrá sobre microVMs desechables (vía QEMU/KVM o Firecracker) sobre una red virtual sin interfaz física ni enrutamiento hacia el host o internet. Las bases de firmas se entregarán vía volúmenes de solo lectura inmutables precompilados.
3. **Revisión de licenciamiento y modelo de distribución comercial:**
   * *Cambio:* Abandonar GPLv3 para la totalidad del producto si se comercializa en Modelo A. Adoptar un modelo de núcleo abierto (AGPLv3 o Business Source License para el motor de captura; componentes propietarios cerrados para el orquestador, reglas YARA avanzadas y generación de informes ejecutivos), o limitar la oferta comercial inicial exclusivamente al Modelo B gestionado por el operador.