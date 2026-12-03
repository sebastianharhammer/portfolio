import { Directive, Input, numberAttribute } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

/**
 * Like `minlength`, but counts the value after trim() and in characters
 * (code points), exactly as sendMail.php checks it (trim + mb_strlen).
 * So "Al " or four spaces are invalid here too, not only on the server.
 */
@Directive({
  selector: '[trimmedMinLength]',
  providers: [{ provide: NG_VALIDATORS, useExisting: TrimmedMinLengthDirective, multi: true }],
})
export class TrimmedMinLengthDirective implements Validator {
  @Input({ required: true, transform: numberAttribute }) trimmedMinLength!: number;

  validate(control: AbstractControl): ValidationErrors | null {
    const length = trimmedLength(control.value);
    return length >= this.trimmedMinLength
      ? null
      : { trimmedMinLength: { requiredLength: this.trimmedMinLength, actualLength: length } };
  }
}

/** Number of characters (code points) after trim(); 0 for non-strings. */
export function trimmedLength(value: unknown): number {
  return typeof value === 'string' ? [...value.trim()].length : 0;
}
