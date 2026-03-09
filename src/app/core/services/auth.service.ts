import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface AuthUser {
  id:    string;
  name:  string;
  email: string;
  role:  string;
}

export interface AuthResponse {
  message: string;
  token:   string;
  data:    AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly TOKEN_KEY = 'almalika_super_secret_key_2024';
  private readonly USER_KEY  = 'almalika_user';
  private readonly API       = 'http://localhost:3000/api/auth';

  // ── Signals ───────────────────────────────────────────────────────────────
  private _user  = signal<AuthUser | null>(this.loadUser());
  private _token = signal<string | null>(this.loadToken());

  readonly user       = this._user.asReadonly();
  readonly token      = this._token.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());
  readonly isAdmin    = computed(() =>
    this._user()?.role === 'admin' || this._user()?.role === 'superadmin'
  );

  constructor(private http: HttpClient, private router: Router) {}

  // ── Login ─────────────────────────────────────────────────────────────────
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/login`, { email, password }).pipe(
      tap(res => this.persist(res))
    );
  }

  // ── Register ──────────────────────────────────────────────────────────────
  register(payload: { name: string; email: string; password: string; role: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/register`, payload).pipe(
      tap(res => this.persist(res))
    );
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/admin/malikastore/login']);
  }

  // ── Me ────────────────────────────────────────────────────────────────────
  fetchMe(): Observable<{ data: AuthUser }> {
    return this.http.get<{ data: AuthUser }>(`${this.API}/me`).pipe(
      tap(res => {
        this._user.set(res.data);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res.data));
      })
    );
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  getToken(): string | null {
    return this._token();
  }

  private persist(res: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, res.token);
    localStorage.setItem(this.USER_KEY,  JSON.stringify(res.data));
    this._token.set(res.token);
    this._user.set(res.data);
  }

  private loadToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}