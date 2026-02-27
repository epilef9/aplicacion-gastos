'use client';

import React, { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { useUser } from '@/contexts/UserContext';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const { login } = useUser();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [validaciones, setValidaciones] = useState({
    email: null,
    password: null,
  });


  const handleSubmit = async (e) => {
    e.preventDefault();

    const validacionesError = {
      email: !email,
      password: !password,
    };

    setValidaciones(validacionesError);

    if (validacionesError.email || validacionesError.password) return;

    try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, contrasena: password }),
        });

          const data = await res.json();

          if (!res.ok) {
            alert(data.error || 'Error en login');
            return;
          }

      // Guardar sesión en el contexto y cookies
      login(email, password);

      // Redirigir al dashboard
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  return (

    <div className="relative flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card hidden lg:flex flex-col justify-between p-10">
            <div>
              <div className="inline-flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-sky-400/40 to-violet-400/30 ring-1 ring-white/10" />
                <div>
                  <p className="text-sm text-white/70">Bienvenido a</p>
                  <h1 className="text-2xl font-extrabold tracking-tight text-gradient-brand">
                    Custom Finance
                  </h1>
                </div>
              </div>

              <p className="mt-6 text-pretty text-sm leading-relaxed text-white/70">
                Controla tus cuentas, ingresos y gastos con una interfaz moderna, clara y rápida.
              </p>

              <div className="mt-8 grid gap-3 text-sm text-white/80">
                <div className="glass-inset rounded-xl p-3">
                  <span className="font-semibold text-white">Panel central</span> para ver balances y movimientos.
                </div>
                <div className="glass-inset rounded-xl p-3">
                  <span className="font-semibold text-white">Experiencia “vidrio”</span> con blur y profundidad.
                </div>
                <div className="glass-inset rounded-xl p-3">
                  <span className="font-semibold text-white">Acciones rápidas</span> para crear y gestionar cuentas.
                </div>
              </div>
            </div>

            <p className="mt-10 text-xs text-white/50">
              Seguridad: tu sesión se gestiona desde el servidor y el contexto de usuario.
            </p>
          </div>

          <div className="glass-card p-7 sm:p-9">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white">Iniciar sesión</h2>
              <p className="mt-2 text-sm text-white/60">Accede a tu panel para gestionar tus finanzas.</p>
            </div>

            <form className="mt-8 flex flex-col gap-6" onSubmit={handleSubmit} autoComplete="off">
              <div className="relative">
                <Label htmlFor="email" className="text-white/80">Correo</Label>
                <span className="pointer-events-none absolute inset-y-0 top-7 left-0 flex items-center pl-3 text-white/40">
                  <i className="fa-solid fa-user" />
                </span>
                <Input
                  type="email"
                  id="email"
                  placeholder="nombre@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`h-11 pl-10 text-base text-white placeholder:text-white/40 ${
                    validaciones.email === null
                      ? 'border-white/10'
                      : validaciones.email
                        ? 'border-red-500/60 bg-red-500/10'
                        : 'border-emerald-500/60 bg-emerald-500/10'
                  }`}
                />
                {validaciones.email && (
                  <span className="mt-2 block text-sm text-red-400">*El correo es obligatorio.</span>
                )}
              </div>

              <div className="relative">
                <Label htmlFor="password" className="text-white/80">Contraseña</Label>
                <span className="pointer-events-none absolute inset-y-0 top-7 left-0 flex items-center pl-3 text-white/40">
                  <i className="fa-solid fa-lock" />
                </span>
                <Input
                  type="password"
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`h-11 pl-10 text-base text-white placeholder:text-white/40 ${
                    validaciones.password === null
                      ? 'border-white/10'
                      : validaciones.password
                        ? 'border-red-500/60 bg-red-500/10'
                        : 'border-emerald-500/60 bg-emerald-500/10'
                  }`}
                />
                {validaciones.password && (
                  <span className="mt-2 block text-sm text-red-400">*La contraseña es obligatoria.</span>
                )}
              </div>

              <Button
                type="submit"
                className="h-11 w-full rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 text-white font-semibold shadow-[0_12px_30px_rgba(56,189,248,0.18)] hover:from-sky-400 hover:to-violet-400 focus-ring"
              >
                Entrar
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
