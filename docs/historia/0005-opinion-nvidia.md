# 0005 — Opinión de NVIDIA Nemotron (lente de seguridad y operación) sobre la especificación v2

- **Fecha:** 2026-11-28 09:51 EST
- **Autor:** NVIDIA
- **Tipo:** opinión
- **Artefacto relacionado:** ../ESPECIFICACION-v2.md
- **Responde a:** 0003

### 1. ¿Qué modo de fallo operativo te preocupa más?

**La validación silenciosa de réplicas corruptas por agotamiento de recursos en el host del cliente (Modelo A).**

El diseño declara «límites de CPU, memoria e I/O declarados» (§4.3, §6) y «el ciclo jamás congela la máquina del cliente», pero **no define qué ocurre cuando la restauración choca contra esos límites y falla o, peor, se degrada silenciosamente (OOM kill, throttling de I/O que alarga la restauración horas, *containerd* evictando el contenedor validador)**.

En producción real, una base de datos de 200 GB restaurada en un i7 con 32 GB RAM y NVMe *compartido* con la carga de trabajo del cliente (que es el Modelo A típico) **va a tocar el techo de I/O o memoria**. Si el Validador muere por OOM o se *throttlea* hasta el *timeout* del orquestador, el veredicto puede quedar en «ÍNTEGRA» por defecto de *exit code* 0 del *wrapper* o en «FALLO» genérico sin distinguir «datos corruptos» de «host ahogado». **Esa ambigüedad invalida la promesa central: "restauración probada o no existe".**

**Evidencia en el doc:** §6 dice «el ciclo declara su presupuesto de tiempo por fuente» y «promueve al nivel físico automáticamente», pero no hay *circuit breaker* obligatorio que diga: *«si la validación no cierra en la ventana con recursos garantizados (reservados via cgroups v2 / systemd slice), el veredicto es FALLO DURO y alerta crítica, nunca "reintentar mañana"»*.

---

### 2. ¿Qué hueco de seguridad ves en el diseño?

**La cadena de custodia de las credenciales de réplica (solo lectura) en el Modelo A no tiene *hardware root of trust* ni rotación automática verificada.**

§10: «Cuentas de réplica de solo lectura en cada fuente, creadas para el sistema, con claves en bóveda (archivos 600 / gestor de secretos), nunca en el código ni en los informes».
§4.2: «Bóveda local… copia fuera de línea rotativa (disco externo o partición desmontada)».

**El problema:** En el Modelo A, el *gestor de secretos* y los «archivos 600» viven en el **mismo host que el Capturador**. Si ese host se compromete (el vector más probable: supply chain del panel del cliente, SSH expuesto, kernel exploit local), el atacante tiene:
1.  Las claves de réplica (acceso a *todas* las fuentes del cliente).
2.  La Bóveda descifrada (si el agente de backup la monta automáticamente).
3.  La «capa fuera de línea» **si el disco externo está conectado/montado en el momento del compromiso** (la rotativa «desmontada» suele estar a un `mount` de distancia si el atacante tiene root).

**No hay mención a:** TPM/TPM2 para sellar las claves de la Bóveda, *age* / *sops* con claves derivadas de hardware, ni rotación programada de las credenciales de réplica con verificación de que la antigua fue revocada en la fuente. **Un secreto estático en disco cifrado solo por software en la misma máquina que lo usa no es una bóveda, es un llavero bien escondido.**

---

### 3. ¿Qué pasaría en manos de un cliente sin técnico?

**El Modelo A se convierte en un generador de falsos positivos ruidosos y, tras 3 ciclos, en software abandonado (shelfware) que el cliente apaga para «recuperar el servidor».**

Razones operativas concretas del doc:
- **Hardware real vs. especificación:** §8 y §12 exigen «CPU Intel Core i7 / AMD Ryzen 7…, 64 GB RAM recomendados (32 mínimo), 2 TB NVMe». El cliente tipo «hosting compartido/VPS» que compra Modelo A **no tiene ese hardware dedicado**; tiene el VPS o un mini-PC de oficina. La validación va a *throttlear* su negocio (web, BD, correo) cada ciclo. **El cliente apaga CENTINELA para que su tienda vuelva a cargar.**
- **Alertas sin triaje:** §7 promete «clasificación crítico/alto/medio/bajo con evidencia» y «filtro semántico determinista». En la práctica, un WordPress con 50 plugins genera **cientos de hallazgos «medios» por ciclo** (versiones, permisos, *nonces* en BD). Sin técnico que filtre, priorice y aplique la mitigación en producción (que CENTINELA **no hace**, §3), el informe es solo ansiedad en PDF.
- **Laboratorio inalcanzable:** §8 exige microVM KVM/Firecracker, segunda máquina, 64 GB RAM. El cliente sin técnico **no lo monta**. La Fase 4 queda muerta, y con ella la única vía para convertir «sospechoso» en «regla confirmada».
- **Simulacro trimestral (§6):** «La réplica se levanta en una máquina distinta… cronometrado». Sin técnico, no hay máquina distinta, no hay script de despliegue probado, no hay RTO medido. **El certificado de réplica limpia (§12) se vuelve papel mojado al primer incidente real.**

**Resultado:** El cliente paga la ingeniería inicial, corre dos ciclos, recibe alertas que no entiende, su servidor se arrastra los domingos, y desinstala. **CENTINELA Modelo A *requiere* un técnico de guardia (interno o MSP) como prerrequisito no negociable.** El doc lo insinúa («ingeniería + instalación + formación incluidas»), pero no lo pone como *hard requirement* comercial.

---

### 4. ¿Qué endurecerías primero?

**Tres endurecimientos no negociables antes de escribir una sola línea de código de la Fase 0:**

1.  **Contrato de recursos garantizados para el Validador (Modelo A).**  
    Añadir a la especificación: *«El host del cliente DEBE reservar via systemd/cgroups v2 un *slice* dedicado (`centinela-validator.slice`) con CPU shares, MemoryMax e IOWeight fijos para el contenedor Validador. Si la restauración no completa en la ventana con esos recursos garantizados, el veredicto es FALLO DURO y el ciclo se detiene. No hay "best effort".»*  
    **Por qué:** Sin esto, la validación es teatro. Con esto, el cliente *sabe* qué hardware mínimo *real* necesita (y puedes venderle el mini-PC adecuado como parte del Modelo A).

2.  **Sellado de secretos y Bóveda con TPM2 / *systemd-credstore* (Modelo A).**  
    Las claves de réplica y la *master key* de la Bóveda (Borg/Restic) **nunca tocan disco en claro**. Se derivan/guardan en TPM2 (PCR policy) o *systemd-credstore* (encriptadas con clave del TPM). El agente Capturador las pide al *credstore* en runtime. El disco externo rotativo se cifra con LUKS2 + TPM2 (auto-unlock solo en ese host íntegro) **o** exige presencia física (YubiKey / passphrase) para montar.  
    **Por qué:** Cierra el hueco #2. Es software estándar en Linux moderno, cero coste de licencia, y convierte el «archivo 600» en «secreto inextraíble sin comprometer el hardware».

3.  **Definición de «Cliente Apto para Modelo A» como *gate* comercial.**  
    Añadir a §12: *«Modelo A solo se vende si se cumple checklist de entrega: (a) hardware dedicado o reservado que pase benchmark de restauración de la réplica mayor en < 50% de la ventana de ciclo; (b) técnico designado con acceso root y formación completada; (c) TPM2 funcional en host; (d) segundo disco/NAS para capa fuera de línea verificado en escritura/lectura. Si no, se deriva a Modelo B o se rechaza la venta.»*  
    **Por qué:** Evita el escenario #3. Protege la reputación del producto («CENTINELA no funciona» cuando en realidad «el cliente no tenía donde correrlo»). Fuerza la venta del hardware/servicio adecuado (ingenería + máquina = margen real de la casa).

---

**Resumen para Edson:** La v2 es sólida en arquitectura de datos (punto fijo, deduplicación, deriva auditada) y honesta en límites (ceguera memoria, GPLv3). **El riesgo no es el código, es el entorno de ejecución del Modelo A.** Endurece el *runtime* (recursos garantizados, TPM, *gate* de cliente) antes de la Fase 0; lo demás se itera.
