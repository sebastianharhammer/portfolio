import { FormControl } from '@angular/forms';
import { TrimmedMinLengthDirective, trimmedLength } from './trimmed-min-length.directive';

describe('TrimmedMinLengthDirective', () => {
  const validator = Object.assign(new TrimmedMinLengthDirective(), { trimmedMinLength: 3 });
  const check = (v: unknown) => validator.validate(new FormControl(v));

  it('accepts 3 characters after trim', () => expect(check('  Ada ')).toBeNull());
  it('rejects 2 characters plus spaces', () => expect(check('Al ')).not.toBeNull());
  it('rejects whitespace only and non-strings', () => {
    expect(check('     ')).not.toBeNull();
    expect(check(null)).not.toBeNull();
  });
  it('counts code points like mb_strlen, not UTF-16 units', () => expect(trimmedLength(' 😀😀 ')).toBe(2));
});
