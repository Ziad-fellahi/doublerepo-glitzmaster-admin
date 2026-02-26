import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. On récupère le badge (cookie)
  // ATTENTION : Le nom 'token' doit être le même que celui utilisé dans ton login
  const token = request.cookies.get('token')?.value;
  
  const { pathname } = request.nextUrl;

  // 2. On définit les pages publiques (accessibles sans connexion)
  const isAuthPage = pathname === '/login';

  // 3. LOGIQUE DE SÉCURITÉ
  
  // Cas A : L'utilisateur n'est pas connecté et essaie d'aller sur une page protégée
  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Cas B : L'utilisateur est déjà connecté et essaie d'aller sur le login
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// 4. On indique à Next.js quelles routes surveiller
export const config = {
  matcher: [
    /*
     * On surveille tout sauf :
     * - api (les appels vers ton backend)
     * - _next/static et _next/image (fichiers système Next.js)
     * - favicon.ico et les images dans public (ex: logos)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|logos|icons).*)',
  ],
};