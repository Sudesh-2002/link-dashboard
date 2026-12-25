import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { retry } from 'rxjs';
import { AnalyticsService } from '../../core/api/analytics.service';
import { ClickStreamService } from '../../core/api/click-stream.service';
import { LinksService } from '../../core/api/links.service';
import { Breakdown, ClickEvent, LinkAnalytics } from '../../core/models/analytics.model';
import { Link } from '../../core/models/link.model';
import { ChartCanvas } from '../../shared/chart-canvas';

function split(items: Breakdown[] | undefined) {
  return {
    labels: items?.map((i) => i.label) ?? [],
    data: items?.map((i) => i.count) ?? [],
  };
}

function bump(items: Breakdown[], label: string | undefined): Breakdown[] {
  if (!label) return items;
  return items.some((i) => i.label === label)
    ? items.map((i) => (i.label === label ? { ...i, count: i.count + 1 } : i))
    : [...items, { label, count: 1 }];
}

@Component({
  selector: 'app-dashboard-page',
  imports: [ChartCanvas],
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  private linksService = inject(LinksService);
  private analyticsService = inject(AnalyticsService);
  private clickStream = inject(ClickStreamService);
  private destroyRef = inject(DestroyRef);

  readonly dayOptions = [7, 30];
  readonly live = this.clickStream.connected;

  links = signal<Link[]>([]);
  selectedId = signal<string | null>(null);
  days = signal(7);
  stats = signal<LinkAnalytics | null>(null);
  recent = signal<ClickEvent[]>([]);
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
        this.startLive();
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

  private startLive() {
    this.clickStream
      .connect()
      .pipe(retry({ delay: 3000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => this.onClick(event));
  }

  private onClick(event: ClickEvent) {
    this.links.update((list) =>
      list.map((l) => (l.id === event.linkId ? { ...l, clicks: (l.clicks ?? 0) + 1 } : l)),
    );
    this.recent.update((list) => [event, ...list].slice(0, 8));

    if (event.linkId !== this.selectedId()) return;

    this.stats.update((s) => {
      if (!s) return s;
      const day = event.at.slice(0, 10);
      const hasDay = s.clicksByDay.some((d) => d.date === day);

      return {
        ...s,
        totalClicks: s.totalClicks + 1,
        clicksByDay: hasDay
          ? s.clicksByDay.map((d) => (d.date === day ? { ...d, count: d.count + 1 } : d))
          : [...s.clicksByDay, { date: day, count: 1 }],
        countries: bump(s.countries, event.country),
        devices: bump(s.devices, event.device),
        referrers: bump(s.referrers, event.referrer),
      };
    });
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