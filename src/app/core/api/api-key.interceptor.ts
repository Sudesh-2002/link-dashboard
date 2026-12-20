import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ApiKeyStore } from '../auth/api-key.store';

export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  const key = inject(ApiKeyStore).key();

  if (!key || !req.url.startsWith('/api')) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { 'x-api-key': key } }));
};