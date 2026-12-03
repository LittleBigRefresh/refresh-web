import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {User} from "../../api/types/users/user";
import {ClientService} from "../../api/client.service";
import { ActivatedRoute } from "@angular/router";
import {DefaultPipe} from "../../pipes/default.pipe";
import { AsyncPipe } from "@angular/common";
import {UserAvatarComponent} from "../../components/ui/photos/user-avatar.component";
import {DateComponent} from "../../components/ui/info/date.component";
import {FancyHeaderComponent} from "../../components/ui/layouts/fancy-header.component";
import {LayoutService} from "../../services/layout.service";
import {UserStatusComponent} from "../../components/ui/info/user-status.component";
import {UserStatisticsComponent} from "../../components/items/user-statistics.component";
import { UserRelations } from '../../api/types/users/user-relations';
import { FancyHeaderUserButtonsComponent } from "../../components/ui/layouts/fancy-header-user-buttons.component";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';
import { TwoPaneLayoutComponent } from "../../components/ui/layouts/two-pane-layout.component";
import { ContainerComponent } from "../../components/ui/container.component";
import { BannerService } from '../../banners/banner.service';
import { UserRoleComponent } from "../../components/ui/info/user-role.component";
import { PhotoCategoryPipe } from '../../pipes/photo-category.pipe';
import { UserLevelListingComponent } from '../user-level-listing/user-level-listing.component';
import { UserPhotoListingComponent } from '../user-photo-listing/user-photo-listing.component';

@Component({
    selector: 'app-user',
    imports: [
    DefaultPipe,
    UserAvatarComponent,
    DateComponent,
    FancyHeaderComponent,
    AsyncPipe,
    UserStatusComponent,
    UserStatisticsComponent,
    FancyHeaderUserButtonsComponent,
    TwoPaneLayoutComponent,
    ContainerComponent,
    UserRoleComponent,
    UserLevelListingComponent,
    UserPhotoListingComponent,
],
    templateUrl: './user.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class UserComponent {
  user: User | undefined | null;
  relations: UserRelations | undefined;
  protected ownUser: ExtendedUser | undefined;
  protected isMobile: boolean = false;

  constructor(private auth: AuthenticationService, protected client: ClientService, protected route: ActivatedRoute, protected layout: LayoutService,
    protected banner: BannerService, protected cd: ChangeDetectorRef
  ) {
    this.layout.isMobile.subscribe(v => this.isMobile = v);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const username: string | undefined = params['username'];
      const uuid: string | undefined = params['uuid'];

      this.client.getUserByEitherLookup(username, uuid).subscribe(user => {
        this.user = user;
        this.relations = user.ownRelations;
        this.cd.detectChanges();
      });

      this.auth.user.subscribe(ownUser => {
        if (ownUser && this.ownUser == null) {
          this.ownUser = ownUser;
          this.cd.detectChanges();
        }
      });
    });
  }
}
