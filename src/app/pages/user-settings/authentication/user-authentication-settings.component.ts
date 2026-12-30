import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from "@angular/core";
import { ExtendedUser } from "../../../api/types/users/extended-user";
import { AuthenticationService } from "../../../api/authentication.service";
import { LayoutService } from "../../../services/layout.service";
import { ClientService } from "../../../api/client.service";
import { PageTitleComponent } from "../../../components/ui/text/page-title.component";
import { TwoPaneLayoutComponent } from "../../../components/ui/layouts/two-pane-layout.component";
import { ContainerComponent } from "../../../components/ui/container.component";
import { FormControl, FormGroup } from "@angular/forms";
import { faCancel, faDesktop, faEnvelope, faFloppyDisk, faGamepad, faKey, faPencil } from "@fortawesome/free-solid-svg-icons";
import { PaneTitleComponent } from "../../../components/ui/text/pane-title.component";
import { DividerComponent } from "../../../components/ui/divider.component";
import { UserAvatarComponent } from "../../../components/ui/photos/user-avatar.component";
import { FaIconComponent } from "@fortawesome/angular-fontawesome";
import { AsyncPipe } from "@angular/common";
import { ButtonComponent } from "../../../components/ui/form/button.component";
import { BannerService } from "../../../banners/banner.service";
import { RefreshApiError } from "../../../api/refresh-api-error";
import { CheckboxComponent } from "../../../components/ui/form/checkbox.component";
import { RadioButtonGroupComponent } from "../../../components/ui/form/radio-button-group.component";
import { ContentVisibility } from "../../../api/types/content-visibility";
import { RouterLinkComponent } from "../../../components/ui/text/links/router-link.component";
import { ContentVisibilityPipe } from "../../../pipes/content-visibility.pipe";
import { TextboxComponent } from "../../../components/ui/form/textbox.component";
import { ConfirmationDialogComponent } from "../../../components/ui/confirmation-dialog.component";
import { GameAuthenticationUpdateRequest } from "../../../api/types/users/game-authentication-update-request";

@Component({
    selector: 'app-user-authentication-settings',
    imports: [
    PageTitleComponent,
    TwoPaneLayoutComponent,
    ContainerComponent,
    PaneTitleComponent,
    DividerComponent,
    FaIconComponent,
    AsyncPipe,
    UserAvatarComponent,
    ButtonComponent,
    CheckboxComponent,
    RadioButtonGroupComponent,
    RouterLinkComponent,
    TextboxComponent,
    ConfirmationDialogComponent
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

    wasEmailAddressEdited: boolean = false;
    hasPendingGameAuthChanges: boolean = false;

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
                this.ownUser = user;
                this.updateInputs(user);
                this.cd.detectChanges();

                this.form.controls.emailAddress.valueChanges.subscribe(value => {
                    this.wasEmailAddressEdited = value !== this.ownUser!.emailAddress;
                    this.cd.detectChanges();
                });
            }
        });
    }

    checkGameSettingsChanges() {
        if (!this.ownUser) return;

        this.hasPendingGameAuthChanges =
            this.form.controls.allowPsnAuth.getRawValue()! !== this.ownUser.psnAuthenticationAllowed
            || this.form.controls.allowRpcnAuth.getRawValue()! !== this.ownUser.rpcnAuthenticationAllowed
            || this.form.controls.allowIpAuth.getRawValue()! !== this.ownUser.allowIpAuthentication;

        this.cd.detectChanges();
    }

    updateInputs(user: ExtendedUser) {
        this.form.controls.allowPsnAuth.setValue(user.psnAuthenticationAllowed);
        this.form.controls.allowRpcnAuth.setValue(user.rpcnAuthenticationAllowed);
        this.form.controls.allowIpAuth.setValue(user.allowIpAuthentication);
        this.form.controls.emailAddress.setValue(user.emailAddress);

        this.hasPendingGameAuthChanges = false;
        this.wasEmailAddressEdited = false;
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

    uploadGameAuthChanges() {
        if (!this.hasPendingGameAuthChanges) {
            this.bannerService.warn("Failed to update your game auth settings", "There were no pending changes.");
            return;
        }

        let request: GameAuthenticationUpdateRequest = {
            psnAuthenticationAllowed: this.form.controls.allowPsnAuth.getRawValue()!,
            rpcnAuthenticationAllowed: this.form.controls.allowRpcnAuth.getRawValue()!,
            allowIpAuthentication: this.form.controls.allowIpAuth.getRawValue()!,
        };

        this.auth.UpdateGameAuthSettings(request);
    }

    protected readonly faPencil = faPencil;
    protected readonly faFloppyDisk = faFloppyDisk;
    protected readonly faGamepad = faGamepad;
    protected readonly faDesktop = faDesktop;
    protected readonly faKey = faKey;
    protected readonly faEnvelope = faEnvelope;
    protected readonly faCancel = faCancel;
    protected readonly contentVisibility = ContentVisibility;
}