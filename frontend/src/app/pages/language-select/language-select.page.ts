import { Component } from '@angular/core';
import { Router } from '@angular/router';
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
// Add to language-select.page.ts constructor:
constructor(public i18n: I18nService, private router: Router) {
  this.selected = this.i18n.current;
  // If user has already chosen a language, skip this screen
  if (this.i18n.isLanguageSelected()) {
    this.router.navigate(['/splash'], { replaceUrl: true });
  }
}
  

  select(code: LangCode) {
    this.selected = code;
    this.i18n.set(code); // live preview — all text changes as you tap
  }

  confirm() {
    this.i18n.set(this.selected);
    this.router.navigate(['/splash'], { replaceUrl: true });
  }
}