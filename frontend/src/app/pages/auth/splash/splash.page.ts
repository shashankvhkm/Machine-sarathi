import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';

@Component({ selector: 'app-splash', templateUrl: './splash.page.html', styleUrls: ['./splash.page.scss'] })
export class SplashPage {
  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.getToken()) this.router.navigate(['/app/home']);
  }
}
