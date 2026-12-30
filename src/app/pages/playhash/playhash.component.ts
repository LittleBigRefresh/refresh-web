import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {ClientService} from "../../api/client.service";
import { ActivatedRoute } from "@angular/router";
import { RefreshApiError } from '../../api/refresh-api-error';
import {faCertificate, faPlay, faTriangleExclamation} from "@fortawesome/free-solid-svg-icons";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';
import { BannerService } from '../../banners/banner.service';
import { FormControl, FormGroup } from '@angular/forms';
import { PageTitleComponent } from '../../components/ui/text/page-title.component';
import { TextboxComponent } from '../../components/ui/form/textbox.component';
import { ButtonComponent } from '../../components/ui/form/button.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'app-playhash',
    imports: [
    PageTitleComponent,
    TextboxComponent,
    ButtonComponent,
    FaIconComponent
],
    templateUrl: './playhash.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class PlayHashComponent {
    ownUser: ExtendedUser | undefined;
    enableButton: boolean = true;

    form = new FormGroup({
        rootHash: new FormControl("")
    });

    constructor(private auth: AuthenticationService, protected client: ClientService,
        protected banner: BannerService, protected cd: ChangeDetectorRef, private route: ActivatedRoute
    ) {
        this.auth.user.subscribe(ownUser => {
            if (ownUser) {
                this.ownUser = ownUser;
                this.cd.detectChanges();
            }
        });

        this.route.queryParams.subscribe(params => {
            if (params['hash'] !== undefined) {
                this.form.controls.rootHash.setValue(params['hash']);
            }
        });
    }

    setAsOverride() {
        if (!this.ownUser) return;

        const hash: string = this.form.controls.rootHash.getRawValue()!;
        if (hash.length != 40) {
            this.banner.error("Invalid hash", "The hash you entered isn't 40 characters long. Are you sure you entered a valid level hash?");
            return;
        }

        this.enableButton = false;
        this.client.setLevelHashAsOverride(hash).subscribe({
            error: error => {
                this.enableButton = true;
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.banner.warn("Failed to set level hash as override!", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                this.enableButton = true;
                this.banner.success("Check your game!", "In LBP, head to any category (e.g. Lucky Dip) and the level with hash '" + hash + "' will show up! If you're on LBP3, you'll have to load someone's earth instead!");
            }
        })
    }

    protected readonly faCertificate = faCertificate;
    protected readonly faPlay = faPlay;
    protected readonly faTriangleExclamation = faTriangleExclamation;

}
