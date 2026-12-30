import { ContentVisibility } from "../content-visibility";

export interface GameAuthenticationUpdateRequest {
    allowIpAuthentication: boolean | undefined;
    psnAuthenticationAllowed: boolean | undefined;
    rpcnAuthenticationAllowed: boolean | undefined;
}