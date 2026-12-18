import { Component, computed, inject, signal } from '@angular/core';
import { AnalyticsService } from '../../core/api/analytics.service';
import { LinksService } from '../../core/api/links.service';
import { Breakdown, LinkAnalytics } from '../../core/models/analytics.model';
import { Link } from '../../core/models/link.model';
import { ChartCanvas } from '../../shared/chart-canvas';

function split(items: Breakdown[] | undefined) {
  return {
    labels: items?.map((i) => i.label) ?? [],
    data: items?.map((i) => i.count) ?? [],
  };
}

@Component({
  selector: 'app-dashboard-page',
  imports: [ChartCanvas],
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  private linksService = inject(LinksService);
  private analyticsService = inject(AnalyticsService);

  readonly dayOptions = [7, 30];

  links = signal<Link[]>([]);
  selectedId = signal<string | null>(null);
  days = signal(7);
  stats = signal<LinkAnalytics | null>(null);
  loadingLinks = signal(true);
  loadingStats = signal(false);
  error = signal<string | null>(null);

  totalLinks = computed(() => this.links().length);
  totalClicks = computed(() =>
    this.links().reduce((sum, l) => sum + (l.clicks ?? 0), 0),
  );
  topLink = computed(
    () => [...this.links()].sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0))[0] ?? null,
  );

  daily = computed(() => ({
    labels: this.stats()?.clicksByDay.map((d) => d.date.slice(5)) ?? [],
    data: this.stats()?.clicksByDay.map((d) => d.count) ?? [],
  }));
  countries = computed(() => split(this.stats()?.countries));
  devices = computed(() => split(this.stats()?.devices));
  referrers = computed(() => split(this.stats()?.referrers));

  constructor() {
    this.linksService.list().subscribe({
      next: (links) => {
        this.links.set(links);
        this.loadingLinks.set(false);
        if (this.topLink()) this.onSelect(this.topLink()!.id);
      },
      error: () => {
        this.error.set('Could not load links. Check your API key and that NestJS is running.');
        this.loadingLinks.set(false);
      },
    });
  }

  onSelect(id: string) {
    this.selectedId.set(id);
    this.loadStats();
  }

  onDays(days: number) {
    this.days.set(days);
    this.loadStats();
  }

  private loadStats() {
    const id = this.selectedId();
    if (!id) return;

    this.loadingStats.set(true);
    this.error.set(null);
    this.analyticsService.getLinkAnalytics(id, this.days()).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.loadingStats.set(false);
      },
      error: () => {
        this.stats.set(null);
        this.error.set('Could not load analytics for this link.');
        this.loadingStats.set(false);
      },
    });
  }
}