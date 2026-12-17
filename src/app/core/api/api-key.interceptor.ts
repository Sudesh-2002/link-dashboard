import { HttpInterceptorFn } from '@angular/common/http';

export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  const key = localStorage.getItem('apiKey');

  if (!key || !req.url.startsWith('/api')) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { 'x-api-key': key } }));
};