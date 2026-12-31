import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from "@angular/core";
import { PageTitleComponent } from "../../../components/ui/text/page-title.component";
import { TextboxComponent } from "../../../components/ui/form/textbox.component";
import { ButtonComponent } from "../../../components/ui/form/button.component";
import { ContainerComponent } from "../../../components/ui/container.component";
import { ResponsiveGridComponent } from "../../../components/ui/responsive-grid.component";
import { ExtendedUser } from "../../../api/types/users/extended-user";
import { ListWithData } from "../../../api/list-with-data";
import { defaultListInfo } from "../../../api/refresh-api-list-info";
import { AuthenticationService } from "../../../api/authentication.service";
import { ClientService, defaultPageSize } from "../../../api/client.service";
import { RefreshApiError } from "../../../api/refresh-api-error";
import { InfiniteScrollerComponent } from "../../../components/ui/infinite-scroller.component";
import { UserRoles } from "../../../api/types/users/user-roles";
import { ContainerHeaderComponent } from "../../../components/ui/container-header.component";
import { FormControl, FormGroup } from "@angular/forms";
import { Observable } from "rxjs";
import { faCancel, faEnvelope, faSearch } from "@fortawesome/free-solid-svg-icons";
import { Router } from "@angular/router";
import { UserExtendedPreviewComponent } from "../../../components/items/user-extended-preview.component";


@Component({
    selector: 'app-extended-user-listing',
    imports: [
    PageTitleComponent,
    TextboxComponent,
    ButtonComponent,
    ContainerComponent,
    ResponsiveGridComponent,
    InfiniteScrollerComponent,
    ContainerHeaderComponent,
    UserExtendedPreviewComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './extended-user-listing.component.html'
})
export class ExtendedUserListingComponent {
    users: ListWithData<ExtendedUser> = {
        data: [],
        listInfo: defaultListInfo,
    };

    isLoading: boolean = false;
    ownUser: ExtendedUser | undefined;
    errorMessage: string | undefined;

    lastSearchedEmailAddress: string = "";

    protected form = new FormGroup({
        emailAddressSearch: new FormControl(""),
    });

    constructor(private auth: AuthenticationService, private client: ClientService, private cd: ChangeDetectorRef, protected router: Router) {

    }

    ngOnInit() {
        this.auth.user.subscribe(user => {
            if (user) {
                this.ownUser = user;
                this.cd.detectChanges();
            }
        });
    }

    clearEmailSearch() {
        if (!this.ownUser) return;
        this.form.controls.emailAddressSearch.setValue("");
        this.loadData();
    }

    loadData() {
        if (!this.ownUser) return;

        this.isLoading = true;
        const emailAddress: string = this.form.controls.emailAddressSearch.getRawValue()!;

        // If search term has changed, clear the entire listing. Will also show by newest again if search bar was cleared.
        if (emailAddress !== this.lastSearchedEmailAddress) {
            this.users = {
                data: [],
                listInfo: defaultListInfo,
            };

            this.lastSearchedEmailAddress = emailAddress;
        }
        
        const apiCall: Observable<ListWithData<ExtendedUser>> = emailAddress.length <= 0
            ? this.client.getExtendedUsersInCategory("newest", this.users.listInfo.nextPageIndex, defaultPageSize)
            : this.client.getExtendedUsersInCategory("searchAddress", this.users.listInfo.nextPageIndex, defaultPageSize, {"query": emailAddress});

        apiCall.subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.errorMessage = apiError == null ? error.message : apiError.message;
                
                this.isLoading = false;
                this.cd.detectChanges();
            },
            next: page => {
                this.users.data = this.users.data.concat(page.data);
                this.users.listInfo = page.listInfo;
                
                this.isLoading = false;
                this.cd.detectChanges();
            }
        });
    }

    protected readonly faEnvelope = faEnvelope;
    protected readonly faCancel = faCancel;
    protected readonly faSearch = faSearch;
    protected readonly userRoles = UserRoles;
}
