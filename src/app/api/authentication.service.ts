import {Injectable} from "@angular/core";
import {ApiImplementation} from "./api-implementation";
import {HttpClient} from "@angular/common/http";
import {TokenStorageService} from "./token-storage.service";
import {ExtendedUser} from "./types/users/extended-user";
import {AuthRequest} from "./types/auth/auth-request";
import {AuthResponse} from "./types/auth/auth-response";
import {BehaviorSubject} from "rxjs";
import { BannerService } from "../banners/banner.service";
import { RefreshApiError } from "./refresh-api-error";
import { AuthRefreshRequest } from "./types/auth/auth-refresh-request";
import { RefreshApiResponse } from "./refresh-api-response";
import { Router } from "@angular/router";
import { ProfileUpdateRequest } from "./types/users/profile-update-request";
import { GameAuthenticationUpdateRequest } from "./types/users/game-authentication-update-request";

@Injectable({
    providedIn: 'root'
})
export class AuthenticationService extends ApiImplementation {
    public user: BehaviorSubject<ExtendedUser | undefined> = new BehaviorSubject<ExtendedUser | undefined>(undefined);
    
    constructor(http: HttpClient, private tokenStorage: TokenStorageService, private bannerService: BannerService, private router: Router) {
        super(http);

        const storedToken: string | null = this.tokenStorage.GetStoredGameToken();
        console.debug("Has existing token:", storedToken !== null);
        
        const storedUser: ExtendedUser | null = this.tokenStorage.GetStoredUser();
        if (storedToken && storedUser) {
            console.debug("Has existing user:", storedUser);
            this.user.next(storedUser);
        }
        
        if (storedToken) {
            this.GetOwnUser(true);
        }
    }
    
    private HandleAuthResponse(response: AuthResponse) {
        this.tokenStorage.SetStoredGameToken(response.tokenData);
        this.tokenStorage.SetStoredRefreshToken(response.refreshTokenData);
        
        this.GetOwnUser();
    }
    
    private GetOwnUser(refreshTokenIfFail: boolean = false) {
        this.http.get<ExtendedUser>("/users/me").subscribe({
            error: error => {
                if (refreshTokenIfFail) {
                    this.RefreshToken();
                }
                else {
                    const apiError: RefreshApiError | undefined = error.error?.error;
                    this.bannerService.error("Failed to get your user info", apiError == null ? error.message : apiError.message);
                }
            },
            next: response => {
                this.user.next(response);
                this.tokenStorage.SetStoredUser(response);

                console.log(response);
            },
        });
    }

    private RefreshToken() {
        const oldRefreshToken: string | null = this.tokenStorage.GetStoredRefreshToken();

        // At this point we know the token exists in the local store
        const request: AuthRefreshRequest = {
            tokenData: oldRefreshToken!
        }

        this.http.post<AuthResponse>("/refreshToken", request).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                console.warn("API error during token refresh:", apiError);

                if (apiError !== undefined && apiError.statusCode == 403) {
                    this.ResetStoredInformation();
                    this.bannerService.warn("Session Expired", "Your session has expired, please sign in again.");
                }
                else {
                    this.bannerService.warn("Failed to refresh session", "An unknown error occurred (but you are still signed in): " + (apiError === undefined ? error.message : apiError.message));
                }
            },
            next: response => {
                this.tokenStorage.SetStoredGameToken(response.tokenData);
                this.tokenStorage.SetStoredRefreshToken(response.refreshTokenData);
                this.GetOwnUser();
            },
        });
    }
    
    public LogIn(emailAddress: string, passwordSha512: string, redirectAfterSuccess: boolean = false) {
        const body: AuthRequest = {
            emailAddress,
            passwordSha512,
        }
        
        this.http.post<AuthResponse>("/login", body).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.error("Failed to sign in", apiError == null ? error.message : apiError.message);
            },
            next: response => {
                if (response === undefined) {
                    console.warn("response was null?", response)
                    return;
                }
                    
                this.HandleAuthResponse(response);
                
                let greeted: boolean = false;
                this.user.subscribe((user) => {
                    if (user && !greeted) {
                        this.bannerService.success(`Hi, ${user.username}!`, "You have been successfully signed in. Have fun!");
                        if (redirectAfterSuccess) this.router.navigate(['/user/', user.username]);

                        greeted = true;
                    }
                });
            },
        });
    }

    public LogOut(redirectAfterResponse: boolean = false) {
        this.http.put<RefreshApiResponse<undefined>>("/logout", null).subscribe({
            error: error => {
                this.ResetStoredInformation();

                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to properly sign out", apiError == null ? error.message : apiError.message);

                if (redirectAfterResponse) this.router.navigate(['/']);
            },
            next: response => {
                this.ResetStoredInformation();

                this.bannerService.success("Until next time!", "You have been successfully signed out.");

                if (redirectAfterResponse) this.router.navigate(['/']);
            },
        })
    }

    private ResetStoredInformation() {
        this.tokenStorage.ClearStoredGameToken();
        this.tokenStorage.ClearStoredRefreshToken();
        this.tokenStorage.ClearStoredUser();
        this.user.next(undefined);
    }

    public UpdateProfile(data: ProfileUpdateRequest): void {
        this.http.patch<ExtendedUser>("/users/me", data).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to update your profile", apiError == null ? error.message : apiError.message);
            },
            next: response => {
                this.bannerService.success("User updated!", "Your profile data was successfully updated.");

                // Update local user data
                this.user.next(response);
                this.tokenStorage.SetStoredUser(response);
            }
        })
    }

    public UpdateGameAuthSettings(data: GameAuthenticationUpdateRequest): void {
        this.http.patch<ExtendedUser>("/users/me", data).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to update your game auth settings", apiError == null ? error.message : apiError.message);
            },
            next: response => {
                this.bannerService.success("Authentication Settings updated!", "Your game authentication settings were successfully updated! Happy playing!");

                // Update local user data
                this.user.next(response);
                this.tokenStorage.SetStoredUser(response);
            }
        })
    }

    public UpdateEmailAddress(newEmailAddress: string): void {
        this.http.patch<ExtendedUser>("/users/me", {emailAddress: newEmailAddress}).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to update your account", apiError == null ? error.message : apiError.message);
            },
            next: response => {
                const message: string = response.emailAddressVerified
                    ? "Your email address was successfully updated, and you don't need to verify it, as it seems to already be verified!"
                    : "Your email address was successfully updated, but now you need to verify it, otherwise you may not upload any UGC! Check your inbox, otherwise use the Resend button below!";

                this.bannerService.success("Email address updated!", message);

                // Update local user data
                this.user.next(response);
                this.tokenStorage.SetStoredUser(response);
            }
        })
    }

    public RequestEmailAddressVerificationEmail(): void {
        this.http.post<Response>("/verify/resend", null).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to request a new verification email", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                let successShown: boolean = false
                this.user.subscribe((user) => {
                    if (user && !successShown) {
                        this.bannerService.success("Email address verification email was requested!", "An email was sent to '" + user.emailAddress + "'! "
                            + "Check your inbox, or your spam folder. If you still don't see an email, ensure you typed your address correctly, otherwise ask an admin for help!");

                        successShown = true;
                    }
                });
            }
        })
    }

    public RequestAuthedPasswordResetEmail(): void {
        this.http.post<Response>("/sendPasswordResetEmail", null).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to request a password reset email", apiError == null ? error.message : apiError.message);
            },
            next: _ => {
                let successShown: boolean = false
                this.user.subscribe((user) => {
                    if (user && !successShown) {
                        this.bannerService.success("Password reset email was requested!", "An email was sent to '" + user.emailAddress + "'! "
                            + "Check your inbox, or your spam folder. If you still don't see an email, ask an admin for help!");

                        successShown = true;
                    }
                });
                
            }
        })
    }

    public UpdateUserAvatar(hash: string): void {
        this.http.patch<ExtendedUser>("/users/me", {iconHash: hash}).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.warn("Failed to update your avatar", apiError == null ? error.message : apiError.message);
            },
            next: response => {
                this.bannerService.success("User updated!", "Your avatar was successfully updated.");

                // Update local user data
                this.user.next(response);
                this.tokenStorage.SetStoredUser(response);
            }
        })
    }

    public DeleteAccount(passwordSha512: string): void {
        this.http.delete<ExtendedUser>("/users/me").subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.bannerService.error("Account deletion failed", apiError == null ? error.message : apiError.message);
            },
            next: response => {
                this.bannerService.success("User updated!", "Your account has been successfully deleted. Goodbye. Keep in mind you won't be able to reclaim this name anymore!");

                // Update local user data
                this.user.next(undefined);
                this.ResetStoredInformation();
            }
        })
    }
}