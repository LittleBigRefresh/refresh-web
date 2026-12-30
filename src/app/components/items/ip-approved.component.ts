import {Component, Input, ChangeDetectionStrategy, Output, EventEmitter} from '@angular/core';
import {DateComponent} from "../ui/info/date.component";
import { ContainerComponent } from '../ui/container.component';
import { ButtonComponent } from '../ui/form/button.component';
import { faSignOutAlt, faTrash, } from '@fortawesome/free-solid-svg-icons';
import { ClientService } from '../../api/client.service';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { UserIpApprovedResponse } from '../../api/types/users/user-ip-approved-response';
import { ConfirmationDialogComponent } from '../ui/confirmation-dialog.component';

@Component({
    selector: 'app-ip-approved',
    imports: [
    DateComponent,
    ContainerComponent,
    ButtonComponent,
    ConfirmationDialogComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <app-container class="w-full">
        <div class="w-full flex flex-col gap-y-2">
            <p class="text-xl font-bold word-wrap-and-break">{{ data.ipAddress }}</p>
            <p class="text-gentle">Approved <app-date [date]="data.verifiedAt"></app-date></p>

            <app-button text="Unapprove" [icon]="faTrash" color="bg-red" (click)="toggleUnapproveDialog(true)" [enabled]="!isLoading" />
        </div>
    </app-container>

    @defer (when showUnapprovePrompt) { @if (showUnapprovePrompt) {
        <app-confirmation-dialog [infoText]="'Do you really want to unapprove IP address ' + data.ipAddress + ', no longer allowing devices using this IP to freely login as you in-game, even if primary login fails?'"
            (closeDialog)="toggleUnapproveDialog(false)">
            <app-button text="Cancel" [icon]="faSignOutAlt" color="bg-secondary" (click)="toggleUnapproveDialog(false)" />
            <app-button text="Unapprove!" [icon]="faTrash" color="bg-red" (click)="unapproveIpAddress()" />
        </app-confirmation-dialog>
    }}
  `
})
export class IpApprovedComponent {
    @Input({required: true}) data: UserIpApprovedResponse = null!;
    @Output() onUnapproved = new EventEmitter;

    isLoading: boolean = false;

    protected showUnapprovePrompt: boolean = false;

    constructor(private client: ClientService, private banner: BannerService) {

    }

    toggleUnapproveDialog(visibility: boolean) {
        this.showUnapprovePrompt = visibility;
    }

    unapproveIpAddress() {
        this.toggleUnapproveDialog(false);
        this.isLoading = true;

        this.client.removeApprovedGameIpAddress(this.data.ipAddress).subscribe({
            error: error => {
                this.isLoading = false;

                const apiError: RefreshApiError | undefined = error.error?.error;
                this.banner.error("Failed to remove IP address '" + this.data.ipAddress + "' from approved list!", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                this.isLoading = false;

                this.banner.success("IP address '" + this.data.ipAddress + "' was successfully removed from approved list!", "");
                this.onUnapproved.emit();
            }
        });
    }

    protected readonly faSignOutAlt = faSignOutAlt;
    protected readonly faTrash = faTrash;
}
