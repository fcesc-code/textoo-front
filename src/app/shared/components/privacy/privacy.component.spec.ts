import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { routes } from 'src/app/app-routing.module';
import { SharedModule } from '../../shared.module';
import { FooterComponent } from '../footer/footer.component';
import { PrivacyComponent } from './privacy.component';

describe('shared > components > privacy > PrivacyComponent', () => {
  it('should be found from the footer of all the pages', () => {
    TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
    });
    const { nativeElement } = TestBed.createComponent(PrivacyComponent);
    expect(nativeElement.querySelector('h1').textContent).toBe('Privadesa');
    const footer = TestBed.createComponent(FooterComponent);
    footer.detectChanges();
    const link = footer.nativeElement.querySelector('a[href="/privacy"]');
    expect(link).toBeTruthy();
    const route = routes.find(({ path }) => path === 'privacy');
    expect(route?.component).toBe(PrivacyComponent);
  });
});
