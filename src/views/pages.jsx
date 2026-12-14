import {
  ArrowRight, Bell, Building2, CalendarPlus, Check, ChevronDown, ChevronLeft, CircleCheck, Copy, ExternalLink, Landmark,
  LoaderCircle, MessageCircle, Printer, Receipt, RefreshCw, Send, Smartphone, Trash2, TriangleAlert, Users,
} from 'lucide-react';
import { config } from '../config.js';
import { money, dateTime, dateLong, STATUS, BANK_STATUS, methodLabel, REMINDER } from './format.js';
import { Layout, AdminLayout, NavLink, PublicNav, Container, PageHeader, Field, OrDivider, NAME, page, fragment } from './layout.jsx';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Progress } from '@/components/ui/progress';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';

const KIND = { condominio: 'Condominio', privada: 'Privada residencial', edificio: 'Edificio de departamentos' };
const firstName = (n) => (n || '').trim().split(/\s+/)[0] || '—';
const waLink = (unit, text) => `https://wa.me/${unit.phone ? `52${unit.phone}` : ''}?text=${encodeURIComponent(text)}`;
const portalUrl = (token) => `${config.baseUrl}/r/${token}`;
const demoMoney = () => money(Math.round(config.demoAmount * 100));
const todayMx = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
const shortDay = (iso) => new Intl.DateTimeFormat('es-MX', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${iso}T00:00:00Z`));
const btn = (variant = 'default', size = 'default', className) => cn(buttonVariants({ variant, size }), className);
// Tablas dentro de tarjetas: aire a los lados de la primera y última columna.
const tableEdges = '[&_tr>*:first-child]:pl-6 [&_tr>*:last-child]:pr-6';
const link = 'text-primary underline-offset-4 hover:underline';

// Control segmentado con el estilo de las pestañas de shadcn (lo maneja public/app.js).
const segList = 'inline-flex items-center gap-0.5 rounded-lg bg-muted p-[3px] text-muted-foreground';
const segItem = 'inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm';

function Flash({ ok, error }) {
  return (
    <>
      {ok ? <Alert variant="success" className="mb-6"><CircleCheck /><AlertTitle>{ok}</AlertTitle></Alert> : null}
      {error ? <Alert variant="destructive" className="mb-6"><TriangleAlert /><AlertTitle>{error}</AlertTitle></Alert> : null}
    </>
  );
}

function StatusBadge({ status }) {
  const s = STATUS[status];
  return s ? <Badge variant={s.variant}>{s.label}</Badge> : <Badge variant="secondary">Sin cargo</Badge>;
}

function PaidCheck() {
  return (
    <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-success/12 text-success animate-in zoom-in-50 duration-500">
      <CircleCheck className="size-9" />
    </div>
  );
}

function FeedItem({ title, meta, children }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <div className="min-w-0">
        <div className="truncate font-medium">{title}</div>
        {meta ? <div className="text-xs text-muted-foreground">{meta}</div> : null}
      </div>
      <div className="shrink-0 tabular-nums">{children}</div>
    </li>
  );
}

const Feed = ({ children }) => <ul className="divide-y">{children}</ul>;
const Eyebrow = ({ className, children }) => <p className={cn('mb-3 text-sm font-semibold text-primary', className)}>{children}</p>;

// Portada

// QR decorativo para la portada (no es un QR CoDi).
function decoQr(n = 13, cell = 7) {
  let seed = 7; let rects = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const fx = x >= n - 4 ? x - (n - 4) : x; const fy = y >= n - 4 ? y - (n - 4) : y;
      const finder = (x < 4 || x >= n - 4) && (y < 4 || y >= n - 4) && !(x >= n - 4 && y >= n - 4);
      let on;
      if (finder) on = fx === 0 || fy === 0 || fx === 3 || fy === 3 || (fx > 0 && fx < 3 && fy > 0 && fy < 3 && fx === fy);
      else { seed = (seed * 37 + 11) % 101; on = seed % 3 !== 0; }
      if (on) rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}"/>`;
    }
  }
  const s = n * cell + 10;
  return `<svg width="${s}" height="${s}" viewBox="-5 -5 ${s} ${s}" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}

const MINI = {
  ok: 'bg-success/15 text-success',
  pend: 'bg-warning/15 text-warning',
  late: 'bg-destructive/10 text-destructive',
};

function HeroArt() {
  const units = [['A-101', 'ok'], ['A-102', 'ok'], ['A-201', 'pend'], ['A-202', 'ok'], ['A-301', 'ok'], ['A-302', 'pend', true],
    ['B-101', 'ok'], ['B-102', 'late'], ['B-201', 'ok'], ['B-202', 'pend'], ['B-301', 'ok'], ['B-302', 'ok']];
  return (
    <div className="hero-art relative mx-auto h-[31rem] w-full max-w-[32rem] sm:h-[34rem]" data-hero data-step="1" role="img"
      aria-label="Animación: a un vecino le llega el cobro CoDi, lo paga y su departamento se pone en verde en el tablero.">
      <div className="absolute inset-[2.5rem_2rem_2rem_3.5rem] rounded-[3rem] bg-primary/10" />
      <div className="absolute top-0 left-0 h-[29rem] w-60 rounded-[2.5rem] bg-[#2a1a10] p-3 shadow-2xl sm:h-[33rem] sm:w-[16.5rem]" aria-hidden="true">
        <div className="flex h-full flex-col gap-4 rounded-[1.75rem] bg-[#3b2518] px-3.5 py-5 text-[#f7ede3]">
          <div className="text-center">
            <b className="block text-5xl leading-none font-semibold tracking-tight">9:01</b>
            <span className="text-xs opacity-75">lunes 1 de diciembre</span>
          </div>
          <div className="hero-notif gap-0.5 rounded-2xl bg-white p-3.5 text-sm text-[#2a1a10]">
            <div className="mb-1 flex justify-between text-xs text-[#6b5646]"><span>Tu banco</span><span>ahora</span></div>
            <b>Solicitud de cobro CoDi</b>
            <span>Torres Jacarandas</span>
            <span className="text-xs text-[#6b5646]">Mant. Dic 2026, A-302</span>
            <div className="my-2 text-3xl font-semibold tracking-tight tabular-nums">$1,850.00</div>
            <div className="grid grid-cols-2 gap-2">
              <span className="rounded-md bg-[#f3eadf] py-2 text-center font-medium">Rechazar</span>
              <span className="hero-pay rounded-md bg-[#c2410c] py-2 text-center font-medium text-white transition">Pagar</span>
            </div>
          </div>
          <div className="hero-done rounded-2xl bg-white px-3.5 py-5 text-center text-[#2a1a10]">
            <div className="mx-auto mb-2.5 grid size-14 place-items-center rounded-full bg-[#ddf1e8] text-[#0f6b54]"><Check className="size-8" strokeWidth={3} /></div>
            <b>Pago enviado</b>
            <small className="mt-1.5 block text-xs text-[#6b5646]">$1,850.00 a Torres Jacarandas</small>
            <small className="mt-1 block text-xs text-[#6b5646]">Rastreo SPEI 2026120190014417</small>
          </div>
        </div>
      </div>
      <div className="hero-float absolute right-0 bottom-0 w-60 rounded-xl border bg-card p-4 text-card-foreground shadow-xl sm:w-72" aria-hidden="true">
        <div className="flex items-center justify-between text-sm"><b className="font-semibold">Torres Jacarandas</b><span className="text-muted-foreground">Diciembre</span></div>
        <div className="mt-1.5 mb-1 flex items-baseline gap-2">
          <span className="text-3xl font-semibold tracking-tight tabular-nums"><span className="p-before">67%</span><span className="p-after">75%</span></span>
          <span className="text-sm text-muted-foreground">cobrado</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-success/15"><i className="hero-bar block h-full w-[67%] rounded-full bg-success transition-[width] duration-700" /></div>
        <div className="mt-3.5 grid grid-cols-4 gap-1.5">
          {units.map(([u, c, target]) => <span key={u} className={cn('rounded-md py-1.5 text-center text-[0.7rem] font-semibold transition-colors duration-500', MINI[c], target && 'hero-target')}>{u}</span>)}
        </div>
        <div className="hero-toast absolute -top-6 -left-4 rounded-lg bg-success px-3.5 py-2.5 text-sm font-medium text-white shadow-lg sm:-left-10">A-302 pagó $1,850</div>
      </div>
    </div>
  );
}

function StepCard({ n, title, demo, children }) {
  return (
    <li>
      <Card className="h-full gap-4 py-5">
        <CardHeader className="px-5">
          <CardTitle className="flex items-center gap-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/12 text-sm text-primary">{n}</span>{title}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 px-5">
          <div className="min-h-44 rounded-lg bg-muted p-4 text-sm" aria-hidden="true" {...demo.props}>{demo.children}</div>
          <p className="text-sm text-muted-foreground">{children}</p>
        </CardContent>
      </Card>
    </li>
  );
}

const TRY = {
  ok: 'bg-success/12 text-success cursor-default',
  pend: 'bg-warning/15 text-warning',
  late: 'bg-destructive/10 text-destructive',
};

function Landing() {
  const tryUnits = [['A-101', 'ok'], ['A-102', 'pend'], ['A-103', 'ok'], ['A-104', 'late'], ['B-101', 'ok'], ['B-102', 'ok'], ['B-103', 'pend'], ['B-104', 'ok'],
    ['C-101', 'pend'], ['C-102', 'ok'], ['C-103', 'ok'], ['C-104', 'late'], ['D-101', 'ok'], ['D-102', 'pend'], ['D-103', 'ok'], ['D-104', 'ok']];
  const tryLabel = { ok: 'Pagado', pend: 'Pendiente', late: 'Vencido' };
  const tryOwe = { ok: '$1,850', pend: 'Debe $1,850', late: 'Debe $3,700' };
  const faqs = [
    ['¿Los vecinos necesitan descargar algo?', 'No. Pagan desde la app de su banco con CoDi, o con el QR y el link de pago de su portal. No crean cuenta.'],
    ['¿Quién guarda el dinero?', `Nadie más que el condominio. Cada pago llega directo a la CLABE registrada a su nombre; ${NAME} nunca lo toca.`],
    ['¿Qué pasa si alguien paga solo una parte?', 'El cargo queda como parcial y su QR se vuelve a generar por lo que falta. Si paga de más, queda saldo a favor.'],
    ['¿Y si ya tengo la lista de departamentos en Excel?', 'Pégala tal cual: unidad, residente, celular y cuota. Si la unidad ya existe, se actualiza.'],
    ['¿Cómo sé quién pagó?', 'Cada pago marca su unidad en verde en el tablero al momento y guarda el recibo con la clave de rastreo SPEI.'],
  ];
  const checks = (items) => (
    <ul className="mt-5 grid gap-3">
      {items.map((t) => <li key={t} className="flex gap-2.5"><CircleCheck className="mt-0.5 size-5 shrink-0" />{t}</li>)}
    </ul>
  );
  return (
    <Layout nav={<PublicNav />} bare>
      <main>
        <Container wide className="grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" >
          <div>
            <Badge variant="outline" className="mb-5 gap-2 bg-card py-1 text-sm">
              <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-success" /></span>
              Cobranza con CoDi, en tiempo real
            </Badge>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Cobra el mantenimiento sin perseguir a <span className="text-primary">nadie</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Cada mes, a cada departamento le llega su cuota como cobro CoDi en la app de su banco. La acepta, el dinero cae en la cuenta del condominio y su unidad se pone en verde en tu tablero.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {['Sin capturas de pantalla', 'Sin cuadrar en Excel', 'Sin apps que descargar'].map((t) => (
                <li key={t}><Badge variant="secondary" className="gap-1.5 py-1 text-sm"><Check className="text-success" />{t}</Badge></li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className={btn('default', 'lg')} href="/demo">Ver el demo en vivo<ArrowRight /></a>
              <a className={btn('outline', 'lg')} href="#como">Cómo funciona</a>
            </div>
          </div>
          <HeroArt />
        </Container>

        <section className="bg-brown py-10 text-brown-foreground">
          <Container wide className="grid gap-6 sm:grid-cols-3">
            {[['Segundos', 'Lo que tarda un pago CoDi en llegar a la cuenta y marcarse solo.'],
              ['0 apps', 'Los vecinos pagan desde la app de su banco. No crean cuenta.'],
              ['Hasta 6', 'Recordatorios automáticos por cuota, entre 9:00 y 20:00.']].map(([b, t]) => (
              <div key={b}><b className="block text-3xl font-semibold tracking-tight">{b}</b><span className="mt-1 block text-sm opacity-80">{t}</span></div>
            ))}
          </Container>
        </section>

        <Container wide className="scroll-mt-16 py-20" >
          <section id="como" className="scroll-mt-20">
            <Eyebrow>Cómo funciona</Eyebrow>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance">Un mes de cobranza, en cuatro pasos que se hacen solos.</h2>
            <p className="mt-3 text-lg text-muted-foreground">Tú generas el cobro una vez. Lo demás pasa mientras haces otra cosa.</p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-steps>
              <StepCard n="1" title="Generas el cobro del mes" demo={{ children: (
                <>
                  <span className="inline-flex rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors [&.done]:bg-success [&.done]:text-white" data-gen-btn>Generar cobro de diciembre</span>
                  <div className="gen-cells mt-3 grid grid-cols-5 gap-1.5" data-gen-cells>
                    {Array.from({ length: 10 }, (_, i) => <i key={i} className="h-7 rounded-md border border-dashed border-input" />)}
                  </div>
                </>
              ) }}>Cada unidad recibe su cargo con su propia referencia. Un clic, todo el edificio.</StepCard>
              <StepCard n="2" title="Cada vecino paga como prefiera" demo={{ props: { 'data-methods': '' }, children: (
                <>
                  <div className="demo-seg inline-flex gap-0.5 rounded-full bg-background p-0.5 text-xs font-medium text-muted-foreground">
                    <span className="on rounded-full px-2.5 py-1">Push</span><span className="rounded-full px-2.5 py-1">QR</span><span className="rounded-full px-2.5 py-1">Link</span>
                  </div>
                  <div className="mpanel on mt-3 rounded-lg border bg-card p-3 text-xs">
                    <b className="text-sm">Solicitud de cobro CoDi</b><br /><span className="text-muted-foreground">Mant. Dic, B-104</span>
                    <div className="mt-2 flex items-center justify-between"><span className="text-lg font-semibold">$1,850</span><span className="rounded-md bg-primary px-2.5 py-1 font-medium text-primary-foreground">Pagar</span></div>
                  </div>
                  <div className="mpanel mt-3 text-xs">
                    <div className="flex items-center gap-3 rounded-lg border bg-card p-2">
                      <span className="shrink-0 text-foreground" dangerouslySetInnerHTML={{ __html: decoQr() }} />
                      <span className="text-muted-foreground">Escanea con la app de tu banco, en “Pagar con QR”.</span>
                    </div>
                  </div>
                  <div className="mpanel mt-3 rounded-lg border bg-card p-3 text-xs">
                    <span className="text-muted-foreground">Link de pago de B-104</span>
                    <div className="mt-2 grid gap-1.5">
                      <span className="rounded-md bg-primary py-1.5 text-center font-medium text-primary-foreground">Pagar con CoDi</span>
                      <span className="rounded-md border bg-background py-1.5 text-center font-medium">Pagar con tarjeta</span>
                    </div>
                  </div>
                </>
              ) }}>Notificación en su banco, QR en su portal o link de pago para quien le ayuda a pagar.</StepCard>
              <StepCard n="3" title="El pago se concilia solo" demo={{ children: (
                <>
                  <div className="mb-2 flex items-center gap-2 font-medium"><span className="size-2 rounded-full bg-success" />Pagos en vivo</div>
                  <ul className="mfeed" data-feed>
                    {[['A-302', 'Push CoDi', '+$1,850'], ['B-104', 'QR CoDi', '+$1,850'], ['C-201', 'Link', '+$2,100']].map(([u, m, a]) => (
                      <li key={u} className="mb-1.5 items-center justify-between rounded-md bg-card px-2.5 py-1.5 text-xs">
                        <span><b>{u}</b> <span className="text-muted-foreground">{m}</span></span><b className="text-success">{a}</b>
                      </li>
                    ))}
                  </ul>
                </>
              ) }}>El banco avisa, la unidad se pone en verde y el recibo queda con su clave de rastreo SPEI.</StepCard>
              <StepCard n="4" title="Recuerda a quien falta" demo={{ props: { 'data-remind': '' }, children: (
                <>
                  <div className="relative mx-1 mb-4">
                    <div className="absolute inset-x-2 top-2 h-0.5 bg-border" />
                    <div className="mdays relative flex justify-between">
                      {['Día 7', 'Día 9', 'Día 10', 'Día 13'].map((d, i) => <span key={d} className={cn('flex flex-col items-center gap-1 text-xs font-medium', i === 0 && 'on')}>{d}</span>)}
                    </div>
                  </div>
                  {['Hola Luis, tu cuota de diciembre vence el día 10. Te mandamos el cobro a tu banco.',
                    'Faltan pocos días: tu cobro CoDi de $1,850 sigue esperando en tu banco.',
                    'Hoy vence tu cuota de mantenimiento. Acepta el cobro en tu banco y listo.',
                    'Tu cuota de diciembre está vencida. Puedes pagarla desde tu portal o tu banco.'].map((m, i) => (
                    <div key={i} className={cn('mmsg rounded-xl rounded-bl-sm bg-card px-3 py-2 text-xs shadow-sm', i === 0 && 'on')}>{m}</div>
                  ))}
                </>
              ) }}>Antes de vencer, el día que vence y después. Solo a quien no ha pagado.</StepCard>
            </ol>
          </section>
        </Container>

        <Container wide className="pb-20">
          <Card id="prueba" className="scroll-mt-20 border-primary/25 bg-primary/5" data-try="">
            <CardContent className="grid gap-10 lg:grid-cols-2">
              <div>
                <Eyebrow className="text-success">Pruébalo aquí</Eyebrow>
                <h2 className="text-3xl font-semibold tracking-tight text-balance">Toca un departamento pendiente y págalo.</h2>
                <p className="mt-3 text-muted-foreground">Así ve la administración su tablero cuando llegan los pagos. En el demo en vivo el cobro es real y lo pagas desde tu banco.</p>
                <div className="my-6 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border bg-card p-4">
                    <b className="block text-2xl font-semibold tabular-nums" data-try-pct="">63%</b>
                    <span className="text-sm text-muted-foreground">Cobranza de diciembre</span>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-success/15"><i className="block h-full rounded-full bg-success transition-[width] duration-500" data-try-bar="" style={{ width: '63%' }} /></div>
                  </div>
                  <div className="rounded-lg border bg-card p-4">
                    <b className="block text-2xl font-semibold tabular-nums" data-try-collected="">$18,500</b>
                    <span className="text-sm text-muted-foreground">Recaudado</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a className={btn()} href="/demo">Abrir el demo con cobro real</a>
                  <Button variant="outline" type="button" data-try-reset=""><RefreshCw />Reiniciar</Button>
                </div>
              </div>
              <div>
                <div className="mb-3 flex flex-wrap gap-1.5"><Badge variant="success">Pagado</Badge><Badge variant="warning">Pendiente</Badge><Badge variant="danger">Vencido</Badge></div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {tryUnits.map(([u, c]) => (
                    <button key={u} type="button" data-unit={u} data-orig={c} data-state={c} aria-label={`${u}, ${tryLabel[c]}`}
                      className={cn('flex min-h-20 flex-col items-start gap-0.5 rounded-lg p-3 text-left transition-[background-color,color,transform] duration-500 hover:-translate-y-0.5',
                        'data-[state=ok]:cursor-default data-[state=ok]:bg-success/12 data-[state=ok]:text-success data-[state=pend]:bg-warning/15 data-[state=pend]:text-warning data-[state=late]:bg-destructive/10 data-[state=late]:text-destructive')}>
                      <b className="text-base font-semibold">{u}</b>
                      <span className="text-xs font-medium" data-st="">{tryLabel[c]}</span>
                      <span className="text-xs font-medium" data-owe="">{tryOwe[c]}</span>
                    </button>
                  ))}
                </div>
                <div className="sr-only" aria-live="polite" data-try-live="" />
              </div>
            </CardContent>
          </Card>
        </Container>

        <section id="dinero" className="border-y bg-muted/50 py-20">
          <Container wide>
            <Eyebrow>Tu dinero</Eyebrow>
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance">El dinero va directo a la cuenta del condominio. Nosotros nunca lo tocamos.</h2>
            <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Los pagos viajan por CoDi y SPEI, la infraestructura de Banco de México. {NAME} solo escucha el aviso del pago para marcar la unidad.</p>
            <div className="mt-10 flex flex-col items-stretch gap-3 md:flex-row md:items-center">
              <div className="flex-1 rounded-xl border bg-card p-5"><b className="block">El vecino</b><span className="text-sm text-muted-foreground">Acepta el cobro en la app de su banco.</span></div>
              <ArrowRight className="mx-auto size-6 shrink-0 text-muted-foreground max-md:rotate-90" />
              <div className="flex-1 rounded-xl bg-brown p-5 text-brown-foreground"><b className="block">CoDi y SPEI</b><span className="text-sm opacity-80">Banxico mueve el dinero en segundos.</span></div>
              <ArrowRight className="mx-auto size-6 shrink-0 text-muted-foreground max-md:rotate-90" />
              <div className="flex-1 rounded-xl border border-success/25 bg-success/10 p-5"><b className="block">La CLABE del condominio</b><span className="text-sm text-muted-foreground">El dinero llega a su cuenta, a su nombre.</span></div>
            </div>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2 rounded-xl border border-dashed border-primary/40 p-4 text-sm">
              <b className="text-primary">{NAME}</b><span className="text-muted-foreground">Recibe el aviso del pago, marca la unidad en verde y guarda el recibo con su clave de rastreo.</span>
            </div>
          </Container>
        </section>

        <Container wide className="grid gap-4 py-20 md:grid-cols-2">
          <Card className="border-0 bg-brown text-brown-foreground">
            <CardContent>
              <Eyebrow className="text-amber-300">Para la administración</Eyebrow>
              <h3 className="text-2xl font-semibold tracking-tight">Sabes quién pagó sin preguntar.</h3>
              {checks(['Porcentaje de cobranza en tiempo real.', 'Lista de morosos y desde cuándo deben.', 'Importa las unidades pegando desde Excel.', 'Pagos sin identificar, separados para revisarlos.'])}
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Eyebrow className="text-success">Para los vecinos</Eyebrow>
              <h3 className="text-2xl font-semibold tracking-tight">Pagar toma lo que tarda el elevador.</h3>
              <div className="[&_svg]:text-success">
                {checks(['Un link privado con su saldo y su QR.', 'Sin descargar nada ni crear cuenta.', 'Recibo con clave de rastreo, listo para imprimir.', 'Si paga una parte, el QR se ajusta a lo que falta.'])}
              </div>
            </CardContent>
          </Card>
        </Container>

        <Container className="scroll-mt-20 pb-20" >
          <section id="preguntas" className="scroll-mt-20">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight">Preguntas frecuentes</h2>
            {faqs.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium hover:underline [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-4 text-muted-foreground">{a}</p>
              </details>
            ))}
          </section>
        </Container>

        <Container wide className="pb-20">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-primary p-8 text-primary-foreground sm:p-10">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight text-balance">Este mes, que el tablero se ponga verde solo.</h2>
              <p className="mt-2 opacity-90">Crea tu condominio, importa las unidades y genera el primer cobro hoy.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a className={btn('secondary', 'lg', 'bg-background text-foreground hover:bg-background/90')} href="/demo">Ver el demo en vivo</a>
              <a className={btn('outline', 'lg', 'border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:bg-transparent')} href="/admin">Entrar como administrador</a>
            </div>
          </div>
        </Container>
      </main>
      <footer className="border-t py-8 text-sm text-muted-foreground">
        <Container wide className="flex flex-wrap justify-between gap-2">
          <span><b className="font-semibold text-foreground">{NAME}</b>, cobranza de mantenimiento para condominios, privadas y edificios.</span>
          <span>CoDi® es una marca de Banco de México.</span>
        </Container>
      </footer>
    </Layout>
  );
}

function Login({ error }) {
  return (
    <Layout title="Entrar" nav={<><NavLink href="/">Inicio</NavLink><NavLink href="/demo">Demo en vivo</NavLink></>}>
      <Card className="mx-auto mt-6 max-w-sm">
        <CardHeader>
          <Eyebrow className="mb-1">Administración</Eyebrow>
          <CardTitle className="text-2xl">Entra a tu tablero</CardTitle>
          <CardDescription>Gestiona la cobranza de tus condominios.</CardDescription>
        </CardHeader>
        <CardContent>
          {error ? <Alert variant="destructive" className="mb-4"><TriangleAlert /><AlertTitle>{error}</AlertTitle></Alert> : null}
          <form method="post" action="/login" className="grid gap-4">
            <Field id="pw" label="Contraseña"><Input id="pw" name="password" type="password" autoFocus required /></Field>
            <Button size="lg" className="w-full">Entrar</Button>
          </form>
        </CardContent>
      </Card>
    </Layout>
  );
}

// Lista de condominios

function DemoToggle({ condo, back, size = 'sm', primary = false }) {
  return condo.is_demo ? (
    <form method="post" action={`/admin/c/${condo.id}/quitar-demo`}>
      <input type="hidden" name="back" value={back} />
      <Button variant="outline" size={size}>Quitar del demo</Button>
    </form>
  ) : (
    <form method="post" action={`/admin/c/${condo.id}/demo`}>
      <input type="hidden" name="back" value={back} />
      <Button variant={primary ? 'default' : 'outline'} size={size}>Usar como demo</Button>
    </form>
  );
}

function CondoList({ condos, flash }) {
  const hasSample = condos.some((c) => c.sample);
  return (
    <AdminLayout title="Condominios" on="all">
      <PageHeader eyebrow="Administración" title="Tus condominios" />
      <Flash ok={flash} />
      <div className="grid gap-4">
        {condos.map((c) => (
          <Card key={c.id}>
            <CardHeader>
              <CardTitle className="text-lg"><a href={`/admin/c/${c.id}`} className="hover:text-primary">{c.name}</a></CardTitle>
              <CardDescription>{KIND[c.kind] || 'Condominio'}, {c.units} unidades, cuota de {money(c.default_fee_cents)}</CardDescription>
              <CardAction className="flex flex-wrap justify-end gap-1.5 max-sm:col-start-1 max-sm:row-start-3 max-sm:justify-start">
                {c.is_demo ? <Badge variant="brand">Demo público</Badge> : null}
                {c.sample ? <Badge variant="outline">Datos de ejemplo</Badge> : null}
                <Badge variant={c.pct >= 80 ? 'success' : c.pct >= 40 ? 'warning' : 'danger'}>{c.pct}% cobrado</Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-wrap gap-2 border-t">
              <a className={btn('default', 'sm')} href={`/admin/c/${c.id}`}>Abrir</a>
              <a className={btn('outline', 'sm')} href={`/admin/c/${c.id}/ajustes`}>Editar</a>
              <DemoToggle condo={c} back="/admin" />
              <a className={btn('ghost', 'sm', 'text-destructive hover:text-destructive')} href={`/admin/c/${c.id}/ajustes#eliminar`}><Trash2 />Eliminar</a>
            </CardFooter>
          </Card>
        ))}
        {condos.length ? null : (
          <Card><CardContent className="text-muted-foreground">Todavía no tienes condominios. Crea el primero abajo.</CardContent></Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Nuevo condominio, privada o edificio</CardTitle>
            <CardDescription>Después podrás agregar sus unidades y la CLABE que recibe los pagos.</CardDescription>
          </CardHeader>
          <CardContent>
            <form method="post" action="/admin/condos" className="grid gap-4" id="nuevo">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="n-name" label="Nombre"><Input id="n-name" name="name" required placeholder="Privada Los Olivos" /></Field>
                <Field id="n-kind" label="Tipo">
                  <NativeSelect id="n-kind" name="kind" wrapperClassName="w-full">
                    {Object.entries(KIND).map(([k, v]) => <NativeSelectOption key={k} value={k}>{v}</NativeSelectOption>)}
                  </NativeSelect>
                </Field>
                <Field id="n-fee" label="Cuota mensual (MXN)"><Input id="n-fee" name="fee" type="number" min="0" step="0.01" required placeholder="1850" /></Field>
                <Field id="n-due" label="Día de vencimiento"><Input id="n-due" name="due_day" type="number" min="1" max="28" defaultValue="10" /></Field>
              </div>
              <Field id="n-address" label="Dirección (opcional)"><Input id="n-address" name="address" /></Field>
              <div><Button>Crear</Button></div>
            </form>
          </CardContent>
        </Card>

        {hasSample ? null : (
          <Card>
            <CardHeader>
              <CardTitle>Condominio de ejemplo</CardTitle>
              <CardDescription>Crea "Torres Jacarandas", con 24 departamentos, historial ficticio y cobros de prueba de {demoMoney()}.</CardDescription>
              <CardAction>
                <form method="post" action="/admin/condos/ejemplo"><Button variant="outline">Crear ejemplo</Button></form>
              </CardAction>
            </CardHeader>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

// Tablero de cobranza

function BankBadge({ condo }) {
  if (!condo.bank_account_id) return null;
  const s = BANK_STATUS[condo.bank_status] || { label: condo.bank_status, variant: 'secondary' };
  return (
    <Badge variant={s.variant}>
      <Landmark />CLABE terminación {condo.bank_clabe_last4}{condo.bank_status === 'ACTIVE' ? '' : `, ${s.label}`}
    </Badge>
  );
}

// Estado que se muestra en el tablero: un cargo sin pagar después de su vencimiento es "vencido".
function tileStatus(t, period) {
  if (!t.status) return null;
  if (t.status !== 'paid' && period?.due_date && period.due_date < todayMx()) return 'late';
  return t.status;
}
const FILTER = { paid: 'paid', pending: 'due', partial: 'due', late: 'late' };

const TILE = {
  paid: 'border-success/25 bg-success/10 [&_b]:text-success',
  partial: 'border-dashed border-warning/70 bg-card [&_b]:text-warning',
  pending: 'border-warning/30 bg-warning/12 [&_b]:text-warning',
  late: 'border-destructive/20 bg-destructive/8 [&_b]:text-destructive',
};

function Tiles({ tiles, demo, admin, condo, period }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2" data-tiles="">
      {tiles.map((t) => {
        const st = tileStatus(t, period);
        const s = STATUS[st];
        const href = admin ? `/admin/c/${condo.id}/u/${t.unit_id}` : demo && t.payable ? `/r/${t.token}?demo=1` : null;
        const cls = cn('block rounded-lg border bg-card px-3 py-2.5 transition-[transform,box-shadow]', TILE[st], href && 'hover:shadow-md hover:-translate-y-0.5');
        const owe = st === 'paid' ? money(t.amount_cents) : `Debe ${money(t.amount_cents - t.paid_cents)}`;
        const inner = (
          <>
            <b className="block text-sm font-semibold">{t.label}</b>
            {demo ? null : <span className="block truncate text-xs text-muted-foreground">{firstName(t.resident_name)}</span>}
            <span className="block text-xs font-medium">{s?.label || 'Sin cargo'}</span>
            {st ? <span className="block text-xs text-muted-foreground tabular-nums">{owe}</span> : null}
          </>
        );
        const attrs = { 'data-unit': t.unit_id, 'data-filter': FILTER[st] || 'none', title: `${t.label}: ${s?.label || 'Sin cargo'}` };
        return href
          ? <a key={t.unit_id} className={cls} href={href} {...attrs}>{inner}</a>
          : <div key={t.unit_id} className={cls} {...attrs}>{inner}</div>;
      })}
    </div>
  );
}

function Kpi({ label, value, valueClass, children }) {
  return (
    <Card className="gap-3 py-5">
      <CardHeader className="px-5">
        <CardDescription>{label}</CardDescription>
        <CardTitle className={cn('text-2xl font-semibold tabular-nums', valueClass)}>{value}</CardTitle>
      </CardHeader>
      {children ? <CardContent className="px-5">{children}</CardContent> : null}
    </Card>
  );
}

function ReminderCard({ condo, r }) {
  const settings = `/admin/c/${condo.id}/ajustes#recordatorios`;
  const d = condo.due_day;
  const days = [];
  if (condo.remind_before_days > 0) days.push(['Antes', `Día ${Math.max(1, d - condo.remind_before_days)}`]);
  if (condo.remind_on_due) days.push(['Vence', `Día ${d}`]);
  if (condo.remind_after_days > 0) days.push(['Después', `Cada ${condo.remind_after_days} d`]);
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bell className="size-4 text-muted-foreground" />Recordatorios</CardTitle>
        <CardAction><a href={settings} className={btn('link', 'sm', 'h-auto px-0')}>{condo.reminders_on ? 'Configurar' : 'Activar'}</a></CardAction>
      </CardHeader>
      <CardContent className="grid gap-3 text-sm">
        {!condo.reminders_on ? <p className="text-muted-foreground">Desactivados.</p>
          : r?.next ? <p>Próximo envío: <b>{shortDay(r.next)}</b> a {r.count} {r.count === 1 ? 'unidad' : 'unidades'}</p>
            : <p className="text-muted-foreground">No hay recordatorios pendientes.</p>}
        {condo.reminders_on && days.length ? (
          <div className="flex flex-wrap gap-1.5">
            {days.map(([k, v], i) => <Badge key={k} variant={i === 0 ? 'brand' : 'outline'} title={k}>{v}</Badge>)}
          </div>
        ) : null}
        {condo.reminders_on && r?.recent.length ? (
          <Feed>
            {r.recent.map((x, i) => (
              <FeedItem key={i} title={x.unit_label} meta={`${REMINDER[x.kind].toLowerCase()}, ${shortDay(x.day)}`}>
                <Badge variant={x.ok ? 'success' : 'danger'}>{x.ok ? 'Enviado' : 'Error'}</Badge>
              </FeedItem>
            ))}
          </Feed>
        ) : null}
      </CardContent>
    </Card>
  );
}

function DashboardLive({ condo, period, stats, tiles, feed, unmatched, delinquents, admin, demo, reminders }) {
  const filters = [['all', 'Todas'], ['due', 'Pendientes'], ['late', 'Vencidas'], ['paid', 'Pagadas']];
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={`Cobranza de ${period.name.toLowerCase()}`} value={`${stats.pct || 0}%`}>
          <Progress value={stats.pct} className="bg-success/15 [&>*]:bg-success" />
        </Kpi>
        <Kpi label="Recaudado" value={money(stats.collected)} valueClass="text-success" />
        <Kpi label={`Por cobrar, vence el ${dateLong(period.due_date)}`} value={money(stats.pending)} valueClass="text-warning" />
        <Kpi label="Unidades al corriente" value={<>{stats.paid_units || 0}<span className="text-base font-normal text-muted-foreground"> / {stats.units || 0}</span></>} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">{period.name}</CardTitle>
            <div className={cn(segList, 'max-w-full overflow-x-auto')} role="group" aria-label="Filtrar unidades" data-filters="">
              {filters.map(([f, l]) => <button key={f} type="button" className={segItem} data-f={f} aria-pressed={f === 'all' ? 'true' : 'false'}>{l}</button>)}
            </div>
          </CardHeader>
          <CardContent>
            <Tiles tiles={tiles} demo={demo} admin={admin} condo={condo} period={period} />
            <p className="mt-4 text-sm text-muted-foreground">
              {demo ? 'Toca un departamento pendiente para abrir su portal de residente y pagarlo con CoDi.'
                : 'Toca una unidad para ver sus cargos, mandarle el cobro o copiar su link.'}
            </p>
          </CardContent>
        </Card>
        <div className="grid gap-4">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-success" /></span>
                Pagos en vivo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {feed.length ? (
                <Feed>
                  {feed.map((p) => (
                    <FeedItem key={p.id} title={p.unit_label || 'Sin identificar'} meta={`${methodLabel(p.method)}, ${dateTime(p.date_paid)}`}>
                      <b className="font-semibold text-success">+{money(p.amount_cents)}</b>
                    </FeedItem>
                  ))}
                </Feed>
              ) : <p className="text-sm text-muted-foreground">Todavía no hay pagos este periodo. Aparecen aquí en cuanto llegan.</p>}
            </CardContent>
          </Card>
          {admin && !condo.sample ? <ReminderCard condo={condo} r={reminders} /> : null}
          {delinquents.length ? (
            <Card className="gap-4 border-destructive/25 bg-destructive/[0.03]">
              <CardHeader><CardTitle>Morosos, 2 meses o más</CardTitle></CardHeader>
              <CardContent>
                <Feed>
                  {delinquents.map((d) => (
                    <FeedItem key={d.id} title={admin ? <a className="hover:text-primary" href={`/admin/c/${condo.id}/u/${d.id}`}>{d.label}</a> : d.label} meta={`${d.periods_due} meses`}>
                      <b className="font-semibold text-destructive">{money(d.owed)}</b>
                    </FeedItem>
                  ))}
                </Feed>
              </CardContent>
            </Card>
          ) : null}
          {admin && unmatched.length ? (
            <Card className="gap-4">
              <CardHeader>
                <CardTitle>Pagos sin identificar</CardTitle>
                <CardDescription>Llegaron a la cuenta pero no corresponden a un cargo de {NAME}.</CardDescription>
              </CardHeader>
              <CardContent>
                <Feed>
                  {unmatched.map((p) => <FeedItem key={p.id} title={p.concept || '—'} meta={dateTime(p.date_paid)}><b className="font-semibold">{money(p.amount_cents)}</b></FeedItem>)}
                </Feed>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}

function Dashboard(data) {
  const { condo, periods, period, admin, demo, nextKeyName, unitsCount } = data;
  const anyPayable = (data.tiles || []).some((t) => t.payable);
  const body = (
    <>
      <PageHeader
        eyebrow={`${KIND[condo.kind] || 'Condominio'}${condo.address ? `, ${condo.address}` : ''}`}
        title={condo.name}
        description={(
          <div className="mt-2 flex flex-wrap gap-1.5">
            {admin ? null : <BankBadge condo={condo} />}
            <Badge variant="outline">Cuota {money(condo.default_fee_cents)}</Badge>
            {admin && condo.is_demo ? <Badge variant="brand" asChild><a href="/demo">Demo público</a></Badge> : null}
          </div>
        )}
      >
        {periods.length ? (
          <form method="get">
            <NativeSelect name="p" defaultValue={period?.id} data-autosubmit="" aria-label="Periodo" className="min-w-40">
              {periods.map((p) => <NativeSelectOption key={p.id} value={p.id}>{p.name}</NativeSelectOption>)}
            </NativeSelect>
          </form>
        ) : null}
        {admin && period ? (
          <Button variant="outline" className="noprint" data-post={`/admin/c/${condo.id}/p/${period.id}/push`} data-confirm="¿Enviar la notificación de cobro CoDi a todas las unidades pendientes con celular?">
            <Send />Enviar cobro a pendientes
          </Button>
        ) : null}
        {admin ? (
          <form method="post" action={`/admin/c/${condo.id}/periodo`} className="noprint"><Button><CalendarPlus />Generar cobro de {nextKeyName}</Button></form>
        ) : null}
      </PageHeader>

      {demo ? (
        <Card className="mb-6 border-primary/40 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Paga una unidad y mira el tablero</CardTitle>
            <CardDescription className="max-w-2xl text-base">
              {condo.sample
                ? `El edificio es de ejemplo, pero los cobros son reales. Elige un departamento pendiente, págalo con ${demoMoney()} desde la app de tu banco y mira cómo cambia el tablero.`
                : 'Los cobros de este condominio son reales. Elige una unidad pendiente, paga su cuota desde la app de tu banco y mira cómo cambia el tablero.'}
            </CardDescription>
            <CardAction className="max-md:col-start-1 max-md:row-start-3 max-md:mt-3 max-md:justify-self-start">
              {anyPayable
                ? <a className={btn('default', 'lg')} href="/demo/probar">Pagar una unidad<ArrowRight /></a>
                : <Badge variant="success">Todas las unidades están al corriente</Badge>}
            </CardAction>
          </CardHeader>
        </Card>
      ) : null}

      {period ? (
        <div id="live" data-live-src={data.liveSrc}><DashboardLive {...data} /></div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Aún no hay cobros</CardTitle>
            <CardDescription>
              {unitsCount ? 'Genera el cobro del mes para crear el cargo de cada unidad.'
                : <>Primero <a className={link} href={`/admin/c/${condo.id}/unidades`}>agrega las unidades</a>.</>}
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </>
  );
  const bodyProps = { 'data-sse': `/events/condo/${condo.id}` };
  return admin
    ? <AdminLayout title={condo.name} condo={condo} on="dash" bodyProps={bodyProps}>{body}</AdminLayout>
    : <Layout title={condo.name} wide bodyProps={bodyProps} nav={<><NavLink href="/">Inicio</NavLink><a href="/admin" className={btn('default', 'sm')}>Administradores</a></>}>{body}</Layout>;
}

// Unidades

function UnitsPage({ condo, units, flash }) {
  return (
    <AdminLayout title={`Unidades de ${condo.name}`} condo={condo} on="units">
      <PageHeader eyebrow={condo.name} title="Unidades" description="Cada unidad tiene su link privado para ver su saldo y pagar.">
        <Badge variant="outline">{units.length} activas</Badge>
      </PageHeader>
      <Flash ok={flash} />
      <Card className="py-0">
        {units.length ? (
          <Table className={tableEdges}>
            <TableHeader>
              <TableRow>
                <TableHead>Unidad</TableHead><TableHead>Residente</TableHead><TableHead>Celular CoDi</TableHead>
                <TableHead className="text-right">Cuota</TableHead><TableHead className="text-right">Saldo</TableHead><TableHead className="text-right">Link del residente</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.map((u) => (
                <TableRow key={u.id}>
                  <TableCell><a className="font-medium hover:text-primary" href={`/admin/c/${condo.id}/u/${u.id}`}>{u.label}</a></TableCell>
                  <TableCell>{u.resident_name || <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="tabular-nums">{u.phone || <span className="text-muted-foreground">sin celular</span>}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(u.fee_cents ?? condo.default_fee_cents)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {u.balance > 0 ? <Badge variant="warning">Debe {money(u.balance)}</Badge>
                      : u.balance < 0 ? <Badge variant="success">A favor {money(-u.balance)}</Badge>
                        : <Badge variant="success">Al corriente</Badge>}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      <Button variant="outline" size="sm" data-copy={portalUrl(u.token)}><Copy />Copiar</Button>
                      <a className={btn('outline', 'sm')} target="_blank" rel="noopener" href={waLink(u, `Hola ${firstName(u.resident_name)}, este es tu portal de mantenimiento de ${condo.name}. Ahí puedes ver tu saldo y pagar con CoDi: ${portalUrl(u.token)}`)}>
                        <MessageCircle />WhatsApp
                      </a>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : <CardContent className="py-6 text-muted-foreground">Aún no hay unidades. Agrégalas una por una o importa tu lista.</CardContent>}
      </Card>

      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Agregar una unidad</CardTitle></CardHeader>
          <CardContent>
            <form method="post" action={`/admin/c/${condo.id}/unidades`} className="grid gap-4">
              <Field id="u-label" label="Unidad"><Input id="u-label" name="label" required placeholder="Torre A 302 o Casa 14" /></Field>
              <Field id="u-name" label="Residente"><Input id="u-name" name="resident_name" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="u-phone" label="Celular (10 dígitos)"><Input id="u-phone" name="phone" inputMode="numeric" pattern="[0-9 ]{10,14}" placeholder="5512345678" /></Field>
                <Field id="u-fee" label="Cuota especial (opcional)"><Input id="u-fee" name="fee" type="number" min="0" step="0.01" placeholder={(condo.default_fee_cents / 100).toFixed(2)} /></Field>
              </div>
              <div><Button>Agregar</Button></div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Importar lista</CardTitle>
            <CardDescription>
              Una unidad por renglón: <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">unidad, residente, celular, cuota</code>.
              Puedes pegar desde Excel o Google Sheets. Si la unidad ya existe, se actualiza.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form method="post" action={`/admin/c/${condo.id}/unidades/importar`} className="grid gap-4">
              <Textarea name="csv" aria-label="Lista de unidades" className="min-h-36 font-mono text-xs" placeholder={'A-101, María López, 5512345678\nA-102, José Pérez, 5598765432, 2100'} />
              <div><Button>Importar</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function UnitDetail({ condo, unit, charges, payments, reminders = [], balance }) {
  return (
    <AdminLayout title={unit.label} condo={condo} on="units">
      <a href={`/admin/c/${condo.id}/unidades`} className={btn('ghost', 'sm', '-ml-3 mb-3 text-muted-foreground')}><ChevronLeft />Unidades</a>
      <PageHeader title={unit.label} description={`${unit.resident_name || 'Sin residente'}, ${unit.phone ? `cel. ${unit.phone}` : 'sin celular'}`}>
        <a className={btn('outline')} href={`/r/${unit.token}`} target="_blank"><ExternalLink />Ver portal del residente</a>
        <Button variant="outline" data-copy={portalUrl(unit.token)}><Copy />Copiar link</Button>
      </PageHeader>
      <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Kpi label={balance < 0 ? `Saldo a favor ${money(-balance)}` : 'Saldo pendiente'} value={balance > 0 ? money(balance) : 'Al corriente'} valueClass={balance > 0 ? 'text-warning' : 'text-success'} />
        </div>
        <Card className="pb-0">
          <CardHeader><CardTitle>Cargos</CardTitle></CardHeader>
          <Table className={tableEdges}>
            <TableHeader>
              <TableRow><TableHead>Periodo</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Monto</TableHead><TableHead className="text-right">Pagado</TableHead><TableHead className="text-right">Push</TableHead><TableHead /></TableRow>
            </TableHeader>
            <TableBody>
              {charges.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.period_name} {c.is_sample ? <Badge variant="outline">ejemplo</Badge> : null}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right tabular-nums">{money(c.amount_cents)}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(c.paid_cents)}</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">{c.push_count ? `${c.push_count}, el último el ${dateTime(c.last_push_at)}` : '—'}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      {c.status !== 'paid' && !c.is_sample && unit.phone ? <Button variant="outline" size="sm" data-post={`/admin/charges/${c.id}/push`}><Send />Enviar push</Button> : null}
                      {c.status !== 'paid' && config.peyMock && !c.is_sample ? <Button variant="secondary" size="sm" data-post={`/dev/simulate/${c.id}`}>Simular pago</Button> : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Card className={payments.length ? 'pb-0' : ''}>
          <CardHeader><CardTitle>Pagos</CardTitle></CardHeader>
          {payments.length ? (
            <Table className={tableEdges}>
              <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Método</TableHead><TableHead>Clave de rastreo</TableHead><TableHead className="text-right">Monto</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{dateTime(p.date_paid)}</TableCell>
                    <TableCell>{methodLabel(p.method)}</TableCell>
                    <TableCell className="font-mono text-xs">{p.tracking_key || '—'}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(p.amount_cents)}</TableCell>
                    <TableCell className="text-right"><a className={btn('outline', 'sm')} href={`/r/${unit.token}/recibo/${p.id}`}><Receipt />Recibo</a></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : <CardContent className="text-sm text-muted-foreground">Sin pagos registrados.</CardContent>}
        </Card>
        {reminders.length ? (
          <Card className="pb-0">
            <CardHeader><CardTitle>Recordatorios automáticos</CardTitle></CardHeader>
            <Table className={tableEdges}>
              <TableHeader><TableRow><TableHead>Día</TableHead><TableHead>Cuota</TableHead><TableHead>Tipo</TableHead><TableHead>Resultado</TableHead></TableRow></TableHeader>
              <TableBody>
                {reminders.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{dateLong(r.day)}</TableCell>
                    <TableCell>{r.period_name}</TableCell>
                    <TableCell>{REMINDER[r.kind]}</TableCell>
                    <TableCell>{r.ok ? <Badge variant="success">Enviado</Badge> : <Badge variant="danger" title={r.error || ''}>Error</Badge>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        ) : null}
      </div>
    </AdminLayout>
  );
}

// Ajustes

function Check2({ name, checked, children }) {
  return (
    <label className="flex items-center gap-2.5 text-sm font-medium">
      <input type="checkbox" name={name} value="1" defaultChecked={Boolean(checked)} className="size-4 rounded border-input accent-primary" />
      {children}
    </label>
  );
}

function SettingsPage({ condo, flash, error, testClabe, counts }) {
  const s = BANK_STATUS[condo.bank_status];
  const back = `/admin/c/${condo.id}/ajustes`;
  return (
    <AdminLayout title={`Ajustes de ${condo.name}`} condo={condo} on="settings">
      <PageHeader eyebrow={condo.name} title="Ajustes" />
      <Flash ok={flash} error={error} />
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Datos del condominio</CardTitle>
            <CardDescription>El cambio de cuota aplica a los cobros que generes de aquí en adelante.</CardDescription>
          </CardHeader>
          <CardContent>
            <form method="post" action={`/admin/c/${condo.id}/ajustes`} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="s-name" label="Nombre"><Input id="s-name" name="name" defaultValue={condo.name} required /></Field>
                <Field id="s-kind" label="Tipo">
                  <NativeSelect id="s-kind" name="kind" defaultValue={condo.kind} wrapperClassName="w-full">
                    {Object.entries(KIND).map(([k, v]) => <NativeSelectOption key={k} value={k}>{v}</NativeSelectOption>)}
                  </NativeSelect>
                </Field>
                <Field id="s-fee" label="Cuota mensual (MXN)"><Input id="s-fee" name="fee" type="number" min="0" step="0.01" defaultValue={(condo.default_fee_cents / 100).toFixed(2)} /></Field>
                <Field id="s-due" label="Día de vencimiento"><Input id="s-due" name="due_day" type="number" min="1" max="28" defaultValue={condo.due_day} /></Field>
              </div>
              <Field id="s-address" label="Dirección"><Input id="s-address" name="address" defaultValue={condo.address || ''} /></Field>
              <div><Button>Guardar</Button></div>
            </form>
          </CardContent>
        </Card>

        <Card id="recordatorios" className="scroll-mt-20">
          <CardHeader>
            <CardTitle>Recordatorios automáticos</CardTitle>
            <CardDescription>
              {condo.sample ? 'El condominio de ejemplo no manda recordatorios.'
                : 'A las unidades que no han pagado se les vuelve a mandar el cobro CoDi a su celular. Se envían entre 9:00 y 20:00 (hora del centro), como máximo 6 veces por cuota y hasta un mes después del vencimiento.'}
            </CardDescription>
          </CardHeader>
          {condo.sample ? null : (
            <CardContent>
              <form method="post" action={`/admin/c/${condo.id}/recordatorios`} className="grid gap-4">
                <Check2 name="reminders_on" checked={condo.reminders_on}>Mandar recordatorios automáticos</Check2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="r-before" label="Días antes de vencer (0 = no)"><Input id="r-before" name="remind_before_days" type="number" min="0" max="15" defaultValue={condo.remind_before_days} /></Field>
                  <Field id="r-after" label="Después de vencer, cada (días, 0 = no)"><Input id="r-after" name="remind_after_days" type="number" min="0" max="15" defaultValue={condo.remind_after_days} /></Field>
                </div>
                <Check2 name="remind_on_due" checked={condo.remind_on_due}>También el día que vence (día {condo.due_day})</Check2>
                <div><Button>Guardar recordatorios</Button></div>
              </form>
            </CardContent>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cuenta que recibe los pagos</CardTitle>
            <CardDescription>
              Los pagos CoDi llegan directo a esta CLABE: {NAME} nunca toca el dinero. Registrar una cuenta nueva con Banxico tarda hasta 5 días hábiles.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {condo.bank_account_id ? (
              <Alert variant={s?.variant === 'success' ? 'success' : s?.variant === 'danger' ? 'destructive' : 'warning'}>
                <Landmark />
                <AlertTitle>CLABE terminación {condo.bank_clabe_last4} ({condo.bank_alias}): {s?.label || condo.bank_status}</AlertTitle>
                <AlertDescription>
                  <form method="post" action={`/admin/c/${condo.id}/banco/refrescar`} className="mt-1">
                    <Button variant="outline" size="sm"><RefreshCw />Actualizar estado</Button>
                  </form>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert><Landmark /><AlertDescription>Este condominio todavía no tiene CLABE propia. Mientras tanto, los pagos llegan a la cuenta que diste de alta en pey.</AlertDescription></Alert>
            )}
            <div className="grid items-start gap-4 md:grid-cols-2">
              <Card className="bg-muted/40 shadow-none">
                <CardHeader>
                  <CardTitle>Probar hoy mismo</CardTitle>
                  <CardDescription>
                    Usa la CLABE pública de prueba de pey ({testClabe.clabe}). Se activa de inmediato.{' '}
                    <b className="text-foreground">Los pagos que lleguen ahí no se devuelven</b>: usa montos de $0.01.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <form method="post" action={`/admin/c/${condo.id}/banco/prueba`}><Button variant="outline">Usar CLABE de prueba de pey</Button></form>
                </CardFooter>
              </Card>
              <Card className="bg-muted/40 shadow-none">
                <CardHeader><CardTitle>CLABE del condominio</CardTitle></CardHeader>
                <CardContent>
                  <form method="post" action={`/admin/c/${condo.id}/banco`} className="grid gap-4">
                    <Field id="b-alias" label="Alias"><Input id="b-alias" name="alias" required placeholder="Cuenta mantenimiento" /></Field>
                    <Field id="b-name" label="Titular"><Input id="b-name" name="name" required placeholder="Asociación de Condóminos ..." /></Field>
                    <Field id="b-clabe" label="CLABE (18 dígitos)"><Input id="b-clabe" name="clabe" required inputMode="numeric" pattern="[0-9]{18}" /></Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="b-entity" label="Tipo">
                        <NativeSelect id="b-entity" name="entity" wrapperClassName="w-full">
                          <NativeSelectOption value="BUSINESS">Persona moral</NativeSelectOption>
                          <NativeSelectOption value="PERSON">Persona física</NativeSelectOption>
                        </NativeSelect>
                      </Field>
                      <Field id="b-rfc" label="RFC (opcional)"><Input id="b-rfc" name="taxId" maxLength={13} /></Field>
                    </div>
                    <div><Button>Registrar CLABE</Button></div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Card id="demo" className="scroll-mt-20">
          <CardHeader>
            <CardTitle>Demo público</CardTitle>
            <CardDescription>
              La página <a className={link} href="/demo">/demo</a> muestra el tablero de un condominio para que cualquiera pruebe un cobro real. Solo puede haber uno a la vez.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {condo.is_demo ? (
              <Alert variant="brand"><CircleCheck /><AlertTitle>Este condominio es el que se muestra en /demo.</AlertTitle></Alert>
            ) : condo.sample ? null : (
              <Alert variant="warning">
                <TriangleAlert />
                <AlertDescription>
                  Si lo usas como demo, cualquiera con el link verá el tablero y podrá abrir el portal de las unidades con cobros pendientes para pagarlas por el monto real de la cuota. Los nombres de los residentes no se muestran en el tablero.
                </AlertDescription>
              </Alert>
            )}
            <div><DemoToggle condo={condo} back={back} size="default" primary /></div>
          </CardContent>
        </Card>

        <Card id="eliminar" className="scroll-mt-20 border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive">Eliminar condominio</CardTitle>
            <CardDescription>
              Se borran sus {counts.units} unidades, {counts.charges} cobros y {counts.payments} pagos registrados, junto con los links de los residentes y sus recibos. No se puede deshacer.
              El dinero que ya se cobró sigue en la cuenta bancaria.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form method="post" action={`/admin/c/${condo.id}/eliminar`} className="grid gap-4">
              <Field id="confirm" label={<span>Para confirmar, escribe <b>{condo.name}</b></span>}><Input id="confirm" name="confirm" autoComplete="off" required /></Field>
              <div><Button variant="destructive"><Trash2 />Eliminar definitivamente</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

// Portal del residente

function dueHint(iso) {
  const days = Math.round((new Date(`${iso}T12:00:00Z`) - new Date(`${todayMx()}T12:00:00Z`)) / 86400000);
  if (days > 1) return `Vence el ${dateLong(iso)}, en ${days} días.`;
  if (days === 1) return `Vence mañana, ${dateLong(iso)}.`;
  if (days === 0) return 'Vence hoy.';
  return `Venció el ${dateLong(iso)}.`;
}

function PayTabs({ id }) {
  const tabs = [['push', 'A mi banco'], ['qr', 'Código QR'], ['link', 'Link']];
  return (
    <div className={cn(segList, 'mt-1 grid w-full grid-cols-3')} role="tablist" aria-label="Forma de pago" data-tabs="">
      {tabs.map(([k, l], i) => (
        <button key={k} type="button" role="tab" className={segItem} aria-selected={i === 0 ? 'true' : 'false'} aria-controls={`p-${k}-${id}`} data-tab={k}>{l}</button>
      ))}
    </div>
  );
}

function Portal({ unit, condo, charges, payments, balance, qrs, demo, justPaid, confirming }) {
  const payable = charges.filter((c) => c.status !== 'paid' && !c.is_sample);
  const legacy = charges.filter((c) => c.status !== 'paid' && c.is_sample);
  const greeting = !demo && unit.resident_name ? `Hola, ${firstName(unit.resident_name)}` : 'Tu mantenimiento';
  return (
    <Layout
      title={`${unit.label}, ${condo.name}`}
      nav={demo ? <a href="/demo" className={btn('ghost', 'sm')}><ChevronLeft />Volver al tablero</a> : null}
      bodyProps={{ 'data-sse': `/events/unit/${unit.token}`, 'data-portal': '1' }}
    >
      <div className="mx-auto grid max-w-md gap-4">
        <div className="rounded-xl bg-brown p-6 text-brown-foreground">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate opacity-80">{condo.name}</span>
            <span className="shrink-0 rounded-md bg-white/12 px-2 py-0.5 font-semibold">{unit.label}</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">{greeting}</h1>
        </div>
        {demo ? <Alert variant="brand"><Smartphone /><AlertDescription>Así ve su portal cada residente. El cobro es real y lo pagas con CoDi desde tu banco.</AlertDescription></Alert> : null}
        {confirming ? <Alert variant="warning"><RefreshCw /><AlertDescription>Estamos confirmando tu pago con el banco. Esta página se actualiza sola en cuanto llegue.</AlertDescription></Alert> : null}
        {justPaid ? (
          <Card className="text-center">
            <CardContent>
              <PaidCheck />
              <h2 className="text-xl font-semibold">¡Pago recibido!</h2>
              <p className="mt-1 text-muted-foreground">Confirmado por CoDi. Tu recibo ya está disponible abajo.</p>
              {demo ? <a className={btn('default', 'default', 'mt-4')} href="/demo">Ver el tablero actualizado</a> : null}
            </CardContent>
          </Card>
        ) : null}

        {payable.length ? payable.map((c) => (
          <Card key={c.id} data-charge={c.id} className={justPaid ? '' : 'shadow-md'}>
            <CardHeader>
              <CardDescription>Mantenimiento {c.period_name.toLowerCase()}</CardDescription>
              <CardTitle className="text-4xl font-semibold tracking-tight tabular-nums">{money(c.amount_cents - c.paid_cents)}</CardTitle>
              <CardAction><StatusBadge status={c.status} /></CardAction>
              <p className="text-sm text-muted-foreground">{dueHint(c.due_date)}{c.paid_cents ? ` Ya pagaste ${money(c.paid_cents)}.` : ''}</p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <PayTabs id={c.id} />
              <div className="grid gap-3" role="tabpanel" id={`p-push-${c.id}`} data-panel="push">
                <div>
                  <h3 className="font-medium">Recibe el cobro en tu celular</h3>
                  <p className="text-sm text-muted-foreground">Te llega una notificación CoDi en la app de tu banco. Solo la aceptas.</p>
                </div>
                <form className="grid gap-3" data-push={`/r/${unit.token}/push/${c.id}`}>
                  <Input name="phone" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" placeholder="Celular a 10 dígitos" defaultValue={demo ? '' : unit.phone || ''} required aria-label="Celular a 10 dígitos" className="h-10" />
                  <Button size="lg" className="w-full"><Send />Enviarme el cobro</Button>
                  <div data-waiting="" hidden>
                    <Alert variant="brand"><LoaderCircle className="animate-spin" /><AlertDescription className="font-medium">Abre la app de tu banco y acepta el cobro. Esta página se actualiza sola.</AlertDescription></Alert>
                  </div>
                </form>
              </div>
              <div className="grid gap-3" role="tabpanel" id={`p-qr-${c.id}`} data-panel="qr" data-hidden="">
                <OrDivider className="no-js-only my-0">o escanea con la app de tu banco</OrDivider>
                {qrs[c.id]
                  ? <div className="qr mx-auto w-full max-w-64 rounded-xl border bg-white p-3" aria-label="Código QR CoDi" dangerouslySetInnerHTML={{ __html: qrs[c.id] }} />
                  : <Alert variant="destructive"><TriangleAlert /><AlertDescription>No se pudo generar el QR. Intenta de nuevo en un momento.</AlertDescription></Alert>}
                <p className="text-center text-xs text-muted-foreground">Abre tu app bancaria, busca “CoDi” o “Pagar con QR” y escanéalo.</p>
                <Button variant="outline" className="w-full" data-post={`/r/${unit.token}/verificar/${c.id}`}><RefreshCw />Ya pagué, verificar</Button>
              </div>
              <div className="grid gap-3" role="tabpanel" id={`p-link-${c.id}`} data-panel="link" data-hidden="">
                <OrDivider className="no-js-only my-0">o desde una página de pago</OrDivider>
                <p className="text-sm text-muted-foreground">Para pagar desde otro dispositivo, con tarjeta, o mandárselo a quien te ayuda a pagar.</p>
                <Button size="lg" className="w-full" data-link={`/r/${unit.token}/link/${c.id}`}><ExternalLink />Abrir link de pago</Button>
                {demo ? null : (
                  <a className={btn('outline', 'default', 'w-full')} target="_blank" rel="noopener"
                    href={`https://wa.me/?text=${encodeURIComponent(`Mantenimiento de ${unit.label} en ${condo.name}. Aquí puedes ver el saldo y pagarlo: ${portalUrl(unit.token)}`)}`}>
                    <MessageCircle />Compartir por WhatsApp
                  </a>
                )}
                <Button variant="outline" className="w-full" data-post={`/r/${unit.token}/verificar/${c.id}`}><RefreshCw />Ya pagué, verificar</Button>
              </div>
            </CardContent>
            {config.peyMock ? (
              <CardFooter className="border-t">
                <Button variant="ghost" className="w-full" data-post={`/dev/simulate/${c.id}`}>Simular pago (modo simulado)</Button>
              </CardFooter>
            ) : null}
          </Card>
        )) : !justPaid ? (
          <Card className="text-center">
            <CardContent>
              <PaidCheck />
              <h2 className="text-xl font-semibold">Estás al corriente</h2>
              <p className="mt-1 text-muted-foreground">No tienes cuotas pendientes.</p>
            </CardContent>
          </Card>
        ) : null}

        {legacy.length ? (
          <Card className="gap-4">
            <CardHeader><CardTitle>Adeudos anteriores</CardTitle><CardDescription>Datos de ejemplo del demo.</CardDescription></CardHeader>
            <CardContent>
              <Feed>{legacy.map((c) => <FeedItem key={c.id} title={c.period_name}><b className="font-semibold">{money(c.amount_cents - c.paid_cents)}</b></FeedItem>)}</Feed>
            </CardContent>
          </Card>
        ) : null}
        {balance < 0 ? <Alert variant="success"><CircleCheck /><AlertTitle>Tienes un saldo a favor de {money(-balance)}.</AlertTitle></Alert> : null}

        <Card className="gap-4">
          <CardHeader><CardTitle>Tus pagos</CardTitle></CardHeader>
          <CardContent>
            {payments.length ? (
              <Feed>
                {payments.map((p) => (
                  <FeedItem key={p.id} title={p.period_name || 'Pago'} meta={`${methodLabel(p.method)}, ${dateTime(p.date_paid)}`}>
                    <div className="flex items-center gap-2">
                      <b className="font-semibold">{money(p.amount_cents)}</b>
                      <a className={btn('outline', 'sm')} href={`/r/${unit.token}/recibo/${p.id}`}>Recibo</a>
                    </div>
                  </FeedItem>
                ))}
              </Feed>
            ) : <p className="text-sm text-muted-foreground">Aún no hay pagos.</p>}
          </CardContent>
        </Card>
        <p className="mt-2 text-center text-xs text-muted-foreground">Pagas con CoDi® desde la app de tu banco, sin comisiones. El dinero llega directo a la cuenta del condominio.</p>
      </div>
    </Layout>
  );
}

function ReceiptPage({ unit, condo, payment }) {
  const rows = [
    ['Unidad', unit.label],
    unit.resident_name ? ['Residente', unit.resident_name] : null,
    ['Concepto', payment.concept || `Mantenimiento ${payment.period_name || ''}`],
    ['Fecha', dateTime(payment.date_paid)],
    ['Método', methodLabel(payment.method)],
    payment.tracking_key ? ['Clave de rastreo', payment.tracking_key] : null,
    payment.num_ref ? ['Referencia', payment.num_ref] : null,
    ['Folio', payment.transaction_id],
  ].filter(Boolean);
  return (
    <Layout title="Recibo" nav={<a href={`/r/${unit.token}`} className={btn('ghost', 'sm')}><ChevronLeft />Mi portal</a>}>
      <Card className="mx-auto max-w-md print:border-0 print:shadow-none">
        <CardHeader>
          <CardDescription>{condo.name}</CardDescription>
          <CardTitle className="text-xl">Recibo de pago</CardTitle>
          <CardAction><Badge variant="success">Pagado</Badge></CardAction>
        </CardHeader>
        <CardContent>
          <div className="mb-5 text-4xl font-semibold tracking-tight tabular-nums">{money(payment.amount_cents)}</div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right break-all tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
        <CardFooter className="noprint">
          <Button variant="outline" className="w-full" data-print=""><Printer />Imprimir o guardar PDF</Button>
        </CardFooter>
      </Card>
    </Layout>
  );
}

function MockLinkPage({ link: l }) {
  return (
    <Layout title="Link de pago (simulado)">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardDescription>Página de pago simulada. En producción esta página es de pey.</CardDescription>
          <CardTitle className="text-2xl">Pagar {money(Math.round(l.amount * 100))}</CardTitle>
        </CardHeader>
        <CardContent>
          <form method="post" action={`/dev/link/${l.id}/pagar`} className="grid gap-2">
            <Button size="lg" className="w-full" name="method" value="CODI">Pagar con CoDi</Button>
            <Button size="lg" variant="outline" className="w-full" name="method" value="CARD">Pagar con tarjeta</Button>
          </form>
        </CardContent>
        <CardFooter><a className={btn('link', 'sm', 'px-0')} href={l.backUrl}>Regresar</a></CardFooter>
      </Card>
    </Layout>
  );
}

function Message({ title, text }) {
  return (
    <Card className="mx-auto mt-6 max-w-md">
      <CardHeader><CardTitle className="text-xl">{title}</CardTitle><CardDescription>{text}</CardDescription></CardHeader>
      <CardFooter><a className={btn('outline')} href="/">Ir al inicio</a></CardFooter>
    </Card>
  );
}

// Funciones que usa el servidor: regresan el HTML listo para enviar.
export const landing = () => page(<Landing />);
export const login = (props) => page(<Login {...props} />);
export const condoList = (props) => page(<CondoList {...props} />);
export const dashboard = (data) => page(<Dashboard {...data} />);
export const dashboardLive = (data) => fragment(<DashboardLive {...data} />);
export const unitsPage = (props) => page(<UnitsPage {...props} />);
export const unitDetail = (props) => page(<UnitDetail {...props} />);
export const settingsPage = (props) => page(<SettingsPage {...props} />);
export const portal = (props) => page(<Portal {...props} />);
export const receipt = (props) => page(<ReceiptPage {...props} />);
export const mockLinkPage = (l) => page(<MockLinkPage link={l} />);
export const noDemo = () => page(<Layout title="Demo" nav={<PublicNav />}><Message title="No hay demo por ahora" text="Vuelve más tarde o escríbenos para verlo funcionando." /></Layout>);
export const notFound = () => page(<Layout title="No encontrado"><Message title="No encontrado" text="El link no existe o ya no está disponible." /></Layout>);
