import {Component, Input, ChangeDetectionStrategy, Output, EventEmitter, ChangeDetectorRef} from '@angular/core';
import { RefreshNotification } from '../../../api/types/notifications/notification';
import { ClientService } from '../../../api/client.service';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faTrash, faXmark } from '@fortawesome/free-solid-svg-icons';
import { DateComponent } from '../info/date.component';
import { ButtonComponent } from '../form/button.component';
import { RefreshApiError } from '../../../api/refresh-api-error';

@Component({
    selector: 'app-refresh-notification',
    imports: [
    FaIconComponent,
    DateComponent,
    ButtonComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <div class="rounded bg-secondary px-5 py-2.5">
        <div class="flex flex-row flex-grow gap-x-2 gap-y-2 justify-between">
            <div class="flex flex-row flex-grow flex-wrap gap-x-2 gap-y-2">
                <span class="font-medium text-lg">
                    <fa-icon [icon]="notification.fontAwesomeIcon" class="mr-1"></fa-icon>
                    <span class=" word-wrap-and-break">{{notification.title}}</span>
                </span>

                <span class="text-gentle italic">
                    <app-date [date]="notification.createdAt" />
                </span>
            </div>

            <app-button color="bg-red text-[15px]" additionalButtonClasses="py-[0.5px]" [icon]="faTrash" color="bg-red" (click)="delete()" />
        </div>

        <span class="word-wrap-and-break">{{ notification.text }}</span>

        @if (deletionErrorMessage) {
            <br>
            <span class="text-gentle italic">Deletion failed: {{deletionErrorMessage}}</span>
        }
    </div>
  `
})
export class RefreshNotificationComponent {
    @Input() notification: RefreshNotification = null!;
    @Output() removed = new EventEmitter;

    // if set, show below message
    deletionErrorMessage: string | undefined;

    constructor(private client: ClientService, private cd: ChangeDetectorRef) {

    }

    delete(): void {
        this.client.deleteNotificationByUuid(this.notification.notificationId).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.deletionErrorMessage = apiError == null ? error.message : apiError.message;

                this.cd.detectChanges();
            },
            next: _ => {
                this.removed.emit();
            }
        })
    }

    protected readonly faTrash = faTrash;
    protected readonly faXmark = faXmark;
}
