import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { ButtonComponent } from "../ui/form/button.component";
import { UserWrapperComponent } from '../ui/text/wrappers/user-wrapper.component';
import { UserStatisticsComponent } from './user-statistics.component';
import { ExtendedUser } from '../../api/types/users/extended-user';
import { RouterLink } from '@angular/router';
import { UserRoleComponent } from '../ui/info/user-role.component';
import { DateComponent } from '../ui/info/date.component';
import { UserStatusComponent } from '../ui/info/user-status.component';

@Component({
    selector: 'app-user-extended-preview',
    imports: [
    ButtonComponent,
    UserWrapperComponent,
    UserStatisticsComponent,
    UserRoleComponent,
    RouterLink,
    DateComponent,
    UserStatusComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <app-user-wrapper [user]="user">
        <ng-container toTheRightOfName>
            <app-user-role [role]="user.role" />
        </ng-container>

        <div class="flex flex-col gap-y-1">
            <div>
                <p class="text-gentle content-center">UUID: <code>{{ user.userId }}</code></p>
            
                <p class="text-gentle content-center">
                    {{ user.emailAddress ?? "none" }} (<b>{{ user.emailAddressVerified ? "Verified" : "Unverified" }}</b>)
                </p>

                <p class="text-gentle content-center mt-0.5">Registered <app-date [date]="user.joinDate" /></p>

                <app-user-status [activeRoom]="user.activeRoom" [lastSeen]="user.lastLoginDate" class="block" />

                @if (user.banExpiryDate) {
                    <!-- TODO allow app-date to format timestamps in the future -->
                    <p class="italic text-emphasized-primary">Banned until {{ user.banExpiryDate }}</p>
                }
            </div>

            <app-user-statistics [stats]="user.statistics" />

            <div class="flex flex-row flex-wrap gap-x-2 gap-y-2">
                <a [routerLink]="'/u/' + user.userId + '/settings'">
                    <app-button text="Moderate" [icon]="faPencil" color="bg-blue" />
                </a>
            </div>
        </div>
    </app-user-wrapper>
  `
})
export class UserExtendedPreviewComponent {
    @Input({required: true}) user: ExtendedUser = null!;
    
    protected readonly faPencil = faPencil;
}
