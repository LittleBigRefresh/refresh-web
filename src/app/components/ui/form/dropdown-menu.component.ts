import {Component, Injectable, Input, ChangeDetectionStrategy} from '@angular/core';
import {ReactiveFormsModule} from "@angular/forms";
import { NgClass } from "@angular/common";

@Component({
    selector: 'app-dropdown-menu',
    imports: [
    ReactiveFormsModule,
    NgClass
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
        <div class="flex flex-row content-center space-x-1 group relative">
            <ng-content select="[trigger]"></ng-content>
            <div class="absolute z-10 flex flex-col gap-y-1.5 px-5 py-2.5 bg-header-background
                border-backdrop border-solid"
                [ngClass]="(showMenu ? '' : 'hidden ') + offsets + ' w-' + width + ' ' + borders">
                <ng-content select="[content]"></ng-content>
            </div>
        </div>
    `
})
@Injectable({
    providedIn: 'root'
})
export class DropdownMenuComponent {
  @Input() offsets: string = "";
  @Input() borders: string = "border-4 rounded";
  @Input({required: true}) width: number = 0;

  @Input() showMenu: boolean = false;
  @Input() noBorderOnTop: boolean = true;
}
