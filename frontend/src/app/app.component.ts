import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { combineLatest, BehaviorSubject } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { ThemeService } from './services/theme.service';
import { FabService } from './services/fab.service';
<<<<<<< HEAD
import { LanguageService } from './services/language.service';
=======
import { AuthService } from './services/auth.service';
import { App } from '@capacitor/app';
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  private currentUrl$ = new BehaviorSubject<string>(this.router.url);

  // FAB only shows when: user is logged in AND fab service says visible AND we're not already on the Chat page
  showFab$ = combineLatest([this.fab.visible$, this.auth.user$, this.currentUrl$]).pipe(
    map(([fabVisible, user, url]) => fabVisible && !!user && !url.startsWith('/app/chat'))
    
  );

  constructor(
    private theme: ThemeService,
    private fab: FabService,
<<<<<<< HEAD
    private router: Router,
    private lang: LanguageService
  ) {
    this.lang.init(); 
    }
=======
    private auth: AuthService,
    private router: Router
    
  ) {
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd)
    ).subscribe(e => this.currentUrl$.next(e.urlAfterRedirects));

    App.addListener('backButton', ({ canGoBack }) => {
  if (!canGoBack) {
    App.exitApp();
  } else {
    window.history.back();
  }
});
  }
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d

  openChat() {
    this.router.navigate(['/app/chat']);
  }
  
}