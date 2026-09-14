import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
<<<<<<< HEAD
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageSelectPage } from './language-select.page';

const routes: Routes = [{ path: '', component: LanguageSelectPage }];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TranslateModule,
    RouterModule.forChild(routes)
  ],
=======
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { LanguageSelectPage } from './language-select.page';

@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild([{ path: '', component: LanguageSelectPage }])],
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
  declarations: [LanguageSelectPage]
})
export class LanguageSelectPageModule {}