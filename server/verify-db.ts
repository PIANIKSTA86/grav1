
import { db } from "./database";
import { suscriptores, usuarios } from "@shared/schema";
import { eq, or } from "drizzle-orm";

async function verifyData() {
    console.log("Verifying Database Content...");

    try {
        // Check specific Suscriptores
        const subs = await db.select().from(suscriptores).where(
            or(
                eq(suscriptores.nit, "900123456"),
                eq(suscriptores.nit, "900987654")
            )
        );

        console.log(`Found ${subs.length} Suscriptores:`);
        subs.forEach(s => console.log(` - [${s.id}] ${s.nombre} (NIT: ${s.nit})`));

        // Check specific Users
        const users = await db.select().from(usuarios).where(
            or(
                eq(usuarios.nit, "1234567890"),
                eq(usuarios.nit, "1987654321")
            )
        );

        console.log(`Found ${users.length} Usuarios:`);
        users.forEach(u => console.log(` - [${u.id}] ${u.nombre} ${u.apellido} (NIT: ${u.nit}, PWD: ${u.password})`));

    } catch (error) {
        console.error("Error verifying data:", error);
    }

    process.exit(0);
}

verifyData().catch(console.error);
