import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { I18nService } from '../../../services/i18n.service';

@Component({
  selector: 'app-splash',
  templateUrl: './splash.page.html',
  styleUrls: ['./splash.page.scss']   // ← this line being absent caused the CSS bug
})
export class SplashPage {
  constructor(public i18n: I18nService, private router: Router) {}

  goSignup() { this.router.navigate(['/signup']); }
  goLogin()  { this.router.navigate(['/login']);  }
}