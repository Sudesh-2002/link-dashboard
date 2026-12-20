import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ApiKey, CreatedApiKey } from '../models/api-key.model';

@Injectable({ providedIn: 'root' })
export class ApiKeysService {
  private http = inject(HttpClient);
  private readonly base = '/api/api-keys';

  list() {
    return this.http.get<ApiKey[]>(this.base);
  }

  create(name: string) {
    return this.http.post<CreatedApiKey>(this.base, { name });
  }

  revoke(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}