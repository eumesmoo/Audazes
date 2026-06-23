import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MaterialDidatico {
  id: string;
  titulo: string;
  descricao: string;
  tipo: string;
  url: string;
  createdAt: string;
}

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MateriaisApiService {
  private apiUrl = `${environment.apiUrl}/materiais`;

  constructor(private http: HttpClient) {}

  getMateriais(): Observable<MaterialDidatico[]> {
    return this.http.get<MaterialDidatico[]>(this.apiUrl);
  }

  criarMaterial(dados: { titulo: string, descricao: string, tipo: string, url: string }): Observable<MaterialDidatico> {
    return this.http.post<MaterialDidatico>(this.apiUrl, dados);
  }
}
