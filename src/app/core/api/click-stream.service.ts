import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiKeyStore } from '../auth/api-key.store';
import { ClickEvent } from '../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class ClickStreamService {
  private store = inject(ApiKeyStore);

  /** True while a stream connection is open. */
  readonly connected = signal(false);

  connect(): Observable<ClickEvent> {
    return new Observable<ClickEvent>((subscriber) => {
      const controller = new AbortController();
      const key = this.store.key();

      if (!key) {
        subscriber.error(new Error('No API key saved'));
        return;
      }

      (async () => {
        try {
          const res = await fetch('/api/clicks/stream', {
            headers: { 'x-api-key': key, Accept: 'text/event-stream' },
            signal: controller.signal,
          });
          if (!res.ok || !res.body) {
            throw new Error(`Stream failed with status ${res.status}`);
          }

          this.connected.set(true);
          const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            buffer += value;
            const messages = buffer.split('\n\n');
            buffer = messages.pop() ?? '';

            for (const message of messages) {
              const data = message
                .split('\n')
                .filter((line) => line.startsWith('data:'))
                .map((line) => line.slice(5).trim())
                .join('\n');

              if (data) subscriber.next(JSON.parse(data) as ClickEvent);
            }
          }

          // Server closed the stream: error so the caller's retry kicks in
          if (!controller.signal.aborted) {
            subscriber.error(new Error('Stream closed'));
          }
        } catch (err) {
          if (!controller.signal.aborted) subscriber.error(err);
        } finally {
          this.connected.set(false);
        }
      })();

      return () => controller.abort();
    });
  }
}