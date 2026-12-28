import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {UserAvatarComponent} from "../photos/user-avatar.component";
import {AuthenticationService} from "../../../api/authentication.service";
import {AsyncPipe} from "@angular/common";
import {faCaretDown, faSignInAlt} from "@fortawesome/free-solid-svg-icons";
import {NavbarItemComponent} from "./navbar-item.component";

import {FaIconComponent} from "@fortawesome/angular-fontawesome";
import {HeaderMeMenuComponent} from "./header-me-menu.component";
import { DropdownMenuComponent } from '../form/dropdown-menu.component';
import { ClickOutside } from '../../../directives/click-outside';

@Component({
    selector: 'app-header-me',
    imports: [
    UserAvatarComponent,
    AsyncPipe,
    NavbarItemComponent,
    FaIconComponent,
    HeaderMeMenuComponent,
    DropdownMenuComponent,
    ClickOutside
],
    template: `
    @if ((auth.user | async); as user) {
      <div class="relative">
        
        <app-dropdown-menu [width]="72" [showMenu]="showMenu" offsets="right-0 top-13"
          (appClickOutside)="showMenu = false" borders="border-x-4 border-b-4 rounded-b">
          <ng-container trigger>
            <div (click)="toggleMenu()">
              <app-user-avatar [user]="user" [size]="44"></app-user-avatar>
              @if(arrow) {
                <fa-icon [icon]="faCaretDown" class="ml-2.5"></fa-icon>
              }
            </div>
          </ng-container>

          <ng-container content>
            <app-header-me-menu [user]="user"></app-header-me-menu>
          </ng-container>
        </app-dropdown-menu>
      </div>
    } @else {
      <app-navbar-item href="/login" [icon]=faSignInAlt></app-navbar-item>
    }
  `,
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class HeaderMeComponent {
  protected showMenu: boolean = false;
  @Input() arrow: boolean = false;

  toggleMenu(): void {
    this.showMenu = !this.showMenu;
  }
  
  constructor(protected auth: AuthenticationService) {
  }

  protected readonly faSignInAlt = faSignInAlt;
  protected readonly faCaretDown = faCaretDown;
}
