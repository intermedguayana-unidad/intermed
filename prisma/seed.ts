import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("CambiaEsto123", 10);

  const admin = await prisma.usuario.upsert({
    where: { email: "admin@clinica.com" },
    update: {},
    create: {
      nombre: "Administrador",
      email: "admin@clinica.com",
      passwordHash,
      rol: "ADMIN",
    },
  });

  const medicoUsuario = await prisma.usuario.upsert({
    where: { email: "medico@clinica.com" },
    update: {},
    create: {
      nombre: "Dra. Ejemplo",
      email: "medico@clinica.com",
      passwordHash,
      rol: "MEDICO",
      medico: {
        create: {
          especialidad: "Medicina alternativa integral",
        },
      },
    },
  });

  console.log("Usuarios creados:");
  console.log("  admin@clinica.com   / CambiaEsto123");
  console.log("  medico@clinica.com  / CambiaEsto123");
  console.log("⚠️  Cambia estas contraseñas de inmediato después de iniciar sesión.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
