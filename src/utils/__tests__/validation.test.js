import {
  validateEmail,
  validateMobile,
  validateName,
  validateField,
  validateAllApplicants
} from '../validation';

describe('validateEmail', () => {
  test('should validate correct email addresses', () => {
    expect(validateEmail('test@example.com')).toBe(true);
    expect(validateEmail('user.name@domain.co.uk')).toBe(true);
    expect(validateEmail('user+tag@example.com')).toBe(true);
  });

  test('should reject invalid email addresses', () => {
    expect(validateEmail('invalid')).toBe(false);
    expect(validateEmail('invalid@')).toBe(false);
    expect(validateEmail('@example.com')).toBe(false);
    expect(validateEmail('test@')).toBe(false);
    expect(validateEmail('test..test@example.com')).toBe(false);
    expect(validateEmail('')).toBe(false);
    expect(validateEmail(null)).toBe(false);
    expect(validateEmail(undefined)).toBe(false);
  });

  test('should reject emails that are too long', () => {
    const longEmail = 'a'.repeat(250) + '@example.com';
    expect(validateEmail(longEmail)).toBe(false);
  });

  test('should handle email with long local part', () => {
    const longLocal = 'a'.repeat(65) + '@example.com';
    expect(validateEmail(longLocal)).toBe(false);
  });
});

describe('validateMobile', () => {
  test('should validate correct mobile numbers', () => {
    expect(validateMobile('1234567890')).toBe(true);
    expect(validateMobile('+1 234 567 8900')).toBe(true);
    expect(validateMobile('(123) 456-7890')).toBe(true);
    expect(validateMobile('123-456-7890')).toBe(true);
    expect(validateMobile('+44 20 7946 0958')).toBe(true);
  });

  test('should reject invalid mobile numbers', () => {
    expect(validateMobile('123')).toBe(false); // Too short
    expect(validateMobile('12345678901234567')).toBe(false); // Too long
    expect(validateMobile('abc1234567')).toBe(false); // Contains letters
    expect(validateMobile('')).toBe(false);
    expect(validateMobile(null)).toBe(false);
    expect(validateMobile(undefined)).toBe(false);
  });

  test('should validate minimum length (8 digits)', () => {
    expect(validateMobile('12345678')).toBe(true);
    expect(validateMobile('1234567')).toBe(false);
  });

  test('should validate maximum length (15 digits)', () => {
    expect(validateMobile('123456789012345')).toBe(true);
    expect(validateMobile('1234567890123456')).toBe(false);
  });
});

describe('validateName', () => {
  test('should validate correct names', () => {
    expect(validateName('John')).toEqual({ isValid: true, error: '' });
    expect(validateName('Mary-Jane')).toEqual({ isValid: true, error: '' });
    expect(validateName("O'Brien")).toEqual({ isValid: true, error: '' });
    expect(validateName('Jean Pierre')).toEqual({ isValid: true, error: '' });
  });

  test('should reject empty or invalid names', () => {
    expect(validateName('')).toEqual({ isValid: false, error: 'Name is required' });
    expect(validateName('   ')).toEqual({ isValid: false, error: 'Name is required' });
    expect(validateName('A')).toEqual({ isValid: false, error: 'Name must be at least 2 characters' });
    expect(validateName('John123')).toEqual({ isValid: false, error: 'Name can only contain letters, spaces, hyphens, and apostrophes' });
    expect(validateName(null)).toEqual({ isValid: false, error: 'Name is required' });
  });

  test('should validate name length constraints', () => {
    const longName = 'A'.repeat(51);
    expect(validateName(longName)).toEqual({ isValid: false, error: 'Name must not exceed 50 characters' });
    expect(validateName('Ab')).toEqual({ isValid: true, error: '' });
  });

  test('should use custom field name', () => {
    expect(validateName('', 'First name')).toEqual({ isValid: false, error: 'First name is required' });
  });
});

describe('validateField', () => {
  test('should validate firstName field', () => {
    expect(validateField('firstName', 'John')).toEqual({ isValid: true, error: '' });
    expect(validateField('firstName', '')).toEqual({ isValid: false, error: 'First name is required' });
  });

  test('should validate lastName field', () => {
    expect(validateField('lastName', 'Doe')).toEqual({ isValid: true, error: '' });
    expect(validateField('lastName', '')).toEqual({ isValid: false, error: 'Last name is required' });
  });

  test('should validate email field', () => {
    expect(validateField('email', 'test@example.com')).toEqual({ isValid: true, error: '' });
    expect(validateField('email', '')).toEqual({ isValid: false, error: 'Email is required' });
    expect(validateField('email', 'invalid')).toEqual({ isValid: false, error: 'Please enter a valid email address' });
  });

  test('should validate mobile field', () => {
    expect(validateField('mobile', '1234567890')).toEqual({ isValid: true, error: '' });
    expect(validateField('mobile', '')).toEqual({ isValid: false, error: 'Mobile number is required' });
    expect(validateField('mobile', '123')).toEqual({ isValid: false, error: 'Please enter a valid mobile number (8-15 digits)' });
  });
});

describe('validateAllApplicants', () => {
  test('should validate all applicants correctly', () => {
    const applicants = [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        mobile: '1234567890',
        isPrimary: true
      }
    ];
    
    const result = validateAllApplicants(applicants);
    expect(result.isValid).toBe(true);
    expect(Object.keys(result.errors)).toHaveLength(0);
  });

  test('should detect missing primary applicant', () => {
    const applicants = [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        mobile: '1234567890',
        isPrimary: false
      }
    ];
    
    const result = validateAllApplicants(applicants);
    expect(result.isValid).toBe(false);
  });

  test('should detect validation errors in applicants', () => {
    const applicants = [
      {
        id: 1,
        firstName: '',
        lastName: 'Doe',
        email: 'invalid-email',
        mobile: '123',
        isPrimary: true
      }
    ];
    
    const result = validateAllApplicants(applicants);
    expect(result.isValid).toBe(false);
    expect(result.errors['1-firstName']).toBe('First name is required');
    expect(result.errors['1-email']).toBe('Please enter a valid email address');
    expect(result.errors['1-mobile']).toBe('Please enter a valid mobile number (8-15 digits)');
  });

  test('should handle empty applicants array', () => {
    const result = validateAllApplicants([]);
    expect(result.isValid).toBe(false);
    expect(result.message).toBe('At least one applicant is required');
  });

  test('should validate multiple applicants', () => {
    const applicants = [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        mobile: '1234567890',
        isPrimary: true
      },
      {
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        mobile: '0987654321',
        isPrimary: false
      }
    ];
    
    const result = validateAllApplicants(applicants);
    expect(result.isValid).toBe(true);
  });
});

