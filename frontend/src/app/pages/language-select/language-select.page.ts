import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { I18nService } from '../../services/i18n.service';
import { LangCode } from '../../services/translations';

@Component({
  selector: 'app-language-select',
  templateUrl: './language-select.page.html',
  styleUrls: ['./language-select.page.scss']
})
export class LanguageSelectPage {
  selected: LangCode = 'en';
  languages = this.i18n.languages;
  private fromProfile = false;

  constructor(public i18n: I18nService, private router: Router, private route: ActivatedRoute) {
    this.selected = this.i18n.current;
    this.fromProfile = this.route.snapshot.queryParams['from'] === 'profile';

    // Only auto-skip on first-launch flow, not when user comes from profile
    if (!this.fromProfile && this.i18n.isLanguageSelected()) {
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }

  select(code: LangCode) {
    this.selected = code;
    this.i18n.set(code);
  }

  confirm() {
    this.i18n.set(this.selected);
    if (this.fromProfile) {
      this.router.navigate(['/app/profile'], { replaceUrl: true });
    } else {
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }
}