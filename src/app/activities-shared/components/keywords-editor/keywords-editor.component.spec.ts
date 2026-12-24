import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { KeywordsEditorComponent } from './keywords-editor.component';

describe('activities-shared > components > KeywordsEditorComponent', () => {
  let component: KeywordsEditorComponent;
  const add = (keyword: string) => {
    component.newKeyword.setValue(keyword);
    component.newKeyword.markAsDirty();
    component.addKeyword();
  };

  beforeEach(() => {
    component = new KeywordsEditorComponent(TestBed.inject(FormBuilder));
    component.keywords = ['one'];
  });

  it('should add each keyword once', () => {
    add('two');
    add('two');
    expect(component.keywords).toEqual(['one', 'two']);
    expect(component.newKeyword.value).toBeNull();
  });

  it('should not add keywords without letters', () => {
    add('123');
    expect(component.keywords).toEqual(['one']);
  });

  it('should remove a keyword and tell it', () => {
    const emit = spyOn(component.keywordsResponse, 'emit');
    component.removeKeyword('one');
    expect(emit).toHaveBeenCalledOnceWith([]);
  });
});
