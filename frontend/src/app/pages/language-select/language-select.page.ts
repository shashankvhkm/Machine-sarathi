import { Component } from '@angular/core';
<<<<<<< HEAD
import { Router } from '@angular/router';
import { LanguageService, LangOption } from '../../services/language.service';
=======
import { Router, ActivatedRoute } from '@angular/router';
import { I18nService } from '../../services/i18n.service';
import { LangCode } from '../../services/translations';
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d

@Component({
  selector: 'app-language-select',
  templateUrl: './language-select.page.html',
<<<<<<< HEAD
  styleUrls: ['./language-select.page.scss'],
})
export class LanguageSelectPage {
  languages: LangOption[] = this.lang.languages;
  selected = this.lang.getCurrentLanguage();

  constructor(private lang: LanguageService, private router: Router) {}

  choose(code: string) {
    this.selected = code;
  }

  continue() {
    this.lang.setLanguage(this.selected);
    this.router.navigate(['/splash'], { replaceUrl: true });
  }
=======
  styleUrls: ['./language-select.page.scss']
})
export class LanguageSelectPage {
  selected: LangCode = 'en';
  languages = this.i18n.languages;
  fromProfile = false;

  constructor(public i18n: I18nService, private router: Router, private route: ActivatedRoute) {
    this.selected = this.i18n.current;
    this.fromProfile = this.route.snapshot.queryParams['from'] === 'profile';
    if (!this.fromProfile && this.i18n.isLanguageSelected()) {
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }

  select(code: LangCode) {
    this.selected = code;
    this.i18n.set(code, true); // preview only — no reload
  }

  confirm() {
  this.i18n.set(this.selected, false);
  if (this.fromProfile) {
    // Change the URL to Profile now, so the reload (fired ~80ms later inside i18n.set)
    // lands back on Profile instead of reloading this page.
    this.router.navigate(['/app/profile']);
  }
  // If not fromProfile, first-launch flow is unchanged — reload lands here,
  // then ngOnInit's isLanguageSelected() check redirects to /login.
}
goBackToProfile() {
  this.router.navigate(['/app/profile']);
}
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
}