'use client';
import React, { useEffect } from 'react';
import LoginForm from '@/components/login-form';
import { useUser } from '@/contexts/UserContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { user } = useUser();
  const router = useRouter();


  // Redirige automáticamente si ya está logueado
  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  return <LoginForm />;
}
