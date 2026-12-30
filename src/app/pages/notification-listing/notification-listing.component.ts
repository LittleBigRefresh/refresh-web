import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ClientService} from "../../api/client.service";
import {defaultListInfo} from "../../api/refresh-api-list-info";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import { RefreshNotification } from '../../api/types/notifications/notification';
import { ListWithData } from '../../api/list-with-data';
import { RefreshNotificationComponent } from '../../components/ui/notifications/refresh-notification.component';
import { ContainerHeaderComponent } from '../../components/ui/container-header.component';
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';

@Component({
    selector: 'app-notification-listing',
    imports: [
    PageTitleComponent,
    InfiniteScrollerComponent,
    RefreshNotificationComponent,
    ContainerHeaderComponent
],
    templateUrl: './notification-listing.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class NotificationListingComponent {
  protected refreshNotifications: ListWithData<RefreshNotification> = {
    data: [],
    listInfo: defaultListInfo,
  };

  isLoading: boolean = false;
  ownUser: ExtendedUser | undefined;

  constructor(private client: ClientService, protected cd: ChangeDetectorRef, private auth: AuthenticationService) {
    auth.user.subscribe(user => {
      if (user) {
        this.ownUser = user;
        this.cd.detectChanges();
      }
    })
  }

  loadData(): void {
    this.isLoading = true;
    this.client.getNotifications(this.refreshNotifications.listInfo.nextPageIndex).subscribe(list => {
      this.isLoading = false;

      this.refreshNotifications.data = this.refreshNotifications.data.concat(list.data);
      this.refreshNotifications.listInfo = list.listInfo;
      this.cd.detectChanges();
    });
  }
      
  removeRefreshNotification(uuid: string) {
    let newCurrentList: RefreshNotification[] = [];

    for (let notif of this.refreshNotifications.data) {
      if (notif.notificationId !== uuid) newCurrentList.push(notif);
    }

    this.refreshNotifications.data = newCurrentList;
    this.refreshNotifications.listInfo.totalItems--;
    this.refreshNotifications.listInfo.nextPageIndex--;
    this.cd.detectChanges();
  }
}
