'use client'
// Función para formatear fecha y hora en formato legible
const formatFechaHora = (fecha: string) => {
    const d = new Date(fecha);
    const dia = d.getDate().toString().padStart(2, '0');
    const mes = (d.getMonth() + 1).toString().padStart(2, '0');
    const anio = d.getFullYear();
    const hora = d.getHours().toString().padStart(2, '0');
    const min = d.getMinutes().toString().padStart(2, '0');
    return `${dia}/${mes}/${anio} - ${hora}:${min}`;
};


import React, { Suspense, useEffect, useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Cuenta {
    id: number;
    user_id?: number;
    nombre: string;
    balance: number;
    tipo: string;
    moneda: string;
}

interface Movimiento {
    id: number;
    cuenta_id: number;
    descripcion: string;
    monto: number;
    tipo: string;
    fecha: string;
}

const Loader = () => (
    <div className="flex justify-center items-center min-h-screen">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
    </div>
);

    // ===============================
    // 🏠 Panel de Control - Inicio
    // ===============================
// Función helper para convertir a número de forma segura
const safeNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
};

function PanelDeControlInner() {
    const { user, loading } = useUser();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [cuenta, setCuenta] = useState<Cuenta | null>(null);
    const [loadingCuenta, setLoadingCuenta] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Estados para gastos
    const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
    const [nuevoGasto, setNuevoGasto] = useState({
        descripcion: '',
        monto: '',
        tipo: 'gasto'
    });
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [agregandoGasto, setAgregandoGasto] = useState(false);

    // Estados para resumen financiero
    const [resumenFinanciero, setResumenFinanciero] = useState({
        totalGastos: 0,
        totalIngresos: 0,
        gastosMes: 0,
        ingresosMes: 0,
        balanceDisponible: 0
    });

    useEffect(() => {
        // Verificar si el usuario está autenticado
        if (!loading && !user) {
            router.replace('/login');
            return;
        }

        // Obtener el ID de la cuenta desde la URL
        const cuentaId = searchParams.get('id');

        if (!cuentaId) {
            setError('No se especificó una cuenta');
            setLoadingCuenta(false);
            return;
        }

        // Obtener los datos de la cuenta específica
        console.log('cuentaId ??????????????????????????????:', cuentaId);
        const fetchCuenta = async () => {
            try {
                setLoadingCuenta(true);
                const res = await fetch(`/api/cuentas/${cuentaId}`);

                if (!res.ok) {
                    throw new Error('Error al obtener la cuenta');
                }
    // ===============================
    // 📊 Sección de Estadísticas
    // ===============================

                const data = await res.json();
                setCuenta(data);

                // Cargar movimientos de la cuenta
                cargarMovimientos(cuentaId);
            } catch (error) {
                console.error('Error cargando cuenta:', error);
                setError('Error al cargar la cuenta');
            } finally {
                setLoadingCuenta(false);
            }
        };

        fetchCuenta();
    }, [user, loading, router, searchParams]);

    // Función temporal para cargar gastos simulados
    const cargarMovimientos = async (cuentaId: string) => {
       try{
            const res = await fetch(`/api/movimientos?cuenta_id=${cuentaId}`);
            if (!res.ok) throw new Error('Error al obtener los movimientos');
            const movimientos: Movimiento[] = await res.json();

            setMovimientos(movimientos);

            // Calcular totales diferenciando ingresos y gastos
            const totalGastos = movimientos.filter(m => m.tipo === 'gasto').reduce((sum, m) => sum + Number(m.monto), 0);
            const totalIngresos = movimientos.filter(m => m.tipo === 'ingreso').reduce((sum, m) => sum + Number(m.monto), 0);
            const gastosMes = movimientos.filter(m => m.tipo === 'gasto' && new Date(m.fecha).getMonth() === new Date().getMonth()).reduce((sum, m) => sum + Number(m.monto), 0);
            const ingresosMes = movimientos.filter(m => m.tipo === 'ingreso' && new Date(m.fecha).getMonth() === new Date().getMonth()).reduce((sum, m) => sum + Number(m.monto), 0);
            setResumenFinanciero(prev => ({
                ...prev,
                totalGastos,
                totalIngresos,
                gastosMes,
                ingresosMes
            }));
        } catch (error) {
            console.error('Error cargando movimientos:', error);
            setMovimientos([]);
        }
    };

    const handleAgregarGasto = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!nuevoGasto.descripcion.trim() || !nuevoGasto.monto) {
            return;
        }

        setAgregandoGasto(true);

        try {
            // Simular agregar gasto (aquí iría la llamada a la API)s
            const cuentaId = searchParams.get('id');
            const res = await fetch('/api/paneldecontrol/creargasto', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    cuenta_id: parseInt(cuentaId|| '0'),
                    descripcion: nuevoGasto.descripcion,
                    monto: parseFloat(nuevoGasto.monto),
                    tipo: nuevoGasto.tipo,
                    fecha: new Date().toISOString()
            })
            });
            if(!res.ok) throw new Error("Error al guardar el gasto");

            await cargarMovimientos(cuentaId || '');

            // Limpiar formulario
            setNuevoGasto({
                descripcion: '',
                monto: '',
                tipo: 'gasto'
            });

            setMostrarFormulario(false);
        } catch (error) {
            console.error('Error agregando gasto:', error);
        } finally {
            setAgregandoGasto(false);
        }
    };

    useEffect(() => {
        if (cuenta) {
            const balanceDisponible = safeNumber(cuenta.balance) +
                movimientos.reduce((sum, mov) => {
                    return sum + (mov.tipo === 'ingreso' ? Number(mov.monto) : -Number(mov.monto));
                }, 0);
            setResumenFinanciero(prev => ({
                ...prev,
                balanceDisponible
            }));
        }
    }, [cuenta, movimientos]);

    // Mostrar loader mientras se carga
    if (loading || loadingCuenta) {
        return <Loader />;
    // ===============================
    // 💼 Sección de Cuentas
    // ===============================
    }

    // Mostrar error si no se pudo cargar la cuenta
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl text-red-600 mb-4">Error</h1>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Volver al Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // Mostrar la información de la cuenta
    return (
        <div className="min-h-dvh px-4 sm:px-6 py-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col items-center text-center gap-3">
                        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                            Panel de Control
                        </h1>
                        <p className="text-base sm:text-lg text-white/65">
                            Bienvenido{' '}
                            <span className='font-bold text-sky-300 [text-shadow:0_0_16px_rgba(56,189,248,0.22)]'>
                                {user?.nombre}
                            </span>
                            {' '}a tu cuenta:{' '}
                            <span className="font-semibold text-gradient-brand">
                                {cuenta?.nombre}
                            </span>
                        </p>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                            <Button
                                variant="outline"
                                className="glass-inset border-white/10 text-white hover:bg-white/10 focus-ring"
                                onClick={() => router.push('/dashboard')}
                            >
                                ← Volver al Dashboard
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Resumen Financiero */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-6 mb-8">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white/60">Balance Disponible</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-emerald-300">
                                ${safeNumber(resumenFinanciero.balanceDisponible).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white/60">Total Ingresos</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-emerald-300">
                                ${safeNumber(resumenFinanciero.totalIngresos).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white/60">Total Gastos</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-rose-300">
                                ${safeNumber(resumenFinanciero.totalGastos).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white/60">Ingresos del Mes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-sky-300">
                                ${safeNumber(resumenFinanciero.ingresosMes).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white/60">Gastos del Mes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-amber-200">
                                ${safeNumber(resumenFinanciero.gastosMes).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white/60">Salud Financiera</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className={`text-3xl font-bold ${safeNumber(resumenFinanciero.balanceDisponible) > 0 ? 'text-emerald-300' : 'text-rose-300'}`}> 
                                {safeNumber(resumenFinanciero.balanceDisponible) > 0 ? '✅' : '⚠️'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

               
                {/* Sección de Gastos */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Formulario de Nuevo Gasto */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl text-white">Agregar Nuevo Gasto</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {!mostrarFormulario ? (
                                <Button
                                    onClick={() => setMostrarFormulario(true)}
                                    className="w-full h-11 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 text-white font-semibold shadow-[0_12px_30px_rgba(56,189,248,0.18)] hover:from-sky-400 hover:to-violet-400 focus-ring"
                                >
                                    + Agregar Gasto
                                </Button>
                            ) : (
                                <form onSubmit={handleAgregarGasto} className="space-y-4">
                                    <div>
                                        <Label htmlFor="descripcion" className="text-white/75">Descripción</Label>
                                        <Input
                                            id="descripcion"
                                            value={nuevoGasto.descripcion}
                                            onChange={(e) => setNuevoGasto(prev => ({ ...prev, descripcion: e.target.value }))}
                                            placeholder="Ej: Supermercado"
                                            className="h-11 border-white/10 text-white placeholder:text-white/40"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="monto" className="text-white/75">Monto</Label>
                                        <Input
                                            id="monto"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={nuevoGasto.monto}
                                            onChange={(e) => setNuevoGasto(prev => ({ ...prev, monto: e.target.value }))}
                                            placeholder="0.00"
                                            className="h-11 border-white/10 text-white placeholder:text-white/40"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="tipo" className="text-white/75">Tipo</Label>
                                        <Select value={nuevoGasto.tipo} onValueChange={(value) => setNuevoGasto(prev => ({ ...prev, tipo: value }))}>
                                            <SelectTrigger className="h-11 border-white/10 text-white">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="gasto">Gasto</SelectItem>
                                                <SelectItem value="ingreso">Ingreso</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            type="submit"
                                            disabled={agregandoGasto}
                                            className="flex-1 h-11 rounded-xl bg-emerald-500/80 hover:bg-emerald-500 text-white focus-ring"
                                        >
                                            {agregandoGasto ? 'Agregando...' : 'Agregar Gasto'}
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={() => setMostrarFormulario(false)}
                                            variant="outline"
                                            className="flex-1 h-11 rounded-xl border-white/10 bg-white/5 text-white hover:bg-white/10 focus-ring"
                                        >
                                            Cancelar
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </CardContent>
                    </Card>

                    {/* Lista de Gastos Recientes */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl text-white">Gastos Recientes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {movimientos.length === 0 ? (
                                <p className="text-white/55 text-center py-8">No hay movimientos registrados</p>
                            ) : (
                                <div className="space-y-3 max-h-80 overflow-y-auto">
                                    {movimientos
                                        .slice()
                                        .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
                                        .map((movimiento) => (
                                            <div key={movimiento.id} className="glass-inset flex items-center justify-between p-3 rounded-xl">
                                                <div className="flex-1">
                                                    <p className="font-medium text-white">{movimiento.descripcion}</p>
                                                    <p className="text-sm text-white/55">
                                                        {formatFechaHora(movimiento.fecha)}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`font-bold ${movimiento.tipo === 'gasto' ? 'text-rose-300' : 'text-emerald-300'}`}>{movimiento.tipo === 'gasto' ? '-' : '+'}${Number(movimiento.monto).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                                    <p className="text-xs text-white/40 capitalize">{movimiento.tipo}</p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

            </div>
        </div>
    );
}

export default function PanelDeControlPage() {
    return (
        <Suspense fallback={<Loader />}>
            <PanelDeControlInner />
        </Suspense>
    );
}