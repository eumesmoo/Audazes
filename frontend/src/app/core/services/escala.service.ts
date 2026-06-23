import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface EscalaDTO {
  id?: string;
  data: string;
  horarioInicio: string;
  horarioTermino: string;
  tipo?: string;
  status?: string;
  gvNome?: string | null;
  gvTelefone?: string | null;
  horario?: string;
}

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EscalaService {
  private apiUrl = `${environment.apiUrl}/escalas`;

  // Sinal Reativo para os pedidos do clube
  minhasEscalas = signal<EscalaDTO[]>([]);

  constructor(private http: HttpClient) {}

  solicitarEscala(escala: EscalaDTO): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/solicitar`, escala).pipe(
      tap(() => this.carregarMinhasEscalas().subscribe())
    );
  }

  carregarMinhasEscalas(): Observable<EscalaDTO[]> {
    return this.http.get<EscalaDTO[]>(`${this.apiUrl}/clube/minhas-escalas`).pipe(
      tap(escalas => this.minhasEscalas.set(escalas))
    );
  }

  getMinhasEscalas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/clube/minhas-escalas`);
  }

  getMinhasEscalasGv(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/gv/minhas-escalas`);
  }

  fazerCheckIn(escalaId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${escalaId}/checkin`, {});
  }

  fazerCheckOut(escalaId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${escalaId}/checkout`, {});
  }

  cancelarEscala(escalaId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${escalaId}/cancelar`, {});
  }
}
