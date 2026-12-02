import { Customer, Order, OrderStatus, Product } from './models';

// Fake but believable data for a small ceramics shop. Seeded, so every
// visit (and every test) sees the same numbers.

const PRODUCTS: Product[] = [
  { id: 'P01', name: 'Tazza da caffè Vietri', category: 'Tazze', price: 14 },
  { id: 'P02', name: 'Tazza mug grande', category: 'Tazze', price: 22 },
  { id: 'P03', name: 'Set 6 tazzine', category: 'Tazze', price: 68 },
  { id: 'P04', name: 'Piatto piano blu', category: 'Piatti', price: 18 },
  { id: 'P05', name: 'Piatto fondo limoni', category: 'Piatti', price: 19 },
  { id: 'P06', name: 'Servizio 18 pezzi', category: 'Piatti', price: 245 },
  { id: 'P07', name: 'Vaso alto smaltato', category: 'Vasi', price: 89 },
  { id: 'P08', name: 'Vaso piccolo terracotta', category: 'Vasi', price: 32 },
  { id: 'P09', name: 'Ciotola insalata', category: 'Ciotole', price: 39 },
  { id: 'P10', name: 'Set ciotole colazione', category: 'Ciotole', price: 54 },
  { id: 'P11', name: 'Oliera dipinta a mano', category: 'Accessori', price: 27 },
  { id: 'P12', name: 'Portacandele', category: 'Accessori', price: 16 },
];

const FIRST = ['Giulia', 'Marco', 'Francesca', 'Luca', 'Chiara', 'Andrea', 'Sara', 'Davide', 'Elena', 'Paolo', 'Martina', 'Simone', 'Anna', 'Matteo', 'Laura', 'Federico', 'Valentina', 'Stefano', 'Alessia', 'Roberto'];
const LAST = ['Rossi', 'Bianchi', 'Ferrari', 'Esposito', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri'];
const CITIES = ['Torino', 'Milano', 'Roma', 'Napoli', 'Bologna', 'Firenze', 'Genova', 'Bari', 'Verona', 'Padova', 'Trieste', 'Lecce', 'Cagliari', 'Palermo'];

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Dataset {
  products: Product[];
  customers: Customer[];
  orders: Order[];
}

export function generate(today = new Date(2026, 11, 2), seed = 7): Dataset {
  const rand = mulberry32(seed);
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)];

  const customers: Customer[] = [];
  const newCustomer = (since: Date): Customer => {
    const first = pick(FIRST);
    const last = pick(LAST);
    const n = customers.length + 1;
    const c = {
      id: `C${String(n).padStart(5, '0')}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${n}`.toLowerCase().replace(/\s/g, '') + '@example.com',
      city: pick(CITIES),
      since,
    };
    customers.push(c);
    return c;
  };
  // customers from before the period covered by the orders
  for (let i = 0; i < 600; i++) newCustomer(new Date(today.getTime() - (400 + rand() * 500) * 86_400_000));

  const orders: Order[] = [];
  const start = new Date(today.getFullYear() - 1, today.getMonth(), 1);
  let n = 1;
  for (let day = new Date(start); day <= today; day.setDate(day.getDate() + 1)) {
    const month = day.getMonth();
    // busier before Christmas and in spring, quieter in August
    const season = month === 11 ? 1.9 : month === 10 ? 1.4 : month === 7 ? 0.55 : month >= 2 && month <= 4 ? 1.2 : 1;
    const weekend = day.getDay() === 0 || day.getDay() === 6 ? 1.3 : 1;
    const count = Math.round((8 + rand() * 8) * season * weekend);
    for (let k = 0; k < count; k++) {
      const lines = Array.from({ length: 1 + Math.floor(rand() * rand() * 4) }, () => ({
        product: pick(PRODUCTS),
        quantity: 1 + Math.floor(rand() * rand() * 3),
      }));
      const date = new Date(day);
      date.setHours(8 + Math.floor(rand() * 14), Math.floor(rand() * 60));
      const age = (today.getTime() - date.getTime()) / 86_400_000;
      const status: OrderStatus =
        rand() < 0.03 ? 'refunded' : age < 1 ? 'paid' : age < 2 ? (rand() < 0.4 ? 'paid' : 'shipped') : age < 5 ? 'shipped' : 'delivered';
      orders.push({
        id: `B-${String(n++).padStart(5, '0')}`,
        date,
        // roughly two orders in three come from a new customer
        customer: rand() < 0.62 ? newCustomer(new Date(date)) : pick(customers),
        lines,
        total: lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0),
        status,
      });
    }
  }
  return { products: PRODUCTS, customers, orders: orders.reverse() };
}
