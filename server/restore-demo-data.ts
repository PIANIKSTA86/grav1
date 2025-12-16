
import { db } from "./database";
import { suscriptores, usuarios } from "@shared/schema";
import { eq } from "drizzle-orm";

async function restoreData() {
    console.log("Restoring Demo Data (Force Mode v2)...");

    try {
        const sub1Id = "550e8400-e29b-41d4-a716-446655440000";
        const sub2Id = "660e8400-e29b-41d4-a716-446655440003";
        const userId1 = "550e8400-e29b-41d4-a716-446655440002";
        const userId2 = "660e8400-e29b-41d4-a716-446655440005";

        // 1. DELETE EXISTING (Clean slate for these specific IDs)
        console.log("Cleaning up old entries...");
        await db.delete(usuarios).where(eq(usuarios.id, userId1));
        await db.delete(usuarios).where(eq(usuarios.id, userId2));
        await db.delete(suscriptores).where(eq(suscriptores.id, sub1Id));
        await db.delete(suscriptores).where(eq(suscriptores.id, sub2Id));
        console.log("Cleanup done.");

        // 2. INSERT SUSCRIPTORES
        console.log("Inserting Suscriptores...");
        await db.insert(suscriptores).values([
            {
                id: sub1Id,
                nombre: "Edificio Torres del Parque",
                nit: "900123456",
                subdominio: "torres-del-parque",
                emailContacto: "admin@torresdelparque.com",
                direccion: "Calle 123 #45-67, Bogotá",
                telefono: "+57 301 234 5678",
                activo: true,
                fechaCreacion: new Date(),
                fechaActualizacion: new Date()
            },
            {
                id: sub2Id,
                nombre: "Conjunto Residencial Los Alamos",
                nit: "900987654",
                subdominio: "los-alamos",
                emailContacto: "admin@losalamos.com",
                direccion: "Carrera 45 #12-34, Medellín",
                telefono: "+57 304 567 8901",
                activo: true,
                fechaCreacion: new Date(),
                fechaActualizacion: new Date()
            }
        ]);
        console.log("Suscriptores inserted.");

        // 3. INSERT USUARIOS
        console.log("Inserting Usuarios...");
        await db.insert(usuarios).values([
            {
                id: userId1,
                suscriptorId: sub1Id,
                nombre: "Admin",
                apellido: "Sistema",
                email: "admin@gravi.com",
                nit: "1234567890",
                password: "admin123",
                activo: true,
                fechaCreacion: new Date(),
                fechaActualizacion: new Date()
            },
            {
                id: userId2,
                suscriptorId: sub2Id,
                nombre: "María",
                apellido: "González",
                email: "maria@losalamos.com",
                nit: "1987654321",
                password: "admin456",
                activo: true,
                fechaCreacion: new Date(),
                fechaActualizacion: new Date()
            }
        ]);
        console.log("Usuarios inserted.");

        // 4. VERIFY
        const checkSub1 = await db.select().from(suscriptores).where(eq(suscriptores.id, sub1Id));
        console.log(`Verification: Suscriptor 1 exists? ${checkSub1.length > 0}`);
        if (checkSub1.length > 0) console.log(`   ID: ${checkSub1[0].id}, NIT: ${checkSub1[0].nit}`);

        const checkUser1 = await db.select().from(usuarios).where(eq(usuarios.id, userId1));
        console.log(`Verification: User 1 exists? ${checkUser1.length > 0}`);
        if (checkUser1.length > 0) console.log(`   ID: ${checkUser1[0].id}, PWD: ${checkUser1[0].password}`);

        console.log("Restore Process Complete.");

    } catch (error) {
        console.error("CRITICAL ERROR during restore:", error);
    }

    process.exit(0);
}

restoreData().catch(console.error);
