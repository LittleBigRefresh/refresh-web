import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {ClientService, defaultPageSize} from "../../api/client.service";
import { PageTitleComponent } from "../../components/ui/text/page-title.component";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';
import { UserRoles } from '../../api/types/users/user-roles';
import { ResponsiveGridComponent } from '../../components/ui/responsive-grid.component';
import { Statistics } from '../../api/types/statistics';
import { RefreshApiError } from '../../api/refresh-api-error';
import { blockedFlagsAsString } from '../../api/types/asset-config-flags';
import { DividerComponent } from "../../components/ui/divider.component";
import { FormControl, FormGroup } from '@angular/forms';
import { AnnouncementComponent } from "../../components/items/announcement.component";
import { UserRoles } from "../../../api/types/users/user-roles";
import { faBullhorn, faPaperPlane, faPencil, faSignOutAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { TextboxComponent } from "../../components/ui/form/textbox.component";
import { TextAreaComponent } from "../../components/ui/form/textarea.component";
import { ButtonComponent } from "../../components/ui/form/button.component";
import { ListWithData } from '../../api/list-with-data';
import { defaultListInfo } from '../../api/refresh-api-list-info';
import { RouterLink } from "@angular/router";
import { TwoPaneLayoutComponent } from "../../components/ui/layouts/two-pane-layout.component";
import { ContainerComponent } from "../../components/ui/container.component";
import { PaneTitleComponent } from "../../components/ui/text/pane-title.component";
import { ConfirmationDialogComponent } from "../../components/ui/confirmation-dialog.component";

@Component({
    selector: 'app-extended-user-listing',
    imports: [
    PageTitleComponent,
    DividerComponent,
    AnnouncementComponent,
    TextboxComponent,
    TextAreaComponent,
    ButtonComponent,
    RouterLink,
    TwoPaneLayoutComponent,
    ContainerComponent,
    PaneTitleComponent,
    ConfirmationDialogComponent,
    ResponsiveGridComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './extended-user-listing.component.html'
})
export class ExtendedUserListingComponent {
    users: ListWithData<ExtendedUser> = {
        data: [],
        listInfo: defaultListInfo,
    };

    isLoading: boolean = false;
    ownUser: ExtendedUser | undefined;
    errorMessage: string | undefined;

    constructor(private auth: AuthenticationService, private client: ClientService, private cd: ChangeDetectorRef) {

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

        this.isLoading = true;
        
        // TODO re-implement caching, but in ClientService instead to make it easier to manage + more effective
        this.client.getExtendedUsers(this.users.listInfo.nextPageIndex, defaultPageSize).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.errorMessage = apiError == null ? error.message : apiError.message;
                
                this.isLoading = false;
                this.cd.detectChanges();
            },
            next: page => {
                this.users.data = this.users.data.concat(page.data);
                this.users.listInfo = page.listInfo;
                
                this.isLoading = false;
                this.cd.detectChanges();
            }
        });
    }

    protected readonly faBullhorn = faBullhorn;
    protected readonly faPencil = faPencil;
    protected readonly faPaperPlane = faPaperPlane;
    protected readonly faTrash = faTrash;
    protected readonly faSignOutAlt = faSignOutAlt;
    protected readonly userRoles = UserRoles;
}
