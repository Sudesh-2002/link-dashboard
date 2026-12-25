import { Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';
import { Chart, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart-canvas',
  template: `
    <div class="relative h-64">
      <canvas #canvas></canvas>
    </div>
  `,
})
export class ChartCanvas implements OnDestroy {
  type = input<ChartType>('bar');
  labels = input.required<string[]>();
  data = input.required<number[]>();
  label = input('Clicks');

  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    effect(() => {
      const el = this.canvas();
      if (!el) return;

      const type = this.type();
      this.chart?.destroy();
      this.chart = new Chart(el.nativeElement, {
        type,
        data: {
          labels: this.labels(),
          datasets: [{ label: this.label(), data: this.data(), borderWidth: 1 }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: { legend: { display: type === 'doughnut' } },
        },
      });
    });
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }
}