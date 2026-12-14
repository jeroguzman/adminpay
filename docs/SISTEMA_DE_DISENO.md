# AdminPay: sistema de diseño

Reglas para que cualquier pantalla o componente nuevo se vea y se comporte como el resto de la app. La interfaz usa componentes de [shadcn/ui](https://ui.shadcn.com) con Tailwind CSS, renderizados en el servidor con React. El tema vive en [`src/styles.css`](../src/styles.css) y los componentes en [`src/components/ui`](../src/components/ui).

**Idea central:** la app trata de que una unidad pase de *pendiente* a *pagada*. El color, el movimiento y la jerarquía sirven para que ese cambio se vea claro y se sienta bien. Si un elemento no ayuda a entender quién pagó, cuánto falta o qué hacer después, probablemente sobra.

---

## 1. Personalidad

| Somos | No somos |
|---|---|
| Cálidos, de barrio, cercanos | Banco frío, azul corporativo |
| Claros con el dinero: montos grandes y legibles | Decorativos con cifras |
| Tranquilos: avisamos sin alarmar | Rojo para todo lo que falta |
| Directos: “Paga una unidad y mira el tablero” | “Experimenta el poder de la cobranza digital” |

Textos en español de México, en segunda persona (tú), frases cortas. Sin signos de exclamación salvo en el momento del pago (“¡Pago recibido!”). Sin emojis en la interfaz.

---

## 2. Color

### Tokens

Son las variables de shadcn/ui, con una paleta cálida de naranjas y cafés. Se definen en `:root` de `src/styles.css` (en `oklch`) y se usan como clases de Tailwind (`bg-primary`, `text-muted-foreground`, `border-border`…).

| Token | Clase | Rol |
|---|---|---|
| `--background` / `--foreground` | `bg-background`, `text-foreground` | Fondo crema y texto cacao |
| `--card` | `bg-card` | Tarjetas, campos |
| `--muted` / `--muted-foreground` | `bg-muted`, `text-muted-foreground` | Fondos secundarios, pistas de controles segmentados, texto secundario |
| `--border` / `--input` | `border`, `border-input` | Bordes y separadores |
| `--primary` | `bg-primary`, `text-primary` | Terracota. **Solo acciones**: botón principal, enlace, palabra destacada de un título |
| `--brown` / `--brown-foreground` | `bg-brown`, `text-brown-foreground` | Barra lateral del panel, encabezado del portal, bandas oscuras de la portada |
| `--success` | `text-success`, `bg-success/10` | Dinero que ya llegó |
| `--warning` | `text-warning`, `bg-warning/15` | Pendiente o parcial |
| `--destructive` | `text-destructive`, `bg-destructive/10` | Vencido y errores |

### Estados de cobro (lo más importante)

| Estado | Badge | Tile | Cuándo |
|---|---|---|---|
| Pagado | `variant="success"` | fondo `success/10` | Cargo cubierto |
| Pendiente | `variant="warning"` | fondo `warning/12` | Sin pagar y antes de vencer |
| Parcial | `variant="partial"` | contorno punteado ámbar | Pagó una parte |
| Vencido | `variant="danger"` | fondo `destructive/8` | Sin pagar después de la fecha de vencimiento, errores |

`STATUS` en [`src/views/format.js`](../src/views/format.js) relaciona cada estado con su etiqueta y su variante.

Reglas:

1. **El terracota nunca es un estado.** Es el color de “haz clic aquí”. Si algo es naranja-rojo y no se puede tocar, está mal.
2. **El rojo es solo para vencido y errores.** Pendiente es ámbar: falta, pero no es grave.
3. **Nunca dependas solo del color.** Cada estado lleva su palabra (“Pagado”, “Pendiente”, “Vencido”) y parcial cambia de forma (contorno punteado).
4. **Verde = dinero que ya llegó.** Úsalo en montos recaudados, en “+$1,850” del feed y en la barra de cobranza. No lo uses para botones genéricos de “guardar”.

### Modo oscuro

Se activa con `prefers-color-scheme: dark`. Si agregas un token, **defínelo también en el bloque oscuro** de `src/styles.css` y regístralo en `@theme inline`. No pongas colores literales en componentes de la app; la única excepción son las ilustraciones de la portada (teléfono, notificación bancaria), que imitan objetos reales y se ven igual en ambos modos.

---

## 3. Tipografía

| Uso | Clases | Notas |
|---|---|---|
| Fuente | **Geist** (`font-sans`), **Geist Mono** (`font-mono`) para claves y CSV | Cargadas de Google Fonts en `layout.jsx` |
| Títulos de página | `text-2xl sm:text-3xl font-semibold tracking-tight` (`PageHeader`) | Contexto pequeño en `text-muted-foreground` arriba del título |
| Portada | `text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-balance` | Una sola palabra destacada por título, en `text-primary` |
| Montos grandes | `text-4xl font-semibold tracking-tight tabular-nums` | Portal y recibo |
| Etiqueta sobre título | `Eyebrow` (`text-sm font-semibold text-primary`) | Variantes con `text-success` o `text-amber-300` sobre café |

Las cifras usan `tabular-nums` en tablas, KPIs y feeds para que los montos se alineen, y siempre se formatean con `money()`.

---

## 4. Forma, espacio y profundidad

- Radio base `--radius` (0.65rem); los componentes usan `rounded-md`, `rounded-lg` y `rounded-xl` derivados de él.
- Espaciado de Tailwind: `gap-4` entre tarjetas, `gap-6` entre secciones de ajustes, `py-20` entre secciones de la portada.
- **Sombras**: las tarjetas de shadcn llevan `shadow-sm`. Más sombra solo en lo que flota: el teléfono y el tablero del hero, los toasts y la tarjeta del cargo en el portal (`shadow-md`).
- Ancho máximo: `max-w-4xl` (formularios, recibo), `max-w-md` (portal), `max-w-6xl` (portada, tableros).
- A 375px de ancho no debe haber scroll horizontal.

---

## 5. Componentes

### De shadcn/ui

En `src/components/ui`: `Button`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`), `Badge`, `Alert`, `Input`, `Label`, `Textarea`, `NativeSelect`, `Table`, `Progress` y `Separator`. Se agregan con `npx shadcn@latest add <componente>`.

Cambios propios sobre los componentes:

- `Badge`: variantes `success`, `warning`, `partial`, `danger` y `brand`.
- `Alert`: variantes `success`, `warning` y `brand`.
- `NativeSelect`: acepta `wrapperClassName` para ocupar el ancho del campo.

Como las páginas se renderizan en el servidor sin hidratar, no se usan componentes que necesiten JavaScript de React (Dialog, Tabs, Checkbox de Radix). En su lugar:

| Necesidad | Solución |
|---|---|
| Select | `NativeSelect` (un `<select>` nativo con el estilo de shadcn) |
| Casilla | `<input type="checkbox">` con `accent-primary` |
| Pestañas y filtros | Botones con el estilo de `TabsList` (`segList` y `segItem` en `pages.jsx`), con `aria-pressed` o `role="tab"` + `aria-selected`; `public/app.js` los maneja |
| Acordeón | `<details>` y `<summary>` |
| Avisos (toasts) | `toast()` en `public/app.js`, con estilo en `src/styles.css` |

### Estructura

| Componente | Dónde | Notas |
|---|---|---|
| Página pública | `Layout` | Barra superior translúcida y fija. `bare` no envuelve el contenido (la portada arma sus propias secciones) |
| Panel de administración | `AdminLayout` | Barra lateral café con la navegación del condominio y el estado de la CLABE. En celular se vuelve barra superior con navegación horizontal |
| Encabezado de página | `PageHeader` | Contexto, título, descripción y acciones a la derecha |
| Campo | `Field` | `Label` + control + pista opcional |
| Separador con texto | `OrDivider` | “o escanea con la app de tu banco” |

### Del tablero

| Componente | Notas |
|---|---|
| Tile de unidad | Unidad, nombre (solo en el panel, nunca en el demo público), estado en palabra y monto. `data-filter` = `paid` / `due` / `late` para los filtros |
| KPI | `Card` con la cifra en `CardTitle`; el primero lleva la barra de cobranza |
| Feed | Lista con `divide-y`: pagos en vivo, recordatorios, morosos |

### Portal del residente

Encabezado café con condominio, unidad y saludo. La tarjeta del cargo tiene el monto, el estado, cuándo vence y tres pestañas (A mi banco, Código QR, Link). Sin JavaScript se ven las tres formas de pago una debajo de otra (lo controla la clase `no-js` / `js` del `<html>`).

### Portada

Secciones en orden: hero (animación del teléfono y el tablero) → banda de datos → cómo funciona (cuatro pasos con su mini demo) → prueba interactiva → el dinero → para quién → preguntas → cierre → pie.

---

## 6. Movimiento

El movimiento cuenta la historia del producto: **llega un cobro → se paga → la unidad se pone verde**. Úsalo solo para eso o para confirmar una acción.

| Animación | Uso |
|---|---|
| `animate-in fade-in slide-in-from-*` (tw-animate-css) | Algo nuevo aparece: notificación, toast, elemento del feed |
| `zoom-in` | Confirmación: palomita de pago, celdas que se crean |
| `tile-flash` | Una unidad acaba de pagarse |
| `animate-ping` | Solo el punto de “en vivo” |
| `hero-float` | Solo el tablero flotante del hero |
| Transiciones de color (500 ms) | Cambio de estado de un tile |

Reglas:

- Nada se mueve en bucle salvo el punto “en vivo”, el tablero flotante y las demos de la portada (que avanzan cada 1.5 s y se pausan si la pestaña no está visible).
- **Respeta `prefers-reduced-motion`**: `app.js` deja las demos de la portada en su estado final. Si agregas una animación con JavaScript, revisa esa preferencia.
- El sonido (`chime()`) solo suena cuando llega un pago real o en la prueba de la portada, nunca al cargar la página.

Las demos de la portada se manejan con atributos (`data-step` en `.hero-art`) y clases (`.on`, `.past`). El CSS de `src/styles.css` decide qué se ve en cada paso, así que la animación no tiene lógica de presentación en JavaScript.

---

## 7. Accesibilidad

- Contraste mínimo 4.5:1 en texto normal. Si inventas una combinación, mídela en claro y oscuro.
- Foco visible: los componentes de shadcn dibujan un anillo con `--ring`. No lo quites.
- Todo lo que se toca es `<a href>` o `<button>`; nunca un `div` con `onclick`.
- Filtros con `aria-pressed`, pestañas con `role="tab"` / `aria-selected` / `aria-controls`.
- Ilustraciones decorativas con `aria-hidden="true"`; la animación del hero tiene un `role="img"` con descripción.
- Los cambios en vivo que importan se anuncian en una región `aria-live` (toasts y la prueba de la portada).
- Íconos de [lucide](https://lucide.dev) (`lucide-react`). Sin fuentes de íconos ni emojis.

---

## 8. Checklist para un componente nuevo

1. ¿Usa componentes de `src/components/ui` y tokens del tema, sin colores literales? ¿Funciona en modo oscuro?
2. ¿El terracota aparece solo en acciones? ¿Hay un solo botón principal (`variant="default"`) en esa zona?
3. Si muestra un estado de cobro, ¿usa `STATUS` y dice el estado con palabras?
4. ¿Se ve bien a 375px de ancho?
5. ¿Los montos usan `money()` y `tabular-nums`?
6. ¿Toda animación tiene un motivo de la sección 6 y respeta `prefers-reduced-motion`?
7. ¿Los campos tienen `Label`? ¿Los controles se pueden usar con teclado?
8. ¿El texto suena a una persona y no a un folleto?

---

## 9. Dónde vive cada cosa

| Archivo | Qué contiene |
|---|---|
| [`src/styles.css`](../src/styles.css) | Tokens del tema, modo oscuro y animaciones propias |
| [`src/components/ui`](../src/components/ui) | Componentes de shadcn/ui |
| [`src/views/layout.jsx`](../src/views/layout.jsx) | `Layout` (público), `AdminLayout` (panel), `Logo`, `PageHeader`, `Field` |
| [`src/views/format.js`](../src/views/format.js) | `STATUS` (estado → etiqueta y variante), `money()`, formatos de fecha |
| [`src/views/pages.jsx`](../src/views/pages.jsx) | Las pantallas |
| [`public/app.js`](../public/app.js) | Toasts, tiempo real, filtros, pestañas de pago, demos de la portada |
