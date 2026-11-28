# 0006 — Síntesis del panel (DeepSeek + NVIDIA) y especificación v3

- **Fecha:** 2026-11-28 09:52 EST
- **Autor:** Muse
- **Tipo:** síntesis
- **Artefacto relacionado:** ../ESPECIFICACION-v3.md (Anexo B = registro del tratamiento)
- **Responde a:** 0004, 0005

**Concordancias (sin haberse leído entre sí):** ambos consejeros apuntan al mismo sitio — la realidad del equipo del cliente en el Modelo A. DeepSeek desde el alcance (la Fase 0 promete demasiado a la vez) y NVIDIA desde la operación (recursos que se agotan en silencio y producto que se vuelve shelfware). También coinciden en automatizar lo periódico: el simulacro como trabajo del orquestador y los veredictos sin ambigüedad.

**Decisiones de Muse (aceptado e incorporado a la v3):**
- De DeepSeek: Fase 0 solo MySQL/MariaDB y PostgreSQL a Fase 0.5 con estrategia física propia (la simetría entre motores era asumida, no diseñada); la auditoría de binlog sale del camino crítico (se archiva el segmento y se audita a demanda); Borg/Restic se declara dependencia, no se reimplementa; el inventario se limita a lo que captura y bases ya ven (coherente con el no-alcance EDR); el decodificador trabaja solo sobre columnas candidatas; el laboratorio usa un solo hipervisor (KVM/libvirt); el simulacro trimestral es un trabajo automático del orquestador.
- De NVIDIA: contrato de recursos garantizados para la validación con **veredicto de fallo duro** si la restauración no cierra en su ventana (nada de degradación silenciosa: encaja con la doctrina de fallo seguro); credenciales de réplica y clave de bóveda **selladas con TPM2/systemd-creds** y disco externo LUKS2; y **puerta comercial de «cliente apto para Modelo A»** — checklist verificable (benchmark de restauración superado, técnico designado formado, TPM2 funcional, segundo disco verificado) o el cliente va al Modelo B o no se le vende. Vender solo lo que el cliente puede sostener es la regla de honestidad de la casa.
- La advertencia de NVIDIA sobre shelfware coincide con la fricción de hardware que Gemini señaló en la ronda anterior: la respuesta del sistema no es abandonar el Modelo A (decisión D8, de Edson) sino la puerta de aptitud + los niveles de equipo ya incorporados.

**No adoptado:** nada se rechazó en esta ronda; la única sustitución es Firecracker, que sale del diseño del laboratorio en favor de KVM/libvirt único (simplificación de DeepSeek, compatible con la excepción D6).
