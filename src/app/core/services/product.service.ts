import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../interfaces/Product';

export interface ProductForm {
  id?:         string;
  name:        string;
  category:    string;           // ObjectId string
  price:       number | string;
  oldPrice?:   number | string;
  badge?:      string;
  badgeText?:  string;
  bgClass:     string;
  icon:        string;
  delayClass?: string;
}

export interface ProductFilters {
  category?:  string;
  badge?:     string;
  minPrice?:  number;
  maxPrice?:  number;
  search?:    string;
  sort?:      string;
  order?:     'asc' | 'desc';
  page?:      number;
  limit?:     number;
}

export interface ProductListResponse {
  data: Product[];
  meta: { total: number; page: number; limit: number; pages: number; };
}

@Injectable({ providedIn: 'root' })
export class ProductService {

  private base = 'http://localhost:3000/api/products';

  constructor(private http: HttpClient) {}

  // ── Get all (with optional filters) ───────────────────────────────────────
  getAll(filters?: ProductFilters): Observable<Product[]> {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.badge)    params = params.set('badge',    filters.badge);
    if (filters?.search)   params = params.set('search',   filters.search);
    if (filters?.sort)     params = params.set('sort',     filters.sort);
    if (filters?.order)    params = params.set('order',    filters.order);
    if (filters?.page)     params = params.set('page',     String(filters.page));
    if (filters?.limit)    params = params.set('limit',    String(filters.limit));
    if (filters?.minPrice) params = params.set('minPrice', String(filters.minPrice));
    if (filters?.maxPrice) params = params.set('maxPrice', String(filters.maxPrice));

    return this.http
      .get<{ data: Product[] }>(this.base, { params })
      .pipe(map(res => res.data ?? []));
  }

  // ── Get paginated (returns meta too) ──────────────────────────────────────
  getPaginated(filters?: ProductFilters): Observable<ProductListResponse> {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.badge)    params = params.set('badge',    filters.badge);
    if (filters?.search)   params = params.set('search',   filters.search);
    if (filters?.sort)     params = params.set('sort',     filters.sort);
    if (filters?.order)    params = params.set('order',    filters.order);
    if (filters?.page)     params = params.set('page',     String(filters.page));
    if (filters?.limit)    params = params.set('limit',    String(filters.limit));

    return this.http.get<ProductListResponse>(this.base, { params });
  }

  // ── Get by ID ──────────────────────────────────────────────────────────────
  getById(id: string): Observable<Product> {
    return this.http
      .get<{ data: Product }>(`${this.base}/${id}`)
      .pipe(map(res => res.data));
  }

  // ── Featured ───────────────────────────────────────────────────────────────
  getFeatured(): Observable<Product[]> {
    return this.http
      .get<{ data: Product[] }>(`${this.base}/featured`)
      .pipe(map(res => res.data ?? []));
  }

  // ── Search ─────────────────────────────────────────────────────────────────
  search(q: string): Observable<Product[]> {
    return this.http
      .get<{ data: Product[] }>(`${this.base}/search`, {
        params: new HttpParams().set('q', q)
      })
      .pipe(map(res => res.data ?? []));
  }

  // ── By collection ──────────────────────────────────────────────────────────
  getByCollection(collectionId: string): Observable<Product[]> {
    return this.http
      .get<{ data: Product[] }>(`${this.base}/collection/${collectionId}`)
      .pipe(map(res => res.data ?? []));
  }

  // ── Create ─────────────────────────────────────────────────────────────────
  create(form: ProductForm, colors: string[], files: File[]): Observable<{ data: Product }> {
    return this.http.post<{ data: Product }>(
      this.base,
      this.buildFormData(form, colors, files)
    );
  }

  // ── Update ─────────────────────────────────────────────────────────────────
  update(id: string, form: ProductForm, colors: string[], files: File[]): Observable<{ data: Product }> {
    return this.http.put<{ data: Product }>(
      `${this.base}/${id}`,
      this.buildFormData(form, colors, files)
    );
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  remove(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }

  // ── Image operations ───────────────────────────────────────────────────────
  uploadImages(productId: string, files: File[]): Observable<{ data: Product }> {
    const fd = new FormData();
    files.forEach(f => fd.append('images', f));
    return this.http.post<{ data: Product }>(`${this.base}/${productId}/images`, fd);
  }

  deleteImage(productId: string, imageId: string): Observable<{ data: Product }> {
    return this.http.delete<{ data: Product }>(`${this.base}/${productId}/images/${imageId}`);
  }

  setPrimaryImage(productId: string, imageId: string): Observable<{ data: Product }> {
    return this.http.patch<{ data: Product }>(
      `${this.base}/${productId}/images/${imageId}/primary`,
      {}
    );
  }

   getCoverImage(p: Product): string {
    // coverImage is the virtual from the backend (primary image url)
    const raw = p.coverImage
      || p.image
      || p.images?.find(i => i.isPrimary)?.url
      || p.images?.[0]?.url
      || '';

    if (!raw) return '';                       // ← no image → show icon
    return this.resolveImageUrl(raw);
  }

  getCategoryName(product: Product): string {
    if (!product.category) return '';
    if (typeof product.category === 'object') return product.category.name;
    return product.category;
  }

  private buildFormData(form: ProductForm, colors: string[], files: File[]): FormData {
    const fd = new FormData();

    fd.append('name',     form.name);
    fd.append('category', form.category);
    fd.append('price',    String(form.price));
    fd.append('bgClass',  form.bgClass  || 'prod-bg-1');
    fd.append('icon',     form.icon     || 'ri-shirt-line');

    if (form.oldPrice)   fd.append('oldPrice',   String(form.oldPrice));
    if (form.badge)      fd.append('badge',      form.badge);
    if (form.badgeText)  fd.append('badgeText',  form.badgeText);
    if (form.delayClass) fd.append('delayClass', form.delayClass);

    colors.filter(Boolean).forEach(c => fd.append('colors', c));
    files.forEach(f => fd.append('images', f));

    return fd;
  }
private apiBase = 'http://localhost:3000';

resolveImageUrl(url: string | undefined): string {
  if (!url) return '';
  // Already absolute — leave as is
  if (url.startsWith('http')) return url;
  // Relative path like /uploads/... — prefix with backend origin
  return `${this.apiBase}${url}`;
}
}