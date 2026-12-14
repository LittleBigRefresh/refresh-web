import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ClientService} from "../../api/client.service";
import {Photo} from "../../api/types/photos/photo";
import {Scrollable} from "../../helpers/scrollable";
import {defaultListInfo, RefreshApiListInfo} from "../../api/refresh-api-list-info";
import {ContainerComponent} from "../../components/ui/container.component";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";


import {ResponsiveGridComponent} from "../../components/ui/responsive-grid.component";
import {PhotoComponent} from "../../components/items/photo.component";

@Component({
    selector: 'app-photo-listing',
    imports: [
    PageTitleComponent,
    ContainerComponent,
    InfiniteScrollerComponent,
    ResponsiveGridComponent,
    PhotoComponent
],
    templateUrl: './photo-listing.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class PhotoListingComponent implements Scrollable {
  protected photos: Photo[] = [];

  isLoading: boolean = false;
  listInfo: RefreshApiListInfo = defaultListInfo;

  constructor(private client: ClientService, protected cd: ChangeDetectorRef) {

  }

  loadData(): void {
    this.isLoading = true;
    this.client.getPhotos(this.listInfo.nextPageIndex).subscribe(list => {
      this.isLoading = false;

      this.photos = this.photos.concat(list.data);
      this.listInfo = list.listInfo;
      this.cd.detectChanges();
    });
  }
      
  removePhoto(id: number) {
    // Remove from current list by creating a new list, and then only copying the items
    // whose ID doesn't match the deleted one.
    let newCurrentList: Photo[] = [];

    for (let photo of this.photos) {
      if (photo.photoId !== id) newCurrentList.push(photo);
    }

    this.photos = newCurrentList;
    this.listInfo.totalItems--;
    this.listInfo.nextPageIndex--;
    this.cd.detectChanges();
  }
}
