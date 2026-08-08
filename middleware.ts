import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const rol = req.nextauth.token?.rol;
    const path = req.nextUrl.pathname;

    // Solo médicos y admin pueden llenar/editar historiales clínicos
    if (path.startsWith("/pacientes") && req.method !== "GET") {
      if (rol !== "MEDICO" && rol !== "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Los pacientes solo pueden ver su propia información (control fino se hace también en cada API)
    if (path.startsWith("/admin") && rol !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/pacientes/:path*",
    "/citas/:path*",
    "/pagos/:path*",
    "/inventario/:path*",
    "/reportes/:path*",
    "/recetas/:path*",
    "/ordenes-examen/:path*",
    "/informes/:path*",
    "/mi-expediente/:path*",
    "/mis-citas/:path*",
    "/perfil/:path*",
    "/admin/:path*",
  ],
};
