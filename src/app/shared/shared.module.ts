import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
/*Material*/
import { MatIconModule } from '@angular/material/icon';
/*Components*/
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { ButtonComponent } from './utils components/button/button.component';
import { PageNotFoundComponent } from './components/PageNotFound/page-not-found.component';
import { LogoutComponent } from './components/logout/logout.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
/*Pipes*/
import { SanitizePipe } from './pipes/sanitize.pipe';
import { TypeNamePipe } from './pipes/type-name.pipe';

@NgModule({
  declarations: [
    HeaderComponent,
    FooterComponent,
    ButtonComponent,
    PageNotFoundComponent,
    LogoutComponent,
    PrivacyComponent,
    SanitizePipe,
    TypeNamePipe,
  ],
  imports: [CommonModule, RouterModule, MatIconModule],
  exports: [
    ButtonComponent,
    HeaderComponent,
    FooterComponent,
    PageNotFoundComponent,
    SanitizePipe,
    TypeNamePipe,
  ],
})
export class SharedModule {}
