export interface User {
  userId: number;
  username: string;
  email: string;
  createdAt: number;
  ttlRemaining?: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price_cents: number;
  stock: number;
  created_at: string;
}

export interface Profile {
  userid: number;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  updated_at: string | null;
}

export interface Cart {
  items: Record<string, number>;
  ttlRemaining: number | null;
}

export interface OrderItem {
  product_id: number;
  product_name: string;
  qty: number;
  price_cents: number;
}

export interface Order {
  id: number;
  userid: number;
  total_cents: number;
  created_at: string;
  items: OrderItem[];
}

export interface SessionEvent {
  id: number;
  session_id: string;
  userid: number | null;
  event_type: "created" | "accessed" | "logged_out" | "expired" | "set" | "expire" | "del" | string;
  origin: "app" | "redis-keyspace" | string;
  detail: Record<string, unknown>;
  occurred_at: string;
}

export interface LoginResult {
  message: string;
  expiresAt: string;
  ttlSeconds: number;
}
