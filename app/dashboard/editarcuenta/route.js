import mysql from 'mysql2/promise';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'appdb'
};

export async function PATCH(request) {
  let connection;
  
  try {
    console.log('🔍 PATCH request recibido');
    
    const cookieStore = cookies();
    const session = cookieStore.get('session')?.value;

    if (!session) {
      console.log('❌ No hay sesión');
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    console.log('✅ Sesión encontrada:', session);

    // Obtener y validar el body
    let body;
    try {
      body = await request.json();
      console.log('📦 Body recibido:', body);
    } catch (error) {
      console.error('❌ Error parseando JSON del request:', error);
      return NextResponse.json({ error: "JSON inválido en el request" }, { status: 400 });
    }

    const { id, nombre, tipo, balance, moneda } = body;

    // Validar campos requeridos
    if (!id || !nombre || !tipo || balance === undefined || !moneda) {
      console.log('❌ Campos faltantes:', { id, nombre, tipo, balance, moneda });
      return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 });
    }

    connection = await mysql.createConnection(dbConfig);
    console.log('🔗 Conexión DB establecida');

    const [userRows] = await connection.execute(
      'SELECT id FROM usuarios WHERE email = ?',
      [session]
    );

    if (userRows.length === 0) {
      console.log('❌ Usuario no encontrado para email:', session);
      await connection.end();
      return NextResponse.json({ error: "Sesión inválida" }, { status: 403 });
    }

    const usuarioId = userRows[0].id;
    console.log('✅ Usuario ID:', usuarioId);

    // Verificar que la cuenta existe y pertenece al usuario
    const [cuentaExiste] = await connection.execute(
      'SELECT id FROM CUENTAS WHERE id = ? AND usuario_id = ?',
      [id, usuarioId]
    );

    if (cuentaExiste.length === 0) {
      console.log('❌ Cuenta no encontrada o no pertenece al usuario');
      await connection.end();
      return NextResponse.json({ error: 'Cuenta no encontrada' }, { status: 404 });
    }

    // Actualizamos la cuenta
    console.log('🔄 Actualizando cuenta...');
    await connection.execute(
      'UPDATE CUENTAS SET nombre = ?, tipo = ?, balance = ?, moneda = ? WHERE id = ? AND usuario_id = ?',
      [nombre, tipo, parseFloat(balance), moneda, id, usuarioId]
    );

    // Obtenemos la cuenta actualizada
    const [cuentaActualizada] = await connection.execute(
      'SELECT * FROM CUENTAS WHERE id = ? AND usuario_id = ?',
      [id, usuarioId]
    );

    await connection.end();
    console.log('✅ Cuenta actualizada:', cuentaActualizada[0]);

    return NextResponse.json({ 
      success: true,
      cuenta: cuentaActualizada[0] 
    }, { status: 200 });

  } catch (error) {
    console.error("💥 Error en PATCH:", error);
    
    if (connection) {
      try {
        await connection.end();
      } catch (closeError) {
        console.error("Error cerrando conexión:", closeError);
      }
    }
    
    return NextResponse.json({ 
      error: 'Error procesando la solicitud',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}