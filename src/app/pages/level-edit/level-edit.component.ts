import {Component, Inject, PLATFORM_ID, ChangeDetectionStrategy, ChangeDetectorRef} from '@angular/core';
import {Level} from "../../api/types/levels/level";
import {ClientService} from "../../api/client.service";
import {ActivatedRoute, Router} from "@angular/router";
import { AsyncPipe, isPlatformBrowser } from "@angular/common";
import {LevelAvatarComponent} from "../../components/ui/photos/level-avatar.component";
import {GamePipe} from "../../pipes/game.pipe";
import {LayoutService} from "../../services/layout.service";
import {DividerComponent} from "../../components/ui/divider.component";
import {AuthenticationService} from "../../api/authentication.service";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { UserRoles } from '../../api/types/users/user-roles';
import { PageTitleComponent } from "../../components/ui/text/page-title.component";
import { ButtonComponent } from "../../components/ui/form/button.component";
import { faCertificate, faChevronDown, faChevronUp, faClone, faFloppyDisk, faPencil, faSignOutAlt, faTrash, faUser } from '@fortawesome/free-solid-svg-icons';
import { TextboxComponent } from '../../components/ui/form/textbox.component';
import { FormControl, FormGroup } from '@angular/forms';
import { LevelUpdateRequest } from '../../api/types/levels/level-update-request';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { sha1Async } from '../../helpers/crypto';
import { CheckboxComponent } from "../../components/ui/form/checkbox.component";
import { GameVersion } from '../../api/types/game-version';
import { FaIconComponent } from "@fortawesome/angular-fontawesome";
import { TextAreaComponent } from "../../components/ui/form/textarea.component";
import { DateComponent } from "../../components/ui/info/date.component";
import { SlugPipe } from '../../pipes/slug.pipe';
import { DialogComponent } from "../../components/ui/dialog.component";
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';

@Component({
    selector: 'app-level-edit',
    imports: [
    LevelAvatarComponent,
    AsyncPipe,
    DividerComponent,
    PageTitleComponent,
    ButtonComponent,
    TextboxComponent,
    CheckboxComponent,
    FaIconComponent,
    TextAreaComponent,
    DateComponent,
    DialogComponent,
    DropdownRadioButtonComponent,
],
    providers: [
        SlugPipe,
        GamePipe,
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './level-edit.component.html'
})
export class LevelEditComponent {
  level: Level | undefined | null;
  
  protected readonly isBrowser: boolean;
  protected isMobile: boolean = false;
  protected ownUser: ExtendedUser | undefined;

  metadataForm = new FormGroup({
    title: new FormControl(),
    description: new FormControl(),
  });
  
  curatorForm = new FormGroup({
    isReupload: new FormControl(),
    originalPublisher: new FormControl(),
    isTeamPicked: new FormControl(),
    gameVersion: new FormControl(0),
  });
  
  iconHash: string = "0";
  hasTitleChanged: boolean = false;
  hasDescriptionChanged: boolean = false;

  hasReuploadChanged: boolean = false;
  hasOriginalPublisherChanged: boolean = false;
  hasTeamPickedChanged: boolean = false;
  hasGameChanged: boolean = false;

  hasAnyPendingChanges: boolean = false;
  hasPendingMetadataChanges: boolean = false;
  hasPendingCuratorChanges: boolean = false;

  showDeletionPrompt: boolean = false;
  showGameMenu: boolean = false;
  gameButtonColor: string = "bg-secondary";

  isUserCurator: boolean = false;
  isUserModerator: boolean = false;
  isUserPublisher: boolean = false;

  constructor(private client: ClientService, protected banner: BannerService, protected route: ActivatedRoute, 
              protected layout: LayoutService, private auth: AuthenticationService, protected cd: ChangeDetectorRef,
              @Inject(PLATFORM_ID) platformId: Object, private router: Router, private slug: SlugPipe, protected gamePipe: GamePipe)
  {
    this.isBrowser = isPlatformBrowser(platformId);
    this.layout.isMobile.subscribe(v => this.isMobile = v);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id: number = +params['id'];
      this.client.getLevelById(id).subscribe(data => {
        if(!this.level && data) {
          this.level = data;
          this.updateInputs(data);
          this.cd.detectChanges();

          if(this.isBrowser) {
            window.history.replaceState({}, '', `/level/${data.levelId}/${this.slug.transform(data.title)}/edit`);
          }

          this.auth.user.subscribe(user => {
            if(user) {
              this.ownUser = user;
              this.isUserPublisher = data.publisher != null && user.userId == data.publisher?.userId;
              this.isUserCurator = user.role >= UserRoles.Curator;
              this.isUserModerator = user.role >= UserRoles.Moderator;
              this.cd.detectChanges();

              this.curatorForm.controls.gameVersion.valueChanges.subscribe(value => {
                // TODO find proper fix for duplicate emits
                if (value !== null) {
                  this.setGame(value);
                }
              });
            }
          });
        }
      });
    });
  }

  checkTitleChanges() {
    this.hasTitleChanged = this.metadataForm.controls.title.getRawValue() != this.level?.title;
    this.doesPageHavePendingChanges();
  }

  checkDescriptionChanges() {
    this.hasDescriptionChanged = this.metadataForm.controls.description.getRawValue() != this.level?.description;
    this.doesPageHavePendingChanges();
  }

  setGame(input: GameVersion) {
    this.curatorForm.controls.gameVersion.setValue(input);
    this.hasGameChanged = input != this.level!.gameVersion;
    this.doesPageHavePendingChanges();
    this.setGameButtonColor(input);
  }

  setGameButtonColor(game: GameVersion) {
    switch (game) {
      case 0: this.gameButtonColor = "bg-dark-pink"; break;
      case 1: this.gameButtonColor = "bg-dark-green"; break;
      case 2: this.gameButtonColor = "bg-orange"; break;
      case 3: this.gameButtonColor = "bg-purple"; break;
      case 4: this.gameButtonColor = "bg-light-blue"; break;
      case 6: this.gameButtonColor = "bg-blue"; break;
      default: this.gameButtonColor = "bg-tertiary"; break;
    }
  }

  checkIsReuploadChanges() {
    this.hasReuploadChanged = this.curatorForm.controls.isReupload.getRawValue() != this.level?.isReUpload;
    this.doesPageHavePendingChanges();
  }

  checkOriginalPublisherChanges() {
    this.hasOriginalPublisherChanged = this.curatorForm.controls.originalPublisher.getRawValue() != (this.level?.originalPublisher ?? "");
    this.doesPageHavePendingChanges();
  }

  checkTeamPickChanges() {
    this.hasTeamPickedChanged = this.curatorForm.controls.isTeamPicked.getRawValue() != this.level?.teamPicked;
    this.doesPageHavePendingChanges();
  }

  doesPageHavePendingChanges() {
    this.hasAnyPendingChanges =
      this.doesLevelHavePendingChanges()
      || this.hasTeamPickedChanged;
  }

  doesLevelHavePendingChanges(): boolean {
    return this.hasPendingMetadataChanges =
      this.hasTitleChanged
      || this.hasDescriptionChanged
      || this.doesLevelHavePendingCuratorSettingChanges();
  }

  doesLevelHavePendingCuratorSettingChanges(): boolean {
    return this.hasPendingCuratorChanges =
      this.hasGameChanged
      || this.hasReuploadChanged
      || this.hasOriginalPublisherChanged;
  }

  updateInputs(level: Level) {
    this.hasAnyPendingChanges = false;
    this.hasPendingMetadataChanges = false;
    this.hasPendingCuratorChanges = false;

    this.metadataForm.controls.title.setValue(level.title);
    this.metadataForm.controls.description.setValue(level.description);

    this.curatorForm.controls.gameVersion.setValue(level.gameVersion);
    this.curatorForm.controls.isTeamPicked.setValue(level.teamPicked);
    this.curatorForm.controls.isReupload.setValue(level.isReUpload);
    this.curatorForm.controls.originalPublisher.setValue(level.originalPublisher);

    this.setGameButtonColor(level.gameVersion);

    this.hasTitleChanged = false;
    this.hasDescriptionChanged = false;
    this.hasTeamPickedChanged = false;
    this.hasReuploadChanged = false;
    this.hasOriginalPublisherChanged = false;
    this.hasGameChanged = false;

    this.cd.detectChanges();
  }

  async gameButtonClick() {
    this.showGameMenu = !this.showGameMenu;
  }

  uploadChanges() {
    if (!this.hasAnyPendingChanges) return;

    if (this.hasTeamPickedChanged) this.updateTeamPick();
    if (this.hasPendingMetadataChanges) this.updateLevel();
    this.hasAnyPendingChanges = false;
  }

  updateTeamPick() {
    if (this.curatorForm.controls.isTeamPicked.getRawValue()) {
      this.client.teamPickLevel(this.level!.levelId).subscribe({
        error: error => {
          const apiError: RefreshApiError | undefined = error.error?.error;
          this.banner.error("Failed to team pick level", apiError == null ? error.message : apiError.message);
        },
        next: response => {
          this.hasTeamPickedChanged = false;
          this.level!.teamPicked = true;
          this.level!.dateTeamPicked = new Date();
          this.cd.detectChanges();
          this.banner.success("Level team picked!", "The level was successfully team picked.");
        }
      });
    }
    else {
      this.client.unTeamPickLevel(this.level!.levelId).subscribe({
        error: error => {
          const apiError: RefreshApiError | undefined = error.error?.error;
          this.banner.error("Failed to remove team pick", apiError == null ? error.message : apiError.message);
        },
        next: response => {
          this.hasTeamPickedChanged = false;
          this.level!.teamPicked = false;
          this.cd.detectChanges();
          this.banner.success("Team pick removed!", "The level is no longer team picked.");
        }
      });
    }
  }

  updateLevel() {
    let request: LevelUpdateRequest = {
      title: this.metadataForm.controls.title.getRawValue(),
      description: this.metadataForm.controls.description.getRawValue(),

      gameVersion: this.curatorForm.controls.gameVersion.getRawValue()!,
      isReUpload: this.curatorForm.controls.isReupload.getRawValue(),
      originalPublisher: this.curatorForm.controls.originalPublisher.getRawValue(),
    };

    // Only make an admin request if the curator has either changed any curator options on the level, 
    // or this is another user's level. This way they may still edit the metadata of their own level
    // without having that be counted as moderation action.
    this.client.updateLevelById(this.level!.levelId, request, this.hasPendingCuratorChanges || !this.isUserPublisher).subscribe({
      error: error => {
        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.error("Failed to update the level", apiError == null ? error.message : apiError.message);
      },
      next: response => {
        this.banner.success("Level updated!", "The level was successfully updated.");

        // Update level data
        this.level = response;
        this.updateInputs(response);
      }
    });
  }

  async uploadIcon($event: any) {
    const file: File = $event.target.files[0];
    console.log(file);

    const data: ArrayBuffer = await file.arrayBuffer();
    const hash: string = await sha1Async(data);

    this.client.uploadAsset(hash, data).subscribe({
      error: error => {
        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.warn("Failed to upload new icon", apiError == null ? error.message : apiError.message);
      },
      next: _ => {
        this.updateLevelIcon(hash);
      }
    });
  }

  updateLevelIcon(hash: string) {
    this.client.updateLevelIconById(this.level!.levelId, hash, !this.isUserPublisher).subscribe({
      error: error => {
        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.error("Failed to update the level icon", apiError == null ? error.message : apiError.message);
      },
      next: response => {
        this.banner.success("Level updated!", "The level icon was successfully updated.");

        // Update level data
        this.level = response;
        this.cd.detectChanges();
      }
    });
  }

  avatarErr(img: EventTarget | null): void {
    if(!(img instanceof HTMLImageElement)) return;
    img.srcset = "/assets/missingLevel.svg";
  }

  async deleteButtonClick() {
    this.showDeletionPrompt = !this.showDeletionPrompt;
  }

  async closeDeleteDialog() {
    this.showDeletionPrompt = false;
  }

  delete() {
    if (this.level == undefined) return;

    this.client.deleteLevelById(this.level.levelId, !this.isUserPublisher).subscribe({
      error: error => {
        const apiError: RefreshApiError | undefined = error.error?.error;
        this.banner.error("Failed to delete the level", apiError == null ? error.message : apiError.message);
      },
      next: response => {
        this.banner.success("Level deleted!", "The level was successfully deleted.");

        // Navigate (TODO: redirect to page before the details page, or atleast last viewed level category)
        this.router.navigate(['/levels']);
      }
    });
  }

  protected readonly faFloppyDisk = faFloppyDisk;
  protected readonly faPencil = faPencil;
  protected readonly faTrash = faTrash;
  protected readonly faUser = faUser;
  protected readonly faCertificate = faCertificate;
  protected readonly faClone = faClone;
  protected readonly faChevronDown = faChevronDown;
  protected readonly faChevronUp = faChevronUp;
  protected readonly faSignOutAlt = faSignOutAlt;
  protected readonly gameVersion = GameVersion;
}
