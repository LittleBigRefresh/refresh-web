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
    selector: 'app-queued-registrations-listing',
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
    templateUrl: './queued-registrations-listing.component.html'
})
export class QueuedRegistrationsListingComponent {
  registrations: AdminQueuedRegistration[] | undefined;

  constructor(private apiClient: ApiClient, private adminService: AdminService) {
  }

  ngOnInit() {
      this.adminService.AdminGetQueuedRegistrations().subscribe((data) => {
          this.registrations = data.items;
      });
  }

  remove(registration: AdminQueuedRegistration): void {
      this.adminService.AdminRemoveQueuedRegistration(registration);
      this.ngOnInit();
  }

  clearAll(): void {
      this.adminService.AdminRemoveAllQueuedRegistrations();
      this.ngOnInit();
  }

  protected readonly faTrash = faTrash;
  protected readonly faBullhorn = faBullhorn;
  protected readonly faPencil = faPencil;
  protected readonly faPaperPlane = faPaperPlane;
  protected readonly faSignOutAlt = faSignOutAlt;
}
