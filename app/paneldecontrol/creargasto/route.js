import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'appdb'
};

export async function POST(request) {
    let { cuenta_id, descripcion, monto, tipo, fecha } = await request.json();

    // Fallbacks por si viene por query o sin fecha
    if (!cuenta_id) {
        const { searchParams } = new URL(request.url);
        cuenta_id = searchParams.get('cuenta_id');
    }
    if (!fecha) fecha = new Date().toISOString();

    if (!cuenta_id || !descripcion || !monto || !tipo) {
        return NextResponse.json({ error: 'Faltan datos requeridos' }, { status: 400 });
    }

    const connection = await mysql.createConnection(dbConfig);

    try {
        const [result] = await connection.execute(
            'INSERT INTO movimientos (cuenta_id, descripcion, monto, tipo, fecha) VALUES (?, ?, ?, ?, ?)',
            [cuenta_id, descripcion, monto, tipo, fecha]
        );

        return NextResponse.json({
            id: result.insertId,
            cuenta_id,
            descripcion,
            monto,
            tipo,
            fecha
        });
    } catch (error) {
        console.error('Error al crear gasto:', error);
        return NextResponse.json(
            { error: 'Error al crear gasto', detalle: error?.message },
            { status: 500 }
        );
    } finally {
        await connection.end();
    }
}