import { ElementRef, Renderer2 } from '@angular/core';
import { LazyBackgroundDirective } from './lazy-background.directive';

describe('LazyBackgroundDirective', () => {
  let renderer: { setStyle: ReturnType<typeof vi.fn>; addClass: ReturnType<typeof vi.fn>; removeClass: ReturnType<typeof vi.fn> };
  let element: HTMLDivElement;
  let images: HTMLImageElement[];

  function make(lowRes?: string, highRes?: string): LazyBackgroundDirective {
    const d = new LazyBackgroundDirective({ nativeElement: element } as ElementRef, renderer as unknown as Renderer2);
    d.lowRes = lowRes;
    d.highRes = highRes;
    return d;
  }

  beforeEach(() => {
    element = document.createElement('div');
    renderer = { setStyle: vi.fn(), addClass: vi.fn(), removeClass: vi.fn() };
    images = [];
    const RealImage = globalThis.Image;
    vi.stubGlobal('Image', function () {
      const img = new RealImage();
      images.push(img);
      return img;
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shows low-res first and swaps to high-res on load', () => {
    make('low.webp', 'high.png').ngAfterViewInit();
    expect(renderer.setStyle).toHaveBeenCalledWith(element, 'backgroundImage', 'url(low.webp)');
    expect(renderer.addClass).toHaveBeenCalledWith(element, 'loading');
    images[0].onload!(new Event('load'));
    expect(renderer.setStyle).toHaveBeenLastCalledWith(element, 'backgroundImage', 'url(high.png)');
    expect(renderer.removeClass).toHaveBeenCalledWith(element, 'loading');
  });

  it('removes the blur when the high-res image fails (finding 13)', () => {
    make('low.webp', 'missing.png').ngAfterViewInit();
    images[0].onerror!(new Event('error'));
    expect(renderer.removeClass).toHaveBeenCalledWith(element, 'loading');
    expect(renderer.setStyle).toHaveBeenCalledTimes(1);
  });

  it('does nothing extra without highRes', () => {
    make('low.webp').ngAfterViewInit();
    expect(images.length).toBe(0);
    expect(renderer.addClass).not.toHaveBeenCalled();
  });
});
