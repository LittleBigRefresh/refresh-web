import {Announcement} from "./announcement";
import { AssetConfigFlags } from "./asset-config-flags";
import { ContactInfo } from "./contact-info";
import {Contest} from "./contests/contest";

export interface Instance {
    instanceName: string;
    instanceDescription: string;
    websiteLogoUrl: string;

    softwareName: string;
    softwareVersion: string;
    softwareType: string;
    softwareSourceUrl: string;
    softwareLicenseName: string;
    softwareLicenseUrl: string;

    registrationEnabled: boolean;
    blockedAssetFlags: AssetConfigFlags;
    blockedAssetFlagsForTrustedUsers: AssetConfigFlags;

    maintenanceModeEnabled: boolean;
    grafanaDashboardUrl: string | null;
    
    activeContest: Contest | null;
    contactInfo: ContactInfo;

    announcements: Announcement[];
}
