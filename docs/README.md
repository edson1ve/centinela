# Documentación de CENTINELA

Documentación de arquitectura del proyecto. Se omiten deliberadamente identificadores de infraestructura, credenciales, rutas internas y datos operativos; el método y las decisiones se publican íntegros.

## Especificaciones

- [ESPECIFICACION-v1.md](ESPECIFICACION-v1.md) — Propuesta inicial: sistema de réplicas aisladas, validación por restauración probada y análisis de seguridad fuera de línea.
- [ESPECIFICACION-v2.md](ESPECIFICACION-v2.md) — Revisión tras la evaluación de Gemini: punto de corte transaccional, bóveda con deduplicación y cifrado, laboratorio sin salida, venta por RTO medido y certificado de réplica limpia (Anexo A con el tratamiento completo).
- [ESPECIFICACION-v3.md](ESPECIFICACION-v3.md) — Revisión tras la primera ronda del panel completo (DeepSeek + NVIDIA): estrategia por motor, contrato de recursos garantizados con fallo duro, sellado TPM2 y puerta de aptitud del Modelo A (Anexo B).

## Evaluación del panel

- [EVALUACION-GEMINI-2026-11-28.md](EVALUACION-GEMINI-2026-11-28.md) — Evaluación crítica íntegra de Gemini sobre la v1 (ocho puntos), base de análisis de la v2.

## Historia del proyecto

Hilo de análisis y ejecución, entrada a entrada: propuesta → opiniones del panel → síntesis → versiones.

- [historia/INDICE.md](historia/INDICE.md) — Índice de las entradas 0001–0006.
- [historia/0001-propuesta-inicial.md](historia/0001-propuesta-inicial.md)
- [historia/0002-evaluacion-gemini.md](historia/0002-evaluacion-gemini.md)
- [historia/0003-sintesis-y-v2.md](historia/0003-sintesis-y-v2.md)
- [historia/0004-opinion-deepseek.md](historia/0004-opinion-deepseek.md)
- [historia/0005-opinion-nvidia.md](historia/0005-opinion-nvidia.md)
- [historia/0006-sintesis-panel.md](historia/0006-sintesis-panel.md)

---

Autor: Edson Manuel Solorzano Belisario · CriptoInversiones · Licencia GPLv3 o posterior.
