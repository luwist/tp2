import { Directive, HostListener, input, output } from '@angular/core';

@Directive({
  selector: '[appCopyToClipboard]',
})
export class CopyToClipboard {
  readonly appCopyToClipboard = input.required<string>();

  readonly copied = output<void>();
  readonly copyFailed = output<void>();

  @HostListener('click')
  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.appCopyToClipboard());
      this.copied.emit();
    } catch {
      this.copyFailed.emit();
    }
  }
}