import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from "@angular/core";
import { ExtendedUser } from "../../../api/types/users/extended-user";
import { TitleService } from "../../../services/title.service";
import { AuthenticationService } from "../../../api/authentication.service";
import { LayoutService } from "../../../services/layout.service";
import { ClientService } from "../../../api/client.service";
import { ProfileUpdateRequest } from "../../../api/types/users/profile-update-request";
import { PageTitleComponent } from "../../../components/ui/text/page-title.component";
import { TwoPaneLayoutComponent } from "../../../components/ui/layouts/two-pane-layout.component";
import { ContainerComponent } from "../../../components/ui/container.component";
import { FormControl, FormGroup } from "@angular/forms";
import { faDesktop, faEnvelope, faFloppyDisk, faGamepad, faKey, faPencil } from "@fortawesome/free-solid-svg-icons";
import { PaneTitleComponent } from "../../../components/ui/text/pane-title.component";
import { DividerComponent } from "../../../components/ui/divider.component";
import { sha1Async } from "../../../helpers/crypto";
import { UserAvatarComponent } from "../../../components/ui/photos/user-avatar.component";
import { FaIconComponent } from "@fortawesome/angular-fontawesome";
import { AsyncPipe } from "@angular/common";
import { TextAreaComponent } from "../../../components/ui/form/textarea.component";
import { ButtonComponent } from "../../../components/ui/form/button.component";
import { BannerService } from "../../../banners/banner.service";
import { RefreshApiError } from "../../../api/refresh-api-error";
import { CheckboxComponent } from "../../../components/ui/form/checkbox.component";
import { RadioButtonGroupComponent } from "../../../components/ui/form/radio-button-group.component";
import { ContentVisibility } from "../../../api/types/content-visibility";
import { RouterLinkComponent } from "../../../components/ui/text/links/router-link.component";
import { ContentVisibilityPipe } from "../../../pipes/content-visibility.pipe";
import { TextboxComponent } from "../../../components/ui/form/textbox.component";

@Component({
    selector: 'app-user-authentication-settings',
    imports: [
    PageTitleComponent,
    TwoPaneLayoutComponent,
    ContainerComponent,
    TextAreaComponent,
    PaneTitleComponent,
    DividerComponent,
    FaIconComponent,
    AsyncPipe,
    UserAvatarComponent,
    ButtonComponent,
    CheckboxComponent,
    RadioButtonGroupComponent,
    RouterLinkComponent,
    TextboxComponent
],
    providers: [
        ContentVisibilityPipe
    ],
    templateUrl: './user-authentication-settings.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})

export class UserAuthenticationSettingsComponent {
    ownUser: ExtendedUser | undefined | null;
    form = new FormGroup({
        allowPsnAuth: new FormControl(),
        allowRpcnAuth: new FormControl(),
        allowIpAuth: new FormControl(),
        emailAddress: new FormControl(),
    });

    hasPendingChanges: boolean = false;

    protected isMobile: boolean = false;

    constructor(private client: ClientService, private auth: AuthenticationService, protected layout: LayoutService, 
        private bannerService: BannerService, protected cd: ChangeDetectorRef, protected visibilityPipe: ContentVisibilityPipe) 
    {
        this.layout.isMobile.subscribe(v => this.isMobile = v);
    }

    ngOnInit() {
        // This also always gets triggered by AuthenticationService.UpdateProfile on successful response,
        // so we don't have to listen for success ourselves.
        this.auth.user.subscribe(user => {
            if (user) {
                this.updateInputs(user);
                this.ownUser = user;
                this.cd.detectChanges();
            }
        });
    }

    doesPageHavePendingChanges() {
        if (!this.ownUser) return;

        this.hasPendingChanges =
            this.form.controls.emailAddress.getRawValue()! !== this.ownUser.emailAddress
            || this.form.controls.allowPsnAuth.getRawValue()! !== this.ownUser.psnAuthenticationAllowed
            || this.form.controls.allowRpcnAuth.getRawValue()! !== this.ownUser.rpcnAuthenticationAllowed
            || this.form.controls.allowIpAuth.getRawValue()! !== this.ownUser.allowIpAuthentication;
    }

    updateInputs(user: ExtendedUser) {
        this.form.controls.allowPsnAuth.setValue(user.psnAuthenticationAllowed);
        this.form.controls.allowRpcnAuth.setValue(user.rpcnAuthenticationAllowed);
        this.form.controls.allowIpAuth.setValue(user.allowIpAuthentication);
        this.form.controls.emailAddress.setValue(user.emailAddress);

        this.hasPendingChanges = false;
        this.cd.detectChanges();
    }

    getPendingIpAddresses() {

    }

    getApprovedIpAddresses() {

    }

    ApproveIpAddress(ipAddress: string) {

    }

    denyIpAddress(ipAddress: string) {

    }

    uploadChanges() {
        if (!this.hasPendingChanges) return;

        let request: ProfileUpdateRequest = {
            this.form.controls.allowPsnAuth.setValue(user.psnAuthenticationAllowed);
            description: this.settingsForm.controls.description.getRawValue(),

            unescapeXmlSequences: this.settingsForm.controls.unescapeXml.getRawValue(),
            showModdedContent: this.settingsForm.controls.showModded.getRawValue(),
            showModdedPlanets: this.settingsForm.controls.showModdedPlanets.getRawValue(),
            showReuploadedContent: this.settingsForm.controls.showReuploaded.getRawValue(),
            redirectGriefReportsToPhotos: this.settingsForm.controls.griefToPhotos.getRawValue(),

            levelVisibility: this.settingsForm.controls.levelVisibility.getRawValue()!,
            profileVisibility: this.settingsForm.controls.profileVisibility.getRawValue()!,
        };

        this.auth.UpdateProfile(request);
    }

    async avatarChanged($event: any) {
        const file: File = $event.target.files[0]
        console.log(file);

        const data: ArrayBuffer = await file.arrayBuffer();
        const hash: string = await sha1Async(data);

        this.client.uploadAsset(hash, data).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to upload your new avatar", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                this.auth.UpdateUserAvatar(hash);
            }
        });
    }

    avatarErr(img: EventTarget | null): void {
        if(!(img instanceof HTMLImageElement)) return;
        img.srcset = "/assets/missingUser.svg";
    }

    protected readonly faPencil = faPencil;
    protected readonly faFloppyDisk = faFloppyDisk;
    protected readonly faGamepad = faGamepad;
    protected readonly faDesktop = faDesktop;
    protected readonly faKey = faKey;
    protected readonly faEnvelope = faEnvelope;
    protected readonly contentVisibility = ContentVisibility;
}