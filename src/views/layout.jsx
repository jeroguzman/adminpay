import { renderToStaticMarkup } from 'react-dom/server';
import { Eye, LayoutGrid, House, List, LogOut, Settings } from 'lucide-react';
import { config } from '../config.js';
import { BANK_STATUS } from './format.js';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

export const NAME = 'AdminPay';
const TAGLINE = 'Cobra el mantenimiento sin perseguir a nadie';

export const page = (el) => `<!doctype html>${renderToStaticMarkup(el)}`;
export const fragment = (el) => renderToStaticMarkup(el);

// Logo: techo de casa con una palomita (pagado) adentro.
export function Logo({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-7 shrink-0', className)} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#c2410c" />
      <path d="M6.5 15L16 7.5l9.5 7.5" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 18.5l3.2 3.2 6-6.2" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NavLink({ href, active, className, children }) {
  return (
    <a href={href} className={buttonVariants({ variant: active ? 'secondary' : 'ghost', size: 'sm', className })} aria-current={active ? 'page' : undefined}>
      {children}
    </a>
  );
}

export function PublicNav() {
  return (
    <>
      <NavLink href="/#como" className="max-sm:hidden">Cómo funciona</NavLink>
      <NavLink href="/demo">Demo en vivo</NavLink>
      <NavLink href="/#preguntas" className="max-sm:hidden">Preguntas</NavLink>
      <a href="/admin" className={buttonVariants({ size: 'sm' })}>Entrar</a>
    </>
  );
}

export function Container({ wide, className, children }) {
  return <div className={cn('mx-auto w-full px-4', wide ? 'max-w-6xl' : 'max-w-4xl', className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1">
        {eyebrow ? <p className="text-sm text-muted-foreground">{eyebrow}</p> : null}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description ? <div className="text-muted-foreground">{description}</div> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Field({ id, label, hint, className, children }) {
  return (
    <div className={cn('grid gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function OrDivider({ className, children }) {
  return (
    <div className={cn('my-5 flex items-center gap-3 text-xs text-muted-foreground', className)}>
      <Separator className="flex-1" />
      <span className="shrink-0">{children}</span>
      <Separator className="flex-1" />
    </div>
  );
}

function Document({ title, bodyProps = {}, children }) {
  return (
    <html lang="es" className="no-js">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title ? `${title} | ${NAME}` : `${NAME} | ${TAGLINE}`}</title>
        <meta name="description" content="Cobra el mantenimiento de tu condominio, privada o edificio con CoDi y deja que los pagos se concilien solos." />
        <meta name="theme-color" content="#fdfaf6" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/app.css" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.className='js'" }} />
      </head>
      <body className="min-h-dvh font-sans" {...bodyProps}>
        {children}
        <div id="toasts" aria-live="polite" />
        <script src="/app.js" defer />
      </body>
    </html>
  );
}

const MockBar = () => (config.peyMock ? (
  <div className="bg-warning/15 px-4 py-1.5 text-center text-sm text-warning">
    Modo simulado. Configura <code className="font-mono">PEY_API_KEY</code> para cobrar de verdad.
  </div>
) : null);

// Páginas públicas y del residente: barra superior clara.
export function Layout({ title, nav = null, wide = false, bare = false, bodyProps, children }) {
  return (
    <Document title={title} bodyProps={bodyProps}>
      <MockBar />
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <Container wide={wide || bare} className="flex min-h-14 items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Logo />
            <span>{NAME}</span>
          </a>
          <nav aria-label="Principal" className="flex flex-wrap justify-end gap-1">{nav}</nav>
        </Container>
      </header>
      {bare ? children : (
        <main>
          <Container wide={wide} className="pt-8 pb-16">{children}</Container>
        </main>
      )}
    </Document>
  );
}

// Panel de administración: barra lateral café con la navegación del condominio.
export function AdminLayout({ title, condo = null, on = '', bodyProps, children }) {
  const item = (href, key, Icon, label) => (
    <a
      key={key}
      href={href}
      aria-current={on === key ? 'page' : undefined}
      className={cn(
        'flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-brown-foreground/75 transition-colors hover:bg-white/10 hover:text-brown-foreground [&_svg]:size-4',
        on === key && 'bg-white/12 text-brown-foreground',
      )}
    >
      <Icon />{label}
    </a>
  );
  const bank = condo?.bank_account_id ? (BANK_STATUS[condo.bank_status] || { label: condo.bank_status }) : null;
  const bankTone = { success: 'text-emerald-300', warning: 'text-amber-300', danger: 'text-red-300' };
  return (
    <Document title={title} bodyProps={bodyProps}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside className="flex flex-col gap-4 bg-brown p-3 text-brown-foreground lg:sticky lg:top-0 lg:h-dvh lg:p-4">
          <a href="/admin" className="flex items-center gap-2 px-2 pt-1 text-lg font-semibold tracking-tight">
            <Logo />
            <span>{NAME}</span>
          </a>
          {condo ? (
            <div className="rounded-lg bg-white/8 px-3 py-2.5 max-lg:hidden">
              <span className="block text-xs text-brown-foreground/60">Condominio</span>
              <b className="block truncate text-sm font-semibold">{condo.name}</b>
            </div>
          ) : null}
          <nav aria-label="Administración" className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col">
            {condo ? [
              item(`/admin/c/${condo.id}`, 'dash', LayoutGrid, 'Cobranza'),
              item(`/admin/c/${condo.id}/unidades`, 'units', House, 'Unidades'),
              item(`/admin/c/${condo.id}/ajustes`, 'settings', Settings, 'Ajustes'),
              item('/admin', 'all', List, 'Todos los condominios'),
            ] : item('/admin', 'all', List, 'Condominios')}
            {item('/demo', 'demo', Eye, 'Demo público')}
            {item('/logout', 'out', LogOut, 'Salir')}
          </nav>
          {condo ? (
            <div className="mt-auto rounded-lg border border-white/10 px-3 py-2.5 text-sm max-lg:hidden">
              {bank ? (
                <>
                  <b className="block font-semibold">CLABE terminación {condo.bank_clabe_last4}</b>
                  <span className={cn('text-xs', bankTone[bank.variant])}>{condo.bank_status === 'ACTIVE' ? 'Activa con Banxico' : bank.label}</span>
                </>
              ) : (
                <>
                  <b className="block font-semibold">Sin CLABE propia</b>
                  <a className="text-xs text-amber-300 underline-offset-4 hover:underline" href={`/admin/c/${condo.id}/ajustes`}>Registrar cuenta</a>
                </>
              )}
            </div>
          ) : null}
        </aside>
        <main className="min-w-0">
          <MockBar />
          <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 lg:px-8">{children}</div>
        </main>
      </div>
    </Document>
  );
}
