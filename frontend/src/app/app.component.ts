import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from './services/theme.service';
import { FabService } from './services/fab.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  fabVisible$ = this.fab.visible$;

  constructor(
    private theme: ThemeService,
    private fab: FabService,
    private router: Router
  ) {}

  openChat() {
    this.router.navigate(['/app/chat']);
  }
}