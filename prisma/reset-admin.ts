import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const NUEVA_PASSWORD = "Reiniciar123";

async function main() {
  const passwordHash = await bcrypt.hash(NUEVA_PASSWORD, 10);

  // Busca cualquier cuenta con rol ADMIN y le restablece la contraseña
  const admin = await prisma.usuario.findFirst({ where: { rol: "ADMIN" } });

  if (admin) {
    await prisma.usuario.update({
      where: { id: admin.id },
      data: { passwordHash, activo: true },
    });
    console.log(`✅ Contraseña restablecida para: ${admin.email}`);
    console.log(`   Nueva contraseña: ${NUEVA_PASSWORD}`);
  } else {
    const nuevo = await prisma.usuario.create({
      data: { nombre: "Administrador", email: "admin@clinica.com", passwordHash, rol: "ADMIN" },
    });
    console.log(`✅ No existía ninguna cuenta de administrador. Se creó una nueva:`);
    console.log(`   Correo: ${nuevo.email}`);
    console.log(`   Contraseña: ${NUEVA_PASSWORD}`);
  }

  console.log("⚠️  Cambia esta contraseña de inmediato desde 'Mi perfil' al entrar.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
