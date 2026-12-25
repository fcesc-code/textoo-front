import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-logout',
  templateUrl: './logout.component.html',
  styleUrls: ['./logout.component.sass'],
})
export class LogoutComponent {
  accountDeleted = !!history.state?.accountDeleted;

  constructor(private router: Router) {
    setTimeout(() => {
      this.router.navigateByUrl('home');
    }, 5000);
  }
}
