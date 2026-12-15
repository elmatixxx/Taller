'use client';
import Link from 'next/link'; import { useState } from 'react'; import { createClient } from '@/lib/supabase/client';
import { UserPlus, Mail, Lock } from 'lucide-react';
export default function Registro() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [cargando, setCargando] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setCargando(true); const { error } = await createClient().auth.signUp({ email, password }); setCargando(false); setMessage(error ? error.message : 'Cuenta creada. Revisa tu correo para confirmar el acceso.'); }
  return <main className="grid min-h-screen place-items-center p-5"><form onSubmit={submit} className="card w-full max-w-md animate-pop space-y-5 p-8">
    <div className="text-center"><div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-ink-600"><img src="/logo.png" alt="Service" className="h-full w-full object-contain" /></div><h1 className="mt-4 text-2xl font-bold metal-text">Crear cuenta</h1></div>
    {message && <p className="rounded-lg border border-ink-600 bg-ink-850 p-3 text-sm text-metal-200">{message}</p>}
    <label className="block"><span className="label">Correo electrónico</span><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-metal-500" /><input required type="email" className="pl-9" placeholder="correo@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} /></div></label>
    <label className="block"><span className="label">Contraseña</span><div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-metal-500" /><input required minLength={6} type="password" className="pl-9" placeholder="Mínimo 6 caracteres" value={password} onChange={e => setPassword(e.target.value)} /></div></label>
    <button disabled={cargando} className="btn-primary w-full"><UserPlus className="h-4 w-4" />{cargando ? 'Creando…' : 'Registrarme'}</button>
    <p className="text-center text-sm"><Link className="text-brand-400 underline hover:text-brand-500" href="/login">Volver al acceso</Link></p>
  </form></main>;
}
