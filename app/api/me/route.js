import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('session')?.value;

    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Conectar a la base de datos para obtener el nombre del usuario
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '1234',
      database: 'appdb',
    });

    const [rows] = await connection.execute(
      'SELECT email, nombre FROM usuarios WHERE email = ?',
      [session]
    );

    await connection.end();

    if (rows.length === 0) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const usuario = rows[0];
    return NextResponse.json({ 
      user: { 
        email: usuario.email, 
        nombre: usuario.nombre 
      } 
    }, { status: 200 });
  } catch (error) {
    console.error('Error en /api/me:', error);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}