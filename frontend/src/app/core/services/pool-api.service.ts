import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PoolStatusResponse {
  poolSubmitted: boolean;
  plantaoConfirmado: {
    clube: string;
    data: string;
    horario: string;
    endereco: string;
  } | null;
}

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PoolApiService {
  private apiUrl = `${environment.apiUrl}/pool`;

  constructor(private http: HttpClient) {}

  getStatus(): Observable<PoolStatusResponse> {
    return this.http.get<PoolStatusResponse>(`${this.apiUrl}/me`);
  }

  submitPool(dias: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/submit`, { dias });
  }
}
