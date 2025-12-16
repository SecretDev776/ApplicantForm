/**
 * Validation utility functions for applicant form
 */

/**
 * Validates email address format
 * @param {string} email - Email address to validate
 * @returns {boolean} - True if email is valid
 */
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return false;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const trimmedEmail = email.trim();
  
  // Check basic format
  if (!emailRegex.test(trimmedEmail)) {
    return false;
  }
  
  // Check length constraints
  if (trimmedEmail.length > 254) {
    return false;
  }
  
  // Check for consecutive dots
  if (trimmedEmail.includes('..')) {
    return false;
  }
  
  // Split and validate parts
  const [localPart, domain] = trimmedEmail.split('@');
  if (!localPart || !domain) {
    return false;
  }
  
  // Local part should not exceed 64 characters
  if (localPart.length > 64) {
    return false;
  }
  
  // Domain should have at least one dot
  if (!domain.includes('.')) {
    return false;
  }
  
  return true;
};

/**
 * Validates mobile number format
 * @param {string} mobile - Mobile number to validate
 * @returns {boolean} - True if mobile is valid
 */
export const validateMobile = (mobile) => {
  if (!mobile || typeof mobile !== 'string') {
    return false;
  }
  
  // Remove all non-digit characters for validation
  const digitsOnly = mobile.replace(/\D/g, '');
  
  // Must have at least 8 digits and at most 15 digits (ITU-T E.164 standard)
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return false;
  }
  
  // Check that the original string contains valid characters
  const mobileRegex = /^[\d\s\-\+\(\)]+$/;
  if (!mobileRegex.test(mobile)) {
    return false;
  }
  
  return true;
};

/**
 * Validates first or last name
 * @param {string} name - Name to validate
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateName = (name, fieldName = 'Name') => {
  if (!name || typeof name !== 'string') {
    return { isValid: false, error: `${fieldName} is required` };
  }
  
  const trimmed = name.trim();
  
  if (trimmed.length === 0) {
    return { isValid: false, error: `${fieldName} is required` };
  }
  
  if (trimmed.length < 2) {
    return { isValid: false, error: `${fieldName} must be at least 2 characters` };
  }
  
  if (trimmed.length > 50) {
    return { isValid: false, error: `${fieldName} must not exceed 50 characters` };
  }
  
  // Allow letters, spaces, hyphens, and apostrophes
  const nameRegex = /^[a-zA-Z\s\-']+$/;
  if (!nameRegex.test(trimmed)) {
    return { isValid: false, error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
  }
  
  return { isValid: true, error: '' };
};

/**
 * Validates a single field
 * @param {string} field - Field name (firstName, lastName, email, mobile)
 * @param {string} value - Field value
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateField = (field, value) => {
  switch (field) {
    case 'firstName':
      return validateName(value, 'First name');
    case 'lastName':
      return validateName(value, 'Last name');
    case 'email':
      if (!value || typeof value !== 'string' || !value.trim()) {
        return { isValid: false, error: 'Email is required' };
      }
      if (!validateEmail(value)) {
        return { isValid: false, error: 'Please enter a valid email address' };
      }
      return { isValid: true, error: '' };
    case 'mobile':
      if (!value || typeof value !== 'string' || !value.trim()) {
        return { isValid: false, error: 'Mobile number is required' };
      }
      if (!validateMobile(value)) {
        return { isValid: false, error: 'Please enter a valid mobile number (8-15 digits)' };
      }
      return { isValid: true, error: '' };
    default:
      return { isValid: true, error: '' };
  }
};

/**
 * Validates all applicants
 * @param {Array} applicants - Array of applicant objects
 * @returns {object} - { isValid: boolean, errors: object }
 */
export const validateAllApplicants = (applicants) => {
  if (!Array.isArray(applicants) || applicants.length === 0) {
    return { isValid: false, errors: {}, message: 'At least one applicant is required' };
  }
  
  const errors = {};
  let isValid = true;
  
  // Check that at least one primary applicant exists
  const hasPrimary = applicants.some(a => a.isPrimary === true);
  if (!hasPrimary) {
    isValid = false;
  }
  
  // Validate each applicant
  applicants.forEach(applicant => {
    const fields = ['firstName', 'lastName', 'email', 'mobile'];
    fields.forEach(field => {
      const key = `${applicant.id}-${field}`;
      const validation = validateField(field, applicant[field]);
      if (!validation.isValid) {
        errors[key] = validation.error;
        isValid = false;
      }
    });
  });
  
  return { isValid, errors };
};

