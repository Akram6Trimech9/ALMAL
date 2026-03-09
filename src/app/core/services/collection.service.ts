import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Collection {
  id:          string;
  _id?:        string;
  name:        string;
  tag:         string;
  bgClass:     string;
  delayClass?: string;
  bgImage?:    { url: string; filename: string };
  products?:   any[];
  createdAt?:  string;
  updatedAt?:  string;
}

export interface CollectionStats {
  id:           string;
  name:         string;
  tag:          string;
  bgClass:      string;
  productCount: number;
  avgPrice:     number;
  minPrice:     number;
  maxPrice:     number;
}

export interface CollectionForm {
  id?:         string;
  name:        string;
  tag:         string;
  bgClass:     string;
  delayClass?: string;
}

@Injectable({ providedIn: 'root' })
export class CollectionService {

  private base    = 'http://localhost:3000/api/collections';
  readonly apiUrl = 'http://localhost:3000';   // ← for resolving image URLs

  constructor(private http: HttpClient) {}

  getAll(): Observable<Collection[]> {
    return this.http
      .get<{ data: Collection[] }>(this.base)
      .pipe(map(res => res.data ?? []));
  }

  getById(id: string): Observable<Collection> {
    return this.http
      .get<{ data: Collection }>(`${this.base}/${id}`)
      .pipe(map(res => res.data));
  }

  getByTag(tag: string): Observable<Collection> {
    return this.http
      .get<{ data: Collection }>(`${this.base}/tag/${tag}`)
      .pipe(map(res => res.data));
  }

  getWithProducts(id: string): Observable<Collection> {
    return this.http
      .get<{ data: Collection }>(`${this.base}/${id}/products`)
      .pipe(map(res => res.data));
  }

  getStats(): Observable<CollectionStats[]> {
    return this.http
      .get<{ data: CollectionStats[] }>(`${this.base}/stats`)
      .pipe(map(res => res.data ?? []));
  }

  create(form: CollectionForm, file?: File): Observable<Collection> {
    return this.http
      .post<{ data: Collection }>(this.base, this.buildFormData(form, file))
      .pipe(map(res => res.data));
  }

  update(id: string, form: CollectionForm, file?: File): Observable<Collection> {
    return this.http
      .put<{ data: Collection }>(`${this.base}/${id}`, this.buildFormData(form, file))
      .pipe(map(res => res.data));
  }

  remove(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }

  /** Resolve a relative upload path to a full URL */
  imageUrl(path?: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${this.apiUrl}${path}`;
  }

  private buildFormData(form: CollectionForm, file?: File): FormData {
    const fd = new FormData();
    fd.append('name',       form.name);
    fd.append('tag',        form.tag);
    fd.append('bgClass',    form.bgClass);
    fd.append('delayClass', form.delayClass ?? '');
    if (file) fd.append('bgImage', file);
    return fd;
  }
}