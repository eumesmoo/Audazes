import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminDashboardResponse {
  metrics: {
    totalGuardavidas: number;
    poolAtivos: number;
    vagasAbertas: number;
    vagasPreenchidas: number;
  };
  ultimasEscalas: Array<{
    id: string;
    clube: string;
    data: string;
    horario: string;
    status: string;
    gvNome: string;
  }>;
}

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminApiService {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getDashboard(): Observable<AdminDashboardResponse> {
    return this.http.get<AdminDashboardResponse>(`${this.apiUrl}/dashboard`);
  }

  rodarSorteio(): Observable<{ totalProcessado: number, totalAlocado: number }> {
    return this.http.post<{ totalProcessado: number, totalAlocado: number }>(`${this.apiUrl}/rodar-sorteio`, {});
  }

  getPendentes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/pendentes`);
  }

  aprovarUsuario(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/aprovar/${id}`, {});
  }

  getFaturamento(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/faturamento`);
  }
}
