import {
  addSelection,
  mergeAdjacents,
  orderSelectionArray,
  removeSubsets,
} from './play-select-text.selections-utils';

describe('activity-select-text > utils > selections', () => {
  const select = (start: number, end: number, selected = '') => ({
    start,
    end,
    selected,
  });

  it('should add selections and sort them by position', () => {
    const list = addSelection(select(1, 3), [select(5, 8)]);
    expect(orderSelectionArray(list)).toEqual([select(1, 3), select(5, 8)]);
  });

  it('should remove a selection that is inside another one', () => {
    expect(removeSubsets([select(1, 9), select(3, 5)])).toEqual([select(1, 9)]);
    const separate = [select(1, 3), select(5, 8)];
    expect(removeSubsets(separate)).toEqual(separate);
  });

  it('should join only the selections that touch each other', () => {
    expect(mergeAdjacents([select(0, 3, 'abc'), select(3, 5, 'de')])).toEqual([
      select(0, 5, 'abcde'),
    ]);
    const separate = [select(0, 3), select(6, 8), select(10, 12)];
    expect(mergeAdjacents(separate)).toEqual(separate);
    expect(mergeAdjacents([select(0, 3)])).toEqual([select(0, 3)]);
  });
});
