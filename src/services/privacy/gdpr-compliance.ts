import { PrivacySettings, ConsentData, ConsentRecord } from '../../types/privacy';

class GDPRComplianceService {
  private static readonly CONSENT_VALIDITY_DAYS = 365;
  private static readonly MINIMUM_AGE = 16;
  private static readonly REQUIRED_CONSENTS = [
    'data_processing',
    'cookies',
    'marketing',
    'analytics'
  ];

  static validateGDPRCompliance(settings: PrivacySettings): boolean {
    try {
      if (!settings.cookies.essential) {
        return false;
      }

      if (settings.thirdPartySharing && !settings.dataCollection) {
        return false;
      }

      if (settings.dataRetention.profileData < 30 || settings.dataRetention.profileData > 2555) {
        return false;
      }

      if (settings.dataRetention.transactionData < 365 || settings.dataRetention.transactionData > 2555) {
        return false;
      }

      if (settings.dataRetention.analyticsData < 30 || settings.dataRetention.analyticsData > 730) {
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  static async updateConsentRecord(
    consentData: ConsentData, 
    newConsent: ConsentRecord
  ): Promise<ConsentData> {
    try {
      const existingConsentIndex = consentData.consents.findIndex(
        consent => consent.type === newConsent.type
      );

      const updatedConsents = [...consentData.consents];
      
      if (existingConsentIndex >= 0) {
        updatedConsents[existingConsentIndex] = newConsent;
      } else {
        updatedConsents.push(newConsent);
      }

      const updatedConsentData: ConsentData = {
        ...consentData,
        consents: updatedConsents,
        lastUpdated: new Date(),
      };

      await this.logConsentUpdate(newConsent);
      
      return updatedConsentData;
    } catch (error) {
      throw new Error(`Failed to update consent record: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static checkConsentValidity(consentData: ConsentData, consentType: string): boolean {
    try {
      const consent = consentData.consents.find(c => c.type === consentType);
      
      if (!consent) {
        return false;
      }

      if (!consent.granted) {
        return false;
      }

      const now = new Date();
      const consentDate = new Date(consent.timestamp);
      const daysSinceConsent = Math.floor((now.getTime() - consentDate.getTime()) / (1000 * 60 * 60 * 24));

      return daysSinceConsent <= this.CONSENT_VALIDITY_DAYS;
    } catch (error) {
      return false;
    }
  }

  static async validateUserAge(birthDate: Date): Promise<boolean> {
    try {
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1 >= this.MINIMUM_AGE;
      }
      
      return age >= this.MINIMUM_AGE;
    } catch (error) {
      return false;
    }
  }

  static generateConsentReport(consentData: ConsentData): string {
    try {
      const report = {
        summary: {
          totalConsents: consentData.consents.length,
          grantedConsents: consentData.consents.filter(c => c.granted).length,
          lastUpdated: consentData.lastUpdated,
          version: consentData.version,
        },
        consents: consentData.consents.map(consent => ({
          type: consent.type,
          granted: consent.granted,
          timestamp: consent.timestamp,
          isValid: this.checkConsentValidity(consentData, consent.type),
        })),
        compliance: {
          isValid: this.validateConsentData(consentData),
          requiredConsents: this.REQUIRED_CONSENTS.map(type => ({
            type,
            granted: consentData.consents.some(c => c.type === type && c.granted),
            valid: this.checkConsentValidity(consentData, type),
          })),
        },
      };

      return JSON.stringify(report, null, 2);
    } catch (error) {
      throw new Error(`Failed to generate consent report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static validateConsentData(consentData: ConsentData): boolean {
    try {
      if (!consentData.consents || consentData.consents.length === 0) {
        return false;
      }

      const hasRequiredConsents = this.REQUIRED_CONSENTS.every(requiredType =>
        consentData.consents.some(consent => consent.type === requiredType)
      );

      if (!hasRequiredConsents) {
        return false;
      }

      const hasValidTimestamp = consentData.consents.every(consent => {
        const timestamp = new Date(consent.timestamp);
        return timestamp instanceof Date && !isNaN(timestamp.getTime());
      });

      return hasValidTimestamp;
    } catch (error) {
      return false;
    }
  }

  static async logConsentUpdate(consent: ConsentRecord): Promise<void> {
    try {
      const logEntry = {
        timestamp: new Date().toISOString(),
        event: 'consent_update',
        consentType: consent.type,
        granted: consent.granted,
        ipAddress: consent.ipAddress,
        userAgent: consent.userAgent,
      };

      const existingLogs = JSON.parse(localStorage.getItem('consent-logs') || '[]');
      existingLogs.push(logEntry);
      
      localStorage.setItem('consent-logs', JSON.stringify(existingLogs));
    } catch (error) {
      console.error('Failed to log consent update:', error);
    }
  }

  static async generateDataProcessingRecord(userId: string): Promise<string> {
    try {
      const record = {
        userId,
        recordId: `dpr_${Date.now()}_${userId}`,
        timestamp: new Date().toISOString(),
        dataCategories: [
          'personal_identification',
          'contact_information',
          'transaction_data',
          'usage_analytics',
          'preferences',
        ],
        processingPurposes: [
          'service_provision',
          'user_authentication',
          'transaction_processing',
          'analytics_improvement',
          'customer_support',
        ],
        dataRecipients: [
          'currentdao_platform',
          'payment_processors',
          'analytics_providers',
        ],
        retentionPeriod: 'as_specified_by_user_settings',
        dataSubjectRights: [
          'right_to_access',
          'right_to_rectification',
          'right_to_erasure',
          'right_to_portability',
          'right_to_object',
        ],
        internationalTransfers: false,
        securityMeasures: [
          'encryption_at_rest',
          'encryption_in_transit',
          'access_controls',
          'audit_logging',
        ],
      };

      return JSON.stringify(record, null, 2);
    } catch (error) {
      throw new Error(`Failed to generate data processing record: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async checkDataBreachReadiness(): Promise<{
    isReady: boolean;
    missingItems: string[];
  }> {
    try {
      const requiredItems = [
        'breach_detection_system',
        'notification_procedures',
        'data_protection_officer',
        'incident_response_plan',
        'communication_templates',
      ];

      const missingItems: string[] = [];
      
      requiredItems.forEach(item => {
        const isImplemented = localStorage.getItem(`breach_${item}`) === 'true';
        if (!isImplemented) {
          missingItems.push(item);
        }
      });

      return {
        isReady: missingItems.length === 0,
        missingItems,
      };
    } catch (error) {
      return {
        isReady: false,
        missingItems: ['error_checking_readiness'],
      };
    }
  }

  static async generatePrivacyImpactAssessment(): Promise<string> {
    try {
      const assessment = {
        assessmentId: `pia_${Date.now()}`,
        timestamp: new Date().toISOString(),
        processingDescription: 'User data processing for energy marketplace platform',
        necessityAssessment: {
          isNecessary: true,
          justification: 'Required for platform functionality and legal compliance',
        },
        proportionalityAssessment: {
          isProportionate: true,
          justification: 'Data collection is limited to what is essential for services',
        },
        riskAssessment: {
          privacyRisks: [
            'unauthorized_access_to_personal_data',
            'data_breach_exposure',
            'insufficient_consent_management',
          ],
          mitigationMeasures: [
            'end-to-end_encryption',
            'regular_security_audits',
            'gdpr_compliant_consent_system',
          ],
          residualRisk: 'low',
        },
        recommendations: [
          'implement_regular_privacy_audits',
          'enhance_user_control_over_data',
          'maintain_detailed_processing_records',
        ],
      };

      return JSON.stringify(assessment, null, 2);
    } catch (error) {
      throw new Error(`Failed to generate privacy impact assessment: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const {
  validateGDPRCompliance,
  updateConsentRecord,
  checkConsentValidity,
  validateUserAge,
  generateConsentReport,
  validateConsentData,
  logConsentUpdate,
  generateDataProcessingRecord,
  checkDataBreachReadiness,
  generatePrivacyImpactAssessment,
} = GDPRComplianceService;
