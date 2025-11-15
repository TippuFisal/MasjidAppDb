const { body, param, query, validationResult } = require('express-validator');

// Helper function to handle validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = {};
    errors.array().forEach(error => {
      errorMessages[error.path] = error.msg;
    });
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  }
  next();
};

// Member creation validation rules
const validateMemberCreation = [
  body('headOfFamily')
    .isIn(['Husband', 'Wife'])
    .withMessage('Head of family must be either Husband or Wife'),
  
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s.]+$/)
    .withMessage('Full name can only contain letters, spaces, and dots'),
  
  body('phoneNumber')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Phone number must be a valid 10-digit Indian mobile number'),
  
  body('alternateNumber')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Alternate number must be a valid 10-digit Indian mobile number'),
  
  body('emailId')
    .optional()
    .normalizeEmail()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Date of birth must be a valid date')
    .custom((value) => {
      const date = new Date(value);
      const today = new Date();
      const minDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
      
      if (date > today) {
        throw new Error('Date of birth cannot be in the future');
      }
      if (date < minDate) {
        throw new Error('Date of birth cannot be more than 120 years ago');
      }
      return true;
    }),
  
  body('caste')
    .isIn(['Dakni', 'Labbai', 'Others'])
    .withMessage('Caste must be one of: Dakni, Labbai, Others'),
  
  body('aadharNumber')
    .optional()
    .matches(/^[2-9]\d{11}$/)
    .withMessage('Aadhar number must be a valid 12-digit number starting with 2-9'),
  
  body('occupationType')
    .isIn(['Working', 'Business', 'Unemployed', 'Retired'])
    .withMessage('Occupation type must be one of: Working, Business, Unemployed, Retired'),
  
  body('houseType')
    .isIn(['OwnHouse', 'RentHouse'])
    .withMessage('House type must be either OwnHouse or RentHouse'),
  
  body('address')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be between 5 and 500 characters'),
  
  // Father details validation
  body('father.name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Father name must be between 2 and 100 characters'),
  
  body('father.status')
    .optional()
    .isIn(['Alive', 'Late'])
    .withMessage('Father status must be either Alive or Late'),
  
  body('father.deathYear')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage('Death year must be between 1900 and current year'),
  
  // Mother details validation
  body('mother.name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Mother name must be between 2 and 100 characters'),
  
  body('mother.status')
    .optional()
    .isIn(['Alive', 'Late'])
    .withMessage('Mother status must be either Alive or Late'),
  
  body('mother.deathYear')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage('Death year must be between 1900 and current year'),
  
  // Wives array validation
  body('wives.*.name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Wife name must be between 2 and 100 characters'),
  
  body('wives.*.dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Wife date of birth must be a valid date'),
  
  body('wives.*.caste')
    .optional()
    .isIn(['Dakni', 'Labbai', 'Others'])
    .withMessage('Wife caste must be one of: Dakni, Labbai, Others'),
  
  body('wives.*.maritalStatus')
    .optional()
    .isIn(['Present', 'Divorced', 'Expired'])
    .withMessage('Wife marital status must be one of: Present, Divorced, Expired'),
  
  // Husband validation (for female applicants)
  body('husband.name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Husband name must be between 2 and 100 characters'),
  
  body('husband.dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Husband date of birth must be a valid date'),
  
  body('husband.caste')
    .optional()
    .isIn(['Dakni', 'Labbai', 'Others'])
    .withMessage('Husband caste must be one of: Dakni, Labbai, Others'),
  
  body('husband.maritalStatus')
    .optional()
    .isIn(['Present', 'Divorced', 'Expired'])
    .withMessage('Husband marital status must be one of: Present, Divorced, Expired'),
  
  // Children array validation
  body('children.*.name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Child name must be between 2 and 100 characters'),
  
  body('children.*.gender')
    .optional()
    .isIn(['Male', 'Female'])
    .withMessage('Child gender must be either Male or Female'),
  
  body('children.*.dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Child date of birth must be a valid date'),
  
  body('children.*.marriageStatus')
    .optional()
    .isIn(['Single', 'Married', 'Divorced'])
    .withMessage('Child marriage status must be one of: Single, Married, Divorced'),
  
  body('children.*.physicallyChallenged')
    .optional()
    .isBoolean()
    .withMessage('Physically challenged must be true or false'),
  
  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Remarks cannot exceed 1000 characters'),
  
  handleValidationErrors
];

// Member update validation rules (similar to creation but all optional)
const validateMemberUpdate = [
  body('headOfFamily')
    .optional()
    .isIn(['Husband', 'Wife'])
    .withMessage('Head of family must be either Husband or Wife'),
  
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  
  body('phoneNumber')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Phone number must be a valid 10-digit Indian mobile number'),
  
  body('alternateNumber')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Alternate number must be a valid 10-digit Indian mobile number'),
  
  body('emailId')
    .optional()
    .normalizeEmail()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),
  
  body('caste')
    .optional()
    .isIn(['Dakni', 'Labbai', 'Others'])
    .withMessage('Caste must be one of: Dakni, Labbai, Others'),
  
  body('aadharNumber')
    .optional()
    .matches(/^[2-9]\d{11}$/)
    .withMessage('Aadhar number must be a valid 12-digit number starting with 2-9'),
  
  body('occupationType')
    .optional()
    .isIn(['Working', 'Business', 'Unemployed', 'Retired'])
    .withMessage('Occupation type must be one of: Working, Business, Unemployed, Retired'),
  
  body('houseType')
    .optional()
    .isIn(['OwnHouse', 'RentHouse'])
    .withMessage('House type must be either OwnHouse or RentHouse'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be between 5 and 500 characters'),
  
  handleValidationErrors
];

// ID parameter validation
const validateMemberId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid member ID format'),
  
  handleValidationErrors
];

// Query parameter validation for listing members
const validateMemberQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters'),
  
  query('caste')
    .optional()
    .isIn(['Dakni', 'Labbai', 'Others'])
    .withMessage('Caste filter must be one of: Dakni, Labbai, Others'),
  
  query('occupationType')
    .optional()
    .isIn(['Working', 'Business', 'Unemployed', 'Retired'])
    .withMessage('Occupation filter must be one of: Working, Business, Unemployed, Retired'),
  
  query('headOfFamily')
    .optional()
    .isIn(['Husband', 'Wife'])
    .withMessage('Head of family filter must be either Husband or Wife'),
  
  handleValidationErrors
];

module.exports = {
  validateMemberCreation,
  validateMemberUpdate,
  validateMemberId,
  validateMemberQuery,
  handleValidationErrors
};
