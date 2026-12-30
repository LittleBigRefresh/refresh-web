import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from "@angular/core";
import { ExtendedUser } from "../../../api/types/users/extended-user";
import { AuthenticationService } from "../../../api/authentication.service";
import { PageTitleComponent } from "../../../components/ui/text/page-title.component";
import { FormControl, FormGroup } from "@angular/forms";
import { faKey, faSignOutAlt, faSkull } from "@fortawesome/free-solid-svg-icons";
import { DividerComponent } from "../../../components/ui/divider.component";
import { sha512Async } from "../../../helpers/crypto";
import { ButtonComponent } from "../../../components/ui/form/button.component";
import { BannerService } from "../../../banners/banner.service";
import { TextboxComponent } from "../../../components/ui/form/textbox.component";

@Component({
    selector: 'app-user-deletion',
    imports: [
    PageTitleComponent,
    DividerComponent,
    ButtonComponent,
    TextboxComponent
],
    templateUrl: './user-deletion.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})

export class UserAuthenticationSettingsComponent {
    ownUser: ExtendedUser | undefined | null;
    form = new FormGroup({
        password: new FormControl(),
    });

    constructor(private auth: AuthenticationService, private bannerService: BannerService, protected cd: ChangeDetectorRef) 
    {
        
    }

    ngOnInit() {
        this.auth.user.subscribe(user => {
            if (user) {
                this.ownUser = user;
                this.cd.detectChanges();
            }
        });
    }

    deleteAccount() {
        if (!this.ownUser) return;

        const password: string = this.form.controls.password.getRawValue()!;
        if (password.length <= 0) {
            this.bannerService.error("Account deletion failed", "You didn't enter your password!");
            return;
        }

        sha512Async(password).then(passwordSha512 => {
            this.auth.DeleteAccount(passwordSha512);
        })
    }

    protected readonly faSkull = faSkull;
    protected readonly faSignOutAlt = faSignOutAlt;
    protected readonly faKey = faKey;
}