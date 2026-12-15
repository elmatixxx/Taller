'use client';
import Link from 'next/link'; import { useState } from 'react'; import { createClient } from '@/lib/supabase/client'; import { useRouter } from 'next/navigation';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';
export default function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [cargando, setCargando] = useState(false); const router = useRouter();
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(''); setCargando(true); const { error } = await createClient().auth.signInWithPassword({ email, password }); if (error) { setError(error.message); setCargando(false); } else router.push('/dashboard'); }
  return <main className="grid min-h-screen place-items-center p-5"><form onSubmit={submit} className="card w-full max-w-md animate-pop space-y-5 p-8">
    <div className="text-center"><div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-ink-600"><img src="/logo.png" alt="Service" className="h-full w-full object-contain" /></div><p className="mt-4 text-[10px] uppercase tracking-widest text-brand-400">Service · Taller automotriz</p><h1 className="text-2xl font-bold metal-text">Acceso al taller</h1></div>
    {error && <p className="flex items-center gap-2 rounded-lg border border-brand-700/60 bg-brand-900/30 p-3 text-sm text-brand-400"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
    <label className="block"><span className="label">Correo electrónico</span><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-metal-500" /><input required type="email" className="pl-9" placeholder="correo@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} /></div></label>
    <label className="block"><span className="label">Contraseña</span><div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-metal-500" /><input required type="password" className="pl-9" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} /></div></label>
    <button disabled={cargando} className="btn-primary w-full"><LogIn className="h-4 w-4" />{cargando ? 'Ingresando…' : 'Ingresar'}</button>
    <p className="text-center text-sm text-metal-400">¿No tienes cuenta? <Link className="text-brand-400 underline hover:text-brand-500" href="/registro">Regístrate</Link></p>
  </form></main>;
}
