import {Component, EventEmitter, Input, Output, ChangeDetectionStrategy, ChangeDetectorRef} from '@angular/core';
import {DateComponent} from "../ui/info/date.component";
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
    DateComponent,
    ConfirmationDialogComponent,
    ButtonComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <div class="bg-form-background rounded px-5 py-2.5 mb-2.5">
        <div class="flex flex-row flex-wrap gap-x-2 gap-y-2">
            <p>Username: <b>{{ registration.username }}</b></p>

            <app-button color="bg-red text-[15px]" additionalButtonClasses="py-[0.5px]" [icon]="faTrash"
                color="bg-red" (click)="toggleDeleteDialog(true)" />
        </div>

        <p>UUID: <code>{{ registration.registrationId }}</code></p>
        <p>Email address: <b>{{ registration.emailAddress }}</b></p>
        <p>Expires: <app-date [date]="registration.expiryDate" /></p>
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
    protected showDeletePrompt: boolean = true;
    protected deletionErrorMessage: string | undefined;

    constructor(private client: ClientService, protected cd: ChangeDetectorRef) {

    }

    toggleDeleteDialog(visibility: boolean) {
        this.showDeletePrompt = visibility;
    }

    delete() {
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
