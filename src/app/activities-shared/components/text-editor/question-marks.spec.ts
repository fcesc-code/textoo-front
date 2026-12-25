import { addMarks, MarkedText, readMarks } from './question-marks';

describe('activities-shared > text-editor > question marks', () => {
  const read = (html: string): MarkedText => {
    const root = document.createElement('div');
    root.innerHTML = html;
    return readMarks(root);
  };
  const text = '<p>One &amp; two</p><p>three</p>';

  it('should read the same places that it writes', () => {
    const marks = [
      { id: '2', position: 3 },
      { id: '1', position: 12 },
      { id: '"<&', position: 25 },
      { id: '4', position: 25 },
    ];
    expect(read(addMarks(text, marks))).toEqual({ text, marks });
  });

  it('should put the marks in the order of the text', () => {
    const marks = [
      { id: '1', position: 25 },
      { id: '2', position: 3 },
    ];
    const result = read(addMarks(text, marks));
    expect(result.marks.map(({ id }) => id)).toEqual(['2', '1']);
    expect(result.text).toBe(text);
  });

  it('should move the places with the text before them', () => {
    const html = addMarks(text, [{ id: '1', position: 12 }]);
    const { marks } = read(html.replace('One', 'One hundred'));
    expect(marks).toEqual([{ id: '1', position: 20 }]);
  });

  it('should not keep what the editor adds for itself', () => {
    const own = '<span class="ql-ui"></span>One<span class="ql-cursor">\uFEFF</span>';
    expect(read(`<p>${own}</p>`).text).toBe('<p>One</p>');
  });
});
