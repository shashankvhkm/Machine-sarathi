import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler } from '@angular/common/http';
import { AdminAuthService } from '../services/admin-auth.service';

@Injectable()
export class AdminAuthInterceptor implements HttpInterceptor {
  constructor(private auth: AdminAuthService) {}
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = this.auth.getToken();
    if (token) req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    return next.handle(req);
  }
}
