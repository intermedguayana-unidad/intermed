# Intermed Guayana — Sistema clínico

Sistema completo con autenticación real y roles (Administrador, Médico, Personal, Paciente):

- **Expedientes**: historial médico acumulativo, llenado por el médico
- **Citas**: agenda para el personal/médicos, y solicitud de citas por el paciente
- **Recetas**: emisión de recetas con vista imprimible y membrete de la clínica
- **Pagos**: registro de cobros con corte por rango de fechas

## 1. Instalar dependencias

```bash
npm install
```

## 2. Configurar la base de datos

1. Crea una cuenta gratuita en [neon.tech](https://neon.tech) o [supabase.com](https://supabase.com)
   y crea un proyecto de PostgreSQL.
2. Copia `.env.example` a `.env` y pega tu cadena de conexión en `DATABASE_URL`.
3. Genera un secreto para la sesión:
   ```bash
   openssl rand -base64 32
   ```
   Pégalo en `NEXTAUTH_SECRET` dentro de `.env`.

## 3. Crear las tablas

```bash
npx prisma db push
```

## 4. Crear las primeras cuentas (admin + un médico de ejemplo)

```bash
npm run db:seed
```

Esto crea:
- `admin@clinica.com` / `CambiaEsto123`
- `medico@clinica.com` / `CambiaEsto123`

**Cambia estas contraseñas de inmediato** desde la base de datos o agregando
una pantalla de "cambiar contraseña" (siguiente paso natural del proyecto).

## 5. Correr en local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## 6. Desplegar en producción

1. Sube este proyecto a un repositorio de GitHub.
2. Conéctalo a [vercel.com](https://vercel.com) (plan gratuito).
3. En la configuración del proyecto en Vercel, agrega las mismas variables de
   entorno de tu `.env` (`DATABASE_URL`, `NEXTAUTH_SECRET`, y `NEXTAUTH_URL`
   con tu dominio real, ej. `https://tuclinica.vercel.app`).
4. Despliega.

## Sobre la seguridad de los datos médicos

Este sistema ya incluye:
- Contraseñas cifradas (nunca se guardan en texto plano)
- Control de acceso por rol en cada endpoint (un paciente no puede ver el
  expediente de otro; el personal administrativo no ve el detalle clínico
  reservado a médicos, etc.)
- Conexión cifrada a la base de datos (`sslmode=require`)

Antes de manejar datos reales de pacientes, si tu país tiene una ley de
protección de datos de salud (en México, la Ley General de Salud y la Ley
Federal de Protección de Datos Personales), vale la pena que un abogado
revise el manejo de consentimientos y retención de datos — eso ya es un tema
legal, no técnico.

## Actualizando el proyecto cuando ya tienes una base de datos

Cada vez que te comparta una nueva versión del proyecto:

1. Reemplaza los archivos del proyecto (puedes borrar la carpeta vieja, EXCEPTO tu archivo `.env` — cópialo antes o vuelve a pegar tus datos)
2. Corre de nuevo:
   ```bash
   npm install
   npx prisma db push
   ```
   `prisma db push` es seguro de repetir: solo agrega las tablas/columnas nuevas, no borra tus datos existentes.
3. `npm run dev` de nuevo

## Historial clínico ampliado, órdenes de examen e informes

- El expediente ahora incluye: antecedentes personales, enfermedades crónicas (con casillas
  rápidas para HTA/DM/ASMA), antecedentes quirúrgicos y hábitos tabáquicos/otros
- **Órdenes de exámenes**: el médico puede generar una orden imprimible para laboratorio/estudios,
  separada de la receta
- **Informes**: documento narrativo que el médico redacta pensando en el paciente (resumen,
  diagnóstico, recomendaciones), también imprimible con membrete

### Qué puede ver cada rol

- **Médico / Personal / Admin**: expediente completo — historial de consultas, órdenes de examen,
  informes y recetas
- **Paciente**: SOLO puede solicitar/cancelar sus citas, ver sus informes y ver sus recetas.
  No tiene acceso al historial clínico interno (diagnósticos y notas de cada consulta) ni a las
  órdenes de examen — esas son de uso exclusivo del personal médico.



## Landing page, blog y solicitudes públicas de cita

- **Página de inicio pública** (`/`): landing con presentación de la clínica, vista previa del
  blog, y formulario de solicitud de cita — visible para cualquier visitante, sin necesidad de
  cuenta. Si ya iniciaste sesión, te lleva directo al dashboard.
- **Blog** (`/blog`): médicos y admin pueden publicar artículos con texto, imagen de portada,
  imágenes adicionales y video de YouTube, desde "Blog" → "Nuevo artículo". Las imágenes y videos
  se agregan pegando un enlace (no hay subida de archivos todavía — ver nota abajo).
- **Solicitudes de cita desde la web**: el formulario de la landing page no requiere cuenta.
  Las solicitudes llegan a "Citas", en una sección especial arriba de la lista, donde el personal
  puede contactar por WhatsApp, marcarlas como contactadas o descartarlas.
- **Enlace de Instagram**: agrega `?origen=instagram` al final del link que pongas en tu bio de
  Instagram (ej. `https://tudominio.com/?origen=instagram`) para identificar qué solicitudes
  vienen de ahí.

### Sobre subir imágenes y videos directamente

Por ahora, las imágenes y videos del blog se agregan pegando un enlace (por ejemplo, sube la
imagen a Imgur, Google Drive con acceso público, o similar, y pega esa URL). Permitir que el
médico suba el archivo directamente desde su computadora requiere conectar un servicio de
almacenamiento (como Vercel Blob o Cloudinary) — es un paso aparte que podemos agregar cuando
quieras, con un costo adicional pequeño (Vercel Blob: 1GB gratis, luego ~$0.023/GB al mes).

## Si pierdes el acceso de administrador

Si olvidas o rompes la contraseña de la única cuenta admin, corre:
```bash
npm run db:reset-admin
```
Esto le restablece la contraseña a `Reiniciar123` a la primera cuenta con rol ADMIN que encuentre
(o crea una nueva si no existe ninguna). Cámbiala de inmediato desde "Mi perfil" al entrar.

## Funciones agregadas

- **Cambiar contraseña**: cualquier usuario desde "Mi perfil"
- **Administrar usuarios**: el administrador puede corregir nombre/correo y restablecer contraseñas desde "Usuarios"
- **Número de historia clínica**: se genera solo al registrar cada paciente (HC-0001, HC-0002...)
- **Dirección del paciente**: ya se puede capturar al registrar y editar
- **Editar datos del paciente**: botón "Editar datos" en el expediente, por si hay un error al capturar
- **Recordatorio por WhatsApp**: botón junto a cada cita que abre WhatsApp con un mensaje ya redactado para el paciente (usa el teléfono guardado en su expediente — asegúrate de guardarlo con código de país, ej. 58 para Venezuela, sin el "+")



- Pantalla para que el personal cree cuentas de pacientes y médicos nuevos (por ahora se usa `db:seed` o Prisma Studio: `npm run db:studio`)
- Notificaciones por correo al confirmar una cita
- Reportes de pagos exportables a Excel/PDF
