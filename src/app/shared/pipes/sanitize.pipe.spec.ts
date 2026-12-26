import { SecurityContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { SanitizePipe } from './sanitize.pipe';

describe('shared > pipes > SanitizePipe', () => {
  const clean = (text: string): string => {
    const sanitizer = TestBed.inject(DomSanitizer);
    const safe = new SanitizePipe(sanitizer).transform(text);
    return sanitizer.sanitize(SecurityContext.HTML, safe) ?? '';
  };

  it('should keep the text, its format and the lists of the questions', () => {
    const TEXT =
      '<p class="ql-align-center">Que no <em>(1)</em> <select class="border-b-2" id="SEL-1" aria-label="Pregunta 1"><option value="" disabled="" selected="" hidden="">...</option><option value="hauria fet">hauria fet</option></select> els <strong>dotze</strong> anys.</p>';
    const box = document.createElement('div');
    box.innerHTML = clean(TEXT);
    const list = box.querySelector('select')!;
    expect([list.id, list.className]).toEqual(['SEL-1', 'border-b-2']);
    expect(list.getAttribute('aria-label')).toBe('Pregunta 1');
    expect(list.options.length).toBe(2);
    expect(box.querySelector('p')!.className).toBe('ql-align-center');
    expect(box.querySelector('strong')!.textContent).toBe('dotze');
  });

  it('should keep what only looks like code', () => {
    expect(clean('a &lt;b&gt; c')).toBe('a &lt;b&gt; c');
    expect(clean('El 5 %3c 6')).toBe('El 5 %3c 6');
  });

  it('should leave nothing that can run', () => {
    const TESTS = [
      '<script>alert(1)</script>',
      '"><ScRiPt >alert(1)</ScRiPt >',
      '<scr<script>ipt>alert(1)</script>',
      '< sc<scr<script>ipt>riPt >alert(1)</script>',
      '<SCRIPT a=">" SRC="http://attacker.test/x.js"></SCRIPT>',
      '<script type="text/javascript">var a = "</script>";</script>',
      '<img src="x" onerror="alert(1)">',
      '<svg onload="alert(1)"><script>alert(1)</script></svg>',
      '<a href="javascript:alert(1)">a</a>',
      '<iframe src="javascript:alert(1)"></iframe>',
      '<select onfocus="alert(1)" autofocus><option>a</option></select>',
      '<math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>',
    ];
    for (const test of TESTS) {
      // A template does not run or load anything.
      const template = document.createElement('template');
      template.innerHTML = clean(test);
      const nodes = Array.from(template.content.querySelectorAll('*'));
      const wrong = nodes.filter(
        ({ localName, attributes }) =>
          /^(script|iframe|object|embed|svg|math)$/.test(localName) ||
          Array.from(attributes).some(
            ({ name, value }) =>
              name.startsWith('on') || /^\s*javascript:/i.test(value)
          )
      );
      expect(wrong.length).withContext(test).toBe(0);
    }
  });
});
