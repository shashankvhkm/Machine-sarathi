import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { combineLatest } from 'rxjs';
import { map, filter, startWith } from 'rxjs/operators';
import { ThemeService } from './services/theme.service';
import { FabService } from './services/fab.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  showFab$ = combineLatest([
    this.fab.visible$,
    this.auth.user$,
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map((e: any) => e.urlAfterRedirects || e.url),
      startWith(this.router.url)
    )
  ]).pipe(
    map(([fabVisible, user, url]) =>
      fabVisible && !!user && !url.includes('/app/chat')
    )
  );

  constructor(
    private theme: ThemeService,
    private fab: FabService,
    private auth: AuthService,
    private router: Router
  ) {}

  openChat() { this.router.navigate(['/app/chat']); }
}