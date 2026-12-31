import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { ButtonComponent } from "../ui/form/button.component";
import { UserWrapperComponent } from '../ui/text/wrappers/user-wrapper.component';
import { UserStatisticsComponent } from './user-statistics.component';
import { ExtendedUser } from '../../api/types/users/extended-user';
import { Router } from '@angular/router';
import { UserRoleComponent } from '../ui/info/user-role.component';

@Component({
    selector: 'app-user-extended-preview',
    imports: [
    ButtonComponent,
    UserWrapperComponent,
    UserStatisticsComponent,
    UserRoleComponent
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

                @if (user.banExpiryDate) {
                    <!-- TODO allow app-date to format timestamps in the future -->
                    <p class="italic text-emphasized-primary">Banned until {{ user.banExpiryDate }}</p>
                }
            </div>

            <app-user-statistics [stats]="user.statistics" />

            <div class="flex flex-row flex-wrap gap-x-2 gap-y-2">
                <app-button text="Moderate" [icon]="faPencil" color="bg-blue" (click)="this.router.navigate(['/u/', user.userId, 'settings'])" />
            </div>
        </div>
    </app-user-wrapper>
  `
})
export class UserExtendedPreviewComponent {
    @Input({required: true}) user: ExtendedUser = null!;

    constructor(protected router: Router) {

    }
    
    protected readonly faPencil = faPencil;
}
