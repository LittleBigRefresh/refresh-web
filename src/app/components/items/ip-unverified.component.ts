import {Component, Input, ChangeDetectionStrategy, Output, EventEmitter} from '@angular/core';
import {DateComponent} from "../ui/info/date.component";
import { ContainerComponent } from '../ui/container.component';
import { ButtonComponent } from '../ui/form/button.component';
import { UserIpUnverifiedResponse } from '../../api/types/users/user-ip-unverified-response';
import { faCheck, faSignOutAlt, faXmark } from '@fortawesome/free-solid-svg-icons';
import { ClientService } from '../../api/client.service';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { ConfirmationDialogComponent } from '../ui/confirmation-dialog.component';

@Component({
    selector: 'app-ip-unverified',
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
        <p class="text-gentle">Login attempted <app-date [date]="data.createdAt"></app-date></p>

        <div class="flex flex-row flex-wrap justify-start gap-x-2 gap-y-2">
          <app-button text="Deny" [icon]="faXmark" color="bg-red" (click)="toggleDenyDialog(true)" [enabled]="!isLoading" />
          <app-button text="Approve" [icon]="faCheck" color="bg-green" (click)="toggleApproveDialog(true)" [enabled]="!isLoading" />
        </div>
      </div>
    </app-container>

    @defer (when showDenyPrompt) { @if (showDenyPrompt) {
      <app-confirmation-dialog [infoText]="'Do you really want to deny IP address ' + data.ipAddress + '?'"
        (closeDialog)="toggleDenyDialog(false)">
        <app-button text="Cancel" [icon]="faSignOutAlt" color="bg-secondary" (click)="toggleDenyDialog(false)" />
        <app-button text="Deny!" [icon]="faXmark" color="bg-red" (click)="denyIpAddress()" />
      </app-confirmation-dialog>
    }}

    @defer (when showApprovePrompt) { @if (showApprovePrompt) {
      <app-confirmation-dialog [infoText]="'Do you really want to approve IP address ' + data.ipAddress + ', allowing devices using this IP to freely login as you in-game, even if primary login fails?'"
        (closeDialog)="toggleApproveDialog(false)">
        <app-button text="Cancel" [icon]="faSignOutAlt" color="bg-secondary" (click)="toggleApproveDialog(false)" />
        <app-button text="Approve!" [icon]="faCheck" color="bg-green" (click)="approveIpAddress()" />
      </app-confirmation-dialog>
    }}
  `
})
export class IpUnverifiedComponent {
  @Input({required: true}) data: UserIpUnverifiedResponse = null!;
  @Output() onDenied = new EventEmitter;
  @Output() onApproved = new EventEmitter;

  isLoading: boolean = false;

  protected showDenyPrompt: boolean = false;
  protected showApprovePrompt: boolean = false;

  constructor(private client: ClientService, private banner: BannerService) {

  }

  toggleDenyDialog(visibility: boolean) {
    this.showDenyPrompt = visibility;
  }

  toggleApproveDialog(visibility: boolean) {
    this.showApprovePrompt = visibility;
  }

  denyIpAddress() {
    this.toggleDenyDialog(false);
    this.isLoading = true;

    this.client.denyUnverifiedGameIpAddress(this.data.ipAddress).subscribe({
      error: error => {
        this.isLoading = false;
        
        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.error("Failed to deny unverified IP address '" + this.data.ipAddress + "'!", apiError == null ? error.message : apiError.message);
      },
      next: _ => {
        this.isLoading = false;
        
        this.banner.success("IP address '" + this.data.ipAddress + "' was successfully denied and removed from unverified list!", "");
        this.onDenied.emit();
      }
    });
  }
  
  approveIpAddress() {
    this.toggleApproveDialog(false);
    this.isLoading = true;

    this.client.approveUnverifiedGameIpAddress(this.data.ipAddress).subscribe({
      error: error => {
        this.isLoading = false;

        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.error("Failed to approve unverified IP address '" + this.data.ipAddress + "'!", apiError == null ? error.message : apiError.message);
      },
      next: _ => {
        this.isLoading = false;
        
        this.banner.success("IP address '" + this.data.ipAddress + "' was successfully approved and removed from unverified list!", "");
        this.onApproved.emit();
      }
    });
  }

  protected readonly faSignOutAlt = faSignOutAlt;
  protected readonly faXmark = faXmark;
  protected readonly faCheck = faCheck;
}
