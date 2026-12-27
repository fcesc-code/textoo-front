import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem, menuFor, sectionOf } from '../../constants/menu';
import { HeaderMenus } from '../../models/header-menus.dto';
import { HeaderMenusService } from '../../services/header-menus.service';
import { LocalStorageService } from '../../services/local-storage.service';
import { ModeService } from '../../services/mode.service';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/app.reducer';
import { AUTH_ACTIONS } from 'src/app/auth/actions/auth.actions';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.sass'],
})
export class HeaderComponent implements OnInit {
  showAuthSection: boolean;
  showNoAuthSection: boolean;
  color: string;

  constructor(
    private router: Router,
    private headerMenusService: HeaderMenusService,
    private localStorageService: LocalStorageService,
    private authService: AuthService,
    private modeService: ModeService,
    private store: Store<AppState>
  ) {
    this.showAuthSection = false;
    this.showNoAuthSection = true;
    this.color = 'accent';
  }

  get items(): MenuItem[] {
    return menuFor(this.showAuthSection, this.modeService.mode);
  }

  get section(): string {
    return sectionOf(this.router.url);
  }

  ngOnInit(): void {
    this.headerMenusService.headerManagement.subscribe(
      (headerInfo: HeaderMenus) => {
        if (headerInfo) {
          this.showAuthSection = headerInfo.showAuthSection;
          this.showNoAuthSection = headerInfo.showNoAuthSection;
        }
      }
    );
  }

  async logout(): Promise<void> {
    // The page can ask before losing something, and the answer can be to stay.
    if ((await this.router.navigateByUrl('/logout')) === false) return;
    this.authService.removeUser();
    this.localStorageService.remove('lang');

    const headerInfo: HeaderMenus = {
      showAuthSection: false,
      showNoAuthSection: true,
    };

    this.headerMenusService.headerManagement.next(headerInfo);

    this.store.dispatch(AUTH_ACTIONS.logout());
  }
}
