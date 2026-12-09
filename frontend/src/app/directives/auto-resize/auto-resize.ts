import { afterNextRender, Directive, ElementRef, HostListener, inject } from '@angular/core';

@Directive({
  selector: 'textarea[appAutoResize]',
  host: {
    '[style.overflow-y]': '"hidden"',
    '[style.resize]': '"none"',
  },
})
export class AutoResize {
  private readonly element = inject<ElementRef<HTMLTextAreaElement>>(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => this.resize());
  }

  @HostListener('input')
  resize(): void {
    this.element.style.height = 'auto';
    this.element.style.height = `${this.element.scrollHeight}px`;
  }
}