const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const euroShort = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatEuro = (n: number) => euro.format(n);
export const formatEuroShort = (n: number) => euroShort.format(n);
export const formatDate = (d: Date) => date.format(d);
export const formatDateTime = (d: Date) => dateTime.format(d);

export const STATUS_LABEL = {
  paid: 'Da spedire',
  shipped: 'Spedito',
  delivered: 'Consegnato',
  refunded: 'Rimborsato',
} as const;
