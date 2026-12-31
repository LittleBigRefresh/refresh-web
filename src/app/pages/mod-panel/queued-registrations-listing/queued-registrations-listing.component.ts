import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { QueuedRegistration } from '../../../api/types/users/queued-registration';
import { ClientService, defaultPageSize } from '../../../api/client.service';
import { AuthenticationService } from '../../../api/authentication.service';
import { ExtendedUser } from '../../../api/types/users/extended-user';
import { ListWithData } from '../../../api/list-with-data';
import { defaultListInfo } from '../../../api/refresh-api-list-info';
import { RefreshApiError } from '../../../api/refresh-api-error';
import { InfiniteScrollerComponent } from '../../../components/ui/infinite-scroller.component';
import { ContainerComponent } from '../../../components/ui/container.component';
import { QueuedRegistrationComponent } from '../../../components/items/queued-registration.component';
import { ResponsiveGridComponent } from '../../../components/ui/responsive-grid.component';
import { UserRoles } from '../../../api/types/users/user-roles';
import { PageTitleComponent } from '../../../components/ui/text/page-title.component';
import { ConfirmationDialogComponent } from '../../../components/ui/confirmation-dialog.component';
import { faSignOutAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { ButtonComponent } from '../../../components/ui/form/button.component';
import { ContainerHeaderComponent } from '../../../components/ui/container-header.component';

@Component({
    selector: 'app-queued-registrations-listing',
    imports: [
    InfiniteScrollerComponent,
    ContainerComponent,
    QueuedRegistrationComponent,
    ResponsiveGridComponent,
    PageTitleComponent,
    ConfirmationDialogComponent,
    ButtonComponent,
    ContainerHeaderComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './queued-registrations-listing.component.html'
})
export class QueuedRegistrationsListingComponent {
    registrations: ListWithData<QueuedRegistration> = {
        data: [],
        listInfo: defaultListInfo,
    };
    ownUser: ExtendedUser | undefined;
    loadErrorMessage: string | undefined;
    isLoading: boolean = false;
    showDeleteAllPrompt: boolean = false;
    deleteAllErrorMessage: string | undefined;

    constructor(private client: ClientService, private auth: AuthenticationService, private cd: ChangeDetectorRef) {

    }

    ngOnInit() {
        this.auth.user.subscribe(user => {
            if (user) {
                this.ownUser = user;
                this.cd.detectChanges();
            }
        });
    }

    loadData() {
        if (!this.ownUser) return;
        if (this.registrations.listInfo.totalItems > 0 && this.registrations.data.length >= this.registrations.listInfo.totalItems) return;
        this.isLoading = true;

        this.client.getQueuedRegistrations(this.registrations.listInfo.nextPageIndex, defaultPageSize) .subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.loadErrorMessage = apiError == null ? error.message : apiError.message;
                
                this.isLoading = false;
                this.cd.detectChanges();
            },
            next: page => {
                this.registrations.data = this.registrations.data.concat(page.data);
                this.registrations.listInfo = page.listInfo;
                
                this.isLoading = false;
                this.cd.detectChanges();
            }
        });
    }

    removeRegistration(uuid: string): void {
        let newCurrentList: QueuedRegistration[] = [];
        for (let registration of this.registrations.data) {
            if (registration.registrationId !== uuid) newCurrentList.push(registration);
        }

        this.registrations.data = newCurrentList;
        this.registrations.listInfo.totalItems--;
        this.registrations.listInfo.nextPageIndex--;
        this.cd.detectChanges();
    }

    toggleDeleteAllDialog(visibility: boolean) {
        this.showDeleteAllPrompt = visibility;
    }

    deleteAllRegistrations(): void {
        this.toggleDeleteAllDialog(false);
        this.client.removeAllQueuedRegistrations().subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.deleteAllErrorMessage = apiError == null ? error.message : apiError.message;
                
                this.cd.detectChanges();
            },
            next: _ => {
                this.registrations = {
                    data: [],
                    listInfo: defaultListInfo,
                };
                this.ngOnInit();
            }
        })
    }

    protected readonly faTrash = faTrash;
    protected readonly faSignOutAlt = faSignOutAlt;
    protected readonly userRoles = UserRoles;
}
