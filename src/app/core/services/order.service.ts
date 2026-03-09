import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface OrderItem {
  product:  { id: string; name: string; price: number; coverImage?: string; icon?: string; };
  quantity: number;
  price:    number;
  name:     string;
}

export interface Order {
  id:            string;
  customerName:  string;
  customerEmail: string;
  phone:         string;
  address:       { street: string; city: string; zip: string; country: string; };
  items:         OrderItem[];
  subtotal:      number;
  shipping:      number;
  total:         number;
  status:        'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  notes:         string;
  createdAt:     string;
}
// Add this interface — used for POST /api/orders
export interface CreateOrderPayload {
  customerName:  string;
  customerEmail?: string;
  phone:         string;
  address: {
    street:  string;
    city:    string;
    zip:     string;
    country: string;
  };
  notes?:    string;
  items: {
    product:  string;   // ObjectId string — backend populates it
    quantity: number;
    price:    number;
    name:     string;
  }[];
  subtotal: number;
  shipping: number;
  total:    number;
}
export interface OrderMeta {
  total: number;
  page:  number;
  limit: number;
  pages: number;
}

export interface OrderStats {
  byStatus:     { status: string; count: number }[];
  byMonth:      { _id: { year: number; month: number }; revenue: number; orders: number }[];
  totalRevenue: number;
}

@Injectable({ providedIn: 'root' })
export class OrderService {

  private readonly API = 'http://localhost:3000/api/orders';

  // ── State signals ─────────────────────────────────────────────────────────
  orders   = signal<Order[]>([]);
  meta     = signal<OrderMeta>({ total: 0, page: 1, limit: 20, pages: 0 });
  stats    = signal<OrderStats | null>(null);
  loading  = signal(false);
  error    = signal('');

  readonly totalOrders  = computed(() => this.meta().total);
  readonly pendingCount = computed(() =>
    this.orders().filter(o => o.status === 'pending').length
  );

  constructor(private http: HttpClient) {}

  // ── Fetch list ────────────────────────────────────────────────────────────
  fetchOrders(params?: {
    status?: string;
    search?: string;
    page?:   number;
    limit?:  number;
    sort?:   string;
    order?:  string;
  }): void {
    this.loading.set(true);
    this.error.set('');

    let httpParams = new HttpParams();
    if (params?.status && params.status !== 'all') httpParams = httpParams.set('status', params.status);
    if (params?.search)  httpParams = httpParams.set('search', params.search);
    if (params?.page)    httpParams = httpParams.set('page',   String(params.page));
    if (params?.limit)   httpParams = httpParams.set('limit',  String(params.limit));
    if (params?.sort)    httpParams = httpParams.set('sort',   params.sort);
    if (params?.order)   httpParams = httpParams.set('order',  params.order);

    this.http.get<{ data: Order[]; meta: OrderMeta }>(this.API, { params: httpParams }).subscribe({
      next: (res) => {
        this.orders.set(res.data);
        this.meta.set(res.meta);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur de chargement.');
        this.loading.set(false);
      },
    });
  }

  // ── Fetch single ──────────────────────────────────────────────────────────
  fetchById(id: string): Observable<{ data: Order }> {
    return this.http.get<{ data: Order }>(`${this.API}/${id}`);
  }

  // ── Create ────────────────────────────────────────────────────────────────
 createOrder(payload: CreateOrderPayload): Observable<{ data: Order }> {
  return this.http.post<{ data: Order }>(`${this.API}`, payload);
}

  // ── Update status ─────────────────────────────────────────────────────────
  updateStatus(id: string, status: string): Observable<{ data: Order }> {
    return this.http.patch<{ data: Order }>(`${this.API}/${id}/status`, { status }).pipe(
      tap(res => {
        this.orders.update(list =>
          list.map(o => o.id === id ? { ...o, status: res.data.status } : o)
        );
      })
    );
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  deleteOrder(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API}/${id}`).pipe(
      tap(() => this.orders.update(list => list.filter(o => o.id !== id)))
    );
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  fetchStats(): void {
    this.http.get<{ data: OrderStats }>(`${this.API}/stats`).subscribe({
      next: (res) => this.stats.set(res.data),
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  statusLabel(s: string): string {
    const map: Record<string, string> = {
      pending:   'En attente',
      confirmed: 'Confirmée',
      shipped:   'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    };
    return map[s] || s;
  }
}