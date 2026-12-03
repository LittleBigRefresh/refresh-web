import { Component, ChangeDetectionStrategy, Input, Inject, PLATFORM_ID, signal, ChangeDetectorRef } from '@angular/core';
import { User } from '../../api/types/users/user';
import { ClientService, defaultPageSize } from '../../api/client.service';
import { ActivatedRoute } from '@angular/router';
import { ContainerComponent } from '../../components/ui/container.component';
import { ResponsiveGridComponent } from '../../components/ui/responsive-grid.component';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { EntityListComponent } from '../../components/ui/lists/entity-list.component';
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';
import { UserLinkComponent } from '../../components/ui/text/links/user-link.component';
import { isPlatformBrowser } from '@angular/common';
import { ListWithData } from '../../api/list-with-data';
import { defaultListInfo } from '../../api/refresh-api-list-info';
import { LevelCategoryRoute } from '../../api/types/levels/level-category-route';
import { LevelPreviewComponent } from '../../components/items/level-preview.component';
import { Level } from '../../api/types/levels/level';
import { InfiniteScrollerComponent } from '../../components/ui/infinite-scroller.component';
import { LevelCategoryPipe } from '../../pipes/level-category.pipe';
import { FormControl, FormGroup } from '@angular/forms';
import { DarkContainerComponent } from '../../components/ui/dark-container.component';

@Component({
    selector: 'app-user-level-listing',
    imports: [
    ContainerComponent,
    ResponsiveGridComponent,
    EntityListComponent,
    DropdownRadioButtonComponent,
    UserLinkComponent,
    LevelPreviewComponent,
    InfiniteScrollerComponent,
    DarkContainerComponent,
],
    templateUrl: './user-level-listing.component.html',
    providers: [
        LevelCategoryPipe
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})

// This component has inputs because it's intended to also be usable as a component
// on the user info page for the levels preview.
export class UserLevelListingComponent {
    @Input() isPreview: boolean = false;
    user: User = null!;

    filterForm = new FormGroup({
        levelCategory: new FormControl(LevelCategoryRoute.ByUser)
    });

    currentList: ListWithData<Level> = {
        data: [],
        listInfo: defaultListInfo,
    };
    currentCategory: LevelCategoryRoute | undefined; // avoid double requests

    errorMessage: string | undefined;
    isLoading: boolean = true;
    totalLoads: number = 0;
    protected readonly isBrowser: boolean;

    constructor(protected client: ClientService, protected categoryPipe: LevelCategoryPipe,
        protected banner: BannerService, protected route: ActivatedRoute, @Inject(PLATFORM_ID) platformId: Object,
        protected cd: ChangeDetectorRef
    ) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            const username: string | undefined = params['username'];
            const uuid: string | undefined = params['uuid'];

            if (username || uuid) {
                this.client.getUserByEitherLookup(username, uuid).subscribe({
                    error: error => {
                        const apiError: RefreshApiError | undefined = error.error?.error;
                        this.errorMessage = apiError == null ? error.message : apiError.message;
                        this.cd.detectChanges();
                    },
                    next: user => {
                        this.user = user;
                        this.cd.detectChanges();
                        let route: LevelCategoryRoute = LevelCategoryRoute.ByUser;

                        this.filterForm.controls.levelCategory.valueChanges.subscribe(value => {
                            // TODO find proper fix for duplicate emits
                            if (value && value !== this.currentCategory) {
                                this.currentCategory = value;

                                // TODO use ClientService for caching
                                this.currentList = {
                                    data: [],
                                    listInfo: defaultListInfo,
                                };
                                this.loadNextPage();
                                this.totalLoads = 1; // reset count, 1 because of the load we've just done
                                this.cd.detectChanges();
                            }
                        });

                        this.filterForm.controls.levelCategory.setValue(route);
                    }
                });
            }
        });
    }

    loadNextPage() {
        if (!this.user) return;
        this.isLoading = true;

        const category: LevelCategoryRoute = this.filterForm.controls.levelCategory.getRawValue()!;

        let count: number = this.isPreview ? 5 : defaultPageSize;
        let skip: number = this.isPreview ? 0 : this.currentList.listInfo.nextPageIndex;
        
        // TODO re-implement caching, but in ClientService instead to make it easier to manage + more effective
        this.client.getLevelsInCategory(category, skip, count, {u: this.user.username}).subscribe({
            error: error => {
                // TODO show on component instead of in a banner
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.errorMessage = apiError == null ? error.message : apiError.message;
                
                this.isLoading = false;
                this.cd.detectChanges();
            },
            next: nextPage => {
                this.currentList.data = this.currentList.data.concat(nextPage.data);
                this.currentList.listInfo = nextPage.listInfo;
                
                this.isLoading = false;
                this.cd.detectChanges();
            }
        });
    }

    protected readonly levelCategoryRoutes = LevelCategoryRoute;
}
