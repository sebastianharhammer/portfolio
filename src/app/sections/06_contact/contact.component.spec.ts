import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ContactComponent } from './contact.component';
import { ScrollService } from '../../services/scroll.service/scroll.service';
import { testProviders } from '../../../testing/test-providers';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let el: HTMLElement;

  async function fill(values: { name?: string; email?: string; message?: string; checked?: boolean }) {
    const set = (selector: string, value: string) => {
      const input = el.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    if (values.name !== undefined) set('input[name="name"]', values.name);
    if (values.email !== undefined) set('input[name="email"]', values.email);
    if (values.message !== undefined) set('textarea[name="message"]', values.message);
    if (values.checked !== undefined) {
      const box = el.querySelector('#checkbox') as HTMLInputElement;
      if (box.checked !== values.checked) box.click();
    }
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const button = () => el.querySelector('#sendButton') as HTMLButtonElement;
  const valid = { name: 'Ada', email: 'ada@example.com', message: 'Hello there', checked: true };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the send button disabled on an empty form', async () => {
    await fill({});
    expect(button().disabled).toBe(true);
  });

  it('enables the send button for a valid form', async () => {
    await fill(valid);
    expect(button().disabled).toBe(false);
  });

  it('requires the privacy checkbox (finding 11)', async () => {
    await fill({ ...valid, checked: false });
    expect(button().disabled).toBe(true);
  });

  it('rejects a name shorter than 3 characters (finding 11)', async () => {
    await fill({ ...valid, name: 'Al' });
    expect(button().disabled).toBe(true);
  });

  it('counts the name after trimming, like the server (Kevin review 5)', async () => {
    await fill({ ...valid, name: 'Al ' });
    expect(button().disabled).toBe(true);
  });

  it('rejects a whitespace-only message (Kevin review 5)', async () => {
    await fill({ ...valid, message: '      ' });
    expect(button().disabled).toBe(true);
  });

  it('sends trimmed values', async () => {
    await fill({ ...valid, name: '  Ada  ', message: '  Hello there  ' });
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    const req = TestBed.inject(HttpTestingController).expectOne('https://sebastian-harhammer.com/sendMail.php');
    expect(req.request.body).toEqual(expect.objectContaining({ name: 'Ada', message: 'Hello there' }));
    req.flush({ status: 'success' });
  });

  it('disables the button again when the TLD is cut to one letter', async () => {
    await fill({ ...valid, email: 'ada@example.c' });
    expect(button().disabled).toBe(true);
  });

  it('posts the form with the empty honeypot field', async () => {
    await fill(valid);
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    const req = TestBed.inject(HttpTestingController).expectOne('https://sebastian-harhammer.com/sendMail.php');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(
      expect.objectContaining({ name: 'Ada', email: 'ada@example.com', checkbox: true, hp_x7k: '' }),
    );
    req.flush({ status: 'success' });
    expect(component.showSuccessMessage).toBe(true);
  });

  it('shows a separate message when rate limited (Kevin review 7)', async () => {
    await fill(valid);
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    TestBed.inject(HttpTestingController)
      .expectOne('https://sebastian-harhammer.com/sendMail.php')
      .flush({ status: 'error' }, { status: 429, statusText: 'Too Many Requests' });
    expect(component.showRateLimitMessage).toBe(true);
    expect(component.showErrorMessage).toBe(false);
  });

  it('shows the generic error for other failures', async () => {
    await fill(valid);
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    TestBed.inject(HttpTestingController)
      .expectOne('https://sebastian-harhammer.com/sendMail.php')
      .flush({ status: 'error' }, { status: 500, statusText: 'Server Error' });
    expect(component.showErrorMessage).toBe(true);
    expect(component.showRateLimitMessage).toBe(false);
  });

  it('opens the legal notice, not the privacy policy (finding 5)', () => {
    const openPage = vi.spyOn(TestBed.inject(ScrollService), 'openPage').mockResolvedValue();
    component.openLegalNotice();
    expect(openPage).toHaveBeenCalledWith('/legal-notice');
    component.openPrivacyPolicy();
    expect(openPage).toHaveBeenLastCalledWith('/privacy-policy');
  });
});
