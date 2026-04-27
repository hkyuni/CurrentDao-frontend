import { EncryptionKey } from '../../types/privacy';

class EncryptionService {
  private static readonly ALGORITHM = 'AES-GCM';
  private static readonly KEY_LENGTH = 256;
  private static readonly IV_LENGTH = 12;

  static async generateKey(): Promise<CryptoKey> {
    return await window.crypto.subtle.generateKey(
      {
        name: this.ALGORITHM,
        length: this.KEY_LENGTH,
      },
      true,
      ['encrypt', 'decrypt']
    );
  }

  static async generateIV(): Promise<Uint8Array> {
    return window.crypto.getRandomValues(new Uint8Array(this.IV_LENGTH));
  }

  static async deriveKey(password: string, salt: ArrayBuffer): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    return await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      {
        name: this.ALGORITHM,
        length: this.KEY_LENGTH,
      },
      true,
      ['encrypt', 'decrypt']
    );
  }

  static async encryptSensitiveData(data: any): Promise<string> {
    try {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(JSON.stringify(data));
      
      const key = await this.generateKey();
      const iv = await this.generateIV();
      
      const encryptedBuffer = await window.crypto.subtle.encrypt(
        {
          name: this.ALGORITHM,
          iv,
        },
        key,
        dataBuffer
      );

      const exportedKey = await window.crypto.subtle.exportKey('raw', key);
      
      const encryptionData: EncryptionKey = {
        algorithm: this.ALGORITHM,
        key: this.arrayBufferToBase64(exportedKey),
        iv: this.arrayBufferToBase64(iv.buffer),
        timestamp: new Date(),
      };

      const encryptedData = this.arrayBufferToBase64(encryptedBuffer);
      
      return JSON.stringify({
        encryptedData,
        encryptionData,
      });
    } catch (error) {
      throw new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async decryptSensitiveData(encryptedPackage: string): Promise<any> {
    try {
      const { encryptedData, encryptionData } = JSON.parse(encryptedPackage);
      
      const keyBuffer = this.base64ToArrayBuffer(encryptionData.key);
      const iv = this.base64ToArrayBuffer(encryptionData.iv);
      const dataBuffer = this.base64ToArrayBuffer(encryptedData);

      const cryptoKey = await window.crypto.subtle.importKey(
        'raw',
        keyBuffer,
        {
          name: this.ALGORITHM,
        },
        true,
        ['decrypt']
      );

      const decryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: this.ALGORITHM,
          iv,
        },
        cryptoKey,
        dataBuffer
      );

      const decoder = new TextDecoder();
      const decryptedData = decoder.decode(decryptedBuffer);
      
      return JSON.parse(decryptedData);
    } catch (error) {
      throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async hashData(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', dataBuffer);
    return this.arrayBufferToBase64(hashBuffer);
  }

  static async generateSecureToken(): Promise<string> {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return this.arrayBufferToBase64(array);
  }

  static async verifyDataIntegrity(data: string, signature: string): Promise<boolean> {
    try {
      const computedHash = await this.hashData(data);
      return computedHash === signature;
    } catch (error) {
      return false;
    }
  }

  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  static async encryptWithPassword(data: any, password: string): Promise<string> {
    try {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(JSON.stringify(data));
      
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const key = await this.deriveKey(password, salt.buffer);
      const iv = await this.generateIV();
      
      const encryptedBuffer = await window.crypto.subtle.encrypt(
        {
          name: this.ALGORITHM,
          iv,
        },
        key,
        dataBuffer
      );

      const saltBase64 = this.arrayBufferToBase64(salt);
      const ivBase64 = this.arrayBufferToBase64(iv);
      const encryptedData = this.arrayBufferToBase64(encryptedBuffer);
      
      return JSON.stringify({
        encryptedData,
        salt: saltBase64,
        iv: ivBase64,
        algorithm: this.ALGORITHM,
      });
    } catch (error) {
      throw new Error(`Password encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async decryptWithPassword(encryptedPackage: string, password: string): Promise<any> {
    try {
      const { encryptedData, salt, iv } = JSON.parse(encryptedPackage);
      
      const saltBuffer = this.base64ToArrayBuffer(salt);
      const ivBuffer = this.base64ToArrayBuffer(iv);
      const dataBuffer = this.base64ToArrayBuffer(encryptedData);

      const key = await this.deriveKey(password, saltBuffer);

      const encryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: this.ALGORITHM,
          iv: ivBuffer,
        },
        key,
        dataBuffer
      );

      const decoder = new TextDecoder();
      const decryptedData = decoder.decode(decryptedBuffer);
      
      return JSON.parse(decryptedData);
    } catch (error) {
      throw new Error(`Password decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async generateDataExport(request: any): Promise<string> {
    try {
      const userData = {
        profile: request.includeProfile ? await this.getUserProfile(request.userId) : null,
        transactions: request.includeTransactions ? await this.getUserTransactions(request.userId) : null,
        analytics: request.includeAnalytics ? await this.getUserAnalytics(request.userId) : null,
        exportDate: new Date().toISOString(),
        format: request.format,
      };

      switch (request.format) {
        case 'json':
          return JSON.stringify(userData, null, 2);
        case 'csv':
          return this.convertToCSV(userData);
        case 'pdf':
          return this.convertToPDF(userData);
        default:
          throw new Error(`Unsupported export format: ${request.format}`);
      }
    } catch (error) {
      throw new Error(`Data export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async deleteUserData(userId: string): Promise<void> {
    try {
      const deletionLog = {
        userId,
        deletionDate: new Date().toISOString(),
        dataTypes: ['profile', 'transactions', 'analytics', 'preferences'],
        status: 'initiated',
      };

      localStorage.setItem(`deletion-${userId}`, JSON.stringify(deletionLog));
      
      setTimeout(() => {
        localStorage.removeItem(`deletion-${userId}`);
      }, 30 * 24 * 60 * 60 * 1000);
    } catch (error) {
      throw new Error(`User data deletion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async getUserProfile(userId: string): Promise<any> {
    return {
      id: userId,
      name: 'User Name',
      email: 'user@example.com',
      preferences: {},
      createdAt: new Date().toISOString(),
    };
  }

  private static async getUserTransactions(userId: string): Promise<any[]> {
    return [
      {
        id: 'tx1',
        userId,
        amount: 100,
        type: 'energy',
        date: new Date().toISOString(),
      },
    ];
  }

  private static async getUserAnalytics(userId: string): Promise<any> {
    return {
      userId,
      totalTransactions: 10,
      lastActive: new Date().toISOString(),
      preferences: {},
    };
  }

  private static convertToCSV(data: any): string {
    const headers = ['Type', 'Data'];
    const rows = [
      ['Profile', JSON.stringify(data.profile)],
      ['Transactions', JSON.stringify(data.transactions)],
      ['Analytics', JSON.stringify(data.analytics)],
    ];
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  private static convertToPDF(data: any): string {
    return `PDF Export\n\n${JSON.stringify(data, null, 2)}`;
  }
}

export const {
  encryptSensitiveData,
  decryptSensitiveData,
  hashData,
  generateSecureToken,
  verifyDataIntegrity,
  encryptWithPassword,
  decryptWithPassword,
  generateDataExport,
  deleteUserData,
} = EncryptionService;
