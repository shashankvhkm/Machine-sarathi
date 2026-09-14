import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageService, LangOption } from '../../services/language.service';

@Component({
  selector: 'app-language-select',
  templateUrl: './language-select.page.html',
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
}