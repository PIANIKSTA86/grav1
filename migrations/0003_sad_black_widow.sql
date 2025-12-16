ALTER TABLE `suscriptores` MODIFY COLUMN `id` binary(16) NOT NULL DEFAULT UNHEX(REPLACE(UUID(), '-', ''));--> statement-breakpoint
ALTER TABLE `usuarios` MODIFY COLUMN `id` binary(16) NOT NULL DEFAULT UNHEX(REPLACE(UUID(), '-', ''));--> statement-breakpoint
ALTER TABLE `usuarios` MODIFY COLUMN `suscriptor_id` binary(16);