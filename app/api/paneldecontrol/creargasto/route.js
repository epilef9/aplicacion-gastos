import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'appdb'
};

// Endpoint para crear un nuevo gasto o ingreso
export async function POST(request) {
    function toMySQLDateTime(dateString) {
    const d = new Date(dateString);
    const pad = n => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
    try {
        const body = await request.json();

        let { cuenta_id, descripcion, monto, tipo, fecha } = body;
        // Si no viene cuenta_id, intentar obtenerlo de la URL
        if (!cuenta_id) {
            const { searchParams } = new URL(request.url);
            cuenta_id = searchParams.get('cuenta_id');
        }
        // Siempre formatear la fecha a formato MySQL DATETIME
        fecha = toMySQLDateTime(fecha ? new Date(fecha) : new Date());
        console.log({ cuenta_id, descripcion, monto, tipo, fecha });
        if (!cuenta_id || !descripcion || !monto || !tipo) {
            return NextResponse.json({ error: 'Faltan datos requeridos' }, { status: 400 });
        }

        const connection = await mysql.createConnection(dbConfig);
        // Insertar el movimiento
        const [result] = await connection.execute(
            'INSERT INTO movimientos (cuenta_id, descripcion, monto, tipo, fecha) VALUES (?, ?, ?, ?, ?)',
            [cuenta_id, descripcion, monto, tipo, fecha]
        );
        await connection.end();

        return NextResponse.json({ id: result.insertId, cuenta_id, descripcion, monto, tipo, fecha });
    } catch (error) {
        console.error('Error al crear gasto:', error);
        return NextResponse.json({ error: 'Error al crear gasto', detalle: error.message }, { status: 500 });
    }
}
