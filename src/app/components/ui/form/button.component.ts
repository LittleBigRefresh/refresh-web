import {Component, Input, ChangeDetectionStrategy, Output, OutputEmitterRef} from '@angular/core';
import {FaIconComponent} from "@fortawesome/angular-fontawesome";
import {IconProp} from "@fortawesome/fontawesome-svg-core";
import { NgClass } from "@angular/common";
import { ClickInside } from '../../../directives/click-inside';

@Component({
    selector: 'app-button',
    imports: [
        FaIconComponent,
        NgClass,
        ClickInside
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <!-- appClickInside and childrenClick instead of click are needed because clicking the icon SVG doesn't always cause a click event on app-button apparently -->
    <button (appClickInside)="childrenClick.emit()" class="flex flex-row justify-center z-2 rounded w-full cursor-pointer hover:brightness-110 active:brightness-95 transition-[filter] disabled:grayscale px-4 p-1.5" 
      [ngClass]="color + ' ' + additionalButtonClasses" [type]=type [disabled]="!enabled">
      @if (icon) {
        <fa-icon class="right-1 z-1" [icon]="icon" [ngClass]="text && text.length > 0 ? 'mr-2' : ''"></fa-icon>
      }
      @if (text) {
        <div class="flex flex-row flex-grow justify-center"> {{ text }} </div>
      }
    </button>
    `
})
export class ButtonComponent {
  @Output() childrenClick: OutputEmitterRef<void> = new OutputEmitterRef();

  // metadata
  @Input() text: string | undefined;
  @Input() icon: IconProp | undefined;
  @Input() color: string = "bg-secondary";

  @Input() type: "submit" | "reset" | "button" = "button";

  @Input() enabled: boolean = true;
  @Input() additionalButtonClasses: string = "";

  // actions
  @Input() routerLink: any[] | string | null | undefined
}
