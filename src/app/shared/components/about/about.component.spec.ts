import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { routes } from 'src/app/app-routing.module';
import { SharedModule } from '../../shared.module';
import { FooterComponent } from '../footer/footer.component';
import { AboutComponent } from './about.component';

describe('shared > components > AboutComponent', () => {
  const open = (path: string) => {
    const route = routes.find((other) => other.path === path)!;
    expect(route.component).toBe(AboutComponent);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: route.data } },
        },
      ],
    });
    const fixture = TestBed.createComponent(AboutComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('should be the first page, and say what can be done', () => {
    expect(routes.find(({ path }) => path === '')!.redirectTo).toBe('about');
    const element = open('about');
    expect(element.textContent).toContain('puntuables');
    expect(element.querySelector('a[href="/home"]')).not.toBeNull();
  });

  it('should have a part for each thing', () => {
    for (const [path, title] of [
      ['about/mission', 'La nostra missió'],
      ['about/method', 'Mètode didàctic'],
      ['about/privacy', 'Privadesa'],
    ]) {
      const element = open(path);
      expect(element.querySelector('h1')!.textContent).toBe(title);
      const current = element.querySelector('nav [aria-current=page]')!;
      expect(current.textContent).toContain(title);
    }
  });

  it('should be found from the footer of all the pages', () => {
    TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
    });
    const footer = TestBed.createComponent(FooterComponent);
    footer.detectChanges();
    const link = footer.nativeElement.querySelector('a[href="/about/privacy"]');
    expect(link).not.toBeNull();
  });
});
