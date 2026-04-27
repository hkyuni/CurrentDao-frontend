import { useState, useEffect, useCallback } from 'react';
import { PrivacySettings, ConsentData, DataExportRequest } from '../types/privacy';
import { 
  encryptSensitiveData, 
  decryptSensitiveData,
  generateDataExport,
  deleteUserData 
} from '../services/privacy/encryption';
import { 
  validateGDPRCompliance,
  updateConsentRecord,
  checkConsentValidity 
} from '../services/privacy/gdpr-compliance';
import { 
  getPrivacySettings,
  updatePrivacySettings,
  getDataRetentionSettings 
} from '../utils/privacy/data-management';

interface UsePrivacyControlsReturn {
  settings: PrivacySettings;
  consentData: ConsentData;
  isLoading: boolean;
  error: string | null;
  updateSettings: (newSettings: Partial<PrivacySettings>) => Promise<void>;
  grantConsent: (consentType: string, granted: boolean) => Promise<void>;
  revokeConsent: (consentType: string) => Promise<void>;
  exportData: (format: 'json' | 'csv' | 'pdf') => Promise<void>;
  deleteAccount: () => Promise<void>;
  encryptData: (data: any) => Promise<string>;
  decryptData: (encryptedData: string) => Promise<any>;
  isConsentValid: (consentType: string) => boolean;
}

export const usePrivacyControls = (): UsePrivacyControlsReturn => {
  const [settings, setSettings] = useState<PrivacySettings>({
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
  });

  const [consentData, setConsentData] = useState<ConsentData>({
    consents: [],
    lastUpdated: new Date(),
    version: '1.0',
    ipAddress: '',
    userAgent: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPrivacySettings();
    loadConsentData();
  }, []);

  const loadPrivacySettings = async () => {
    try {
      setIsLoading(true);
      const savedSettings = await getPrivacySettings();
      if (savedSettings) {
        setSettings(savedSettings);
      }
    } catch (err) {
      setError('Failed to load privacy settings');
    } finally {
      setIsLoading(false);
    }
  };

  const loadConsentData = async () => {
    try {
      const savedConsent = localStorage.getItem('gdpr-consent');
      if (savedConsent) {
        const consent = JSON.parse(savedConsent);
        setConsentData(consent);
      }
    } catch (err) {
      setError('Failed to load consent data');
    }
  };

  const updateSettings = useCallback(async (newSettings: Partial<PrivacySettings>) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedSettings = { ...settings, ...newSettings };
      
      if (!validateGDPRCompliance(updatedSettings)) {
        throw new Error('Settings do not comply with GDPR requirements');
      }
      
      await updatePrivacySettings(updatedSettings);
      setSettings(updatedSettings);
      
      localStorage.setItem('privacy-settings', JSON.stringify(updatedSettings));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
    } finally {
      setIsLoading(false);
    }
  }, [settings]);

  const grantConsent = useCallback(async (consentType: string, granted: boolean) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const consentRecord = {
        type: consentType,
        granted,
        timestamp: new Date(),
        ipAddress: consentData.ipAddress,
        userAgent: consentData.userAgent,
      };
      
      const updatedConsent = await updateConsentRecord(consentData, consentRecord);
      setConsentData(updatedConsent);
      
      localStorage.setItem('gdpr-consent', JSON.stringify(updatedConsent));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grant consent');
    } finally {
      setIsLoading(false);
    }
  }, [consentData]);

  const revokeConsent = useCallback(async (consentType: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedConsent = consentData.consents.filter(
        consent => consent.type !== consentType
      );
      
      setConsentData({
        ...consentData,
        consents: updatedConsent,
        lastUpdated: new Date(),
      });
      
      localStorage.setItem('gdpr-consent', JSON.stringify(consentData));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke consent');
    } finally {
      setIsLoading(false);
    }
  }, [consentData]);

  const exportData = useCallback(async (format: 'json' | 'csv' | 'pdf') => {
    try {
      setIsLoading(true);
      setError(null);
      
      const exportRequest: DataExportRequest = {
        userId: 'current-user',
        format,
        includeProfile: true,
        includeTransactions: true,
        includeAnalytics: settings.analytics,
        timestamp: new Date(),
      };
      
      const exportedData = await generateDataExport(exportRequest);
      
      const blob = new Blob([exportedData], {
        type: format === 'json' ? 'application/json' : 
             format === 'csv' ? 'text/csv' : 'application/pdf'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `user-data-export.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export data');
    } finally {
      setIsLoading(false);
    }
  }, [settings.analytics]);

  const deleteAccount = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (!settings.rightToBeForgotten) {
        throw new Error('Right to be forgotten must be enabled before account deletion');
      }
      
      await deleteUserData('current-user');
      
      localStorage.clear();
      sessionStorage.clear();
      
      window.location.href = '/account-deleted';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete account');
    } finally {
      setIsLoading(false);
    }
  }, [settings.rightToBeForgotten]);

  const encryptData = useCallback(async (data: any): Promise<string> => {
    try {
      if (!settings.encryptionEnabled) {
        throw new Error('Encryption is not enabled');
      }
      
      return await encryptSensitiveData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to encrypt data');
      throw err;
    }
  }, [settings.encryptionEnabled]);

  const decryptData = useCallback(async (encryptedData: string): Promise<any> => {
    try {
      if (!settings.encryptionEnabled) {
        throw new Error('Encryption is not enabled');
      }
      
      return await decryptSensitiveData(encryptedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decrypt data');
      throw err;
    }
  }, [settings.encryptionEnabled]);

  const isConsentValid = useCallback((consentType: string): boolean => {
    return checkConsentValidity(consentData, consentType);
  }, [consentData]);

  return {
    settings,
    consentData,
    isLoading,
    error,
    updateSettings,
    grantConsent,
    revokeConsent,
    exportData,
    deleteAccount,
    encryptData,
    decryptData,
    isConsentValid,
  };
};
