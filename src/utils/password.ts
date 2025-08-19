import bcrypt from 'bcryptjs';

export class PasswordHelper {
  private static readonly DEFAULT_SALT_ROUNDS = 12;
  private static readonly MIN_PASSWORD_LENGTH = 8;
  private static readonly PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

  /**
   * Hash a password
   */
  static async hash(password: string, saltRounds?: number): Promise<string> {
    const rounds = saltRounds || parseInt(process.env.BCRYPT_ROUNDS || '12');
    return bcrypt.hash(password, rounds);
  }

  /**
   * Compare a password with a hash
   */
  static async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate a random password
   */
  static generatePassword(length: number = 12): string {
    const charset = {
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      numbers: '0123456789',
      symbols: '@$!%*?&',
    };

    let password = '';
    
    // Ensure at least one character from each category
    password += charset.lowercase.charAt(Math.floor(Math.random() * charset.lowercase.length));
    password += charset.uppercase.charAt(Math.floor(Math.random() * charset.uppercase.length));
    password += charset.numbers.charAt(Math.floor(Math.random() * charset.numbers.length));
    password += charset.symbols.charAt(Math.floor(Math.random() * charset.symbols.length));

    // Fill the rest with random characters
    const allChars = charset.lowercase + charset.uppercase + charset.numbers + charset.symbols;
    for (let i = password.length; i < length; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }

    // Shuffle the password
    return this.shuffleString(password);
  }

  /**
   * Generate a simple random password (no special characters)
   */
  static generateSimplePassword(length: number = 8): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    return password;
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): {
    isValid: boolean;
    errors: string[];
    score: number;
  } {
    const errors: string[] = [];
    let score = 0;

    // Check minimum length
    if (password.length < this.MIN_PASSWORD_LENGTH) {
      errors.push(`Password must be at least ${this.MIN_PASSWORD_LENGTH} characters long`);
    } else {
      score += 1;
    }

    // Check for lowercase letters
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else {
      score += 1;
    }

    // Check for uppercase letters
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else {
      score += 1;
    }

    // Check for numbers
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else {
      score += 1;
    }

    // Check for special characters
    if (!/[@$!%*?&]/.test(password)) {
      errors.push('Password must contain at least one special character (@$!%*?&)');
    } else {
      score += 1;
    }

    // Check for common patterns
    if (this.hasCommonPatterns(password)) {
      errors.push('Password contains common patterns that are not allowed');
      score -= 1;
    }

    // Check for repeated characters
    if (this.hasRepeatedCharacters(password)) {
      errors.push('Password contains too many repeated characters');
      score -= 1;
    }

    // Check for sequential characters
    if (this.hasSequentialCharacters(password)) {
      errors.push('Password contains sequential characters');
      score -= 1;
    }

    const isValid = errors.length === 0 && score >= 4;

    return {
      isValid,
      errors,
      score: Math.max(0, Math.min(5, score)),
    };
  }

  /**
   * Get password strength level
   */
  static getPasswordStrength(password: string): 'weak' | 'medium' | 'strong' | 'very-strong' {
    const validation = this.validatePassword(password);
    
    if (validation.score <= 2) return 'weak';
    if (validation.score === 3) return 'medium';
    if (validation.score === 4) return 'strong';
    return 'very-strong';
  }

  /**
   * Check if password meets basic requirements
   */
  static meetsBasicRequirements(password: string): boolean {
    return password.length >= this.MIN_PASSWORD_LENGTH && this.PASSWORD_REGEX.test(password);
  }

  /**
   * Get password requirements description
   */
  static getRequirements(): string[] {
    return [
      `At least ${this.MIN_PASSWORD_LENGTH} characters long`,
      'At least one lowercase letter (a-z)',
      'At least one uppercase letter (A-Z)',
      'At least one number (0-9)',
      'At least one special character (@$!%*?&)',
    ];
  }

  /**
   * Check if password is in common passwords list
   */
  static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey',
      '1234567890', 'password1', '12345678', 'qwerty123',
      'admin123', 'user', 'login', 'pass123', '123123',
      'welcome123', 'password123', '123456789', 'qwerty',
      'abc123', 'password123', 'admin', 'letmein', 'welcome',
    ];

    return commonPasswords.includes(password.toLowerCase());
  }

  /**
   * Generate a temporary password for password reset
   */
  static generateTemporaryPassword(): string {
    return this.generatePassword(10);
  }

  /**
   * Generate a PIN code
   */
  static generatePIN(length: number = 6): string {
    const numbers = '0123456789';
    let pin = '';
    
    for (let i = 0; i < length; i++) {
      pin += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    
    return pin;
  }

  /**
   * Check if password has been compromised (basic check)
   */
  static async isCompromised(password: string): Promise<boolean> {
    // This is a basic implementation
    // In production, you might want to use a service like HaveIBeenPwned
    return this.isCommonPassword(password);
  }

  /**
   * Shuffle a string
   */
  private static shuffleString(str: string): string {
    const array = str.split('');
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array.join('');
  }

  /**
   * Check for common patterns in password
   */
  private static hasCommonPatterns(password: string): boolean {
    const patterns = [
      '123', 'abc', 'qwe', 'asd', 'zxc', 'password', 'admin',
      'user', 'test', 'demo', 'guest', 'welcome', 'login',
    ];

    const lowerPassword = password.toLowerCase();
    return patterns.some(pattern => lowerPassword.includes(pattern));
  }

  /**
   * Check for repeated characters
   */
  private static hasRepeatedCharacters(password: string): boolean {
    for (let i = 0; i < password.length - 2; i++) {
      if (password[i] === password[i + 1] && password[i] === password[i + 2]) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check for sequential characters
   */
  private static hasSequentialCharacters(password: string): boolean {
    for (let i = 0; i < password.length - 2; i++) {
      const char1 = password.charCodeAt(i);
      const char2 = password.charCodeAt(i + 1);
      const char3 = password.charCodeAt(i + 2);
      
      if (char2 === char1 + 1 && char3 === char2 + 1) {
        return true;
      }
    }
    return false;
  }
}

