import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private auth: AdminAuthService, private router: Router) {}
  canActivate(): boolean {
    if (this.auth.getToken()) return true;
    this.router.navigate(['/login']); return false;
  }
}
