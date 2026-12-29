import {Component, Input, ChangeDetectionStrategy} from '@angular/core';

import {UserAvatarComponent} from "../../photos/user-avatar.component";
import {UserRouterLinkComponent} from "../links/user-router-link.component";
import {User} from "../../../../api/types/users/user";

@Component({
    selector: 'app-user-wrapper',
    imports: [
        UserAvatarComponent,
        UserRouterLinkComponent,
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <div class="flex flex-grow gap-x-1.5">
      <app-user-router-link [user]=user>
        <app-user-avatar class="ml-1" [user]=user [size]=48></app-user-avatar>
      </app-user-router-link>
      
      
      <div class="flex flex-col">
        <div class="flex flex-row gap-x-2 justify-start">
          <app-user-router-link [user]="user" class="font-bold">{{user.username}}</app-user-router-link>
          <ng-content select="[toTheRightOfName]"></ng-content>
        </div>
        
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class UserWrapperComponent {
  @Input({required: true}) public user: User = null!;
}
