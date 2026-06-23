import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, tap } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  // Signals para gerenciar estado global reativo
  public accessToken = signal<string | null>(localStorage.getItem('audazes_token'));
  public currentUserRole = signal<string | null>(localStorage.getItem('audazes_role'));
  public currentUserName = signal<string | null>(localStorage.getItem('audazes_name'));
  
  // Computed Signal equivalente
  public isAuthenticated = signal<boolean>(!!this.accessToken());

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, senha: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { email, senha }).pipe(
      tap(response => {
        if (response.access_token) {
          this.setSession(response.access_token, response.user);
        }
      }),
      catchError(error => {
        return throwError(() => new Error(error.error?.message || 'Erro ao realizar login'));
      })
    );
  }

  private setSession(token: string, user: any) {
    localStorage.setItem('audazes_token', token);
    localStorage.setItem('audazes_role', user.role);
    localStorage.setItem('audazes_name', user.nome);
    
    this.accessToken.set(token);
    this.currentUserRole.set(user.role);
    this.currentUserName.set(user.nome);
    this.isAuthenticated.set(true);
  }

  logout() {
    localStorage.removeItem('audazes_token');
    localStorage.removeItem('audazes_role');
    localStorage.removeItem('audazes_name');
    
    this.accessToken.set(null);
    this.currentUserRole.set(null);
    this.currentUserName.set(null);
    this.isAuthenticated.set(false);
    
    this.router.navigate(['/login']);
  }
}
