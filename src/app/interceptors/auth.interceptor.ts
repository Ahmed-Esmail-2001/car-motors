import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);
  const session = localStorage.getItem('carmotors:session');
  let token = '';
  if (session) {
    try {
      token = (JSON.parse(session) as { token: string }).token;
    } catch {
      localStorage.removeItem('carmotors:session');
    }
  }
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
