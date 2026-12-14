import {
  ArrowRight, Bell, Building2, CalendarPlus, ChevronLeft, CircleCheck, Copy, ExternalLink, Landmark,
  LogOut, MessageCircle, Printer, Receipt, RefreshCw, Send, Smartphone, Trash2, TriangleAlert, Users,
} from 'lucide-react';
import { config } from '../config.js';
import { money, dateTime, dateLong, STATUS, BANK_STATUS, methodLabel, REMINDER } from './format.js';
import { Layout, NavLink, PageHeader, Field, OrDivider, NAME, page, fragment } from './layout.jsx';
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
const shortDay = (iso) => new Intl.DateTimeFormat('es-MX', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${iso}T00:00:00Z`));
const btn = (variant = 'default', size = 'default', className) => cn(buttonVariants({ variant, size }), className);
// Tablas dentro de tarjetas: aire a los lados de la primera y última columna.
const tableEdges = '[&_tr>*:first-child]:pl-6 [&_tr>*:last-child]:pr-6';

function AdminNav({ condo, on }) {
  if (!condo) {
    return (
      <>
        <NavLink href="/admin" active>Condominios</NavLink>
        <a href="/logout" className={btn('ghost', 'sm')}><LogOut />Salir</a>
      </>
    );
  }
  return (
    <>
      <NavLink href={`/admin/c/${condo.id}`} active={on === 'dash'}>Cobranza</NavLink>
      <NavLink href={`/admin/c/${condo.id}/unidades`} active={on === 'units'}>Unidades</NavLink>
      <NavLink href={`/admin/c/${condo.id}/ajustes`} active={on === 'settings'}>Ajustes</NavLink>
      <NavLink href="/admin">Todos</NavLink>
    </>
  );
}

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

// Portada

function Landing() {
  const tiles = ['ok', 'ok', 'due', 'ok', 'ok', 'warn', 'ok', 'due', 'ok', 'ok', 'ok', 'ok'];
  const tileColor = { ok: 'bg-emerald-300', due: 'bg-red-300', warn: 'bg-amber-300' };
  const month = [
    ['Día 1, 9:00', 'La administración genera el cobro de diciembre. Cada unidad recibe su cargo con su propia referencia.'],
    ['Día 1, 9:01', 'A Mariana, del A-302, le llega la notificación de cobro en su banco. Paga desde el elevador.'],
    ['Día 1, 9:01', 'Su departamento se pone en verde en el tablero y su recibo queda guardado con la clave de rastreo SPEI.'],
    ['Día 7', 'A los que todavía no pagan les llega un recordatorio automático con el mismo cobro, listo para aceptar.'],
    ['Día 10', 'Vence la cuota. La administración ya sabe cuánto entró, quién debe y desde cuándo.'],
  ];
  return (
    <Layout nav={<><NavLink href="/demo">Demo en vivo</NavLink><a href="/admin" className={btn('outline', 'sm')}>Administradores</a></>}>
      <section className="grid items-center gap-12 pt-4 pb-14 md:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)]">
        <div>
          <Badge variant="brand" className="mb-5">Pagos con CoDi, directo a la cuenta del condominio</Badge>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            El mantenimiento, cobrado entre vecinos.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            El día 1 a cada departamento le llega su cuota como cobro CoDi en la app de su banco.
            La acepta, el dinero cae en la cuenta del condominio en segundos y en el tablero de la administración su unidad se pone en verde.
          </p>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">Nadie manda capturas de pantalla ni hay que cuadrar transferencias en Excel.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className={btn('default', 'lg')} href="/demo">Ver el demo en vivo<ArrowRight /></a>
            <a className={btn('outline', 'lg')} href="/admin">Entrar como administrador</a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-xs rotate-2 rounded-[2rem] bg-brown p-5 text-brown-foreground shadow-xl max-md:rotate-0" aria-hidden="true">
          <div className="grid gap-0.5 rounded-2xl bg-card p-4 text-sm text-card-foreground">
            <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>Tu banco</span><span>ahora</span></div>
            <b>Solicitud de cobro CoDi</b>
            <span>Torres Jacarandas</span>
            <span className="text-muted-foreground">Mant Dic 2026 A-302</span>
            <div className="my-2 text-3xl font-semibold tracking-tight tabular-nums">$1,850.00</div>
            <div className="grid grid-cols-2 gap-2">
              <span className="rounded-md bg-secondary py-2 text-center font-medium">Rechazar</span>
              <span className="rounded-md bg-primary py-2 text-center font-medium text-primary-foreground">Pagar</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-6 gap-1.5">
            {tiles.map((c, i) => <i key={i} className={cn('aspect-square rounded-md', tileColor[c])} />)}
          </div>
          <p className="mt-3 text-center text-xs opacity-75">9 de 12 departamentos al corriente</p>
        </div>
      </section>

      <section className="border-t py-12">
        <h2 className="text-2xl font-semibold tracking-tight">Así se ve un mes</h2>
        <ol className="mt-6 max-w-3xl">
          {month.map(([when, text], i) => (
            <li key={i} className="grid gap-1 border-b border-dashed py-4 last:border-0 sm:grid-cols-[7rem_1fr] sm:gap-6">
              <span className="font-medium text-primary tabular-nums">{when}</span>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 border-t pt-12 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Building2 className="mb-2 size-6 text-primary" />
            <CardTitle className="text-lg">Para la administración</CardTitle>
            <CardDescription className="text-base">
              Ve el porcentaje de cobranza en tiempo real y la lista de morosos. El dinero entra directo a la CLABE del condominio: {NAME} nunca lo toca.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Users className="mb-2 size-6 text-primary" />
            <CardTitle className="text-lg">Para los vecinos</CardTitle>
            <CardDescription className="text-base">
              Cada unidad tiene un link privado con su saldo, su QR para pagar y sus recibos. No hay que descargar nada ni crear cuenta.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    </Layout>
  );
}

function Login({ error }) {
  return (
    <Layout title="Entrar">
      <Card className="mx-auto mt-6 max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Administración</CardTitle>
          <CardDescription>Entra para gestionar la cobranza de tus condominios.</CardDescription>
        </CardHeader>
        <CardContent>
          {error ? <Alert variant="destructive" className="mb-4"><TriangleAlert /><AlertTitle>{error}</AlertTitle></Alert> : null}
          <form method="post" action="/login" className="grid gap-4">
            <Field id="pw" label="Contraseña"><Input id="pw" name="password" type="password" autoFocus required /></Field>
            <Button wrapperClassName="w-full">Entrar</Button>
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
    <Layout title="Condominios" nav={<AdminNav />}>
      <PageHeader title="Tus condominios" description="Elige uno para ver su cobranza, o da de alta uno nuevo." />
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
              <a className={btn('outline', 'sm')} href={`/admin/c/${c.id}`}>Abrir</a>
              <a className={btn('outline', 'sm')} href={`/admin/c/${c.id}/ajustes`}>Editar</a>
              <DemoToggle condo={c} back="/admin" />
              <a className={btn('ghost', 'sm', 'text-destructive hover:text-destructive')} href={`/admin/c/${c.id}/ajustes#eliminar`}><Trash2 />Eliminar</a>
            </CardFooter>
          </Card>
        ))}
        {condos.length ? null : (
          <Card><CardContent className="text-muted-foreground">Todavía no tienes condominios.</CardContent></Card>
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
    </Layout>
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

const TILE = {
  paid: 'border-success/25 bg-success/10 [&_b]:text-success',
  partial: 'border-warning/30 bg-warning/12 [&_b]:text-warning',
  pending: 'border-destructive/20 bg-destructive/8 [&_b]:text-destructive',
};

function Tiles({ tiles, demo, admin, condo }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
      {tiles.map((t) => {
        const s = STATUS[t.status];
        const href = admin ? `/admin/c/${condo.id}/u/${t.unit_id}` : demo && t.payable ? `/r/${t.token}?demo=1` : null;
        const cls = cn('block rounded-lg border bg-card px-3 py-2.5 transition-[transform,box-shadow]', TILE[t.status], href && 'hover:shadow-md hover:-translate-y-0.5');
        const inner = (
          <>
            <b className="block text-sm font-semibold">{t.label}</b>
            <span className="block truncate text-xs text-muted-foreground">{demo ? s?.label || 'Sin cargo' : firstName(t.resident_name)}</span>
            <span className="block text-xs text-muted-foreground tabular-nums">{t.status === 'paid' ? money(t.amount_cents) : money(t.amount_cents - t.paid_cents)}</span>
          </>
        );
        return href
          ? <a key={t.unit_id} className={cls} data-unit={t.unit_id} href={href} title={s?.label}>{inner}</a>
          : <div key={t.unit_id} className={cls} data-unit={t.unit_id} title={s?.label}>{inner}</div>;
      })}
    </div>
  );
}

function Kpi({ label, value, children }) {
  return (
    <Card className="gap-3 py-5">
      <CardHeader className="px-5">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">{value}</CardTitle>
      </CardHeader>
      {children ? <CardContent className="px-5">{children}</CardContent> : null}
    </Card>
  );
}

function ReminderCard({ condo, r }) {
  const settings = `/admin/c/${condo.id}/ajustes#recordatorios`;
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bell className="size-4 text-muted-foreground" />Recordatorios</CardTitle>
        <CardAction><a href={settings} className={btn('link', 'sm', 'h-auto px-0')}>{condo.reminders_on ? 'Configurar' : 'Activar'}</a></CardAction>
      </CardHeader>
      <CardContent className="text-sm">
        {!condo.reminders_on ? <p className="text-muted-foreground">Desactivados.</p>
          : r?.next ? <p>Próximo envío: <b>{shortDay(r.next)}</b> a {r.count} {r.count === 1 ? 'unidad' : 'unidades'}</p>
            : <p className="text-muted-foreground">No hay recordatorios pendientes.</p>}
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
  return (
    <>
      <div className="my-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={`Cobranza de ${period.name.toLowerCase()}`} value={`${stats.pct}%`}>
          <Progress value={stats.pct} className="bg-success/15 [&>*]:bg-success" />
        </Kpi>
        <Kpi label="Recaudado" value={money(stats.collected)} />
        <Kpi label="Por cobrar" value={money(stats.pending)} />
        <Kpi label="Unidades al corriente" value={<>{stats.paid_units || 0}<span className="text-base font-normal text-muted-foreground"> / {stats.units || 0}</span></>} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{period.name}</CardTitle>
            <CardDescription>Vence el {dateLong(period.due_date)}</CardDescription>
            <CardAction className="flex flex-wrap gap-1.5 max-sm:hidden">
              <Badge variant="success">Pagado</Badge><Badge variant="warning">Parcial</Badge><Badge variant="danger">Pendiente</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Tiles tiles={tiles} demo={demo} admin={admin} condo={condo} />
            {demo ? <p className="mt-4 text-sm text-muted-foreground">Toca un departamento en rojo para abrir su portal de residente y pagarlo con CoDi.</p> : null}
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
                      <b className="font-semibold">{money(p.amount_cents)}</b>
                    </FeedItem>
                  ))}
                </Feed>
              ) : <p className="text-sm text-muted-foreground">Todavía no hay pagos este periodo.</p>}
            </CardContent>
          </Card>
          {admin && !condo.sample ? <ReminderCard condo={condo} r={reminders} /> : null}
          {delinquents.length ? (
            <Card className="gap-4">
              <CardHeader><CardTitle>Morosos (2+ meses)</CardTitle></CardHeader>
              <CardContent>
                <Feed>
                  {delinquents.map((d) => <FeedItem key={d.label} title={d.label} meta={`${d.periods_due} meses`}><b className="font-semibold text-destructive">{money(d.owed)}</b></FeedItem>)}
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
  return (
    <Layout
      title={condo.name}
      wide
      nav={admin ? <AdminNav condo={condo} on="dash" /> : <><NavLink href="/">Inicio</NavLink><a href="/admin" className={btn('outline', 'sm')}>Administradores</a></>}
      bodyProps={{ 'data-sse': `/events/condo/${condo.id}` }}
    >
      <PageHeader
        eyebrow={`${KIND[condo.kind] || 'Condominio'}${condo.address ? `, ${condo.address}` : ''}`}
        title={condo.name}
        description={(
          <div className="mt-2 flex flex-wrap gap-1.5">
            <BankBadge condo={condo} />
            <Badge variant="outline">Cuota {money(condo.default_fee_cents)}</Badge>
            {admin && condo.is_demo ? <Badge variant="brand" asChild><a href="/demo">Demo público</a></Badge> : null}
          </div>
        )}
      >
        {periods.length ? (
          <form method="get">
            <NativeSelect name="p" defaultValue={period?.id} data-autosubmit="" aria-label="Periodo" className="min-w-44">
              {periods.map((p) => <NativeSelectOption key={p.id} value={p.id}>{p.name}</NativeSelectOption>)}
            </NativeSelect>
          </form>
        ) : null}
      </PageHeader>

      {demo ? (
        <Card className="border-primary/40 bg-primary/5">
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

      {admin ? (
        <Card className="noprint py-4">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4">
            <div className="flex flex-wrap gap-2">
              <form method="post" action={`/admin/c/${condo.id}/periodo`}><Button><CalendarPlus />Generar cobro de {nextKeyName}</Button></form>
              {period ? (
                <Button variant="outline" data-post={`/admin/c/${condo.id}/p/${period.id}/push`} data-confirm="¿Enviar la notificación de cobro CoDi a todas las unidades pendientes con celular?">
                  <Send />Enviar cobro push a pendientes
                </Button>
              ) : null}
            </div>
            <span className="text-sm text-muted-foreground">{unitsCount} unidades activas</span>
          </CardContent>
        </Card>
      ) : null}

      {period ? (
        <div id="live" data-live-src={data.liveSrc}><DashboardLive {...data} /></div>
      ) : (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Aún no hay cobros</CardTitle>
            <CardDescription>
              {unitsCount ? 'Genera el cobro del mes para crear el cargo de cada unidad.'
                : <>Primero <a className="text-primary underline-offset-4 hover:underline" href={`/admin/c/${condo.id}/unidades`}>agrega las unidades</a>.</>}
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </Layout>
  );
}

// Unidades

function UnitsPage({ condo, units, flash }) {
  return (
    <Layout title={`Unidades de ${condo.name}`} wide nav={<AdminNav condo={condo} on="units" />}>
      <PageHeader eyebrow={condo.name} title="Unidades" description="Cada unidad tiene su link privado para ver su saldo y pagar." />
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
                    {u.balance > 0 ? <span className="font-medium text-destructive">{money(u.balance)}</span>
                      : u.balance < 0 ? <span className="text-success">a favor {money(-u.balance)}</span>
                        : <span className="text-muted-foreground">al corriente</span>}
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
        ) : <CardContent className="py-6 text-muted-foreground">Aún no hay unidades.</CardContent>}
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
    </Layout>
  );
}

function UnitDetail({ condo, unit, charges, payments, reminders = [], balance }) {
  return (
    <Layout title={unit.label} nav={<AdminNav condo={condo} on="units" />}>
      <a href={`/admin/c/${condo.id}/unidades`} className={btn('ghost', 'sm', '-ml-3 mb-3 text-muted-foreground')}><ChevronLeft />Unidades</a>
      <PageHeader title={unit.label} description={`${unit.resident_name || 'Sin residente'}, ${unit.phone ? `cel. ${unit.phone}` : 'sin celular'}`}>
        <a className={btn('outline')} href={`/r/${unit.token}`} target="_blank"><ExternalLink />Ver portal del residente</a>
        <Button variant="outline" data-copy={portalUrl(unit.token)}><Copy />Copiar link</Button>
      </PageHeader>
      <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Kpi label={balance < 0 ? `Saldo a favor ${money(-balance)}` : 'Saldo pendiente'} value={balance > 0 ? money(balance) : 'Al corriente'} />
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
    </Layout>
  );
}

// Ajustes

function Check({ name, checked, children }) {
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
    <Layout title={`Ajustes de ${condo.name}`} nav={<AdminNav condo={condo} on="settings" />}>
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
                <Check name="reminders_on" checked={condo.reminders_on}>Mandar recordatorios automáticos</Check>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="r-before" label="Días antes de vencer (0 = no)"><Input id="r-before" name="remind_before_days" type="number" min="0" max="15" defaultValue={condo.remind_before_days} /></Field>
                  <Field id="r-after" label="Después de vencer, cada (días, 0 = no)"><Input id="r-after" name="remind_after_days" type="number" min="0" max="15" defaultValue={condo.remind_after_days} /></Field>
                </div>
                <Check name="remind_on_due" checked={condo.remind_on_due}>También el día que vence (día {condo.due_day})</Check>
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
              <Card className="shadow-none">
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
              <Card className="shadow-none">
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
              La página <a className="text-primary underline-offset-4 hover:underline" href="/demo">/demo</a> muestra el tablero de un condominio para que cualquiera pruebe un cobro real. Solo puede haber uno a la vez.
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
    </Layout>
  );
}

// Portal del residente

function Portal({ unit, condo, charges, payments, balance, qrs, demo, justPaid, confirming }) {
  const payable = charges.filter((c) => c.status !== 'paid' && !c.is_sample);
  const legacy = charges.filter((c) => c.status !== 'paid' && c.is_sample);
  return (
    <Layout
      title={`${unit.label}, ${condo.name}`}
      nav={demo ? <a href="/demo" className={btn('ghost', 'sm')}><ChevronLeft />Volver al tablero</a> : null}
      bodyProps={{ 'data-sse': `/events/unit/${unit.token}`, 'data-portal': '1' }}
    >
      <div className="mx-auto grid max-w-md gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{condo.name}</p>
          <h1 className="text-3xl font-semibold tracking-tight">{unit.label}</h1>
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
          <Card key={c.id} data-charge={c.id}>
            <CardHeader>
              <CardDescription>Mantenimiento {c.period_name.toLowerCase()}</CardDescription>
              <CardTitle className="text-4xl font-semibold tracking-tight tabular-nums">{money(c.amount_cents - c.paid_cents)}</CardTitle>
              <CardAction><StatusBadge status={c.status} /></CardAction>
              <p className="text-sm text-muted-foreground">Vence el {dateLong(c.due_date)}.{c.paid_cents ? ` Ya pagaste ${money(c.paid_cents)}.` : ''}</p>
            </CardHeader>
            <CardContent>
              <h3 className="font-medium">Recibe el cobro en tu celular</h3>
              <p className="mb-3 text-sm text-muted-foreground">Te llega una notificación CoDi en la app de tu banco. Solo la aceptas.</p>
              <form className="flex flex-wrap gap-2" data-push={`/r/${unit.token}/push/${c.id}`}>
                <Input name="phone" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" placeholder="Celular a 10 dígitos" defaultValue={demo ? '' : unit.phone || ''} required aria-label="Celular" className="min-w-40 flex-1" />
                <Button><Send />Enviar cobro</Button>
              </form>

              <OrDivider>o escanea con la app de tu banco</OrDivider>
              {qrs[c.id]
                ? <div className="qr mx-auto w-full max-w-64 rounded-xl border bg-white p-3" aria-label="Código QR CoDi" dangerouslySetInnerHTML={{ __html: qrs[c.id] }} />
                : <Alert variant="destructive"><TriangleAlert /><AlertDescription>No se pudo generar el QR. Intenta de nuevo en un momento.</AlertDescription></Alert>}
              <p className="mt-3 text-center text-xs text-muted-foreground">Busca “CoDi” o “Cobrar/Pagar con QR” en tu app bancaria.</p>

              <OrDivider>o desde una página de pago</OrDivider>
              <Button variant="outline" className="w-full" data-link={`/r/${unit.token}/link/${c.id}`}><ExternalLink />Abrir link de pago</Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">Para pagar desde otro dispositivo o compartirlo con quien te ayuda a pagar.</p>
            </CardContent>
            <CardFooter className="flex-col gap-2 border-t">
              <Button variant="secondary" className="w-full" data-post={`/r/${unit.token}/verificar/${c.id}`}><RefreshCw />Ya pagué, verificar</Button>
              {config.peyMock ? <Button variant="ghost" className="w-full" data-post={`/dev/simulate/${c.id}`}>Simular pago (modo simulado)</Button> : null}
            </CardFooter>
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
                  <FeedItem key={p.id} title={p.period_name || 'Pago'} meta={dateTime(p.date_paid)}>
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
        <p className="mt-2 text-center text-xs text-muted-foreground">Pagas con CoDi® desde la app de tu banco, sin comisiones. Los cobros los procesa pey.</p>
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

function MockLinkPage({ link }) {
  return (
    <Layout title="Link de pago (simulado)">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardDescription>Página de pago simulada. En producción esta página es de pey.</CardDescription>
          <CardTitle className="text-2xl">Pagar {money(Math.round(link.amount * 100))}</CardTitle>
        </CardHeader>
        <CardContent>
          <form method="post" action={`/dev/link/${link.id}/pagar`} className="grid gap-2">
            <Button className="w-full" name="method" value="CODI">Pagar con CoDi</Button>
            <Button variant="outline" className="w-full" name="method" value="CARD">Pagar con tarjeta</Button>
          </form>
        </CardContent>
        <CardFooter><a className={btn('link', 'sm', 'px-0')} href={link.backUrl}>Regresar</a></CardFooter>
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
export const mockLinkPage = (link) => page(<MockLinkPage link={link} />);
export const noDemo = () => page(<Layout title="Demo"><Message title="No hay demo por ahora" text="Vuelve más tarde o escríbenos para verlo funcionando." /></Layout>);
export const notFound = () => page(<Layout title="No encontrado"><Message title="No encontrado" text="El link no existe o ya no está disponible." /></Layout>);
