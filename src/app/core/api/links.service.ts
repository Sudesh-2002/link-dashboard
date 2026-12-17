import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreateLinkDto, Link } from '../models/link.model';

@Injectable({ providedIn: 'root' })
export class LinksService {
  private http = inject(HttpClient);
  private readonly base = '/api/links';

  list() {
    return this.http.get<Link[]>(this.base);
  }

  create(dto: CreateLinkDto) {
    return this.http.post<Link>(this.base, dto);
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}