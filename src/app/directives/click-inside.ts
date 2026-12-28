import { Directive, ElementRef, inject, output } from '@angular/core';

@Directive({
  selector: '[appClickInside]',
  host: { '(document:click)': 'clicked($event)' },
})
export class ClickInside {
  readonly appClickInside = output<void>();
  private readonly element = inject(ElementRef<HTMLElement>);

  protected clicked(event: MouseEvent) {
    const clickedNode: Node = event.target as Node;
    if (clickedNode !== undefined && this.element.nativeElement.contains(clickedNode)) {
      this.appClickInside.emit();
    }
  }
}
