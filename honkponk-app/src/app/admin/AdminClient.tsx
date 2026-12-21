'use client'

import { useState, useMemo, useEffect, useRef, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { PLANS, type Plan } from '@/lib/plans'
import type { AdminStats, DayPoint, Ranked, CoinPurchaseRow, ApiUsage } from './page'
import type { MpSummary, MpPayment } from '@/lib/mercadopago'

// Centavos importam aqui: com planos de 19,90 e 59,90 o total quase nunca é redondo,
// e arredondar escondia a diferença (ex: R$418,30 aparecia como R$418).
const BRL = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 })

const num = (n: number | null | undefined) => (n === null || n === undefined ? '—' : n.toLocaleString('pt-BR'))

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' })

const PINK = '#e879a0'
const PINK_LIGHT = '#f8b6c8'
const MAGENTA = '#c2185b'
const GREEN = '#4ade80'
const FY_RED = '#ff6b73'

const PLAN_COLOR: Record<Plan, string> = {
  free: '#6b7280',
  freelancer: PINK_LIGHT,
  agency: PINK,
  enterprise: MAGENTA,
}

const PERIODS = [
  { key: 7, label: '7 dias' },
  { key: 30, label: '30 dias' },
  { key: 90, label: '90 dias' },
] as const
type PeriodKey = (typeof PERIODS)[number]['key']

const fmtDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
const MONTH_LABEL = (m: string) =>
  new Date(m + '-01T12:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
const MONTH_LONG = (m: string) =>
  (x => x.charAt(0).toUpperCase() + x.slice(1))(new Date(m + '-01T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }))

const ease = (t: number) => 1 - Math.pow(1 - t, 4)

/* ── número que sobe até o valor ── */
function useCountUp(target: number, ms = 1100) {
  const [v, setV] = useState(0)
  const prev = useRef(0)
  useEffect(() => {
    const from = prev.current
    prev.current = target
    if (from === target) { setV(target); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      setV(Math.round(from + (target - from) * ease(p)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

/* ── tamanho real do elemento, pro gráfico desenhar sem esticar ── */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(el)
    const r = el.getBoundingClientRect()
    setSize({ w: Math.round(r.width), h: Math.round(r.height) })
    return () => ro.disconnect()
  }, [])
  return [ref, size.w, size.h] as const
}

/* ── série que muda de forma suavemente quando o período troca ── */
function useTweenedSeries(values: number[], ms = 650) {
  const [shown, setShown] = useState(values)
  const from = useRef(values)
  const cur = useRef(values)
  useEffect(() => {
    const start = cur.current
    // reamostra a série antiga no tamanho da nova, pra morfar ponto a ponto
    const resampled = values.map((_, i) => {
      if (start.length === 0) return 0
      const x = values.length > 1 ? (i / (values.length - 1)) * (start.length - 1) : 0
      const a = Math.floor(x), b = Math.min(start.length - 1, a + 1), f = x - a
      return start[a] * (1 - f) + start[b] * f
    })
    from.current = resampled
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = ease(Math.min(1, (t - t0) / ms))
      const next = values.map((v, i) => resampled[i] + (v - resampled[i]) * p)
      cur.current = next
      setShown(next)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.join(',')])
  return shown
}

/* curva monotônica: passa por todos os pontos sem inventar picos entre eles */
function monotonePath(pts: [number, number][]) {
  const n = pts.length
  if (n === 0) return ''
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`
  const dx: number[] = [], m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0])
    m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1))
  }
  const t: number[] = [m[0]]
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2)
  t.push(m[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i] }
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + t[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`
  }
  return d
}

/* ────────── configuração ────────── */
function Setup({ kind }: { kind: 'no-admin-emails' | 'no-service-key' }) {
  const isEmails = kind === 'no-admin-emails'
  return (
    <main className="min-h-screen bg-[#0f0f1a] text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl p-8">
        <div className="text-3xl mb-3">🔒</div>
        <h1 className="text-xl font-bold mb-3">Falta um passo pra liberar o painel</h1>
        <p className="text-white/60 text-sm mb-5">
          {isEmails
            ? 'A variável ADMIN_EMAILS ainda não foi configurada. Enquanto ela estiver vazia, ninguém acessa o painel — inclusive você.'
            : 'A variável SUPABASE_SERVICE_ROLE_KEY não está disponível no servidor. Ela é necessária para ler os dados de todos os usuários.'}
        </p>
        <div className="rounded-2xl bg-black/40 border border-white/10 p-4 text-sm">
          <div className="text-white/40 text-xs uppercase tracking-wider mb-2">Como resolver</div>
          <ol className="space-y-2 text-white/80 list-decimal list-inside">
            <li>Abra o projeto na Vercel</li>
            <li>Settings → Environment Variables</li>
            <li>
              Adicione{' '}
              <code className="px-1.5 py-0.5 rounded bg-white/10 text-[#f8b6c8]">
                {isEmails ? 'ADMIN_EMAILS' : 'SUPABASE_SERVICE_ROLE_KEY'}
              </code>
            </li>
            <li>{isEmails ? 'Valor: seu e-mail de login (vários separados por vírgula)' : 'Valor: a service_role key do Supabase'}</li>
            <li>Redeploy do projeto</li>
          </ol>
        </div>
        <Link href="/dashboard" className="mt-6 inline-block text-sm text-[#e879a0] hover:underline">
          ← Voltar ao dashboard
        </Link>
      </div>
    </main>
  )
}

/* ────────── blocos ────────── */
function Panel({ children, className = '', delay = 0, style }: { children: React.ReactNode; className?: string; delay?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div
      ref={ref}
      onPointerMove={move}
      className={`hk-panel ${className}`}
      style={{ animation: `hkUp .8s cubic-bezier(.16,1,.3,1) ${delay}ms both`, ...style }}
    >
      {children}
    </div>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,.42)' }}>{children}</div>
}

function Stat({
  label, value, hint, accent, delay = 0, money,
}: { label: string; value: number | null; hint?: string; accent?: string; delay?: number; money?: boolean }) {
  const animated = useCountUp(value ?? 0)
  const shown = value === null ? '—' : money ? BRL(animated) : animated.toLocaleString('pt-BR')
  return (
    <Panel delay={delay} style={{ padding: '22px 22px 20px' }}>
      <Eyebrow>{label}</Eyebrow>
      <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-.04em', marginTop: 10, color: accent || '#fff' }} className="tabular-nums">
        {shown}
      </div>
      {hint && <div style={{ fontSize: 12, color: 'rgba(255,255,255,.42)', marginTop: 6 }}>{hint}</div>}
    </Panel>
  )
}

/* ── gráfico de área: curva suave, morfa ao trocar período, cursor acompanha o dedo ── */
function AreaChart({ data, color, id, height }: { data: DayPoint[]; color: string; id: string; height?: number }) {
  const [wrap, w, boxH] = useSize<HTMLDivElement>()
  const values = useTweenedSeries(data.map(d => d.count))
  const [hx, setHx] = useState<number | null>(null)
  const padX = 6, padTop = 18, padBot = 8
  const h = height ?? Math.max(110, boxH - 24)
  const max = Math.max(1, ...data.map(d => d.count)) * 1.12
  const n = values.length
  const step = n > 1 ? (w - padX * 2) / (n - 1) : 0
  const y = (v: number) => padTop + (1 - v / max) * (h - padTop - padBot)
  const pts = values.map((v, i) => [padX + i * step, y(v)] as [number, number])
  const line = w > 0 ? monotonePath(pts) : ''
  const area = line && n > 1 ? `${line} L${pts[n - 1][0]},${h} L${pts[0][0]},${h} Z` : ''
  const total = data.reduce((s, d) => s + d.count, 0)

  const idx = hx === null || step === 0 ? null : Math.max(0, Math.min(n - 1, Math.round((hx - padX) / step)))
  const active = idx !== null ? data[idx] : null
  // y contínuo entre os dois pontos vizinhos: o marcador desliza em vez de pular
  const fy = (() => {
    if (hx === null || n < 2) return null
    const f = Math.max(0, Math.min(n - 1, (hx - padX) / (step || 1)))
    const a = Math.floor(f), b = Math.min(n - 1, a + 1)
    return y(values[a] + (values[b] - values[a]) * (f - a))
  })()
  const cx = hx === null ? null : Math.max(padX, Math.min(w - padX, hx))

  const pick = (clientX: number, el: HTMLElement) => setHx(clientX - el.getBoundingClientRect().left)

  return (
    <div
      ref={wrap}
      className="relative select-none"
      style={{ height: height ? height + 24 : '100%', minHeight: height ? undefined : 140, flex: height ? undefined : 1, touchAction: 'pan-y', cursor: 'crosshair' }}
      onPointerMove={e => pick(e.clientX, e.currentTarget)}
      onPointerDown={e => pick(e.clientX, e.currentTarget)}
      onPointerLeave={() => setHx(null)}
    >
      {w > 0 && (
        <svg width={w} height={h} style={{ display: 'block', overflow: 'visible' }}>
          <defs>
            <linearGradient id={`a-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity=".38" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
            <filter id={`f-${id}`} x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="6" /></filter>
          </defs>
          {[0.25, 0.5, 0.75].map(f => (
            <line key={f} x1={0} x2={w} y1={padTop + f * (h - padTop - padBot)} y2={padTop + f * (h - padTop - padBot)} stroke="rgba(255,255,255,.05)" strokeDasharray="2 6" />
          ))}
          {total > 0 && area && <path d={area} fill={`url(#a-${id})`} />}
          <path d={line} fill="none" stroke={color} strokeWidth={8} opacity={0.4} filter={`url(#f-${id})`} />
          <path d={line} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          {cx !== null && fy !== null && (
            <g>
              <line x1={cx} x2={cx} y1={padTop - 6} y2={h} stroke="rgba(255,255,255,.22)" strokeDasharray="3 4" />
              <circle cx={cx} cy={fy} r={12} fill={color} opacity={0.18} />
              <circle cx={cx} cy={fy} r={5.5} fill="#fff" stroke={color} strokeWidth={3} />
            </g>
          )}
          {cx === null && n > 0 && (
            <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={4.5} fill={color} className="hk-pulse" />
          )}
        </svg>
      )}
      {active && cx !== null && fy !== null && (
        <div
          className="hk-tip"
          style={{ left: Math.max(56, Math.min(w - 56, cx)), top: fy - 14 }}
        >
          <b style={{ color }}>{active.count.toLocaleString('pt-BR')}</b>
          <span>{fmtDay(active.date)}</span>
        </div>
      )}
      <div className="flex justify-between" style={{ fontSize: 10.5, color: 'rgba(255,255,255,.32)', marginTop: 6 }}>
        <span>{data[0] ? fmtDay(data[0].date) : ''}</span>
        <span>{data[Math.floor(data.length / 2)] ? fmtDay(data[Math.floor(data.length / 2)].date) : ''}</span>
        <span>hoje</span>
      </div>
    </div>
  )
}

/* ── barras por mês do total recebido (Honk + For You empilhados) ── */
function MonthBars({ months, H = 170 }: { months: { month: string; honk: number; fy: number; count: number }[]; H?: number }) {
  const [sel, setSel] = useState<number | null>(null)
  const [grown, setGrown] = useState(false)
  useEffect(() => { const t = setTimeout(() => setGrown(true), 250); return () => clearTimeout(t) }, [])
  const max = Math.max(1, ...months.map(m => m.honk + m.fy))
  const last = months.length - 1
  const focus = sel ?? last
  return (
    <div style={{ marginTop: 'auto', paddingTop: 18 }}>
      <div className="flex items-end" style={{ gap: 'clamp(6px,1.4vw,14px)', height: H + 46 }}>
        {months.map((m, i) => {
          const tot = m.honk + m.fy
          const on = i === focus
          const hTot = grown ? Math.max(6, (tot / max) * H) : 6
          const fyH = tot > 0 ? (m.fy / tot) * hTot : 0
          return (
            <button
              key={m.month}
              onPointerEnter={() => setSel(i)}
              onPointerLeave={() => setSel(null)}
              onClick={() => setSel(i)}
              className="flex-1 flex flex-col items-center justify-end"
              style={{ height: '100%', minWidth: 0, background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
            >
              <div
                className="tabular-nums"
                style={{
                  fontSize: 11.5, fontWeight: 600, padding: '5px 9px', borderRadius: 99, marginBottom: 8, whiteSpace: 'nowrap',
                  background: on ? `linear-gradient(120deg, ${PINK}, ${MAGENTA})` : 'transparent',
                  color: on ? '#fff' : 'rgba(255,255,255,.45)',
                  boxShadow: on ? '0 8px 22px rgba(232,121,160,.4)' : 'none',
                  transform: on ? 'translateY(0)' : 'translateY(4px)',
                  opacity: on ? 1 : 0.85,
                  transition: 'all .35s cubic-bezier(.16,1,.3,1)',
                }}
              >
                {on ? BRL(tot) : `R$${Math.round(tot / 100)}`}
              </div>
              <div
                style={{
                  width: '100%', height: hTot, borderRadius: 14, position: 'relative', overflow: 'hidden',
                  background: on
                    ? `linear-gradient(180deg, ${PINK_LIGHT}, ${PINK} 45%, ${MAGENTA})`
                    : 'linear-gradient(180deg, rgba(232,121,160,.32), rgba(232,121,160,.08))',
                  boxShadow: on ? '0 0 34px rgba(232,121,160,.45), inset 0 1px 0 rgba(255,255,255,.5)' : 'inset 0 1px 0 rgba(255,255,255,.12)',
                  transition: `height 1s cubic-bezier(.16,1,.3,1) ${i * 60}ms, background .35s, box-shadow .35s`,
                }}
              >
                {fyH > 0 && (
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: fyH, background: on ? 'rgba(229,36,47,.85)' : 'rgba(229,36,47,.35)', transition: 'height 1s cubic-bezier(.16,1,.3,1), background .35s' }} />
                )}
              </div>
              <div style={{ fontSize: 11.5, marginTop: 9, color: on ? '#fff' : 'rgba(255,255,255,.4)', fontWeight: on ? 600 : 500, textTransform: 'capitalize', transition: 'color .3s' }}>
                {MONTH_LABEL(m.month)}
              </div>
            </button>
          )
        })}
      </div>
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,.45)', marginTop: 12, minHeight: 18 }}>
        {months[focus] && (
          <>
            <span style={{ color: '#fff', fontWeight: 600 }}>{MONTH_LONG(months[focus].month)}</span>
            {' · '}{months[focus].count} pagamento{months[focus].count === 1 ? '' : 's'}
            {' · '}<span style={{ color: PINK_LIGHT }}>Honk {BRL(months[focus].honk)}</span>
            {months[focus].fy > 0 && <>{' · '}<span style={{ color: FY_RED }}>For You {BRL(months[focus].fy)}</span></>}
          </>
        )}
      </div>
    </div>
  )
}

/* ── total recebido: o maior bloco do painel ── */
function TotalReceivedHero({ mp, barH = 170 }: { mp: MpSummary | null; barH?: number }) {
  const totalCents = mp ? mp.netCents + (mp.retro?.netCents || 0) : 0
  const animated = useCountUp(totalCents, 1600)

  const months = useMemo(() => {
    if (!mp) return []
    const map = new Map<string, { month: string; honk: number; fy: number; count: number }>()
    for (const m of mp.byMonth) map.set(m.month, { month: m.month, honk: m.netCents, fy: 0, count: m.count })
    for (const p of mp.retro?.list || []) {
      const k = p.approvedAt.slice(0, 7)
      const cur = map.get(k) || { month: k, honk: 0, fy: 0, count: 0 }
      cur.fy += p.netCents
      cur.count += 1
      map.set(k, cur)
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month)).slice(-8)
  }, [mp])

  if (!mp) {
    return (
      <Panel delay={0} style={{ padding: 32 }}>
        <Eyebrow>Total recebido</Eyebrow>
        <div className="text-sm text-white/40 mt-3">
          Não consegui falar com o Mercado Pago. Confira se a variável{' '}
          <code className="text-xs px-1 py-0.5 rounded bg-white/10">MP_ACCESS_TOKEN</code> está configurada na Vercel.
        </div>
      </Panel>
    )
  }

  const since = mp.firstApprovedAt
    ? new Date(mp.firstApprovedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
    : null
  const [intPart, decPart] = BRL(animated).replace('R$', '').trim().split(',')
  const lastTwo = months.slice(-2)
  const growth = lastTwo.length === 2 && lastTwo[0].honk + lastTwo[0].fy > 0
    ? (((lastTwo[1].honk + lastTwo[1].fy) - (lastTwo[0].honk + lastTwo[0].fy)) / (lastTwo[0].honk + lastTwo[0].fy)) * 100
    : null

  return (
    <Panel delay={0} className="hk-hero hk-fill" style={{ padding: 'clamp(22px,2.8vw,34px)' }}>
      <div className="hk-herogrid">
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Eyebrow>Total recebido · Honk + For You</Eyebrow>
          <div className="tabular-nums" style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14, lineHeight: 0.9 }}>
            <span style={{ fontSize: 'clamp(26px,3.4vw,40px)', fontWeight: 600, color: 'rgba(255,255,255,.45)' }}>R$</span>
            <span style={{ fontSize: 'clamp(56px,6.4vw,100px)', fontWeight: 600, letterSpacing: '-.035em', color: GREEN, textShadow: '0 0 40px rgba(74,222,128,.25)' }}>{intPart}<span style={{ fontSize: '.42em', fontWeight: 600, letterSpacing: '-.03em', color: 'rgba(74,222,128,.6)' }}>,{decPart}</span></span>
          </div>
          <div className="flex flex-wrap items-center gap-2" style={{ marginTop: 18 }}>
            {growth !== null && (
              <span className="tabular-nums" style={{ fontSize: 12.5, fontWeight: 600, color: growth >= 0 ? GREEN : '#fb923c', background: growth >= 0 ? 'rgba(74,222,128,.1)' : 'rgba(251,146,60,.1)', padding: '6px 11px', borderRadius: 99 }}>
                {growth >= 0 ? '▲' : '▼'} {Math.abs(growth).toFixed(0)}% vs mês anterior
              </span>
            )}
            <span className="hk-chip" style={{ background: 'rgba(232,121,160,.13)', color: PINK_LIGHT, borderColor: 'rgba(232,121,160,.32)' }}>
              <img src="/icone-honk.png" alt="" width={18} height={18} />Honk {BRL(mp.netCents)}
            </span>
            <span className="hk-chip" style={{ background: 'rgba(229,36,47,.14)', color: FY_RED, borderColor: 'rgba(229,36,47,.38)' }}>
              <img src="/icone-foryou.png" alt="" width={18} height={18} />For You {BRL(mp.retro?.netCents || 0)}
            </span>
          </div>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.42)', marginTop: 12 }}>
            líquido · {mp.count + (mp.retro?.count || 0)} pagamentos{since && ` desde ${since}`}
          </div>
          {mp.ignoredCount > 0 && (
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.3)', marginTop: 4 }}>
              {mp.ignoredCount} pagamento{mp.ignoredCount === 1 ? '' : 's'} da conta fora do Honk Ponk não {mp.ignoredCount === 1 ? 'entrou' : 'entraram'} nesse total
            </div>
          )}
          <div className="tabular-nums" style={{ display: 'flex', gap: 18, fontSize: 12.5, color: 'rgba(255,255,255,.42)', marginTop: 'auto', paddingTop: 14 }}>
            <div>bruto <span style={{ color: 'rgba(255,255,255,.8)', fontWeight: 600 }}>{BRL(mp.grossCents + (mp.retro?.grossCents || 0))}</span></div>
            <div>taxas <span style={{ color: '#fb923c', fontWeight: 600 }}>-{BRL(mp.feeCents)}</span></div>
          </div>
          {mp.truncated && (
            <div style={{ fontSize: 12, color: '#fbbf24', marginTop: 8 }}>Histórico grande demais pra paginação da API — esse total é parcial.</div>
          )}
        </div>
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {months.length > 0 && <MonthBars months={months} H={barH} />}
        </div>
      </div>
    </Panel>
  )
}

/* ── consumo real da API do Google ── */
function ApiUsageCard({ usage }: { usage: ApiUsage | null }) {
  if (!usage) {
    return (
      <Panel delay={200} style={{ padding: 24 }}>
        <Eyebrow>Consumo do Google</Eyebrow>
        <div className="text-sm text-white/40 mt-2">
          Tabela <code className="text-xs px-1 py-0.5 rounded bg-white/10">api_calls</code> ainda não existe.
          Rode <code className="text-xs px-1 py-0.5 rounded bg-white/10">api_calls.sql</code> no Supabase.
        </div>
      </Panel>
    )
  }
  const pctFree = Math.min(100, (usage.projectedTotal / usage.freeTierReference) * 100)
  const tone = pctFree >= 100 ? '#fb923c' : pctFree > 70 ? '#fbbf24' : GREEN
  const delta = usage.previousMonthTotal > 0 ? ((usage.total - usage.previousMonthTotal) / usage.previousMonthTotal) * 100 : null
  const R = 64, C = Math.PI * R
  return (
    <Panel delay={200} style={{ padding: 26 }}>
      <Eyebrow>Chamadas ao Google — este mês</Eyebrow>
      <div className="flex items-center justify-between flex-wrap gap-4" style={{ marginTop: 8 }}>
        <div>
          <div className="tabular-nums" style={{ fontSize: 40, fontWeight: 600, letterSpacing: '-.035em', color: tone }}>{usage.total.toLocaleString('pt-BR')}</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,.42)', marginTop: 4 }}>
            {usage.places.toLocaleString('pt-BR')} busca · {usage.geocode.toLocaleString('pt-BR')} geocoding · {usage.daysElapsed} dia{usage.daysElapsed === 1 ? '' : 's'}
            {delta !== null && <span style={{ color: delta > 0 ? '#fbbf24' : GREEN }}> · {delta > 0 ? '+' : ''}{delta.toFixed(0)}% vs mês passado</span>}
          </div>
        </div>
        <div style={{ position: 'relative', width: 160, height: 92 }}>
          <svg width="160" height="92" viewBox="0 0 160 92" style={{ overflow: 'visible' }}>
            <path d="M16 84 A64 64 0 0 1 144 84" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="11" strokeLinecap="round" />
            <path d="M16 84 A64 64 0 0 1 144 84" fill="none" stroke={tone} strokeWidth="11" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pctFree / 100)} style={{ transition: 'stroke-dashoffset 1.6s cubic-bezier(.16,1,.3,1)', filter: `drop-shadow(0 0 8px ${tone})` }} />
          </svg>
          <div className="tabular-nums" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 600 }}>{usage.projectedTotal.toLocaleString('pt-BR')}</div>
            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.4)' }}>projeção · teto ~{usage.freeTierReference.toLocaleString('pt-BR')}</div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,.06)', fontSize: 11.5, color: 'rgba(255,255,255,.34)', lineHeight: 1.6 }}>
        Contagem das chamadas que realmente saíram pro Google — busca respondida pelo cache não entra, porque não é cobrada.
        Enquanto o mês couber na cota gratuita, o custo é zero. O teto de {usage.freeTierReference.toLocaleString('pt-BR')} é referência a confirmar no relatório por SKU.
      </div>
    </Panel>
  )
}

/* ── últimas compras de Honk Coin ── */
function CoinPurchasesCard({ purchases }: { purchases: CoinPurchaseRow[] | null }) {
  return (
    <Panel delay={420} style={{ padding: 24 }}>
      <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-.02em', marginBottom: 14 }}>Últimas compras de Honk Coins</div>
      {purchases === null && (
        <div className="text-sm text-white/40">
          Tabela <code className="text-xs px-1 py-0.5 rounded bg-white/10">coin_purchases</code> ainda não existe.
        </div>
      )}
      {purchases !== null && purchases.length === 0 && <div className="text-sm text-white/40">Nenhuma compra registrada ainda.</div>}
      {purchases !== null && purchases.length > 0 && (
        <div className="space-y-1">
          {purchases.map((p, i) => (
            <div key={i} className="hk-row">
              <div className="min-w-0 flex-1">
                <div className="truncate" style={{ fontSize: 14, fontWeight: 600 }}>{p.email || 'e-mail não registrado'}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)' }}>
                  {new Date(p.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div className="text-right shrink-0 pl-3 tabular-nums">
                <div style={{ fontWeight: 600, fontSize: 14 }}>{p.coins} coins</div>
                {p.amount_cents !== null && <div style={{ fontSize: 12, color: GREEN }}>{BRL(p.amount_cents)}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

/* ── histórico de transações, Honk e For You ── */
const PAYMENTS_PREVIEW = 12
type Source = 'todos' | 'honk' | 'fy'

function TxRow({ p, fy, i }: { p: MpPayment; fy: boolean; i: number }) {
  const when = new Date(p.approvedAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
  return (
    <div className="hk-tx" style={{ animation: `hkUp .55s cubic-bezier(.16,1,.3,1) ${Math.min(i, 14) * 35}ms both` }}>
      <div
        className="shrink-0"
        style={{
          width: 46, height: 46, borderRadius: 15, display: 'grid', placeItems: 'center',
          background: fy ? 'linear-gradient(150deg, rgba(229,36,47,.28), rgba(229,36,47,.08))' : 'linear-gradient(150deg, rgba(232,121,160,.26), rgba(194,24,91,.08))',
          boxShadow: fy ? 'inset 0 0 0 1px rgba(229,36,47,.35)' : 'inset 0 0 0 1px rgba(232,121,160,.3)',
        }}
      >
        <img src={fy ? '/icone-foryou.png' : '/icone-honk.png'} alt={fy ? 'For You' : 'Honk Ponk'} width={28} height={28} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate" style={{ fontSize: 14.5, fontWeight: 600 }}>{p.email || 'e-mail não informado'}</div>
        <div className="truncate" style={{ fontSize: 12, color: 'rgba(255,255,255,.42)', marginTop: 2 }}>
          {when} · {fy ? 'For You — presente digital' : (p.description || 'Honk Ponk')}
        </div>
      </div>
      <div className="text-right shrink-0 pl-2 tabular-nums">
        <div style={{ fontWeight: 600, fontSize: 15, color: fy ? FY_RED : GREEN }}>+{BRL(p.netCents)}</div>
        {p.feeCents > 0 && <div style={{ fontSize: 11, color: 'rgba(255,255,255,.3)' }}>bruto {BRL(p.grossCents)}</div>}
      </div>
    </div>
  )
}

function TransactionsCard({ mp, mode = 'full', onSeeAll, delay = 120 }: { mp: MpSummary | null; mode?: 'full' | 'compact'; onSeeAll?: () => void; delay?: number }) {
  const [src, setSrc] = useState<Source>('todos')
  const all = useMemo(() => {
    if (!mp) return [] as { p: MpPayment; fy: boolean }[]
    return [
      ...mp.list.map(p => ({ p, fy: false })),
      ...(mp.retro?.list || []).map(p => ({ p, fy: true })),
    ].sort((x, y) => y.p.approvedAt.localeCompare(x.p.approvedAt))
  }, [mp])
  if (!mp) return null
  const compact = mode === 'compact'
  const filtered = all.filter(t => src === 'todos' || (src === 'fy' ? t.fy : !t.fy))
  const shown = compact ? all.slice(0, PAYMENTS_PREVIEW) : filtered
  const counts = { todos: all.length, honk: all.filter(t => !t.fy).length, fy: all.filter(t => t.fy).length }

  return (
    <Panel delay={delay} className="hk-fill" style={{ padding: compact ? '22px 18px 16px' : 'clamp(20px,2.6vw,28px)' }}>
      <div className="flex flex-wrap items-center justify-between gap-3" style={{ marginBottom: 14, padding: compact ? '0 4px' : 0 }}>
        <div>
          <div style={{ fontSize: compact ? 17 : 19, fontWeight: 600, letterSpacing: '-.025em' }}>{compact ? 'Transações recentes' : 'Histórico de transações'}</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', marginTop: 3 }} className="tabular-nums">{all.length} pagamentos aprovados</div>
        </div>
        {compact ? (
          <button onClick={onSeeAll} style={{ background: 'none', border: 0, color: PINK_LIGHT, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Ver todas →</button>
        ) : (
          <div className="hk-seg">
            {([['todos', 'Todos'], ['honk', 'Honk'], ['fy', 'For You']] as const).map(([k, l]) => (
              <button key={k} onClick={() => setSrc(k)} className={src === k ? 'on' : ''}>
                {l} <span style={{ opacity: 0.55 }}>{counts[k]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {shown.length === 0 ? (
        <div className="text-sm text-white/40">Nenhum pagamento aprovado ainda.</div>
      ) : (
        <div className="hk-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4 }}>
          {shown.map((t, i) => <TxRow key={src + (t.fy ? 'fy' : 'hk') + t.p.id} p={t.p} fy={t.fy} i={i} />)}
        </div>
      )}
    </Panel>
  )
}

/* ── lista com barras clicáveis ── */
function RankList({ items, empty }: { items: Ranked[] | null; empty: string }) {
  const [sel, setSel] = useState<string | null>(null)
  const [grown, setGrown] = useState(false)
  useEffect(() => { const t = setTimeout(() => setGrown(true), 200); return () => clearTimeout(t) }, [])
  if (!items || items.length === 0) return <div className="text-sm text-white/30 py-6 text-center">{empty}</div>
  const max = Math.max(...items.map(i => i.count))
  const sum = items.reduce((s, i) => s + i.count, 0)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      {items.map((i, idx) => {
        const on = sel === i.label
        return (
          <button key={i.label} onClick={() => setSel(on ? null : i.label)} className="w-full text-left" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'inherit' }}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate" style={{ fontSize: 13.5, fontWeight: 500, color: on ? PINK_LIGHT : '#fff', transition: 'color .2s' }}>{i.label}</span>
              <span className="tabular-nums shrink-0" style={{ fontSize: 12, color: 'rgba(255,255,255,.45)' }}>
                {on ? `${((i.count / sum) * 100).toFixed(1)}% · ` : ''}{num(i.count)}
              </span>
            </div>
            <div style={{ height: 7, borderRadius: 99, background: 'rgba(255,255,255,.06)', marginTop: 7, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99, width: grown ? `${(i.count / max) * 100}%` : '0%',
                background: `linear-gradient(90deg, ${MAGENTA}, ${PINK}, ${PINK_LIGHT})`,
                boxShadow: on ? '0 0 14px rgba(232,121,160,.6)' : 'none',
                opacity: sel && !on ? 0.35 : 1,
                transition: `width 1.1s cubic-bezier(.16,1,.3,1) ${idx * 50}ms, opacity .25s, box-shadow .25s`,
              }} />
            </div>
          </button>
        )
      })}
    </div>
  )
}

function ChartCard({ title, right, children, delay }: { title: string; right?: React.ReactNode; children: React.ReactNode; delay: number }) {
  return (
    <Panel delay={delay} className="hk-fill" style={{ padding: 'clamp(18px,2.2vw,26px)' }}>
      <div className="flex items-baseline justify-between gap-3" style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-.02em' }}>{title}</div>
        {right && <div className="tabular-nums" style={{ fontSize: 13, color: 'rgba(255,255,255,.45)' }}>{right}</div>}
      </div>
      {children}
    </Panel>
  )
}

/* ── fundo vivo: luzes que seguem o cursor devagar ── */
function Ambient() {
  const a = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0.3, y: 0.2 })
  const cur = useRef({ x: 0.3, y: 0.2 })
  const loop = useCallback(() => {
    cur.current.x += (target.current.x - cur.current.x) * 0.04
    cur.current.y += (target.current.y - cur.current.y) * 0.04
    if (a.current) {
      a.current.style.setProperty('--ax', `${cur.current.x * 100}%`)
      a.current.style.setProperty('--ay', `${cur.current.y * 100}%`)
    }
    raf.current = requestAnimationFrame(loop)
  }, [])
  const raf = useRef(0)
  useEffect(() => {
    const mv = (e: PointerEvent) => { target.current = { x: e.clientX / innerWidth, y: e.clientY / innerHeight } }
    addEventListener('pointermove', mv)
    raf.current = requestAnimationFrame(loop)
    return () => { removeEventListener('pointermove', mv); cancelAnimationFrame(raf.current) }
  }, [loop])
  return (
    <div ref={a} className="hk-ambient" aria-hidden>
      <i /><i /><i />
    </div>
  )
}

const CSS = `
@keyframes hkUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes hkDrift1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(8vw,6vh) scale(1.15)}}
@keyframes hkDrift2{0%,100%{transform:translate(0,0) scale(1.1)}50%{transform:translate(-10vw,-4vh) scale(.95)}}
@keyframes hkPulse{0%{r:4.5;opacity:1}70%{r:11;opacity:0}100%{r:4.5;opacity:0}}
@keyframes hkDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.hk-root{min-height:100vh;background:#0b0910;color:#fff;position:relative;overflow-x:hidden}
.hk-ambient{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0}
.hk-ambient::before{content:"";position:absolute;inset:0;background:radial-gradient(700px circle at var(--ax,30%) var(--ay,20%),rgba(232,121,160,.16),transparent 60%)}
.hk-ambient i{position:absolute;border-radius:50%;filter:blur(110px)}
.hk-ambient i:nth-child(1){width:46vw;height:46vw;left:-12vw;top:-16vw;background:rgba(232,121,160,.22);animation:hkDrift1 22s ease-in-out infinite}
.hk-ambient i:nth-child(2){width:42vw;height:42vw;right:-14vw;top:30vh;background:rgba(194,24,91,.18);animation:hkDrift2 26s ease-in-out infinite}
.hk-ambient i:nth-child(3){width:36vw;height:36vw;left:30vw;bottom:-20vw;background:rgba(124,58,237,.12);animation:hkDrift1 30s ease-in-out infinite reverse}
.hk-root::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:1;opacity:.05;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.hk-panel{position:relative;border-radius:28px;background:linear-gradient(165deg,rgba(255,255,255,.06),rgba(255,255,255,.018) 55%,rgba(255,255,255,.03));backdrop-filter:blur(24px) saturate(140%);-webkit-backdrop-filter:blur(24px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),inset 0 0 0 1px rgba(255,255,255,.06),0 30px 80px rgba(0,0,0,.35);transition:box-shadow .35s}
.hk-panel::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(480px circle at var(--mx,50%) var(--my,50%),rgba(232,121,160,.1),transparent 60%);opacity:0;transition:opacity .35s}
.hk-panel:hover::after{opacity:1}
.hk-panel:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.1),inset 0 0 0 1px rgba(232,121,160,.14),0 30px 90px rgba(0,0,0,.45)}
.hk-hero{background:radial-gradient(120% 140% at 0% 0%,rgba(232,121,160,.2),transparent 55%),linear-gradient(165deg,rgba(255,255,255,.07),rgba(255,255,255,.02))}
.hk-chip{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;padding:5px 12px 5px 6px;border-radius:99px;border:1px solid}
.hk-tip{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:rgba(14,11,22,.9);backdrop-filter:blur(10px);border:1px solid rgba(232,121,160,.3);border-radius:12px;padding:7px 11px;display:flex;flex-direction:column;align-items:center;white-space:nowrap;box-shadow:0 10px 30px rgba(0,0,0,.4);transition:left .08s linear,top .08s linear}
.hk-tip b{font-size:16px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.hk-tip span{font-size:11px;color:rgba(255,255,255,.5)}
.hk-draw{stroke-dasharray:1;stroke-dashoffset:0}
.hk-pulse{animation:hkPulse 2s ease-out infinite}
.hk-row{display:flex;align-items:center;gap:12px;padding:10px 10px;border-radius:14px;transition:background .2s}
.hk-row:hover{background:rgba(255,255,255,.04)}
.hk-tx{display:flex;align-items:center;gap:14px;padding:11px 12px;border-radius:20px;background:rgba(255,255,255,.025);box-shadow:inset 0 0 0 1px rgba(255,255,255,.04);transition:background .25s,transform .25s}
.hk-tx:hover{background:rgba(255,255,255,.055);transform:translateX(3px)}
.hk-seg{display:flex;gap:3px;padding:4px;border-radius:99px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.hk-seg button{font-size:12.5px;font-weight:600;padding:7px 13px;border-radius:99px;color:rgba(255,255,255,.5);transition:all .3s cubic-bezier(.16,1,.3,1);background:transparent;border:0;cursor:pointer}
.hk-seg button:hover{color:#fff}
.hk-seg button.on{background:linear-gradient(120deg,#e879a0,#c2185b);color:#fff;box-shadow:0 6px 18px rgba(232,121,160,.35)}
.hk-more{margin-top:14px;width:100%;border-radius:16px;padding:12px;font-size:13.5px;font-weight:600;color:#f8b6c8;background:rgba(255,255,255,.035);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:background .2s;border:0;cursor:pointer}
.hk-more:hover{background:rgba(255,255,255,.07)}
.hk-scroll::-webkit-scrollbar{width:6px}.hk-scroll::-webkit-scrollbar-thumb{background:rgba(232,121,160,.3);border-radius:9px}
.hk-icon{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);color:rgba(255,255,255,.75);transition:background .2s}
.hk-icon:hover{background:rgba(255,255,255,.09)}
.hk-fill{display:flex;flex-direction:column;min-height:0}
.hk-herogrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(18px,2.4vw,34px);flex:1;min-height:0}
.hk-stats>*{min-width:0}
@media (max-width:1150px){.hk-herogrid{grid-template-columns:minmax(0,1fr)}}
.hk-app{position:relative;z-index:2;display:flex;min-height:100vh}
.hk-side{position:sticky;top:0;height:100vh;width:84px;flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:22px 0;border-right:1px solid rgba(255,255,255,.05);background:rgba(10,8,15,.45);backdrop-filter:blur(20px)}
.hk-nav{position:relative;width:48px;height:48px;border-radius:16px;display:grid;place-items:center;color:rgba(255,255,255,.5);background:transparent;border:0;cursor:pointer;transition:all .3s cubic-bezier(.16,1,.3,1)}
.hk-nav:hover{color:#fff;background:rgba(255,255,255,.06)}
.hk-nav.on{color:#fff;background:linear-gradient(140deg,#e879a0,#c2185b);box-shadow:0 10px 26px rgba(232,121,160,.45)}
.hk-nav .lb{position:absolute;left:60px;top:50%;transform:translate(-6px,-50%);opacity:0;pointer-events:none;white-space:nowrap;font-size:12.5px;font-weight:600;background:rgba(14,11,22,.95);border:1px solid rgba(255,255,255,.08);padding:6px 10px;border-radius:10px;transition:all .2s;z-index:20}
.hk-nav:hover .lb{opacity:1;transform:translate(0,-50%)}
.hk-main{flex:1;min-width:0;display:flex;flex-direction:column;padding:22px clamp(16px,2.4vw,30px);height:100vh}
.hk-view{flex:1;min-height:0;display:grid;gap:16px;animation:hkUp .6s cubic-bezier(.16,1,.3,1) both}
.v-geral{grid-template-columns:minmax(0,1fr) minmax(300px,380px);grid-template-rows:minmax(0,1.15fr) minmax(0,1fr)}
.v-geral .a{grid-column:1;grid-row:1}.v-geral .b{grid-column:2;grid-row:1/3}.v-geral .c{grid-column:1;grid-row:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:16px;min-height:0}
.hk-stats{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:16px;min-height:0}
.v-tx{grid-template-columns:minmax(0,1fr) minmax(280px,360px)}
.v-buscas{grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)}
.v-buscas .s{grid-column:1/4;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.v-planos{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto;align-content:start}
.v-planos .s{grid-column:1/3;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.v-google{grid-template-columns:minmax(0,1fr);align-content:start}
.hk-panel.hk-fill>*{min-height:0}
.hk-fill>.hk-panel{flex:1}
.hk-mini{padding:18px 20px!important;justify-content:center}
@media (max-width:900px){
 .hk-app{flex-direction:column}
 .hk-side{position:fixed;top:auto;bottom:0;left:0;right:0;height:auto;width:auto;flex-direction:row;justify-content:space-around;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-right:0;border-top:1px solid rgba(255,255,255,.07);z-index:30;background:rgba(10,8,15,.85)}
 .hk-side .logo,.hk-side .sp,.hk-side .ex{display:none}
 .hk-nav .lb{display:none}
 .hk-main{height:auto;padding-bottom:96px}
 .hk-view,.v-geral .c,.hk-stats,.v-buscas .s,.v-planos .s{display:flex;flex-direction:column}
 .hk-stats{display:grid;grid-template-columns:1fr 1fr}
 .v-buscas .s{display:grid;grid-template-columns:1fr 1fr}
 .hk-fill{min-height:auto}
 .v-geral .b .hk-scroll,.v-tx .hk-scroll{max-height:70vh}
 .v-geral .a{order:1}.v-geral .c{order:2}.v-geral .b{order:3}
}
@media (prefers-reduced-motion:reduce){.hk-panel,.hk-tx,.hk-ambient i{animation:none!important}}
`

/* ────────── ícones do menu ────────── */
const ICONS: Record<string, React.ReactNode> = {
  geral: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  transacoes: <><path d="M4 4h16v16l-3-2-3 2-2-2-2 2-3-2-3 2z" /><path d="M8 9h8M8 13h5" /></>,
  buscas: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  planos: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.6.8 2.7 2.5 3 5.2" /></>,
  google: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="M12 18 16 11" /><circle cx="12" cy="18" r="1.5" /></>,
}
const Icon = ({ k }: { k: string }) => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[k]}</svg>
)
type View = 'geral' | 'transacoes' | 'buscas' | 'planos' | 'google'
const VIEWS: [View, string][] = [['geral', 'Visão geral'], ['transacoes', 'Transações'], ['buscas', 'Buscas'], ['planos', 'Planos e usuários'], ['google', 'Consumo do Google']]

function MiniStat({ label, value, sub, color, delay }: { label: string; value: string; sub: React.ReactNode; color?: string; delay: number }) {
  return (
    <Panel delay={delay} className="hk-fill hk-mini">
      <Eyebrow>{label}</Eyebrow>
      <div className="tabular-nums truncate" style={{ fontSize: 'clamp(20px,1.9vw,28px)', fontWeight: 600, letterSpacing: '-.035em', marginTop: 8, color: color || '#fff' }}>{value}</div>
      <div className="truncate" style={{ fontSize: 11.5, color: 'rgba(255,255,255,.42)', marginTop: 4 }}>{sub}</div>
    </Panel>
  )
}

/* ────────── painel ────────── */
export function AdminClient({
  stats, email, setup,
}: {
  stats?: AdminStats
  email?: string
  setup?: 'no-admin-emails' | 'no-service-key'
}) {
  const [view, setView] = useState<View>('geral')
  const [period, setPeriod] = useState<PeriodKey>(30)
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const slice = (s: DayPoint[] | null | undefined) => (s ? s.slice(-period) : [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const signups = useMemo(() => slice(stats?.users.signupsByDay), [stats, period])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const searchSeries = useMemo(() => slice(stats?.searches.byDay), [stats, period])
  const sum = (s: DayPoint[]) => s.reduce((a, b) => a + b.count, 0)

  if (setup) return <Setup kind={setup} />
  if (!stats) return null

  const { users, plans, coins, searches, payments, apiUsage, warnings, generatedAt } = stats

  const currentMonth = generatedAt.slice(0, 7)
  const thisMonth = payments?.byMonth.find(m => m.month === currentMonth)
  const fyMes = (payments?.retro?.list || []).filter(p => p.approvedAt.slice(0, 7) === currentMonth)
  const monthNetCents = payments ? (thisMonth?.netCents ?? 0) + fyMes.reduce((a, p) => a + p.netCents, 0) : null
  const monthCount = (thisMonth?.count ?? 0) + fyMes.length
  const conv = users.total > 0 ? (plans.paying / users.total) * 100 : 0
  const periodLabel = PERIODS.find(p => p.key === period)!.label
  const showPeriod = view === 'geral' || view === 'buscas'
  const assinantes = plans.paidSubscriptions ?? plans.paying

  return (
    <main className={`hk-root ${jakarta.className}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Ambient />

      <div className="hk-app">
        <nav className="hk-side">
          <img className="logo" src="/icone-honk.png" alt="Honk Ponk" width={40} height={40} style={{ marginBottom: 18, filter: 'drop-shadow(0 8px 18px rgba(232,121,160,.5))' }} />
          {VIEWS.map(([k, l]) => (
            <button key={k} className={`hk-nav ${view === k ? 'on' : ''}`} onClick={() => setView(k)} aria-label={l}>
              <Icon k={k} /><span className="lb">{l}</span>
            </button>
          ))}
          <div className="sp" style={{ flex: 1 }} />
          <button className="hk-nav ex" onClick={() => startTransition(() => router.refresh())} disabled={pending} aria-label="Atualizar dados">
            <span style={{ fontSize: 19, display: 'inline-block' }} className={pending ? 'animate-spin' : ''}>↻</span><span className="lb">Atualizar</span>
          </button>
          <Link href="/dashboard" className="hk-nav ex" aria-label="Voltar ao site">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 17l-5-5 5-5M5 12h11a4 4 0 0 1 0 8h-2" /></svg>
            <span className="lb">Voltar ao site</span>
          </Link>
        </nav>

        <div className="hk-main" style={{ opacity: pending ? 0.55 : 1, transition: 'opacity .3s' }}>
          <header className="flex flex-wrap items-center gap-3" style={{ marginBottom: 18 }}>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: 'clamp(22px,2.4vw,28px)', fontWeight: 600, letterSpacing: '-.04em', lineHeight: 1.05 }}>
                {view === 'geral' ? 'Dashboard' : VIEWS.find(v => v[0] === view)![1]}
              </h1>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,.42)', marginTop: 5 }} className="truncate">
                <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: 9, background: GREEN, boxShadow: '0 0 10px #4ade80', marginRight: 7, verticalAlign: 'middle' }} />
                {email} · atualizado {new Date(generatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            {showPeriod && (
              <div className="hk-seg" style={{ marginLeft: 'auto' }}>
                {PERIODS.map(p => (
                  <button key={p.key} onClick={() => setPeriod(p.key)} className={period === p.key ? 'on' : ''}>{p.label}</button>
                ))}
              </div>
            )}
          </header>

          {warnings.length > 0 && (
            <div style={{ marginBottom: 14, borderRadius: 18, border: '1px solid rgba(251,191,36,.25)', background: 'rgba(251,191,36,.07)', padding: '10px 14px' }}>
              {warnings.map(w => <div key={w} style={{ fontSize: 12.5, color: 'rgba(254,243,199,.85)' }}>• {w}</div>)}
            </div>
          )}

          {view === 'geral' && (
            <div className="hk-view v-geral" key="geral">
              <div className="a hk-fill"><TotalReceivedHero mp={payments} barH={190} /></div>
              <div className="b hk-fill"><TransactionsCard mp={payments} mode="compact" onSeeAll={() => setView('transacoes')} /></div>
              <div className="c">
                <div className="hk-stats">
                  <MiniStat delay={80} label="MRR" value={BRL(plans.mrrCents)} color={GREEN} sub={`${assinantes} assinante${assinantes === 1 ? '' : 's'}`} />
                  <MiniStat delay={120} label="Recebido no mês" value={monthNetCents === null ? '—' : BRL(monthNetCents)} color={GREEN}
                    sub={monthNetCents === null ? 'sem dados do Mercado Pago' : <>{monthCount} pagamento{monthCount === 1 ? '' : 's'}{fyMes.length > 0 && <span style={{ color: FY_RED }}> · {fyMes.length} For You</span>}</>} />
                  <MiniStat delay={160} label="Usuários" value={users.total.toLocaleString('pt-BR')} sub={`+${sum(signups)} em ${periodLabel}`} />
                  <MiniStat delay={200} label="Pagantes" value={plans.paying.toLocaleString('pt-BR')} color={PINK_LIGHT} sub={`${conv.toFixed(1)}% de conversão`} />
                </div>
                <ChartCard title={`Cadastros — ${periodLabel}`} right={`${num(sum(signups))} no período`} delay={240}>
                  <AreaChart data={signups} color={PINK} id="signups" />
                </ChartCard>
              </div>
            </div>
          )}

          {view === 'transacoes' && (
            <div className="hk-view v-tx" key="tx">
              <div className="hk-fill"><TransactionsCard mp={payments} mode="full" delay={0} /></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
                <MiniStat delay={60} label="Recebido no mês" value={monthNetCents === null ? '—' : BRL(monthNetCents)} color={GREEN} sub={`${monthCount} pagamento${monthCount === 1 ? '' : 's'}`} />
                {payments && <MiniStat delay={100} label="Taxas do Mercado Pago" value={`-${BRL(payments.feeCents)}`} color="#fb923c" sub={`bruto ${BRL(payments.grossCents + (payments.retro?.grossCents || 0))}`} />}
                <div className="hk-fill" style={{ flex: 1, overflow: 'auto' }}><CoinPurchasesCard purchases={coins.recent} /></div>
              </div>
            </div>
          )}

          {view === 'buscas' && (
            <div className="hk-view v-buscas" key="buscas">
              <div className="s">
                <Stat label="Buscas registradas" value={searches.total} delay={0} />
                <Stat label={`Em ${periodLabel}`} value={searches.byDay ? sum(searchSeries) : null} accent={PINK_LIGHT} delay={60} />
                <Stat label="Média por dia" value={searches.byDay ? Math.round(sum(searchSeries) / period) : null} delay={120} />
                <Stat label="Consumidas hoje" value={searches.today} hint="contador dos perfis" delay={180} />
              </div>
              {searches.byDay ? (
                <ChartCard title={`Buscas — ${periodLabel}`} right={`pico ${num(Math.max(...searchSeries.map(d => d.count), 0))}/dia`} delay={240}>
                  <AreaChart data={searchSeries} color={PINK_LIGHT} id="searches" />
                </ChartCard>
              ) : (
                <Panel delay={240} style={{ padding: 26 }}><div className="text-sm text-white/30 py-6 text-center">Gráfico indisponível — search_logs sem coluna de data.</div></Panel>
              )}
              <Panel delay={300} className="hk-fill" style={{ padding: 24, overflow: 'auto' }}>
                <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-.02em' }}>Segmentos</div>
                <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.32)', margin: '4px 0 18px' }}>Toque numa barra para ver a fatia</div>
                <RankList items={searches.topSegments} empty="Nenhuma busca registrada ainda" />
              </Panel>
              <Panel delay={360} className="hk-fill" style={{ padding: 24, overflow: 'auto' }}>
                <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-.02em' }}>Cidades</div>
                <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.32)', margin: '4px 0 18px' }}>Toque numa barra para ver a fatia</div>
                <RankList items={searches.topCities} empty="Nenhuma busca registrada ainda" />
              </Panel>
            </div>
          )}

          {view === 'planos' && (
            <div className="hk-view v-planos" key="planos">
              <div className="s">
                <Stat label="Pagantes" value={plans.paying} accent={PINK_LIGHT} hint={`${conv.toFixed(1)}% de conversão`} delay={0} />
                <Stat label="Vencendo em 7 dias" value={plans.expiringIn7} accent={plans.expiringIn7 > 0 ? '#fbbf24' : undefined} hint="planos a renovar" delay={60} />
                <Stat label="Usuários" value={users.total} hint={`+${sum(signups)} em ${periodLabel}`} delay={120} />
              </div>
              <Panel delay={180} className="hk-fill" style={{ padding: 26 }}>
                <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-.02em', marginBottom: 18 }}>Distribuição por plano</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {(Object.keys(PLANS) as Plan[]).map(p => {
                    const n = plans.counts[p]
                    const pct = users.total > 0 ? (n / users.total) * 100 : 0
                    return (
                      <div key={p} className="flex items-center gap-3">
                        <div style={{ width: 84, fontSize: 13.5, fontWeight: 500 }} className="shrink-0">{PLANS[p].name}</div>
                        <div className="flex-1" style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,.06)', overflow: 'hidden' }}>
                          <div style={{ height: '100%', borderRadius: 99, width: `${Math.max(pct, n > 0 ? 1.5 : 0)}%`, background: PLAN_COLOR[p], boxShadow: `0 0 12px ${PLAN_COLOR[p]}55`, transition: 'width 1.1s cubic-bezier(.16,1,.3,1)' }} />
                        </div>
                        <div className="tabular-nums" style={{ width: 100, textAlign: 'right', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {n} <span style={{ color: 'rgba(255,255,255,.3)', fontWeight: 400 }}>({pct.toFixed(0)}%)</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Panel>
              <Panel delay={240} className="hk-fill" style={{ padding: 26, overflow: 'auto' }}>
                <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-.02em', marginBottom: 10 }}>Outros números</div>
                {([
                  ['Moedas em circulação', num(coins.inCirculation), undefined, undefined],
                  coins.revenueCentsTotal !== null ? ['Faturado em Honk Coins', BRL(coins.revenueCentsTotal), GREEN, undefined] : null,
                  ['Membros de equipe', num(plans.teamMembers), undefined, undefined],
                  plans.activeSubscriptions !== null ? ['Assinaturas válidas', num(plans.activeSubscriptions), undefined, undefined] : null,
                  plans.expiredSubscriptions > 0 ? ['Assinaturas vencidas', num(plans.expiredSubscriptions), '#fb923c', 'Pagaram uma vez e o plano venceu sem renovar. Não entram no MRR.'] : null,
                  plans.courtesy !== null ? ['Cortesias / não pagantes', num(plans.courtesy), '#fbbf24', 'Perfis com plano pago sem assinatura por trás: cortesias, sua própria conta e planos vencidos ainda não rebaixados'] : null,
                  ['Buscas consumidas hoje', num(searches.today), undefined, undefined],
                ].filter(Boolean) as [string, string, string | undefined, string | undefined][]).map(([k, v, c, title]) => (
                  <div key={k} className="flex justify-between" style={{ padding: '11px 0', borderTop: '1px solid rgba(255,255,255,.05)', fontSize: 13.5 }}>
                    <span style={{ color: 'rgba(255,255,255,.5)' }} title={title}>{k}</span>
                    <span className="tabular-nums" style={{ fontWeight: 600, color: c || '#fff' }}>{v}</span>
                  </div>
                ))}
              </Panel>
            </div>
          )}

          {view === 'google' && (
            <div className="hk-view v-google" key="google">
              <ApiUsageCard usage={apiUsage} />
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', lineHeight: 1.6 }}>
                MRR é uma estimativa: o webhook do Mercado Pago não guarda o valor nem a data de cada pagamento,
                então o cálculo usa a quantidade de donos de plano pago vezes o preço de tabela — membros de equipe não entram na conta.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
