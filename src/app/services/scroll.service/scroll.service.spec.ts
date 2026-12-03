import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SCROLL_POSITION_KEY, ScrollService } from './scroll.service';

describe('ScrollService', () => {
  let service: ScrollService;
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    navigate = vi.fn().mockResolvedValue(true);
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { navigate } }] });
    service = TestBed.inject(ScrollService);
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  it('openPage saves the position and navigates once to the given page (finding 5)', async () => {
    await service.openPage('/legal-notice');
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/legal-notice']);
    expect(localStorage.getItem(SCROLL_POSITION_KEY)).toBe('0');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('goBack restores and clears the saved position', async () => {
    localStorage.setItem(SCROLL_POSITION_KEY, '420');
    await service.goBack();
    expect(navigate).toHaveBeenCalledWith(['/']);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 420);
    expect(localStorage.getItem(SCROLL_POSITION_KEY)).toBeNull();
  });

  it('still navigates when storage throws (Kevin review 8)', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await service.openPage('/privacy-policy');
    expect(navigate).toHaveBeenCalledWith(['/privacy-policy']);
  });
});
