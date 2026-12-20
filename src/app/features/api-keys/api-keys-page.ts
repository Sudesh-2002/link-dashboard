import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiKeysService } from '../../core/api/api-keys.service';
import { ApiKeyStore } from '../../core/auth/api-key.store';
import { ApiKey, CreatedApiKey } from '../../core/models/api-key.model';

@Component({
  selector: 'app-api-keys-page',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './api-keys-page.html',
})
export class ApiKeysPage {
  private service = inject(ApiKeysService);
  private fb = inject(NonNullableFormBuilder);
  store = inject(ApiKeyStore);

  keys = signal<ApiKey[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  created = signal<CreatedApiKey | null>(null);
  copied = signal(false);

  keyForm = this.fb.group({ key: ['', Validators.required] });
  createForm = this.fb.group({ name: ['', [Validators.required, Validators.maxLength(60)]] });

  constructor() {
    if (this.store.hasKey()) this.load();
  }

  saveKey() {
    if (this.keyForm.invalid) return;
    this.store.set(this.keyForm.getRawValue().key);
    this.keyForm.reset();
    this.load();
  }

  clearKey() {
    this.store.clear();
    this.keys.set([]);
    this.created.set(null);
    this.error.set(null);
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: (keys) => {
        this.keys.set(keys);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load API keys. Is the saved key valid?');
        this.loading.set(false);
      },
    });
  }

  create() {
    if (this.createForm.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    this.service.create(this.createForm.getRawValue().name).subscribe({
      next: (res) => {
        this.created.set(res);
        this.copied.set(false);
        this.keys.update((list) => [res, ...list]);
        this.createForm.reset();
        this.saving.set(false);
      },
      error: () => {
        this.error.set('Could not create the API key.');
        this.saving.set(false);
      },
    });
  }

  async copy(secret: string) {
    await navigator.clipboard.writeText(secret);
    this.copied.set(true);
  }

  useCreated() {
    const c = this.created();
    if (!c) return;
    this.store.set(c.key);
    this.created.set(null);
  }

  revoke(key: ApiKey) {
    this.service.revoke(key.id).subscribe({
      next: () => this.keys.update((list) => list.filter((k) => k.id !== key.id)),
      error: () => this.error.set('Could not revoke the key.'),
    });
  }
}