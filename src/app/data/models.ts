export type OrderStatus = 'paid' | 'shipped' | 'delivered' | 'refunded';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  city: string;
  since: Date;
}

export interface OrderLine {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  date: Date;
  customer: Customer;
  lines: OrderLine[];
  total: number;
  status: OrderStatus;
}
