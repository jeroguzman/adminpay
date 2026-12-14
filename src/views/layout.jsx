import { renderToStaticMarkup } from 'react-dom/server';
import { config } from '../config.js';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

export const NAME = 'AdminPay';
const TAGLINE = 'El mantenimiento, cobrado entre vecinos';

export const page = (el) => `<!doctype html>${renderToStaticMarkup(el)}`;
export const fragment = (el) => renderToStaticMarkup(el);

// Logo: techo de casa con una palomita (pagado) adentro.
export function Logo({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-7', className)} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" className="fill-primary" />
      <path d="M6.5 15L16 7.5l9.5 7.5" fill="none" className="stroke-primary-foreground" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 18.5l3.2 3.2 6-6.2" fill="none" className="stroke-primary-foreground" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NavLink({ href, active, children }) {
  return (
    <a href={href} className={buttonVariants({ variant: active ? 'secondary' : 'ghost', size: 'sm' })} aria-current={active ? 'page' : undefined}>
      {children}
    </a>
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

export function OrDivider({ children }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
      <Separator className="flex-1" />
      <span className="shrink-0">{children}</span>
      <Separator className="flex-1" />
    </div>
  );
}

export function Layout({ title, nav = null, wide = false, bodyProps = {}, children }) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title ? `${title} | ${NAME}` : `${NAME} | ${TAGLINE}`}</title>
        <meta name="description" content="Cobra el mantenimiento de tu condominio, privada o edificio con CoDi y deja que los pagos se concilien solos." />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/app.css" />
      </head>
      <body className="min-h-dvh font-sans" {...bodyProps}>
        {config.peyMock ? (
          <div className="bg-warning/15 px-4 py-1.5 text-center text-sm text-warning">
            Modo simulado. Configura <code className="font-mono">PEY_API_KEY</code> para cobrar de verdad.
          </div>
        ) : null}
        <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <Container wide={wide} className="flex min-h-14 items-center justify-between gap-3">
            <a href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <Logo />
              <span>{NAME}</span>
            </a>
            <nav className="flex flex-wrap justify-end gap-1">{nav}</nav>
          </Container>
        </header>
        <main>
          <Container wide={wide} className="pt-8 pb-16">{children}</Container>
        </main>
        <div id="toasts" aria-live="polite" />
        <script src="/app.js" defer />
      </body>
    </html>
  );
}
