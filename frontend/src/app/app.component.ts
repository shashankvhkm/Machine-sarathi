import { Component } from '@angular/core';
import { ThemeService } from './services/theme.service';

@Component({ selector: 'app-root', template: '<ion-app><ion-router-outlet></ion-router-outlet></ion-app>' })
export class AppComponent {
  // Injecting ThemeService here forces it to construct immediately at app boot,
  // which applies the saved light/dark class before the first paint.
  constructor(private theme: ThemeService) {}
}