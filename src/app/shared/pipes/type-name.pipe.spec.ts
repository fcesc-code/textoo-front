import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import { TypeNamePipe } from './type-name.pipe';

describe('shared > pipes > TypeNamePipe', () => {
  const pipe = new TypeNamePipe();

  it('should have a name for each type of activity', () => {
    for (const type of Object.values(ActivityType)) {
      expect(pipe.transform(type)).not.toContain('_');
    }
  });

  it('should show as it is a type that it does not know', () => {
    expect(pipe.transform('other')).toBe('other');
  });
});
