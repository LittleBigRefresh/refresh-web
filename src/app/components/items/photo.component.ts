import {Component, EventEmitter, Input, isDevMode, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, Output} from '@angular/core';
import {Photo} from "../../api/types/photos/photo";
import { NgClass, NgOptimizedImage, NgTemplateOutlet } from "@angular/common";
import {UserLinkComponent} from "../ui/text/links/user-link.component";
import {DateComponent} from "../ui/info/date.component";
import {UserWrapperComponent} from "../ui/text/wrappers/user-wrapper.component";

import {LevelLinkComponent} from "../ui/text/links/level-link.component";

import {faComment, faHeart, faSignOutAlt, faTrash} from "@fortawesome/free-solid-svg-icons";
import {StatisticComponent} from "../ui/info/statistic.component";
import {ButtonComponent} from "../ui/form/button.component";
import {ButtonGroupComponent} from "../ui/form/button-group.component";
import {PhotoSubject} from "../../api/types/photos/photo-subject";
import {RouterLink} from "@angular/router";
import { AuthenticationService } from '../../api/authentication.service';
import { BannerService } from '../../banners/banner.service';
import { ClientService } from '../../api/client.service';
import { ExtendedUser } from '../../api/types/users/extended-user';
import { UserRoles } from '../../api/types/users/user-roles';
import { ConfirmationDialogComponent } from '../ui/confirmation-dialog.component';
import { RefreshApiError } from '../../api/refresh-api-error';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-photo',
    imports: [
    NgOptimizedImage,
    UserLinkComponent,
    DateComponent,
    UserWrapperComponent,
    LevelLinkComponent,
    StatisticComponent,
    ButtonComponent,
    ButtonGroupComponent,
    RouterLink,
    NgClass,
    ConfirmationDialogComponent,
    NgTemplateOutlet
],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    <ng-template #levelData>
      @if (photo.level) {
        <app-level-link [level]="photo.level"></app-level-link>
      }
      @else if (photo.levelType === "pod") {
        <span> the pod</span>
      }
      @else if (photo.levelName && photo.levelName.length > 0) {
        <span> {{photo.levelName}}</span>
      }
      @else if (photo.levelType === "local") {
        <span> a moon level</span>
      }
      @else if (photo.levelType === "developer") {
        <span> a story level</span>
      }
      @else if (photo.levelType && photo.levelType.length > 2) {
        <span> a '{{photo.levelType}}' level</span>
      }
      @else {
        <span> an unknown level</span>
      }
    </ng-template>

    @if(header) {
      <div class="overflow-hidden whitespace-nowrap flex flex-row" [ngClass]="padding ? 'p-1.5' : 'pb-1.5'">
        <app-user-wrapper [user]="photo.publisher">
          <div class="flex flex-col gap-y-1">
            <div class="text-gentle text-sm">
              Taken
              <app-date [date]="photo.takenAt"></app-date>
              <span>, posted </span>
              <app-date [date]="photo.publishedAt"></app-date>
            </div>

            <div class="text-gentle text-sm">
              in
              <ng-container *ngTemplateOutlet="levelData"></ng-container>
            </div>
          </div>

          <ng-container toTheRightOfName>
            @if (header && showDeleteButton) {
              <app-button color="bg-red text-[15px]" additionalButtonClasses="py-[0.5px]" [enabled]="enableDeleteButton" [icon]="faTrash"
                color="bg-red" (click)="toggleDeleteDialog(true)" />
            }
          </ng-container>
        </app-user-wrapper>
      </div>
    }
    
    <!--  640x360 is the size of the typical LBP2 photo  -->
    <a [routerLink]="link ? '/photo/' + photo.photoId : null">
      <img [ngSrc]="photo.largeHash" width="640" height="360" alt="" class="w-full h-auto" loading="lazy">
    </a>
    
    <div class="text-sm flex" [ngClass]="padding ? 'p-2.5' : 'pt-2.5'">
      <div class="flex grow overflow-hidden whitespace-nowrap text-ellipsis">
        @if (subjectsWithoutAuthor.length > 0) {
          <div>
            <span>with </span>
            @for (subject of subjectsWithoutAuthor; track subject; let last = $last) {
              <app-user-link [user]="subject.user ?? null" [username]="subject.displayName"></app-user-link>
              @if (!last) {
                <span>, </span>
              }
            }
          </div>
        }
        @else if(photo.subjects.length === 1) {
          <span>with themselves</span>
        }
      </div>
    </div>
    
    @if (interactionsSupported && isDevMode()) {
      <div class="flex" [ngClass]="padding ? 'p-2.5' : 'pt-2.5'">
        <app-button-group class="grow">
          <app-button [icon]="faHeart" text="Heart" color="bg-pink"></app-button>
          <app-button [icon]="faComment" text="Comment"></app-button>
        </app-button-group>
        <div class="self-center">
          <app-statistic [icon]="faHeart" name="Hearts" [value]="7"></app-statistic>
        </div>
      </div>
    }

    <!-- TODO we really should deduplicate these -->
    @defer (when showDeletePrompt) { @if (showDeletePrompt) {
      <app-confirmation-dialog infoText="Do you really want to DELETE this photo?" (closeDialog)="toggleDeleteDialog(false)">
        <app-button text="Spare" [icon]="faSignOutAlt" color="bg-secondary" (click)="toggleDeleteDialog(false)"></app-button>
        <app-button text="Delete!" [icon]="faTrash" color="bg-red" [enabled]="enableDeleteButton" (click)="delete()"></app-button>
      </app-confirmation-dialog>
    }}
    `
})
export class PhotoComponent implements OnInit {
  @Input({required:true}) photo: Photo = null!;
  @Output() deleted = new EventEmitter;
  @Input() link: boolean = false;
  @Input() padding: boolean = true;
  @Input() header: boolean = true;
  subjectsWithoutAuthor: PhotoSubject[] = [];

  private ownUser: ExtendedUser | undefined;
  private isPublisher: boolean = false;
  protected showDeletePrompt: boolean = false;
  protected showDeleteButton: boolean = false;
  protected enableDeleteButton: boolean = true;

  constructor(private auth: AuthenticationService, private client: ClientService, private banner: BannerService,
    protected cd: ChangeDetectorRef
  ) {
     
  }

  ngOnInit(): void {
    this.auth.user.subscribe(user => {
      if (user) {
        this.ownUser = user;
        this.isPublisher = this.photo.publisher.userId === user.userId;
        this.showDeleteButton = user.role >= UserRoles.Moderator || this.isPublisher;
        this.cd.detectChanges();
      }
    });
    
    // For some reason, photo responses are sometimes missing user objects even though the user under the display name
    // has already existed when the photo was uploaded; this should ideally get fixed in Refresh, but take care of this case here as well
    this.subjectsWithoutAuthor = this.photo.subjects.filter(s => s.user?.userId != this.photo.publisher.userId && s.displayName !== this.photo.publisher.username);
    this.cd.detectChanges();
  }

  toggleDeleteDialog(visibility: boolean) {
    this.showDeletePrompt = visibility;
  }

  delete() {
    this.showDeletePrompt = false;
    this.enableDeleteButton = false;

    const apiCall: Observable<Response> = this.isPublisher
      ? this.client.deletePhotoAsPublisher(this.photo.photoId)
      : this.client.deletePhotoAsAdmin(this.photo.photoId);

    apiCall.subscribe({
      error: error => {
        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.error("Photo deletion failed", apiError == null ? error.message : apiError.message);
        this.enableDeleteButton = true;
      },
      next: _ => {
        this.banner.success("Photo successfully deleted!", this.isPublisher ? "It cannot be undone, unless you republish it." : "It cannot be undone.");
        this.deleted.emit();
      }
    });
  }

  protected readonly faHeart = faHeart;
  protected readonly faComment = faComment;

  // set to true to enable heart/comment buttons
  // disabled because this does not exist in refresh
  protected readonly interactionsSupported: boolean = true;
  protected readonly isDevMode = isDevMode;

  protected readonly faTrash = faTrash;
  protected readonly faSignOutAlt = faSignOutAlt;
}
