import { NextResponse } from "next/server";
import mysql from 'mysql2/promise';
import { cookies } from 'next/headers';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'appdb'
};


export async function GET(request) {
    try {
        // Obtener la cookie de sesión
        const cookieStore = await cookies();
        const session = cookieStore.get('session')?.value;
        //Obtener los parametros de busqueda de la URL
        const { searchParams } = new URL(request.url);
        const cuentaId = searchParams.get('cuenta_id');


        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const connection = await mysql.createConnection(dbConfig);

        // Primero obtener el ID del usuario desde su email
        const [userRows] = await connection.execute(
            'SELECT id FROM usuarios WHERE email = ?',
            [session]
        );

        if (userRows.length === 0) {
            await connection.end();
            return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
        }

        const userId = userRows[0].id;

        const [cuentaRows] = await connection.execute(
            'SELECT id FROM cuentas WHERE id = ? AND usuario_id = ?',
            [cuentaId, userId]
        );

         if (cuentaRows.length === 0) {
            await connection.end();
            return NextResponse.json({ error: 'Cuenta no autorizada' }, { status: 403 });
        }
        // Ahora obtener los movimientos específico
        const [rows] = await connection.execute(
            'SELECT * FROM movimientos WHERE cuenta_id = ?',
            [cuentaId]
        );

        await connection.end();

        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error trayendo movimientos:', error);
        return NextResponse.json({ error: 'Error trayendo movimientos' }, { status: 500 });
    }
}