import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from "@angular/core";
import { ExtendedUser } from "../../../api/types/users/extended-user";
import { AuthenticationService } from "../../../api/authentication.service";
import { LayoutService } from "../../../services/layout.service";
import { ClientService } from "../../../api/client.service";
import { PageTitleComponent } from "../../../components/ui/text/page-title.component";
import { TwoPaneLayoutComponent } from "../../../components/ui/layouts/two-pane-layout.component";
import { ContainerComponent } from "../../../components/ui/container.component";
import { FormControl, FormGroup } from "@angular/forms";
import { faCancel, faCheck, faCross, faDesktop, faEnvelope, faFloppyDisk, faGamepad, faKey, faPencil, faRefresh, faSignOutAlt, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { PaneTitleComponent } from "../../../components/ui/text/pane-title.component";
import { DividerComponent } from "../../../components/ui/divider.component";
import { ButtonComponent } from "../../../components/ui/form/button.component";
import { BannerService } from "../../../banners/banner.service";
import { RefreshApiError } from "../../../api/refresh-api-error";
import { CheckboxComponent } from "../../../components/ui/form/checkbox.component";
import { ContentVisibility } from "../../../api/types/content-visibility";
import { RouterLinkComponent } from "../../../components/ui/text/links/router-link.component";
import { ContentVisibilityPipe } from "../../../pipes/content-visibility.pipe";
import { TextboxComponent } from "../../../components/ui/form/textbox.component";
import { ConfirmationDialogComponent } from "../../../components/ui/confirmation-dialog.component";
import { GameAuthenticationUpdateRequest } from "../../../api/types/users/game-authentication-update-request";
import { UserIpApprovedResponse } from "../../../api/types/users/user-ip-approved-response";
import { UserIpUnverifiedResponse } from "../../../api/types/users/user-ip-unverified-response";
import { DarkContainerComponent } from "../../../components/ui/dark-container.component";
import { DateComponent } from "../../../components/ui/info/date.component";

@Component({
    selector: 'app-user-authentication-settings',
    imports: [
    PageTitleComponent,
    TwoPaneLayoutComponent,
    ContainerComponent,
    PaneTitleComponent,
    DividerComponent,
    ButtonComponent,
    CheckboxComponent,
    RouterLinkComponent,
    TextboxComponent,
    ConfirmationDialogComponent,
    DarkContainerComponent,
    DateComponent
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

    approvedIpAddresses: UserIpApprovedResponse[] = [];
    unverifiedIpAddresses: UserIpUnverifiedResponse[] = [];

    loadingApprovedIpAddresses: boolean = true;
    loadingUnverifiedIpAddresses: boolean = true;

    approvedIpFetchErrorMessage: string | undefined;
    unverifiedIpFetchErrorMessage: string | undefined;

    initialized: boolean = false;

    constructor(private client: ClientService, private auth: AuthenticationService, protected layout: LayoutService, 
        private bannerService: BannerService, protected cd: ChangeDetectorRef, protected visibilityPipe: ContentVisibilityPipe) 
    {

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

                if (!this.initialized) {
                    this.getUnverifiedIpAddresses();
                    this.getApprovedIpAddresses();
                    this.initialized = true;
                }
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

    discardGameAuthChanges() {
        if (!this.ownUser) return;
        this.form.controls.allowPsnAuth.setValue(this.ownUser.psnAuthenticationAllowed);
        this.form.controls.allowRpcnAuth.setValue(this.ownUser.rpcnAuthenticationAllowed);
        this.form.controls.allowIpAuth.setValue(this.ownUser.allowIpAuthentication);
        this.hasPendingGameAuthChanges = false;
        this.cd.detectChanges();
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

    getUnverifiedIpAddresses() {
        if (!this.ownUser) return;
        this.loadingUnverifiedIpAddresses = true;

        this.client.getUnverifiedGameIpAddresses().subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.unverifiedIpFetchErrorMessage = apiError == null ? error.message : apiError.message;
                this.cd.detectChanges();
            },
            next: data => {
                this.unverifiedIpFetchErrorMessage = undefined;
                this.unverifiedIpAddresses = data.data;
                this.loadingUnverifiedIpAddresses = false;
                this.cd.detectChanges();
            }
        });
    }

    getApprovedIpAddresses() {
        if (!this.ownUser) return;
        this.loadingApprovedIpAddresses = true;

        this.client.getApprovedGameIpAddresses().subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.approvedIpFetchErrorMessage = apiError == null ? error.message : apiError.message;
                this.cd.detectChanges();
            },
            next: data => {
                this.approvedIpFetchErrorMessage = undefined;
                this.approvedIpAddresses = data.data;
                this.loadingApprovedIpAddresses = false;
                this.cd.detectChanges();
            }
        });
    }

    approveIpAddress(ipAddress: string) {
        if (!this.ownUser) return;

        this.client.approveUnverifiedGameIpAddress(ipAddress).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.error("Failed to approve unverified IP address '" + ipAddress + "'!", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                this.bannerService.success("IP address '" + ipAddress + "' was successfully approved and removed from unverified list!", "");

                // Move to approved list
                this.removeIpAddressFromUnverified(ipAddress);
                this.approvedIpAddresses.push({
                    ipAddress: ipAddress,
                    verifiedAt: new Date(Date.now()),
                })
                this.cd.detectChanges();
            }
        });
    }

    denyIpAddress(ipAddress: string) {
        if (!this.ownUser) return;

        this.client.denyUnverifiedGameIpAddress(ipAddress).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.error("Failed to deny unverified IP address '" + ipAddress + "'!", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                this.bannerService.success("IP address '" + ipAddress + "' was successfully denied and removed from unverified list!", "");
                this.removeIpAddressFromUnverified(ipAddress);
                this.cd.detectChanges();
            }
        });
    }

    unapproveIpAddress(ipAddress: string) {
        if (!this.ownUser) return;

        this.client.removeApprovedGameIpAddress(ipAddress).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.error("Failed to remove IP address '" + ipAddress + "' from approved list!", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                this.bannerService.success("IP address '" + ipAddress + "' was successfully removed from approved list!", "");
                this.removeIpAddressFromApproved(ipAddress);
                this.cd.detectChanges();
            }
        });
    }

    private removeIpAddressFromUnverified(ipAddress: string) {
        let newList: UserIpUnverifiedResponse[] = [];

        for (let response of this.unverifiedIpAddresses) {
            if (response.ipAddress !== ipAddress) newList.push(response);
        }

        this.unverifiedIpAddresses = newList;
    }

    private removeIpAddressFromApproved(ipAddress: string) {
        let newList: UserIpApprovedResponse[] = [];

        for (let response of this.approvedIpAddresses) {
            if (response.ipAddress !== ipAddress) newList.push(response);
        }

        this.approvedIpAddresses = newList;
    }

    discardNewEmailAddress() {
        if (!this.ownUser) return;
        this.form.controls.emailAddress.setValue(this.ownUser.emailAddress);
        this.wasEmailAddressEdited = false;
    }

    uploadNewEmailAddress() {
        if (!this.ownUser) return;
        if (!this.wasEmailAddressEdited) {
            this.bannerService.warn("Failed to change email address", "The entered email address seems to be the same as the one you're already using!");
            return;
        }

        this.auth.UpdateEmailAddress(this.form.controls.emailAddress.getRawValue()!);
        this.toggleEmailAddressEditDialog(false);
        this.cd.detectChanges();
    }

    requestEmailAddressVerificationEmail() {
        if (!this.ownUser) return;
        if (this.ownUser.emailAddressVerified) {
            this.bannerService.warn("Failed to request a new verification email", "Your current email address is already verified! Happy gaming!");
            return;
        }

        this.auth.RequestEmailAddressVerificationEmail();
    }

    requestPasswordResetEmail() {
        if (!this.ownUser) return;
        if (!this.ownUser.emailAddress) {
            this.bannerService.warn("Failed to request a password reset email", "Your account doesn't have an email address set!");
            return;
        }

        this.auth.RequestPasswordResetEmail(this.ownUser.emailAddress);
        this.togglePasswordResetDialog(false);
    }

    protected showEmailAddressEditDialog: boolean = false;

    protected toggleEmailAddressEditDialog(visibility: boolean) {
        this.showEmailAddressEditDialog = visibility;
    }

    protected showPasswordResetDialog: boolean = false;

    protected togglePasswordResetDialog(visibility: boolean) {
        this.showPasswordResetDialog = visibility;
    }

    // TODO prompts for removing/denying/approving IP addresses

    protected readonly faPencil = faPencil;
    protected readonly faFloppyDisk = faFloppyDisk;
    protected readonly faGamepad = faGamepad;
    protected readonly faDesktop = faDesktop;
    protected readonly faKey = faKey;
    protected readonly faEnvelope = faEnvelope;
    protected readonly faCancel = faCancel;
    protected readonly faSignOutAlt = faSignOutAlt;
    protected readonly faRefresh = faRefresh;
    protected readonly faTrash = faTrash;
    protected readonly faXmark = faXmark;
    protected readonly faCheck = faCheck;
    protected readonly contentVisibility = ContentVisibility;
}