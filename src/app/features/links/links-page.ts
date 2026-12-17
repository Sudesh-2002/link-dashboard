import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LinksService } from '../../core/api/links.service';
import { Link } from '../../core/models/link.model';

@Component({
  selector: 'app-links-page',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './links-page.html',
})
export class LinksPage {
  private linksService = inject(LinksService);
  private fb = inject(NonNullableFormBuilder);

  links = signal<Link[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    url: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    customCode: [''],
  });

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.linksService.list().subscribe({
      next: (links) => {
        this.links.set(links);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load links. Check your API key and that NestJS is running.');
        this.loading.set(false);
      },
    });
  }

  submit() {
    if (this.form.invalid) return;
    const { url, customCode } = this.form.getRawValue();

    this.saving.set(true);
    this.error.set(null);
    this.linksService.create({ url, customCode: customCode || undefined }).subscribe({
      next: (link) => {
        this.links.update((list) => [link, ...list]);
        this.form.reset();
        this.saving.set(false);
      },
      error: () => {
        this.error.set('Could not create the link.');
        this.saving.set(false);
      },
    });
  }

  remove(link: Link) {
    this.linksService.remove(link.id).subscribe({
      next: () => this.links.update((list) => list.filter((l) => l.id !== link.id)),
      error: () => this.error.set('Could not delete the link.'),
    });
  }
}