
'use client';
import React, { useEffect, useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Cuenta {
  id: number;
  user_id?: number;
  nombre: string;
  balance: number;
  tipo: string;
  moneda: string;
  balance_disponible: number; 
}

// Loader usando Tailwind para evitar hydration mismatch
const Loader = () => (
  <div className="flex justify-center items-center min-h-screen">
    <div className="w-10 h-10 border-4 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

export default function DashboardPage() {
  const { user, loading, logout } = useUser();
  const router = useRouter();
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [nombre, setNombre] = useState<string>('');
  const [balance, setBalance] = useState<string>('');
  const [tipo, setTipo] = useState<string>('banco');
  const [moneda, setMoneda] = useState<string>('UYU');
  const [errores, setErrores] = useState<{ nombre?: string; balance?: string }>({});
  const [creando, setCreando] = useState<boolean>(false);
  const [cuentaAEditar, setCuentaAEditar] = useState<Cuenta | null>(null);
  const [modalEditarAbierto, setModalEditarAbierto] = useState<boolean>(false);
  const [modalEliminarAbierto, setModalEliminarAbierto] = useState<boolean>(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    variant: 'default',
    title: '',
    description: '',
    type: 'info' // 'success', 'error', 'warning', 'info'
  });
  const [progress, setProgress] = useState(100);
  const [mostrarLoader, setMostrarLoader] = useState(true);

  const showCustomAlert = (title: string, description: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertConfig({
      variant: type === 'error' ? 'destructive' : 'default',
      title,
      description,
      type
    });
    setAlertOpen(true);
  };

  const VerDetalles = (cuentaId: number) => {
    router.push(`/paneldecontrol?id=${cuentaId}`);
  };

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setMostrarLoader(false);
    }, 1000); // 3 segundos
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!alertOpen) return;

    setProgress(100);
    const start = Date.now();
    const duration = 3000; // 3s

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const percent = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(percent);

      if (percent <= 0) {
        setAlertOpen(false);
        clearInterval(interval);
      }
    }, 16);

    return () => clearInterval(interval);
  }, [alertOpen]);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  useEffect(() => {
    const fetchCuentas = async () => {
      try {
        const res = await fetch('/api/cuentas');
        const data = await res.json();
        setCuentas(data);
      } catch (error) {
        console.error('Error cargando cuentas:', error);
      }
    };
    if (user) fetchCuentas();
  }, [user]);

  const handleCrearCuenta = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nuevosErrores: { nombre?: string; balance?: string } = {};
    if (!nombre.trim()) nuevosErrores.nombre = 'El nombre es obligatorio';
    const balanceNumero = balance === '' ? NaN : Number(balance);
    if (Number.isNaN(balanceNumero) || balanceNumero < 0) nuevosErrores.balance = 'El balance debe ser un número mayor o igual a 0';

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    try {
      setCreando(true);
      const res = await fetch('/api/cuentas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nombre.trim(), balance: balanceNumero, tipo, moneda }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data?.errores) setErrores({ nombre: data.errores.nombre, balance: data.errores.balance });
        return;
      }

      setCuentas((prev) => [...prev, data as Cuenta]);
      setNombre('');
      setBalance('');
      setTipo('banco');
      setMoneda('UYU');
      setErrores({});
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error creando cuenta:', error);
    } finally {
      setCreando(false);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    try { await logout(); } 
    catch (error) { console.error('Error en logout:', error); } 
    finally { setLogoutLoading(false); }
  };

  const handleEditar = (id: number) => {
    const cuenta = cuentas.find((c) => c.id === id);
    if (!cuenta) return console.error("Cuenta no encontrada");
    setCuentaAEditar(cuenta);
    setNombre(cuenta.nombre);
    setBalance(cuenta.balance_disponible.toString());
    setTipo(cuenta.tipo);
    setMoneda(cuenta.moneda);
    setModalEditarAbierto(true);
  };

  const handleGuardarCambios = async () => {
    if (!cuentaAEditar) return;
    try {
      const res = await fetch('/dashboard/editarcuenta', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: cuentaAEditar.id,
          nombre,
          balance: parseFloat(balance),
          tipo,
          moneda
        })
      });
      const data = await res.json();
      if (!res.ok) {
        showCustomAlert("Error al actualizar", data.error || `Error HTTP ${res.status}`, "error");
        return;
      }
      setCuentas((prev) => prev.map((c) => (c.id === data.cuenta.id ? data.cuenta : c)));
      setModalEditarAbierto(false);
      setCuentaAEditar(null);
      showCustomAlert("¡Éxito!", "Cuenta actualizada correctamente", "success");
    } catch (error) {
      console.error('Error completo:', error);
      showCustomAlert("Error", `Error actualizando cuenta`, "error");
    }
  };

  const handleBorrar = (cuenta: Cuenta) => {
    setCuentaAEditar(cuenta);
    setModalEliminarAbierto(true);
  };

  const handleConfirmarEliminar = async () => {
    if (!cuentaAEditar) return;
    try {
      const res = await fetch('/dashboard/eliminarcuenta', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cuentaAEditar.id })
      });
      const data = await res.json();
      if (!res.ok) {
        showCustomAlert("Error al eliminar", data.error || `Error HTTP ${res.status}`, "error");
        return;
      }
      setCuentas((prev) => prev.filter((c) => c.id !== cuentaAEditar.id));
      setModalEliminarAbierto(false);
      setCuentaAEditar(null);
      showCustomAlert("¡Éxito!", "Cuenta eliminada correctamente", "success");
    } catch (error) {
      console.error('Error eliminando cuenta:', error);
      showCustomAlert("Error", "Error eliminando cuenta", "error");
    }
  };

  if (loading || !user || mostrarLoader) return <Loader />;

  return (
    <div className="min-h-dvh px-4 sm:px-6 py-8 overflow-x-hidden max-w-full">
      <div className="mx-auto w-full max-w-7xl">
      
      {/* Header con bienvenida arriba a la derecha */}
      <div className="flex items-start justify-between gap-4 mb-8 max-w-full">
        <div className="max-w-[42rem]">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Dashboard
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/60">
            Gestiona tus cuentas, edita detalles y entra al panel de control para ver movimientos.
          </p>
        </div>
        <Card className="w-auto max-w-full">
          <CardHeader className="p-4">
            <CardTitle className="text-2xl max-w-full">
            <i className="fa-solid fa-circle-user"></i> ¡Bienvenido <a className='text-1xl font-bold text-sky-400 [text-shadow:0_0_6px_rgba(14,165,233,0.4),0_0_12px_rgba(14,165,233,0.6),0_0_20px_rgba(14,165,233,0.1),0_0_30px_rgba(14,165,233,0.1)]'>{user.nombre}<span className='text-white mr-3'>!</span></a>
            
            <Sheet> 
          <SheetTrigger><i className="fa fa-bars border-1 rounded p-1.5 cursor-pointer"></i>
          </SheetTrigger>
          <SheetContent side="right" className="w-[350px] sm:w-[400px] max-w-[90vw]">
            <SheetHeader>
              <SheetTitle className='text-2xl'>Menú</SheetTitle>
              <Separator />
              <SheetDescription className='text-1xl'>
                ¡Hola <span className='font-bold'> {user.nombre}</span>! Desde aquí puedes crear una nueva cuenta o cerrar sesión si lo deseas.
              </SheetDescription>
            </SheetHeader>

           

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
  <DialogTrigger> <div className="flex justify-center scroll-m-20 text-lg font-semibold tracking-tight">
                    <div
                     
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                     Crear cuenta
                    </div>
            </div></DialogTrigger>
  <DialogContent className="w-[30vw] max-w-md">
    <DialogHeader>
      <DialogTitle>Crear nueva cuenta</DialogTitle>
      <DialogDescription>Completa los campos para crear una nueva cuenta.</DialogDescription>
    </DialogHeader>
    <form className="flex flex-col gap-6 font-sans" onSubmit={handleCrearCuenta} autoComplete='off'>
      <div>
        <Label htmlFor="nombre">Nombre de la cuenta</Label>
        <Input
          type="text"
          id="nombre"
          placeholder="Ej: Cuenta Sueldo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className={errores.nombre ? 'border-red-600 bg-red-100' : ''}
        />
        {errores.nombre && (
          <span className="text-red-500 text-sm mt-1">{errores.nombre}</span>
        )}
      </div>

      <div>
        <Label htmlFor="balance">Balance inicial</Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          id="balance"
          placeholder="0.00"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
          className={errores.balance ? 'border-red-600 bg-red-100' : ''}
        />
        {errores.balance && (
          <span className="text-red-500 text-sm mt-1">{errores.balance}</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tipo</Label>
          <Select value={tipo} onValueChange={setTipo}>
            <SelectTrigger className='overflow-hidden'>
              <SelectValue className='overflow-hidden' placeholder="Selecciona un tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="banco">Banco</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
              <SelectItem value="ahorro">Ahorro</SelectItem>
              <SelectItem value="credito">Crédito</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Moneda</Label>
          <Select value={moneda} onValueChange={setMoneda}>
            <SelectTrigger className='overflow-hidden'>
              <SelectValue className='overflow-hidden' placeholder="Selecciona una moneda" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="UYU">UYU</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button
        type="submit"
        disabled={creando}
        className="mt-2 bg-black text-white cursor-pointer hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {creando ? 'Creando...' : 'Crear cuenta'}
      </Button>
    </form>
  </DialogContent>
</Dialog>

           

            <AlertDialog>
                    <AlertDialogTrigger asChild><div className="flex justify-center text-lg font-semibold tracking-tight">
                  <button
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">Cerrar sesion
                  </button>

            </div></AlertDialogTrigger>
                    <AlertDialogContent className="w-[30vw] max-w-md">
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Estas completamente seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                        Esta acción cerrará tu sesión y deberás iniciar sesión nuevamente.                       
                         </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className='cursor-pointer'>Cancel</AlertDialogCancel>
                        <AlertDialogAction asChild><button
                                                     onClick={handleLogout}
                                                      disabled={logoutLoading}
                                                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                    {logoutLoading ? 'Cerrando sesión...' : 'Cerrar sesión'}
                  </button></AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
          </AlertDialog>

          </SheetContent>
        </Sheet>
            </CardTitle>
          </CardHeader>
        </Card>

                
      </div>
      
      {/* 🆕 CORREGIDO: Cards centradas en el medio de la página */}
      {cuentas.length > 0 ? (
        <div className="flex justify-center items-stretch gap-6 sm:gap-8 flex-wrap mb-8 min-h-[60vh] scroll-m-20 text-2xl font-semibold tracking-tight max-w-full overflow-x-hidden">
          {cuentas.map((cuenta) => (
            <Card key={cuenta.id} className="relative w-[18rem] max-w-full overflow-hidden">
              <CardHeader className="text-center flex-shrink-0">
                <CardTitle className="font-heading text-3xl text-white" style={{fontWeight:800}}>
                  {cuenta.nombre}
                </CardTitle>
                          <div  
                 
                    className="absolute top-2 right-3 text-2xl text-white/70 cursor-pointer">
                   <DropdownMenu >
  <DropdownMenuTrigger className='cursor-pointer'>︙</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Config</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem className='cursor-pointer' onClick={() => handleEditar(cuenta.id)}>Editar</DropdownMenuItem>
    <DropdownMenuItem className='cursor-pointer' onClick={() => handleBorrar(cuenta)}>Eliminar</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu> 


</div>
                 
              </CardHeader>
              <Separator className='bg-white/10 mb-5 '/>
              <CardContent className="text-center font-heading flex-1 flex flex-col justify-between" >
                <p className="font-medium text-lg font-semibold text-white/60">
                  Dinero: 
                  </p>
                  <p className='-mt-1'>
                  <span className="text-emerald-300 font-bold text-4xl [text-shadow:0_0_18px_rgba(16,185,129,0.18)]">
                  ${Number(cuenta.balance_disponible).toFixed(2)}
                  </span>
                  </p>
               
                <p className="font-medium text-lg font-semibold text-white/60 mt-4">
                  Tipo de cuenta: 
                  </p>
                  <p className='-mt-1'>
                    <span className="text-sky-300 font-bold text-xl"> {cuenta.tipo}</span>
                    </p>
              
                <p className="font-medium text-lg font-semibold text-white/60 mt-4">
                  Moneda: 
                  </p>
                  <p className='-mt-1'>
                  <span className="text-amber-200 font-bold text-xl"> {cuenta.moneda}</span>
                  </p>
              

                <Button
                 onClick={() => VerDetalles(cuenta.id)}
                  className="w-full text-base sm:text-lg text-white bg-white/10 border border-white/10 cursor-pointer hover:bg-white/15 transition-colors mt-6 focus-ring"
                  style={{ fontFamily: 'Geist, sans-serif', fontWeight: 600 }}
                >
                  Ver detalles
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* 🆕 CARD TENUE QUE DEJARA CREAR CUENTA, SI NO TIENE CUENTA CREADA*/

        
        <div className="relative flex justify-center items-center min-h-[60vh] mt-15">
                 

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger>
          <div className='group glass-card flex justify-center items-center w-70 h-100 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors '>
          <svg
              className="absolute top-0 left-0 w-full h-full"
              xmlns="http://www.w3.org/2000/svg"
            >
                <rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                rx="20"  // esquinas redondeadas (igual a rounded-lg)
                ry="20"
                fill="none"
                stroke="rgba(255,255,255,0.35)" // glass border
                strokeWidth="5"
                strokeDasharray="30,14" // aquí defines: 20px línea, 10px espacio
              />
            </svg>
            <div className=' w-70 text-center'>
            <h1 className="text-9xl text-white/60 transform transition-transform duration-200 group-hover:scale-110">
            +

              </h1>
            </div>
          </div>
          </DialogTrigger>

          <DialogContent className="w-[30vw] max-w-md">

          <DialogHeader>
      <DialogTitle>Crea tu cuenta.</DialogTitle>
      <div>
      <form className="flex flex-col gap-6 font-sans" onSubmit={handleCrearCuenta} autoComplete='off'>
      <div>
        <Label htmlFor="nombre">Nombre de la cuenta</Label>
        <Input
          type="text"
          id="nombre"
          placeholder="Ej: Cuenta Sueldo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className={errores.nombre ? 'border-red-600 bg-red-100' : ''}
        />
        {errores.nombre && (
          <span className="text-red-500 text-sm mt-1">{errores.nombre}</span>
        )}
      </div>

      <div>
        <Label htmlFor="balance">Balance inicial</Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          id="balance"
          placeholder="0.00"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
          className={errores.balance ? 'border-red-600 bg-red-100' : ''}
        />
        {errores.balance && (
          <span className="text-red-500 text-sm mt-1">{errores.balance}</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tipo</Label>
          <Select value={tipo} onValueChange={setTipo}>
            <SelectTrigger className='overflow-hidden'>
              <SelectValue className='overflow-hidden' placeholder="Selecciona un tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="banco">Banco</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
              <SelectItem value="ahorro">Ahorro</SelectItem>
              <SelectItem value="credito">Crédito</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Moneda</Label>
          <Select value={moneda} onValueChange={setMoneda}>
            <SelectTrigger className='overflow-hidden'>
              <SelectValue className='overflow-hidden' placeholder="Selecciona una moneda" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="UYU">UYU</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button
        type="submit"
        
        className="mt-2 bg-black text-white cursor-pointer hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {creando ? 'Creando...' : 'Crear cuenta'}
      </Button>
    </form>
      </div>
    </DialogHeader>
          </DialogContent>
          </Dialog>

          
        </div>

        
      )}

<Dialog open={modalEditarAbierto} onOpenChange={setModalEditarAbierto}>
  <DialogContent className="w-[30vw] max-w-md">
    <DialogHeader>
      <DialogTitle>Editar cuenta</DialogTitle>
      <DialogDescription>Modifica los campos de la cuenta seleccionada.</DialogDescription>
    </DialogHeader>
    {cuentaAEditar && (
    <form
      className="flex flex-col gap-6 font-sans"
      onSubmit={(e) => {
        e.preventDefault();
        handleGuardarCambios();
      }}
      autoComplete="off"
    >
      <div>
        <Label htmlFor="nombre">Nombre de la cuenta</Label>
        <Input
          type="text"
          id="nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className={errores.nombre ? "border-red-600 bg-red-100" : ""}
        />
      </div>

      <div>
        <Label htmlFor="balance">Balance inicial</Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          id="balance"
          placeholder="0.00"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
          disabled
          className={errores.balance ? "border-red-600 bg-red-100" : ""}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tipo</Label>
          <Select value={tipo} onValueChange={setTipo}>
            <SelectTrigger className='overflow-hidden'>
              <SelectValue className='overflow-hidden' placeholder="Selecciona un tipo" />
            </SelectTrigger>
            <SelectContent className="overflow-hidden">
              <SelectItem value="banco" className="overflow-hidden whitespace-nowrap text-ellipsis">Banco</SelectItem>
              <SelectItem value="personal" >Personal</SelectItem>
              <SelectItem value="ahorro">Ahorro</SelectItem>
              <SelectItem value="credito">Crédito</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Moneda</Label>
          <Select value={moneda} onValueChange={setMoneda}>
            <SelectTrigger className='overflow-hidden'>
              <SelectValue className='overflow-hidden' placeholder="Selecciona una moneda" />
            </SelectTrigger>
            <SelectContent className="overflow-hidden">
              <SelectItem value="UYU">UYU</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" className="mt-2 bg-black text-white cursor-pointer hover:bg-green-700 ">
        Guardar cambios
      </Button>
    </form>
    )}
  </DialogContent>
</Dialog>

<AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
  <AlertDialogContent
    className="absolute w-[30vw] max-w-md top-20 rounded"
    style={{ overflow: 'hidden' }}
  >
    <AlertDialogHeader>
      <AlertDialogTitle className={
        alertConfig.type === 'error' ? 'text-red-600' : 
        alertConfig.type === 'success' ? 'text-green-600' : 
        alertConfig.type === 'warning' ? 'text-yellow-600' : 
        'text-blue-600'
      }>
        {alertConfig.type === 'error' && '❌'} 
        {alertConfig.type === 'success' && '✅'} 
        {alertConfig.type === 'warning' && '⚠️'} 
        {alertConfig.type === 'info' && 'ℹ️'} 
        {' ' + alertConfig.title}
      </AlertDialogTitle>
      <AlertDialogDescription>
        {alertConfig.description}
      </AlertDialogDescription>
    </AlertDialogHeader>

    {/* Border-bottom animado */}
    <div
      className="absolute bottom-0 left-0 h-[4px]"
      style={{
        width: `${progress}%`,
        backgroundColor: alertConfig.type === 'error' ? '#DC2626' :
          alertConfig.type === 'success' ? '#16A34A' :
          alertConfig.type === 'warning' ? '#F59E0B' :
          '#3B82F6',
        transition: 'width 0.1s linear'
      }}
    />

    <AlertDialogFooter>
      <AlertDialogAction onClick={() => setAlertOpen(false)}>
        Entendido
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>




<AlertDialog open={modalEliminarAbierto} onOpenChange={setModalEliminarAbierto}>
                  
                    <AlertDialogContent className="w-[30vw] max-w-md">
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Estas completamente seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                        Esta acción eliminara la cuenta seleccionada y no habra vuelta atras.                       
                         </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className='cursor-pointer' onClick={() => setModalEliminarAbierto(false)}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction asChild><button
                                                     onClick={() => handleConfirmarEliminar()}
                                                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                  Eliminar
                  </button></AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
          </AlertDialog>
      </div>
    </div>
  );
}
