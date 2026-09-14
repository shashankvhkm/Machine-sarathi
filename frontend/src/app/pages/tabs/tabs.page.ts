import { Component } from '@angular/core';
import { I18nService } from '../../services/i18n.service';

@Component({ selector: 'app-tabs', templateUrl: './tabs.page.html' })
export class TabsPage {
  constructor(public i18n: I18nService) {}
}