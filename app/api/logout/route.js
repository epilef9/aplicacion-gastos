import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

export async function POST() {
  try {
    // Crear una cookie que expire inmediatamente para "eliminarla"
    const expiredCookie = serialize('session', '', {
      httpOnly: true,
      path: '/',
      maxAge: 0, // Expira inmediatamente
      expires: new Date(0), // Fecha en el pasado
    });

    return NextResponse.json(
      { message: 'Sesión cerrada exitosamente' },
      {
        status: 200,
        headers: {
          'Set-Cookie': expiredCookie,
        },
      }
    );
  } catch (error) {
    console.error('Error en logout:', error);
    return NextResponse.json(
      { error: 'Error al cerrar sesión' },
      { status: 500 }
    );
  }
}
