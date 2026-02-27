import { NextResponse } from "next/server";
import mysql from 'mysql2/promise';
import { cookies } from 'next/headers';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'appdb'
};



export async function POST() {

    
    try {
        // Obtener la cookie de sesión
        const cookieStore = await cookies();
        const session = cookieStore.get('session')?.value;

        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const connection = await mysql.createConnection(dbConfig);

        // Primero obtener el ID del usuario desde su email
        const [userRows] = await connection.execute(
            'SELECT id FROM usuarios WHERE email = ?',
            [session]
        );


        const userId = userRows[0].id;

        // Ahora obtener las cuentas del usuario específico
        const [rows] = await connection.execute(
            'SELECT id, nombre, balance, tipo, moneda FROM cuentas WHERE usuario_id = ?',
            [userId]
        );

        await connection.end();

        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error trayendo cuentas:', error);
        return NextResponse.json({ error: 'Error trayendo cuentas' }, { status: 500 });
    }
}