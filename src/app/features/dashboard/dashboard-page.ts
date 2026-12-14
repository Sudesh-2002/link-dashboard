import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard-page',
  template: `
    <h2 class="mb-4 text-2xl font-semibold">Dashboard</h2>

    @if (status() === 'loading') {
      <p class="text-slate-500">Checking API connection...</p>
    } @else if (status() === 'ok') {
      <p class="text-green-600">Connected to the NestJS API.</p>
    } @else {
      <p class="text-red-600">
        Cannot reach the API. Is NestJS running on port 3000?
      </p>
    }
  `,
})
export class DashboardPage {
  private http = inject(HttpClient);
  status = signal<'loading' | 'ok' | 'error'>('loading');

  constructor() {
    this.http.get('/api', { responseType: 'text' }).subscribe({
      next: () => this.status.set('ok'),
      error: () => this.status.set('error'),
    });
  }
}