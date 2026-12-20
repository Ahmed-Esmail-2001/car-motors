import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, User } from '../models/app';

const SESSION_KEY = 'carmotors:session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly currentUser = signal<Omit<User, 'password'> | null>(null);
  readonly isLoggedIn = signal(false);
  readonly isAdmin = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const session = JSON.parse(saved) as AuthResponse;
        this.currentUser.set(session.user);
        this.isLoggedIn.set(true);
        this.isAdmin.set(session.user.role === 'admin');
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  login(value: { email?: string; username?: string; password: string }) {
    this.loading.set(true);
    this.error.set('');
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, value).pipe(
      tap({
        next: (session) => this.save(session),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Unable to log in.'),
        finalize: () => this.loading.set(false),
      }),
    );
  }

  register(value: { username: string; email: string; password: string; phone: string }) {
    this.loading.set(true);
    this.error.set('');
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, value).pipe(
      tap({
        next: (session) => this.save(session),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Unable to create account.'),
      }),
      tap({ finalize: () => this.loading.set(false) }),
    );
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    this.isAdmin.set(false);
  }

  private save(session: AuthResponse): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.currentUser.set(session.user);
    this.isLoggedIn.set(true);
    this.isAdmin.set(session.user.role === 'admin');
  }
}
