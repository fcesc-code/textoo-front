import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { routes } from 'src/app/app-routing.module';
import { PageTitleStrategy } from './page-title.strategy';

@Component({ standalone: true, template: '' })
class PageComponent {}

describe('shared > services > PageTitleStrategy', () => {
  it('should write in the tab the name of each page', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'a', title: 'Classes', component: PageComponent },
          { path: 'b', component: PageComponent },
        ]),
        { provide: TitleStrategy, useExisting: PageTitleStrategy },
      ],
    });
    const router = TestBed.inject(Router);
    const title = TestBed.inject(Title);
    await router.navigateByUrl('/a');
    expect(title.getTitle()).toBe('Classes | Textoo');
    await router.navigateByUrl('/b');
    expect(title.getTitle()).toBe('Textoo');
  });

  it('should have a name for each of the main pages', () => {
    for (const { component, title, path } of routes) {
      if (component) expect(title).withContext(path!).toBeTruthy();
    }
  });
});
