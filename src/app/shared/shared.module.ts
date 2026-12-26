import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
/*Material*/
import { MatIconModule } from '@angular/material/icon';
/*Components*/
import { HeaderComponent } from './components/header/header.component';
import { PageIntroComponent } from './components/page-intro/page-intro.component';
import { AvatarComponent } from './components/avatar/avatar.component';
import { AvatarPickerComponent } from './components/avatar/avatar-picker.component';
import { FooterComponent } from './components/footer/footer.component';
import { ButtonComponent } from './utils components/button/button.component';
import { PageNotFoundComponent } from './components/PageNotFound/page-not-found.component';
import { LogoutComponent } from './components/logout/logout.component';
import { HighlightComponent } from './components/lists/highlight.component';
import { TagComponent } from './components/lists/tag.component';
import { MultiSelectComponent } from './components/lists/multi-select.component';
import { ChipsComponent } from './components/lists/chips.component';
import { ListToolsComponent } from './components/lists/list-tools.component';
import { AboutComponent } from './components/about/about.component';
import { TabsComponent } from './components/tabs/tabs.component';
/*Pipes*/
import { SanitizePipe } from './pipes/sanitize.pipe';
import { TypeNamePipe } from './pipes/type-name.pipe';

@NgModule({
  declarations: [
    AboutComponent,
    HighlightComponent,
    TagComponent,
    MultiSelectComponent,
    ChipsComponent,
    ListToolsComponent,
    TabsComponent,
    AvatarComponent,
    AvatarPickerComponent,
    PageIntroComponent,
    HeaderComponent,
    FooterComponent,
    ButtonComponent,
    PageNotFoundComponent,
    LogoutComponent,
    SanitizePipe,
    TypeNamePipe,
  ],
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatIconModule],
  exports: [
    HighlightComponent,
    TagComponent,
    MultiSelectComponent,
    ChipsComponent,
    ListToolsComponent,
    TabsComponent,
    AvatarComponent,
    AvatarPickerComponent,
    PageIntroComponent,
    ButtonComponent,
    HeaderComponent,
    FooterComponent,
    PageNotFoundComponent,
    SanitizePipe,
    TypeNamePipe,
  ],
})
export class SharedModule {}
