import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

interface AuthResponse {
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  expiration: string;
}

interface User {
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface LoginDto {
  email: string;
  password: string;
}

interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://localhost:7064/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const stored = localStorage.getItem('shopnow_user');
    if (stored) {
      this.currentUserSubject.next(JSON.parse(stored));
    }
  }

  register(dto: RegisterDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`, dto)
      .pipe(tap(res => this.storeUser(res)));
  }

  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`, dto)
      .pipe(tap(res => this.storeUser(res)));
  }

  logout() {
    localStorage.removeItem('shopnow_user');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return this.currentUserSubject.value?.token ?? null;
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'Admin';
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private storeUser(res: AuthResponse) {
    const user: User = {
      token: res.token,
      email: res.email,
      firstName: res.firstName,
      lastName: res.lastName,
      role: res.role
    };
    localStorage.setItem('shopnow_user',
      JSON.stringify(user));
    this.currentUserSubject.next(user);
  }
}