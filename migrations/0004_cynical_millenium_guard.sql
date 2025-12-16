ALTER TABLE `auditoria` MODIFY COLUMN `usuario_id` binary(16);--> statement-breakpoint
ALTER TABLE `movimientos_contables` MODIFY COLUMN `usuario_creacion_id` binary(16) NOT NULL;--> statement-breakpoint
ALTER TABLE `pagos` MODIFY COLUMN `usuario_registro_id` binary(16) NOT NULL;--> statement-breakpoint
ALTER TABLE `periodos_contables` MODIFY COLUMN `usuario_cierre_id` binary(16);--> statement-breakpoint
ALTER TABLE `reservas` MODIFY COLUMN `usuario_solicita_id` binary(16) NOT NULL;