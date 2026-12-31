import {Component, EventEmitter, Input, Output, ChangeDetectionStrategy, ChangeDetectorRef} from '@angular/core';
import { User } from '../../api/types/users/user';
import { ConfirmationDialogComponent } from "../ui/confirmation-dialog.component";
import { faSignOutAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { ButtonComponent } from "../ui/form/button.component";
import { ClientService } from '../../api/client.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { QueuedRegistration } from '../../api/types/users/queued-registration';

@Component({
    selector: 'app-queued-registration',
    imports: [
    ConfirmationDialogComponent,
    ButtonComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <div class="bg-form-background rounded px-2 py-2">
        <div class="flex flex-row flex-wrap gap-x-2 mb-2 justify-between">
            <p><b>{{ registration.username }}</b></p>

            <app-button color="bg-red text-[15px]" additionalButtonClasses="py-[0.5px]" [icon]="faTrash"
                color="bg-red" (click)="toggleDeleteDialog(true)" />
        </div>

        <p class="text-gentle content-center">UUID: <code>{{ registration.registrationId }}</code></p>
        <p class="text-gentle content-center">Email address: <b>{{ registration.emailAddress }}</b></p>

        <!-- TODO allow app-date to format timestamps in the future -->
        <p class="text-gentle content-center">Expires: <b>{{registration.expiryDate}}</b></p>

        @if (deletionErrorMessage) {
            <p class="content-center text-emphasized-primary">Deletion failed: {{deletionErrorMessage}}</p>
        }
    </div>

    @defer (when showDeletePrompt) { @if (showDeletePrompt) {
      <app-confirmation-dialog [infoText]="'Do you really want to DELETE ' + registration.username + 's registration?'" (closeDialog)="toggleDeleteDialog(false)">
        <app-button text="Spare" [icon]="faSignOutAlt" color="bg-secondary" (click)="toggleDeleteDialog(false)" />
        <app-button text="Delete!" [icon]="faTrash" color="bg-red" (click)="delete()" />
      </app-confirmation-dialog>
    }}
  `
})
export class QueuedRegistrationComponent {
    @Input({required: true}) registration: QueuedRegistration = null!;
    @Output() deleted = new EventEmitter;

    protected playersExcludingPublisher: User[] = [];
    protected showDeletePrompt: boolean = false;
    protected deletionErrorMessage: string | undefined;

    constructor(private client: ClientService, protected cd: ChangeDetectorRef) {

    }

    toggleDeleteDialog(visibility: boolean) {
        this.showDeletePrompt = visibility;
    }

    delete() {
        this.toggleDeleteDialog(false);
        this.client.removeQueuedRegistrationByUuid(this.registration.registrationId).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.deletionErrorMessage = apiError == null ? error.message : apiError.message;
            },
            next: _ => {
                this.deleted.emit();
            }
        })
    }

    protected readonly faTrash = faTrash;
    protected readonly faSignOutAlt = faSignOutAlt;
}
