import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ChangeDetectionStrategy
} from '@angular/core';
import {ContainerComponent} from "../../components/ui/container.component";

import {DividerComponent} from "../../components/ui/divider.component";
import {Instance} from "../../api/types/instance";
import {ClientService} from "../../api/client.service";

import {RouterLink} from "@angular/router";
import { isPlatformBrowser, SlicePipe } from "@angular/common";

import {SectionTitleComponent} from "../../components/ui/text/section-title.component";
import {FaIconComponent} from "@fortawesome/angular-fontawesome";
import {faFireAlt, faGamepad} from "@fortawesome/free-solid-svg-icons";
import {AnnouncementComponent} from "../../components/items/announcement.component";
import {Room} from "../../api/types/rooms/room";
import {RoomComponent} from "../../components/items/room.component";
import {RouterLinkComponent} from "../../components/ui/text/links/router-link.component";
import {AsideLayoutComponent} from "../../components/ui/layouts/aside-layout.component";

import {ActivityPage} from "../../api/types/activity/activity-page";
import {EventPageComponent} from "../../components/items/event-page.component";
import {repeat, Subscription} from "rxjs";
import {ContestBannerComponent} from "../../components/items/contest-banner.component";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';
import { UserRoles } from '../../api/types/users/user-roles';
import { Announcement } from '../../api/types/announcement';
import { RefreshApiError } from '../../api/refresh-api-error';

@Component({
    selector: 'app-landing',
    imports: [
    ContainerComponent,
    DividerComponent,
    RouterLink,
    SectionTitleComponent,
    FaIconComponent,
    AnnouncementComponent,
    RoomComponent,
    SlicePipe,
    RouterLinkComponent,
    AsideLayoutComponent,
    EventPageComponent,
    ContestBannerComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './landing.component.html'
})
export class LandingComponent implements OnDestroy {
    protected instance: Instance | undefined;
    protected rooms: Room[] | undefined;
    protected activity: ActivityPage | undefined;
    protected announcements: Announcement[] | undefined;

    private activitySubscription: Subscription | undefined;
    private roomsSubscription: Subscription | undefined;

    protected ownUser: ExtendedUser | null | undefined;
    protected showAnnouncementDeleteButton: boolean = false;

    constructor(private client: ClientService, @Inject(PLATFORM_ID) platformId: Object, protected changeDetector: ChangeDetectorRef, protected auth: AuthenticationService) {
        client.getInstance().subscribe(data => this.instance = data);

        if(isPlatformBrowser(platformId)) {
            inject(NgZone).runOutsideAngular(() => {
                this.activitySubscription = this.fetchActivity()
                    .pipe(repeat({delay: 5000}))
                    .subscribe(data => {
                        this.activity = data;
                        changeDetector.detectChanges();
                    });

                this.roomsSubscription = this.fetchRooms()
                    .pipe(repeat({delay: 15000}))
                    .subscribe(data => {
                        this.rooms = data.data;
                        changeDetector.detectChanges();
                    });
            })
        }

        this.fetchActivity().subscribe(data => this.activity = data);
        this.fetchRooms().subscribe(data => this.rooms = data.data);

        this.auth.user.subscribe(user => {
            if (user) {
                this.ownUser = user;

                if (user.role >= UserRoles.Moderator) {
                    this.showAnnouncementDeleteButton = true;
                }
            }
        });

        client.getAllAnnouncements().subscribe({
            error: endpointError => {
                // If we couldn't get from the dedicated endpoint, try to get from instance data instead.
                // Don't show these errors on the web page, just print to console, as this isn't that important.
                const endpointErrorMessage: RefreshApiError | undefined = endpointError.error?.error;
                console.warn("Failed to retrieve announcements from dedicated endpoint, falling back to using instance data! Endpoint error: "
                    + (endpointErrorMessage == null ? endpointError.message : endpointErrorMessage.message));

                client.getInstance().subscribe({
                    error: instanceError => {

                        const instanceErrorMessage: RefreshApiError | undefined = instanceError.error?.error;
                        console.warn("Failed to retrieve announcements from instance data as well: "
                            + (instanceErrorMessage == null ? instanceError.message : instanceErrorMessage.message));
                    },
                    next: response => {
                        this.announcements = response.announcements;
                        this.changeDetector.detectChanges();
                    }
                });
                
            },
            next: response => {
                this.announcements = response;
                this.changeDetector.detectChanges();
            }
        });
    }

    ngOnDestroy(): void {
        this.activitySubscription?.unsubscribe();
        this.roomsSubscription?.unsubscribe();
    }

    playerCount(): number {
        if(!this.rooms) return -1;
        let players: number = 0;

        for (let room of this.rooms) {
            players += room.playerIds.length;
        }

        return players;
    }

    fetchActivity() {
        return this.client.getActivityPage(0, 5);
    }

    fetchRooms() {
        return this.client.getRoomListing();
    }

    protected readonly faFireAlt = faFireAlt;
    protected readonly faGamepad = faGamepad;
}
