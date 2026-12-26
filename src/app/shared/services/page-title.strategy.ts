import { Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export const pageTitle = (title?: string): string =>
  title ? `${title} | Textoo` : 'Textoo';

/** The title of the tab says in which page we are. */
@Injectable({ providedIn: 'root' })
export class PageTitleStrategy extends TitleStrategy {
  constructor(private title: Title) {
    super();
  }

  override updateTitle(state: RouterStateSnapshot): void {
    this.title.setTitle(pageTitle(this.buildTitle(state)));
  }
}
