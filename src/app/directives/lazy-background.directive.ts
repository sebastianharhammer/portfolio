import { Directive, ElementRef, Input, Renderer2, AfterViewInit } from '@angular/core';

/** Shows a low-resolution background first and swaps in the high-resolution one once it has loaded. */
@Directive({
  selector: '[lazyBackground]'
})
export class LazyBackgroundDirective implements AfterViewInit {
  @Input() lowRes?: string;
  @Input() highRes?: string;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngAfterViewInit() {
    const element = this.el.nativeElement;

    if (this.lowRes) {
      this.renderer.setStyle(element, 'backgroundImage', `url(${this.lowRes})`);
    }
    if (!this.highRes) {
      return;
    }

    this.renderer.addClass(element, 'loading'); // blur until the high-res image is ready
    const img = new Image();
    img.onload = () => {
      this.renderer.setStyle(element, 'backgroundImage', `url(${this.highRes})`);
      this.renderer.removeClass(element, 'loading');
    };
    img.onerror = () => {
      // Keep the low-res image, but do not leave it blurred forever.
      this.renderer.removeClass(element, 'loading');
    };
    img.src = this.highRes;
  }
}
