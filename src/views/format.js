// Formatos para las vistas (moneda, fechas y etiquetas).
const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
export const money = (cents) => mxn.format((cents || 0) / 100);

const dtf = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'medium', timeStyle: 'short' });
const df = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'long' });
export const dateTime = (unix) => (unix ? dtf.format(new Date(unix * 1000)) : '—');
export const dateLong = (iso) => df.format(new Date(`${iso}T12:00:00-06:00`));

export const STATUS = {
  paid: { label: 'Pagado', variant: 'success' },
  partial: { label: 'Parcial', variant: 'partial' },
  pending: { label: 'Pendiente', variant: 'warning' },
  late: { label: 'Vencido', variant: 'danger' },
};

export const BANK_STATUS = {
  ACTIVE: { label: 'activa', variant: 'success' },
  PENDING: { label: 'en registro con Banxico', variant: 'warning' },
  PROCESSING: { label: 'en registro con Banxico', variant: 'warning' },
  ERROR: { label: 'con error de registro', variant: 'danger' },
};

export const METHOD = {
  CODI_PN: 'Push CoDi',
  CODI_QR: 'QR CoDi',
  LINK_CODI: 'Link de pago con CoDi',
  LINK_CARD: 'Link de pago con tarjeta',
  SAMPLE: 'Ejemplo',
};
export const methodLabel = (m) => METHOD[m] || m;

export const REMINDER = { before: 'Antes de vencer', due: 'Día de vencimiento', after: 'Cuota vencida' };
