export interface PrivacySettings {
  dataCollection: boolean;
  analytics: boolean;
  marketing: boolean;
  thirdPartySharing: boolean;
  cookies: {
    essential: boolean;
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
  };
  dataRetention: {
    profileData: number;
    transactionData: number;
    analyticsData: number;
  };
  encryptionEnabled: boolean;
  rightToBeForgotten: boolean;
}

export interface ConsentRecord {
  type: string;
  granted: boolean;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  version?: string;
}

export interface ConsentData {
  consents: ConsentRecord[];
  lastUpdated: Date;
  version: string;
  ipAddress: string;
  userAgent: string;
}

export interface DataExportRequest {
  userId: string;
  format: 'json' | 'csv' | 'pdf';
  includeProfile: boolean;
  includeTransactions: boolean;
  includeAnalytics: boolean;
  timestamp: Date;
}

export interface DataRetentionPolicy {
  dataType: string;
  retentionDays: number;
  autoDelete: boolean;
  userConfigurable: boolean;
}

export interface CookieCategory {
  name: string;
  description: string;
  required: boolean;
  cookies: string[];
}

export interface EncryptionKey {
  algorithm: string;
  key: string;
  iv: string;
  timestamp: Date;
}
