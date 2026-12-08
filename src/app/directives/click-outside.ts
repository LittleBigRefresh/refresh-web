import { Directive, ElementRef, inject, output } from '@angular/core';

// Tells when a click lands anywhere but on the element, to close a menu (finally!!!).
// Copied from https://gitlab.com/soundshaper/soundshapessite
@Directive({
  selector: '[appClickOutside]',
  host: { '(document:click)': 'clicked($event)' },
})
export class ClickOutside {
  readonly appClickOutside = output<void>();
  private readonly element = inject(ElementRef<HTMLElement>);

  protected clicked(event: MouseEvent) {
    if (!this.element.nativeElement.contains(event.target as Node)) this.appClickOutside.emit();
  }
}
