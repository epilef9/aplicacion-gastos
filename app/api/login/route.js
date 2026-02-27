import mysql from 'mysql2/promise';
import { serialize } from 'cookie';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { email, contrasena } = await req.json();

    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '1234',
      database: 'appdb',
    });

    const [rows] = await connection.execute(
      'SELECT * FROM usuarios WHERE email = ? AND contrasena = ?',
      [email, contrasena]
    );

    await connection.end();

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    const usuario = rows[0]; // Obtener el usuario encontrado

    const cookie = serialize('session', email, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24, // 1 día
    });

    return NextResponse.json(
      { 
        message: 'Inicio de sesión exitoso',
        nombre: usuario.nombre // Devolver el nombre del usuario
      },
      {
        status: 200,
        headers: {
          'Set-Cookie': cookie,
        },
      }
    );
  } catch (error) {
    console.error('Error en login:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
