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

        // Ahora obtener las cuentas del usuario específico
        // Obtener todas las cuentas del usuario con balance_disponible calculado
        const [cuentas] = await connection.execute(
            `SELECT c.*, 
                    (c.balance - IFNULL(SUM(m.monto), 0)) AS balance_disponible
               FROM cuentas c
        LEFT JOIN movimientos m ON m.cuenta_id = c.id
            WHERE c.usuario_id = ?
         GROUP BY c.id`,
            [userId]
        );

        await connection.end();
        return NextResponse.json(cuentas);
    } catch (error) {
        console.error('Error trayendo cuentas:', error);
        return NextResponse.json({ error: 'Error trayendo cuentas' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { nombre, balance, tipo, moneda } = body || {};

        // Validaciones básicas del lado servidor
        const errores = {};
        if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
            errores.nombre = 'El nombre es obligatorio';
        }
        const balanceNumero = typeof balance === 'number' ? balance : parseFloat(balance);
        if (Number.isNaN(balanceNumero) || balanceNumero < 0) {
            errores.balance = 'El balance debe ser un número mayor o igual a 0';
        }
        const tipoFinal = (tipo && String(tipo).trim()) || 'banco';
        const monedaFinal = (moneda && String(moneda).trim()) || 'UYU';

        if (Object.keys(errores).length > 0) {
            return NextResponse.json({ error: 'Validación fallida', errores }, { status: 400 });
        }

        const cookieStore = await cookies();
        const session = cookieStore.get('session')?.value;
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const connection = await mysql.createConnection(dbConfig);
        const [userRows] = await connection.execute(
            'SELECT id FROM usuarios WHERE email = ?',
            [session]
        );

        if (userRows.length === 0) {
            await connection.end();
            return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
        }

        const userId = userRows[0].id;

        const [result] = await connection.execute(
            'INSERT INTO cuentas (usuario_id, nombre, balance, tipo, moneda) VALUES (?, ?, ?, ?, ?)',
            [userId, nombre.trim(), balanceNumero, tipoFinal, monedaFinal]
        );

        const insertedId = result.insertId;

        await connection.end();

        return NextResponse.json(
            { id: insertedId, nombre: nombre.trim(), balance: balanceNumero, tipo: tipoFinal, moneda: monedaFinal },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creando cuenta:', error);
        return NextResponse.json({ error: 'Error creando cuenta' }, { status: 500 });
    }
}

