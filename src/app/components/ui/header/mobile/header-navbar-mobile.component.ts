import {Component, ChangeDetectionStrategy} from '@angular/core';

import {FaIconComponent} from "@fortawesome/angular-fontawesome";
import {faBars, faXmark} from "@fortawesome/free-solid-svg-icons";
import {navTree, rightNavTree} from '../navtypes';
import {HeaderNavbarSectionMobileComponent} from "./header-navbar-section-mobile.component";
import {DividerComponent} from "../../divider.component";
import { ClickOutside } from '../../../../directives/click-outside';
import { DropdownMenuComponent } from '../../form/dropdown-menu.component';
import { ClickInside } from '../../../../directives/click-inside';

@Component({
    selector: 'app-header-navbar-mobile',
    imports: [
    FaIconComponent,
    HeaderNavbarSectionMobileComponent,
    DividerComponent,
    ClickOutside,
    DropdownMenuComponent,
    ClickInside
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <app-dropdown-menu [width]="64" [showMenu]="show" offsets="-left-5 top-12"
      (appClickOutside)="show = false" borders="border-r-4 h-[100vh]">
      <ng-container trigger>
        <fa-icon [icon]="show ? faXmark : faBars" class="text-3xl" (appClickInside)="toggleModal()" />
      </ng-container>

      <ng-container content>
        <div class="bg-header-background h-max w-full font-normal pl-2 pr-5 py-2.5 flex flex-col gap-y-4">
          @for(category of navTree; track category.name) {
            <app-header-navbar-section-mobile [category]="category"></app-header-navbar-section-mobile>
          }
          <app-divider></app-divider>
          @for(category of rightNavTree; track category.name) {
            <app-header-navbar-section-mobile [category]="category"></app-header-navbar-section-mobile>
          }
        </div>
      </ng-container>
    </app-dropdown-menu>
  `
})
export class HeaderNavbarMobileComponent {
  protected show: boolean = false;

  toggleModal(): void {
    this.show = !this.show;
  }

  protected readonly navTree = navTree;
  protected readonly rightNavTree = rightNavTree;
  
  protected readonly faBars = faBars;
  protected readonly faXmark = faXmark;
}
