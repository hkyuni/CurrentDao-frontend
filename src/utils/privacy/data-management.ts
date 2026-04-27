import { PrivacySettings, DataRetentionPolicy, CookieCategory } from '../../types/privacy';

export class DataManagementService {
  private static readonly PRIVACY_SETTINGS_KEY = 'privacy-settings';
  private static readonly DATA_RETENTION_KEY = 'data-retention';
  private static readonly COOKIE_PREFERENCES_KEY = 'cookie-preferences';

  static async getPrivacySettings(): Promise<PrivacySettings | null> {
    try {
      const stored = localStorage.getItem(this.PRIVACY_SETTINGS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return this.getDefaultPrivacySettings();
    } catch (error) {
      console.error('Failed to get privacy settings:', error);
      return null;
    }
  }

  static async updatePrivacySettings(settings: PrivacySettings): Promise<void> {
    try {
      localStorage.setItem(this.PRIVACY_SETTINGS_KEY, JSON.stringify(settings));
      
      await this.applyDataRetentionPolicies(settings);
      await this.updateCookiePreferences(settings.cookies);
    } catch (error) {
      throw new Error(`Failed to update privacy settings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async getDataRetentionSettings(): Promise<DataRetentionPolicy[]> {
    try {
      const stored = localStorage.getItem(this.DATA_RETENTION_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return this.getDefaultDataRetentionPolicies();
    } catch (error) {
      console.error('Failed to get data retention settings:', error);
      return this.getDefaultDataRetentionPolicies();
    }
  }

  static async updateDataRetentionPolicy(policy: DataRetentionPolicy): Promise<void> {
    try {
      const policies = await this.getDataRetentionSettings();
      const existingIndex = policies.findIndex(p => p.dataType === policy.dataType);
      
      if (existingIndex >= 0) {
        policies[existingIndex] = policy;
      } else {
        policies.push(policy);
      }
      
      localStorage.setItem(this.DATA_RETENTION_KEY, JSON.stringify(policies));
    } catch (error) {
      throw new Error(`Failed to update data retention policy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async applyDataRetentionPolicies(settings: PrivacySettings): Promise<void> {
    try {
      const policies = await this.getDataRetentionSettings();
      const now = new Date();
      
      for (const policy of policies) {
        if (policy.autoDelete) {
          await this.deleteExpiredData(policy.dataType, policy.retentionDays, now);
        }
      }
    } catch (error) {
      console.error('Failed to apply data retention policies:', error);
    }
  }

  static async deleteExpiredData(dataType: string, retentionDays: number, currentDate: Date): Promise<void> {
    try {
      const cutoffDate = new Date(currentDate.getTime() - (retentionDays * 24 * 60 * 60 * 1000));
      const dataKeys = this.getDataKeysByType(dataType);
      
      for (const key of dataKeys) {
        const data = localStorage.getItem(key);
        if (data) {
          const parsedData = JSON.parse(data);
          const dataDate = new Date(parsedData.timestamp || parsedData.date);
          
          if (dataDate < cutoffDate) {
            localStorage.removeItem(key);
          }
        }
      }
    } catch (error) {
      console.error(`Failed to delete expired ${dataType} data:`, error);
    }
  }

  static async updateCookiePreferences(cookies: PrivacySettings['cookies']): Promise<void> {
    try {
      localStorage.setItem(this.COOKIE_PREFERENCES_KEY, JSON.stringify(cookies));
      
      if (!cookies.analytics) {
        this.disableAnalyticsCookies();
      }
      
      if (!cookies.marketing) {
        this.disableMarketingCookies();
      }
      
      if (!cookies.functional) {
        this.disableFunctionalCookies();
      }
    } catch (error) {
      console.error('Failed to update cookie preferences:', error);
    }
  }

  static getCookieCategories(): CookieCategory[] {
    return [
      {
        name: 'essential',
        description: 'Cookies required for the website to function properly',
        required: true,
        cookies: ['session', 'authentication', 'csrf_token'],
      },
      {
        name: 'functional',
        description: 'Cookies that enable enhanced functionality and personalization',
        required: false,
        cookies: ['preferences', 'language', 'theme'],
      },
      {
        name: 'analytics',
        description: 'Cookies that help us understand how the website is used',
        required: false,
        cookies: ['google_analytics', 'user_behavior', 'page_views'],
      },
      {
        name: 'marketing',
        description: 'Cookies used for advertising and marketing purposes',
        required: false,
        cookies: ['advertising', 'tracking', 'retargeting'],
      },
    ];
  }

  static async exportUserData(userId: string): Promise<any> {
    try {
      const userData = {
        profile: await this.getUserProfileData(userId),
        preferences: await this.getUserPreferences(userId),
        activity: await this.getUserActivityData(userId),
        transactions: await this.getUserTransactionData(userId),
        exportDate: new Date().toISOString(),
      };
      
      return userData;
    } catch (error) {
      throw new Error(`Failed to export user data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async deleteAllUserData(userId: string): Promise<void> {
    try {
      const dataKeys = Object.keys(localStorage).filter(key => 
        key.includes(userId) || key.startsWith('user_') || key.startsWith('profile_')
      );
      
      for (const key of dataKeys) {
        localStorage.removeItem(key);
      }
      
      sessionStorage.clear();
      
      const deletionRecord = {
        userId,
        deletionDate: new Date().toISOString(),
        dataTypes: ['profile', 'preferences', 'activity', 'transactions'],
        status: 'completed',
      };
      
      localStorage.setItem(`deletion_record_${userId}`, JSON.stringify(deletionRecord));
    } catch (error) {
      throw new Error(`Failed to delete user data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async anonymizeUserData(userId: string): Promise<void> {
    try {
      const profileKey = `profile_${userId}`;
      const profileData = localStorage.getItem(profileKey);
      
      if (profileData) {
        const profile = JSON.parse(profileData);
        const anonymizedProfile = {
          ...profile,
          name: 'Anonymous User',
          email: 'anonymous@example.com',
          phone: null,
          address: null,
          anonymized: true,
          anonymizationDate: new Date().toISOString(),
        };
        
        localStorage.setItem(profileKey, JSON.stringify(anonymizedProfile));
      }
    } catch (error) {
      throw new Error(`Failed to anonymize user data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static getDefaultPrivacySettings(): PrivacySettings {
    return {
      dataCollection: true,
      analytics: false,
      marketing: false,
      thirdPartySharing: false,
      cookies: {
        essential: true,
        functional: false,
        analytics: false,
        marketing: false,
      },
      dataRetention: {
        profileData: 365,
        transactionData: 2555,
        analyticsData: 180,
      },
      encryptionEnabled: true,
      rightToBeForgotten: false,
    };
  }

  private static getDefaultDataRetentionPolicies(): DataRetentionPolicy[] {
    return [
      {
        dataType: 'profileData',
        retentionDays: 365,
        autoDelete: true,
        userConfigurable: true,
      },
      {
        dataType: 'transactionData',
        retentionDays: 2555,
        autoDelete: true,
        userConfigurable: true,
      },
      {
        dataType: 'analyticsData',
        retentionDays: 180,
        autoDelete: true,
        userConfigurable: true,
      },
      {
        dataType: 'sessionData',
        retentionDays: 1,
        autoDelete: true,
        userConfigurable: false,
      },
    ];
  }

  private static getDataKeysByType(dataType: string): string[] {
    const keyPatterns: Record<string, string[]> = {
      profileData: ['profile_', 'user_profile', 'personal_data'],
      transactionData: ['transaction_', 'trade_', 'energy_trade'],
      analyticsData: ['analytics_', 'usage_', 'behavior_'],
      sessionData: ['session_', 'temp_', 'cache_'],
    };
    
    const patterns = keyPatterns[dataType] || [];
    return Object.keys(localStorage).filter(key => 
      patterns.some(pattern => key.includes(pattern))
    );
  }

  private static disableAnalyticsCookies(): void {
    document.cookie = 'google_analytics=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'user_behavior=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }

  private static disableMarketingCookies(): void {
    document.cookie = 'advertising=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'tracking=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }

  private static disableFunctionalCookies(): void {
    document.cookie = 'preferences=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'theme=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }

  private static async getUserProfileData(userId: string): Promise<any> {
    const profileKey = `profile_${userId}`;
    const profileData = localStorage.getItem(profileKey);
    return profileData ? JSON.parse(profileData) : null;
  }

  private static async getUserPreferences(userId: string): Promise<any> {
    const prefsKey = `preferences_${userId}`;
    const prefsData = localStorage.getItem(prefsKey);
    return prefsData ? JSON.parse(prefsData) : null;
  }

  private static async getUserActivityData(userId: string): Promise<any> {
    const activityKey = `activity_${userId}`;
    const activityData = localStorage.getItem(activityKey);
    return activityData ? JSON.parse(activityData) : null;
  }

  private static async getUserTransactionData(userId: string): Promise<any> {
    const transactionKey = `transactions_${userId}`;
    const transactionData = localStorage.getItem(transactionKey);
    return transactionData ? JSON.parse(transactionData) : null;
  }
}

export const {
  getPrivacySettings,
  updatePrivacySettings,
  getDataRetentionSettings,
  updateDataRetentionPolicy,
  applyDataRetentionPolicies,
  deleteExpiredData,
  updateCookiePreferences,
  getCookieCategories,
  exportUserData,
  deleteAllUserData,
  anonymizeUserData,
} = DataManagementService;
