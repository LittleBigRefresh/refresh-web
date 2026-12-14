import { Directive, ElementRef, inject, output } from '@angular/core';

// Tells when a click lands anywhere but on the element, to close a menu (finally!!!).
// Based on https://gitlab.com/soundshaper/soundshapessite
@Directive({
  selector: '[appClickOutside]',
  host: { '(document:click)': 'clicked($event)' },
})
export class ClickOutside {
  readonly appClickOutside = output<void>();
  private readonly element = inject(ElementRef<HTMLElement>);

  protected clicked(event: MouseEvent) {
    const clickedNode: Node = event.target as Node;
    if (clickedNode !== undefined && !this.element.nativeElement.contains(clickedNode)) {
      this.appClickOutside.emit();
    }

  }
}
