const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Masjid Member Registration API',
      version: '1.0.0',
      description: 'A comprehensive API for managing Masjid community member registrations',
      contact: {
        name: 'Masjid Development Team',
        email: 'support@masjidapp.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://api.masjidapp.com',
        description: 'Production server'
      }
    ],
    components: {
      schemas: {
        Member: {
          type: 'object',
          required: ['headOfFamily', 'fullName', 'phoneNumber', 'dateOfBirth', 'caste', 'occupationType', 'houseType', 'address'],
          properties: {
            _id: {
              type: 'string',
              description: 'Unique identifier for the member',
              example: '507f1f77bcf86cd799439011'
            },
            headOfFamily: {
              type: 'string',
              enum: ['Husband', 'Wife'],
              description: 'Who is the head of the family',
              example: 'Husband'
            },
            photo: {
              type: 'string',
              description: 'Filename of uploaded photo',
              example: 'member_1699234567890_123456789.jpg'
            },
            fullName: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Full name of the member',
              example: 'Ahmed Ali Khan'
            },
            phoneNumber: {
              type: 'string',
              pattern: '^[6-9]\\d{9}$',
              description: '10-digit Indian mobile number',
              example: '9876543210'
            },
            alternateNumber: {
              type: 'string',
              pattern: '^[6-9]\\d{9}$',
              description: '10-digit alternate mobile number',
              example: '9876543211'
            },
            emailId: {
              type: 'string',
              format: 'email',
              description: 'Email address',
              example: 'ahmed@example.com'
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              description: 'Date of birth',
              example: '1985-06-15'
            },
            caste: {
              type: 'string',
              enum: ['Dakni', 'Labbai', 'Others'],
              description: 'Caste category',
              example: 'Dakni'
            },
            aadharNumber: {
              type: 'string',
              pattern: '^[2-9]\\d{11}$',
              description: '12-digit Aadhar number',
              example: '234567891234'
            },
            qualification: {
              type: 'string',
              description: 'Educational qualification',
              example: 'Bachelor Degree'
            },
            occupationType: {
              type: 'string',
              enum: ['Working', 'Business', 'Unemployed', 'Retired'],
              description: 'Type of occupation',
              example: 'Working'
            },
            occupationDetails: {
              type: 'string',
              description: 'Details about occupation',
              example: 'Software Developer'
            },
            companyName: {
              type: 'string',
              description: 'Name of company/business',
              example: 'Tech Solutions Ltd'
            },
            monthlyIncome: {
              type: 'string',
              description: 'Monthly income amount',
              example: '50000'
            },
            houseType: {
              type: 'string',
              enum: ['OwnHouse', 'RentHouse'],
              description: 'Type of residence',
              example: 'OwnHouse'
            },
            address: {
              type: 'string',
              minLength: 5,
              maxLength: 500,
              description: 'Complete address',
              example: '123 Main Street, Hyderabad, Telangana 500001'
            },
            father: {
              $ref: '#/components/schemas/Person'
            },
            mother: {
              $ref: '#/components/schemas/Person'
            },
            wives: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Spouse'
              }
            },
            husband: {
              $ref: '#/components/schemas/Spouse'
            },
            children: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Child'
              }
            },
            remarks: {
              type: 'string',
              maxLength: 1000,
              description: 'Additional remarks',
              example: 'Active community member'
            },
            age: {
              type: 'number',
              description: 'Calculated age',
              example: 38
            },
            isActive: {
              type: 'boolean',
              description: 'Whether the member is active',
              example: true
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp'
            }
          }
        },
        Person: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name of the person',
              example: 'Ali Khan'
            },
            status: {
              type: 'string',
              enum: ['Alive', 'Late'],
              description: 'Living status',
              example: 'Alive'
            },
            deathYear: {
              type: 'number',
              minimum: 1900,
              maximum: 2024,
              description: 'Year of death (if applicable)',
              example: 2020
            }
          }
        },
        Spouse: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name of spouse',
              example: 'Ayesha Khan'
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              description: 'Date of birth',
              example: '1990-03-20'
            },
            marriageDate: {
              type: 'string',
              format: 'date',
              description: 'Marriage date',
              example: '2010-05-15'
            },
            occupation: {
              type: 'string',
              description: 'Occupation',
              example: 'Teacher'
            },
            nativity: {
              type: 'string',
              description: 'Place of origin',
              example: 'Hyderabad'
            },
            caste: {
              type: 'string',
              enum: ['Dakni', 'Labbai', 'Others'],
              description: 'Caste',
              example: 'Dakni'
            },
            qualification: {
              type: 'string',
              description: 'Educational qualification',
              example: 'Masters'
            },
            bloodGroup: {
              type: 'string',
              enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
              description: 'Blood group',
              example: 'B+'
            },
            maritalStatus: {
              type: 'string',
              enum: ['Present', 'Divorced', 'Expired'],
              description: 'Current marital status',
              example: 'Present'
            }
          }
        },
        Child: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name of child',
              example: 'Omar Khan'
            },
            gender: {
              type: 'string',
              enum: ['Male', 'Female'],
              description: 'Gender',
              example: 'Male'
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              description: 'Date of birth',
              example: '2015-08-10'
            },
            qualification: {
              type: 'string',
              description: 'Educational qualification',
              example: '5th Grade'
            },
            marriageStatus: {
              type: 'string',
              enum: ['Single', 'Married', 'Divorced'],
              description: 'Marriage status',
              example: 'Single'
            },
            bloodGroup: {
              type: 'string',
              enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
              description: 'Blood group',
              example: 'O+'
            },
            physicallyChallenged: {
              type: 'boolean',
              description: 'Is physically challenged',
              example: false
            },
            mother: {
              type: 'string',
              description: 'Name of mother (for polygamous families)',
              example: 'Ayesha Khan'
            }
          }
        },
        Statistics: {
          type: 'object',
          properties: {
            totalMembers: {
              type: 'number',
              description: 'Total number of active members',
              example: 150
            },
            genderDistribution: {
              type: 'object',
              properties: {
                Husband: {
                  type: 'number',
                  example: 120
                },
                Wife: {
                  type: 'number',
                  example: 30
                }
              }
            },
            casteBreakdown: {
              type: 'object',
              properties: {
                Dakni: {
                  type: 'number',
                  example: 80
                },
                Labbai: {
                  type: 'number',
                  example: 50
                },
                Others: {
                  type: 'number',
                  example: 20
                }
              }
            },
            occupationStats: {
              type: 'object',
              properties: {
                Working: {
                  type: 'number',
                  example: 90
                },
                Business: {
                  type: 'number',
                  example: 30
                },
                Unemployed: {
                  type: 'number',
                  example: 20
                },
                Retired: {
                  type: 'number',
                  example: 10
                }
              }
            },
            ageDistribution: {
              type: 'object',
              description: 'Age group distribution',
              example: {
                "0-17": 10,
                "18-29": 40,
                "30-44": 60,
                "45-59": 30,
                "60-100": 10
              }
            }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation completed successfully'
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            meta: {
              type: 'object',
              description: 'Metadata (pagination info, etc.)'
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Operation failed'
            },
            errors: {
              type: 'object',
              description: 'Field-specific error messages',
              example: {
                "phoneNumber": "Phone number already exists",
                "email": "Invalid email format"
              }
            }
          }
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            currentPage: {
              type: 'number',
              example: 1
            },
            totalPages: {
              type: 'number',
              example: 5
            },
            totalCount: {
              type: 'number',
              example: 150
            },
            limit: {
              type: 'number',
              example: 10
            },
            hasNextPage: {
              type: 'boolean',
              example: true
            },
            hasPrevPage: {
              type: 'boolean',
              example: false
            }
          }
        }
      }
    }
  },
  apis: ['./routes/*.js', './controllers/*.js', './server.js'], // paths to files containing OpenAPI definitions
};

const specs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  specs
};
