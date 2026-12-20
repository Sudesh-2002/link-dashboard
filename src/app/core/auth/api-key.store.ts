import { Injectable, computed, signal } from '@angular/core';

const STORAGE_KEY = 'apiKey';

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class ApiKeyStore {
  private _key = signal<string | null>(read());

  readonly key = this._key.asReadonly();
  readonly hasKey = computed(() => !!this._key());
  readonly masked = computed(() => {
    const k = this._key();
    if (!k) return null;
    return k.length <= 8 ? '••••••••' : `${k.slice(0, 4)}••••••••${k.slice(-4)}`;
  });

  set(key: string) {
    const trimmed = key.trim();
    if (!trimmed) return;
    try {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } catch {
    }
    this._key.set(trimmed);
  }

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
    }
    this._key.set(null);
  }
}