import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {ClientService} from "../../api/client.service";
import { PageTitleComponent } from "../../components/ui/text/page-title.component";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';
import { UserRoles } from '../../api/types/users/user-roles';
import { BannerService } from '../../banners/banner.service';
import { Instance } from '../../api/types/instance';
import { Statistics } from '../../api/types/statistics';
import { RefreshApiError } from '../../api/refresh-api-error';
import { blockedFlagsAsString } from '../../api/types/asset-config-flags';
import { DividerComponent } from "../../components/ui/divider.component";
import { FormControl, FormGroup } from '@angular/forms';
import { AnnouncementComponent } from "../../components/items/announcement.component";
import { Announcement } from '../../api/types/announcement';
import { faBullhorn, faPaperPlane, faPencil, faSignOutAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { TextboxComponent } from "../../components/ui/form/textbox.component";
import { TextAreaComponent } from "../../components/ui/form/textarea.component";
import { ButtonComponent } from "../../components/ui/form/button.component";
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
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
    ConfirmationDialogComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './extended-user-listing.component.html'
})
export class ExtendedUserListingComponent {
  users: ExtendedUser[] | undefined;
    nextPageIndex: number = pageSize + 1;
    total: number = 0;

    constructor(private adminService: AdminService) {
    }

    ngOnInit() {
        this.adminService.AdminGetUsers(pageSize).subscribe((data) => {
            this.users = data.items;
            this.total = data.listInfo.totalItems;
        });
    }

    getRole(role: number | undefined) {
        if (role == undefined) return "";
        return UserRoles.getRoleName(role);
    }

    loadNextPage(intersecting: boolean): void {
        if (!intersecting) return;

        if (this.nextPageIndex <= 0) return; // This is the server telling us there's no more data
        this.adminService.AdminGetUsers(pageSize, this.nextPageIndex).subscribe((data) => {
            this.users = this.users!.concat(data.items);
            this.nextPageIndex = data.listInfo.nextPageIndex;
            this.total = data.listInfo.totalItems;
        });
    }

  protected readonly faBullhorn = faBullhorn;
  protected readonly faPencil = faPencil;
  protected readonly faPaperPlane = faPaperPlane;
  protected readonly faTrash = faTrash;
  protected readonly faSignOutAlt = faSignOutAlt;
}
