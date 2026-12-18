import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { LinkAnalytics } from '../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);

  getLinkAnalytics(linkId: string, days = 7) {
    return this.http.get<LinkAnalytics>(`/api/links/${linkId}/analytics`, {
      params: { days },
    });
  }
}