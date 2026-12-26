import { ContentVisibility } from "../content-visibility";

export interface AuthenticationUpdateRequest {
    emailAddress: string | undefined;

    allowIpAuthentication: boolean | undefined;
    psnAuthenticationAllowed: boolean | undefined;
    rpcnAuthenticationAllowed: boolean | undefined;
}