import { NextResponse } from "next/server";
import mysql from 'mysql2/promise';
import { cookies } from 'next/headers';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'appdb'
};

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        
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

        if (userRows.length === 0) {
            await connection.end();
            return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
        }

        const userId = userRows[0].id;

        // Obtener la cuenta específica del usuario
        const [rows] = await connection.execute(
            'SELECT id, nombre, balance, tipo, moneda FROM cuentas WHERE id = ? AND usuario_id = ?',
            [id, userId]
        );

        await connection.end();

        if (rows.length === 0) {
            return NextResponse.json({ error: 'Cuenta no encontrada' }, { status: 404 });
        }

        return NextResponse.json(rows[0]);
    } catch (error) {
        console.error('Error trayendo cuenta:', error);
        return NextResponse.json({ error: 'Error trayendo cuenta' }, { status: 500 });
    }
}
