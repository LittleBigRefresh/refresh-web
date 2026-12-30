import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Instance} from "./types/instance";
import {LazySubject} from "../helpers/lazy-subject";
import {LevelCategory} from "./types/categories/level-category";
import {UserCategory} from "./types/categories/user-category";
import {Room} from "./types/rooms/room";
import {Level} from "./types/levels/level";
import {ListWithData} from "./list-with-data";
import {User} from "./types/users/user";
import {ActivityPage} from "./types/activity/activity-page";
import {Photo} from "./types/photos/photo";
import {BehaviorSubject, Observable, tap} from "rxjs";
import {Params} from "@angular/router";
import {ApiImplementation} from "./api-implementation";
import {Contest} from "./types/contests/contest";
import {Score} from "./types/levels/score";
import { Asset } from './types/asset';
import { Statistics } from './types/statistics';
import { LevelUpdateRequest } from './types/levels/level-update-request';
import { AdminUserUpdateRequest } from './types/users/admin-user-update-request';
import { ExtendedUser } from './types/users/extended-user';
import { PunishUserRequest } from './types/moderation/punish-user-request';
import { PlanetInfo } from './types/users/planet-info';
import { Announcement } from './types/announcement';
import { LevelCategoryRoute } from './types/levels/level-category-route';
import { PhotoCategoryRoute } from './types/photos/photo-category-route';
import { UserIpUnverifiedResponse } from './types/users/user-ip-unverified-response';
import { UserIpApprovedResponse } from './types/users/user-ip-approved-response';

export const defaultPageSize: number = 40;

@Injectable({
  providedIn: 'root'
})
export class ClientService extends ApiImplementation {
  private readonly instance: LazySubject<Instance>;
  private readonly levelCategories: LazySubject<ListWithData<LevelCategory>>;
  private readonly userCategories: LazySubject<ListWithData<UserCategory>>;
  private statistics: LazySubject<Statistics>;
  
  private usersCache: User[] = [];

  constructor(http: HttpClient) {
    super(http);
    this.instance = new LazySubject<Instance>(() => this.http.get<Instance>("/instance"));
    this.instance.tryLoad();

    this.levelCategories = new LazySubject<ListWithData<LevelCategory>>(() => this.http.get<ListWithData<LevelCategory>>("/levels?includePreviews=true"));
    this.userCategories = new LazySubject<ListWithData<UserCategory>>(() => this.http.get<ListWithData<UserCategory>>("/users?includePreviews=true"));

    this.statistics = this.getStatisticsInternal();
  }

  getInstance() {
    return this.instance.asObservable();
  }

  getLevelCategories() {
    return this.levelCategories.asObservable();
  }

  private getStatisticsInternal() {
    return this.statistics = new LazySubject<Statistics>(() => this.http.get<Statistics>("/statistics"));
  }

  getStatistics(ignoreCache: boolean = false) {
    if (ignoreCache) {
      this.statistics = this.getStatisticsInternal();
    }

    return this.statistics.asObservable();
  }

  getRoomListing() {
    return this.http.get<ListWithData<Room>>("/rooms");
  }

  getLevelsInCategory(category: string | LevelCategoryRoute, skip: number = 0, count: number = defaultPageSize, params: Params | null = null) {
    return this.http.get<ListWithData<Level>>(`/levels/${category}`, {params: this.setPageQuery(params, skip, count)});
  }

  getLevelById(id: number) {
    return this.http.get<Level>(`/levels/id/${id}`);
  }

  updateLevelById(id: number, data: LevelUpdateRequest, isCurator: boolean) {
    return this.http.patch<Level>(`${isCurator ? '/admin' : ''}/levels/id/${id}`, data);
  }

  updateLevelIconById(id: number, hash: string, isCurator: boolean) {
    return this.http.patch<Level>(`${isCurator ? '/admin' : ''}/levels/id/${id}`, {iconHash: hash});
  }

  deleteLevelById(id: number, isModerator: boolean) {
    return this.http.delete<Level>(`${isModerator ? '/admin' : ''}/levels/id/${id}`);
  }
  
  getScoresForLevel(id: number, scoreType: number, skip: number, count: number = defaultPageSize, params: Params | null = null) {
    return this.http.get<ListWithData<Score>>(`/scores/${id}/${scoreType}`, {params: this.setPageQuery(params, skip, count)});
  }
  
  private getUser(route: string, cacheLookup: (value: User, index: number, obj: User[]) => boolean): Observable<User> {
    const existingUser: User | undefined = this.usersCache.find(cacheLookup);
    if (existingUser) {
      // console.log("found in cache", existingUser);
      return new BehaviorSubject(existingUser);
    }

    return this.http.get<User>("/users/" + route)
        .pipe(tap(d => {
          // console.log("adding to cache", d)
          this.usersCache.push(d);
        }));
  }

  getUserByUuid(userId: string): Observable<User> {
    return this.getUser("uuid/" + userId, u => u.userId == userId)
  }

  getUserByUsername(username: string) {
    return this.getUser("name/" + username, u => u.username == username)
  }

  getUserByEitherLookup(username: string | undefined, uuid: string | undefined): Observable<User> {
    if(!username && !uuid) {
      throw new Error("no username or uuid was provided for lookup");
    }

    if(username) return this.getUserByUsername(username);
    else return this.getUserByUuid(uuid!)
  }

  getUserCategories() {
    return this.userCategories.asObservable();
  }

  getUsersInCategory(category: string, skip: number = 0, count: number = defaultPageSize, params: Params | null = null) {
    return this.http.get<ListWithData<User>>(`/users/${category}`, {params: this.setPageQuery(params, skip, count)});
  }

  getActivityPage(skip: number = 0, count: number = defaultPageSize) {
    return this.http.get<ActivityPage>(`/activity`, {params: this.createPageQuery(skip, count)});
  }

  getActivityPageForLevel(levelId: number,  skip: number = 0, count: number = defaultPageSize) {
    return this.http.get<ActivityPage>(`/levels/id/${levelId}/activity`, {params: this.createPageQuery(skip, count)});
  }

  getPhotos(skip: number = 0, count: number = defaultPageSize) {
    return this.http.get<ListWithData<Photo>>(`/photos`, {params: this.createPageQuery(skip, count)});
  }

  getPhotosRelatedToUserUuid(userId: string, category: string | PhotoCategoryRoute, skip: number = 0, count: number = defaultPageSize) {
    return this.http.get<ListWithData<Photo>>(`/photos/${category}/uuid/${userId}`, {params: this.createPageQuery(skip, count)});
  }

  getContests() {
    return this.http.get<ListWithData<Contest>>("/contests");
  }

  getPhotoById(id: number) {
    return this.http.get<Photo>(`/photos/id/${id}`);
  }

  setLevelAsHearted(id: number) {
    return this.http.post<Response>(`/levels/id/${id}/heart`, null);
  }

  setLevelAsUnhearted(id: number) {
    return this.http.post<Response>(`/levels/id/${id}/unheart`, null);
  }

  setLevelAsQueued(id: number) {
    return this.http.post<Response>(`/levels/id/${id}/queue`, null);
  }

  setLevelAsDequeued(id: number) {
    return this.http.post<Response>(`/levels/id/${id}/dequeue`, null);
  }

  setLevelAsOverride(id: number) {
    return this.http.post<Response>(`/levels/id/${id}/setAsOverride`, null);
  }

  teamPickLevel(id: number) {
    return this.http.post<Response>(`/admin/levels/id/${id}/teamPick`, null);
  }

  unTeamPickLevel(id: number) {
    return this.http.post<Response>(`/admin/levels/id/${id}/removeTeamPick`, null);
  }

  uploadAsset(hash: string, data: ArrayBuffer) {
    return this.http.post<Asset>(`/assets/${hash}`, data);
  }

  getExtendedUserByEitherLookup(username: string | undefined, uuid: string | undefined): Observable<ExtendedUser> {
    if(!username && !uuid) {
      throw new Error("no username or uuid was provided for lookup");
    }

    if(username) return this.getExtendedUserByUsername(username);
    else return this.getExtendedUserByUuid(uuid!)
  }

  getExtendedUserByUuid(uuid: string) {
    return this.http.get<ExtendedUser>(`/admin/users/uuid/${uuid}`);
  }

  getExtendedUserByUsername(username: string) {
    return this.http.get<ExtendedUser>(`/admin/users/name/${username}`);
  }

  updateUserByUuid(uuid: string, data: AdminUserUpdateRequest) {
    return this.http.patch<ExtendedUser>(`/admin/users/uuid/${uuid}`, data);
  }

  getExtendedUserList(skip: number, count: number, params: Params | null = null) {
    return this.http.get<ExtendedUser>(`/admin/users`, {params: this.setPageQuery(params, skip, count)});
  }

  getUserPlanetDataByUuid(uuid: string) {
    return this.http.get<PlanetInfo>(`/admin/users/uuid/${uuid}/planets`);
  }

  resetUserPlanetDataByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/users/uuid/${uuid}/planets`);
  }

  banUserByUuid(uuid: string, data: PunishUserRequest) {
    return this.http.post<Response>(`/admin/users/uuid/${uuid}/ban`, data);
  }

  restrictUserByUuid(uuid: string, data: PunishUserRequest) {
    return this.http.post<Response>(`/admin/users/uuid/${uuid}/restrict`, data);
  }

  pardonUserByUuid(uuid: string) {
    return this.http.post<Response>(`/admin/users/uuid/${uuid}/pardon`, null);
  }
  
  setUserAsHearted(uuid: string) {
    return this.http.post<Response>(`/users/uuid/${uuid}/heart`, null);
  }

  setUserAsUnhearted(uuid: string) {
    return this.http.post<Response>(`/users/uuid/${uuid}/unheart`, null);
  }

  deletePhotoAsPublisher(id: number) {
    return this.http.delete<Response>(`/photos/id/${id}`);
  }

  deletePhotoAsAdmin(id: number) {
    return this.http.delete<Response>(`/admin/photos/id/${id}`);
  }

  deleteScoreAsAdmin(uuid: string) {
    return this.http.delete<Response>(`/admin/scores/${uuid}`);
  }

  deleteScoresByUserByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/users/uuid/${uuid}/scores`);
  }

  deletePhotosByUserByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/users/uuid/${uuid}/photos`);
  }

  deleteProfileCommentsByUserByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/users/uuid/${uuid}/comments/profile`);
  }

  deleteLevelCommentsByUserByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/users/uuid/${uuid}/comments/level`);
  }

  deleteReviewsByUserByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/users/uuid/${uuid}/reviews`);
  }

  getAllAnnouncements() {
    return this.http.get<Announcement[]>(`/announcements`);
  }

  postAnnouncement(announcement: Announcement) {
    return this.http.post<Announcement>(`/admin/announcements`, announcement);
  }

  deleteAnnouncementByUuid(uuid: string) {
    return this.http.delete<Response>(`/admin/announcements/${uuid}`);
  }

  // TODO proper pagination
  // legacy website didn't do it, so don't do it here either, for now...
  getUnverifiedGameIpAddresses() {
    return this.http.get<ListWithData<UserIpUnverifiedResponse>>(`/verificationRequests?skip=0&count=10`);
  }

  getApprovedGameIpAddresses() {
    return this.http.get<ListWithData<UserIpApprovedResponse>>(`/verifiedIps?skip=0&count=10`);
  }

  // Below 3 endpoints expect the request body to only be the IP address value, not in a JSON object

  removeApprovedGameIpAddress(ipAddress: string) {
    return this.http.delete<Response>(`/removeVerifiedIp`, {body: ipAddress});
  }

  denyUnverifiedGameIpAddress(ipAddress: string) {
    return this.http.put<Response>(`/verificationRequests/deny`, ipAddress);
  }

  approveUnverifiedGameIpAddress(ipAddress: string) {
    return this.http.put<Response>(`/verificationRequests/approve`, ipAddress);
  }
}
