'use client';
import { useState, type ReactNode } from 'react';
import { DollarSign, Users, Car, FileClock, Wrench, CheckCircle2, Plus, FileSpreadsheet, ChevronRight, FileText } from 'lucide-react';
import type { Cliente, Orden, Vehiculo } from '@/lib/types';
import { ESTADOS_COT, ESTADOS_OT_UI, anioMes, estadoCot, estadoOT, estadoOTNormalizado, fecha, price, totales } from '@/lib/formato';

type Tab = 'dashboard' | 'cotizaciones' | 'ordenes' | 'clientes' | 'vehiculos';
type Props = {
  clientes: Cliente[];
  vehiculos: Vehiculo[];
  docs: Orden[];
  hayAceptadas: boolean;
  nuevaCotizacion: () => void;
  nuevaOT: () => void;
  nuevoCliente: () => void;
  nuevoVehiculo: () => void;
  respaldo: () => Promise<void>;
  ir: (t: Tab) => void;
  abrir: (d: Orden) => void;
};

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const BARRA: Record<string, string> = { en_espera: 'bg-amber-500', aceptada: 'bg-emerald-500', rechazada: 'bg-red-500', 'En Diagnóstico': 'bg-sky-500', 'Esperando Repuestos': 'bg-amber-500', 'Listo para Entrega': 'bg-emerald-500' };

function Kpi({ titulo, valor, icono: Icon, detalle, onClick, acento = 'text-brand-500' }: { titulo: string; valor: ReactNode; icono: typeof DollarSign; detalle: string; onClick?: () => void; acento?: string }) {
  return (
    <button type="button" onClick={onClick} className="card group relative overflow-hidden p-4 text-left font-normal transition hover:-translate-y-0.5 hover:border-ink-600 hover:shadow-glow">
      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-brand-600/10 blur-xl transition group-hover:bg-brand-600/25" />
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-metal-400">{titulo}</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-white">{valor}</div>
          <div className="mt-1 text-xs text-metal-500">{detalle}</div>
        </div>
        <div className="rounded-lg bg-ink-800 p-2 ring-1 ring-ink-600"><Icon className={`h-5 w-5 ${acento}`} /></div>
      </div>
    </button>
  );
}

function Card({ titulo, acciones, children, className = '' }: { titulo: string; acciones?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-ink-700 px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-metal-300">{titulo}</h2>
        {acciones}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Barras({ datos }: { datos: { k: string; label: string; n: number }[] }) {
  const total = datos.reduce((s, d) => s + d.n, 0);
  return (
    <ul className="space-y-3">
      {datos.map(d => {
        const pct = total ? Math.round((d.n / total) * 100) : 0;
        return (
          <li key={d.k}>
            <div className="mb-1 flex justify-between text-sm"><span className="text-metal-300">{d.label}</span><span className="tabular-nums text-metal-400">{d.n} · {pct}%</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-ink-800"><div className={`h-full rounded-full transition-all duration-700 ${BARRA[d.k]}`} style={{ width: `${pct}%` }} /></div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Dashboard({ clientes, vehiculos, docs, hayAceptadas, nuevaCotizacion, nuevaOT, nuevoCliente, nuevoVehiculo, respaldo, ir, abrir }: Props) {
  const [bajando, setBajando] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const cotizaciones = docs.filter(d => d.tipo === 'cotizacion');
  const ots = docs.filter(d => d.tipo === 'orden_trabajo');
  const hoy = new Date();
  const mes = anioMes(hoy);
  const aceptadas = cotizaciones.filter(c => c.estado_cotizacion === 'aceptada');
  // Ingresos del mes: cotizaciones aceptadas creadas este mes (con IVA si corresponde).
  const ingresosDe = (m: string) => aceptadas.filter(c => anioMes(c.created_at) === m).reduce((s, c) => s + totales(c.items_orden, c.incluir_iva).total, 0);
  const ingresos = ingresosDe(mes);
  const enEspera = cotizaciones.filter(c => (c.estado_cotizacion || 'en_espera') === 'en_espera').length;
  const enProceso = ots.filter(o => estadoOT(o.estado)[1] === 'En proceso').length;
  const terminadas = ots.filter(o => estadoOT(o.estado)[1] === 'Terminado').length;

  // Últimos 6 meses (día 15 para evitar desfases de zona horaria).
  const meses = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - 5 + i, 15);
    const k = anioMes(d);
    return { k, label: `${MESES[Number(k.slice(5)) - 1]} ${k.slice(2, 4)}`, total: ingresosDe(k), n: cotizaciones.filter(c => anioMes(c.created_at) === k).length };
  });
  const max = Math.max(1, ...meses.map(m => m.total));
  const recientes = docs.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Kpi titulo="Ingresos del mes" valor={price(ingresos)} icono={DollarSign} detalle="Cotizaciones aceptadas este mes" onClick={() => ir('cotizaciones')} acento="text-emerald-400" />
        <Kpi titulo="Cotizaciones en espera" valor={enEspera} icono={FileClock} detalle="Pendientes de respuesta" onClick={() => ir('cotizaciones')} acento="text-amber-400" />
        <Kpi titulo="OT en proceso" valor={enProceso} icono={Wrench} detalle={`${terminadas} terminadas · ${ots.length} en total`} onClick={() => ir('ordenes')} acento="text-sky-400" />
        <Kpi titulo="Clientes" valor={clientes.length} icono={Users} detalle="Total registrados" onClick={() => ir('clientes')} />
        <Kpi titulo="Vehículos" valor={vehiculos.length} icono={Car} detalle="Total registrados" onClick={() => ir('vehiculos')} />
        <Kpi titulo="Cotizaciones aceptadas" valor={aceptadas.length} icono={CheckCircle2} detalle={`De ${cotizaciones.length} cotizaciones`} onClick={() => ir('cotizaciones')} acento="text-emerald-400" />
      </div>

      <Card titulo="Accesos directos">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button onClick={nuevaCotizacion} className="btn-primary"><Plus className="h-4 w-4" /> Crear cotización</button>
          <button onClick={nuevaOT} disabled={!hayAceptadas} className="btn-secondary" title={!hayAceptadas ? 'Necesitas al menos una cotización aceptada' : undefined}><Plus className="h-4 w-4" /> Crear OT</button>
          <button onClick={nuevoCliente} className="btn-secondary"><Plus className="h-4 w-4" /> Nuevo cliente</button>
          <button onClick={nuevoVehiculo} className="btn-secondary"><Plus className="h-4 w-4" /> Nuevo vehículo</button>
        </div>
        {!hayAceptadas && <p className="mt-3 text-sm text-metal-500">Para crear una OT primero debe existir una cotización aceptada.</p>}
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card titulo="Ingresos aceptados (6 meses)" className="lg:col-span-2" acciones={<span className="text-xs text-metal-500">Toca una barra</span>}>
          <div className="flex h-56 items-end gap-2 sm:gap-4">
            {meses.map((m, i) => (
              <button key={m.k} type="button" onClick={() => setSel(sel === i ? null : i)} className="group flex h-full flex-1 flex-col items-center justify-end gap-2 p-0 font-normal">
                <span className={`text-[11px] tabular-nums transition ${sel === i ? 'text-white' : 'text-transparent group-hover:text-metal-300'}`}>{price(m.total)}</span>
                <div className="flex w-full flex-1 items-end">
                  <div className={`w-full origin-bottom animate-grow rounded-t-md bg-gradient-to-t transition ${sel === i ? 'from-brand-600 to-brand-400' : 'from-brand-900 to-brand-600 group-hover:to-brand-500'}`} style={{ height: `${Math.max(2, (m.total / max) * 100)}%`, animationDelay: `${i * 70}ms` }} />
                </div>
                <span className={`text-xs ${m.k === mes ? 'font-bold text-white' : 'text-metal-500'}`}>{m.label}</span>
              </button>
            ))}
          </div>
          {sel !== null && <p className="mt-3 animate-fade rounded-lg bg-ink-850 px-3 py-2 text-sm text-metal-300"><b className="text-white">{meses[sel].label}:</b> {price(meses[sel].total)} en cotizaciones aceptadas · {meses[sel].n} cotizaciones creadas</p>}
        </Card>
        <div className="space-y-6">
          <Card titulo="Cotizaciones por estado"><Barras datos={ESTADOS_COT.map(([k, l]) => ({ k, label: l, n: cotizaciones.filter(c => (c.estado_cotizacion || 'en_espera') === k).length }))} /></Card>
          <Card titulo="OT por estado"><Barras datos={ESTADOS_OT_UI.map(([k, l]) => ({ k, label: l, n: ots.filter(o => estadoOTNormalizado(o.estado) === k).length }))} /></Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card titulo="Actividad reciente" className="lg:col-span-2">
          {recientes.length === 0 ? <p className="py-6 text-center text-sm text-metal-500">Aún no hay cotizaciones ni órdenes.</p> : (
            <ul className="divide-y divide-ink-800">
              {recientes.map(d => {
                const cot = d.tipo === 'cotizacion', [, etiqueta, color] = cot ? estadoCot(d.estado_cotizacion) : estadoOT(d.estado);
                return (
                  <li key={d.id}>
                    <button type="button" onClick={() => abrir(d)} className="group flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left font-normal hover:bg-ink-850">
                      <div className="rounded-lg bg-ink-800 p-2 ring-1 ring-ink-600">{cot ? <FileText className="h-4 w-4 text-brand-500" /> : <Wrench className="h-4 w-4 text-sky-400" />}</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-metal-100">{cot ? 'Cotización' : 'OT'} #{d.numero} · {d.clientes?.nombre_completo || '—'}</p>
                        <p className="truncate text-xs text-metal-500">{d.vehiculos?.patente} {d.vehiculos?.marca} {d.vehiculos?.modelo} · {fecha(d.created_at)}</p>
                      </div>
                      <span className={`chip hidden sm:inline-flex ${color}`}>{etiqueta}</span>
                      <ChevronRight className="h-4 w-4 text-metal-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card titulo="Respaldo de datos">
          <div className="flex h-full flex-col gap-4">
            <p className="text-sm text-metal-400">Archivo Excel con clientes, vehículos, cotizaciones y órdenes de trabajo. Se genera en tu navegador.</p>
            <button disabled={bajando} className="btn-ok" onClick={async () => { setBajando(true); try { await respaldo(); } finally { setBajando(false); } }}>
              <FileSpreadsheet className="h-4 w-4" /> {bajando ? 'Generando…' : 'Descargar respaldo Excel'}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
