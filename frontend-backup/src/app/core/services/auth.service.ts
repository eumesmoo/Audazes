import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // -------------------------------------------------------------
  // STATE MANAGEMENT via Angular Signals (Alta performance)
  // -------------------------------------------------------------
  
  // Tokens de acesso em memória (Mitigação contra ataques XSS em LocalStorage)
  public accessToken = signal<string | null>(null);
  public currentUserRole = signal<string | null>(null);

  // Computed Signal: Reage automaticamente quando o accessToken muda
  public isAuthenticated = computed(() => !!this.accessToken());

  constructor() {}

  // Exemplo de manipulação do estado
  setSession(token: string, role: string) {
    this.accessToken.set(token);
    this.currentUserRole.set(role);
  }

  logout() {
    this.accessToken.set(null);
    this.currentUserRole.set(null);
    // Aqui chamaria a API para invalidar o cookie do Refresh Token
  }
}
