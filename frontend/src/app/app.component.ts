import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { ThemeService } from './services/theme.service';
import { FabService } from './services/fab.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  // FAB only shows when: user is logged in AND fab service says visible
  showFab$ = combineLatest([this.fab.visible$, this.auth.user$]).pipe(
    map(([fabVisible, user]) => fabVisible && !!user)
  );

  constructor(
    private theme: ThemeService,
    private fab: FabService,
    private auth: AuthService,
    private router: Router
  ) {}

  openChat() {
    this.router.navigate(['/app/chat']);
  }
}