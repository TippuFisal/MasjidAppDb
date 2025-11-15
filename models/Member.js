const mongoose = require('mongoose');

// Define sub-schemas for better organization
const PersonSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['Alive', 'Late'],
    required: true
  },
  deathYear: {
    type: Number,
    validate: {
      validator: function(year) {
        return !year || (year >= 1900 && year <= new Date().getFullYear());
      },
      message: 'Death year must be between 1900 and current year'
    }
  }
});

const SpouseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  marriageDate: {
    type: Date,
    required: true
  },
  occupation: {
    type: String,
    trim: true
  },
  nativity: {
    type: String,
    trim: true
  },
  caste: {
    type: String,
    enum: ['Dakni', 'Labbai', 'Others'],
    required: true
  },
  qualification: {
    type: String,
    trim: true
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  maritalStatus: {
    type: String,
    enum: ['Present', 'Divorced', 'Expired'],
    required: true
  }
});

const ChildSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  qualification: {
    type: String,
    trim: true
  },
  marriageStatus: {
    type: String,
    enum: ['Single', 'Married', 'Divorced'],
    default: 'Single'
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  physicallyChallenged: {
    type: Boolean,
    default: false
  },
  mother: {
    type: String,
    trim: true
  }
});

// Main Member Schema
const MemberSchema = new mongoose.Schema({
  // Head of Family
  headOfFamily: {
    type: String,
    enum: ['Husband', 'Wife'],
    required: true
  },
  
  // Applicant Details
  photo: {
    type: String,
    trim: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [100, 'Full name cannot exceed 100 characters']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    validate: {
      validator: function(phone) {
        return /^[6-9]\d{9}$/.test(phone);
      },
      message: 'Phone number must be a valid 10-digit Indian mobile number'
    }
  },
  alternateNumber: {
    type: String,
    validate: {
      validator: function(phone) {
        return !phone || /^[6-9]\d{9}$/.test(phone);
      },
      message: 'Alternate number must be a valid 10-digit Indian mobile number'
    }
  },
  emailId: {
    type: String,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(email) {
        return !email || /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);
      },
      message: 'Please enter a valid email address'
    }
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required'],
    validate: {
      validator: function(date) {
        const today = new Date();
        const minDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
        return date <= today && date >= minDate;
      },
      message: 'Date of birth must be a valid date and not in the future'
    }
  },
  caste: {
    type: String,
    enum: ['Dakni', 'Labbai', 'Others'],
    required: [true, 'Caste is required']
  },
  aadharNumber: {
    type: String,
    sparse: true,
    validate: {
      validator: function(aadhar) {
        return !aadhar || /^[2-9]\d{11}$/.test(aadhar);
      },
      message: 'Aadhar number must be a valid 12-digit number starting with 2-9'
    }
  },
  qualification: {
    type: String,
    trim: true
  },
  
  // Occupation
  occupationType: {
    type: String,
    enum: ['Working', 'Business', 'Unemployed', 'Retired'],
    required: [true, 'Occupation type is required']
  },
  occupationDetails: {
    type: String,
    trim: true
  },
  companyName: {
    type: String,
    trim: true
  },
  monthlyIncome: {
    type: String,
    trim: true
  },
  
  // Residential
  houseType: {
    type: String,
    enum: ['OwnHouse', 'RentHouse'],
    required: [true, 'House type is required']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    maxlength: [500, 'Address cannot exceed 500 characters']
  },
  
  // Family Details
  father: PersonSchema,
  mother: PersonSchema,
  
  // Spouse Details
  wives: [SpouseSchema],
  husband: SpouseSchema,
  
  // Children Details
  children: [ChildSchema],
  
  // Additional Information
  remarks: {
    type: String,
    trim: true,
    maxlength: [1000, 'Remarks cannot exceed 1000 characters']
  },
  
  // System fields
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better performance
MemberSchema.index({ phoneNumber: 1 }, { unique: true });
MemberSchema.index({ aadharNumber: 1 }, { unique: true, sparse: true });
MemberSchema.index({ fullName: 'text' });
MemberSchema.index({ caste: 1 });
MemberSchema.index({ occupationType: 1 });
MemberSchema.index({ isActive: 1 });
MemberSchema.index({ createdAt: -1 });

// Virtual for age calculation
MemberSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Pre-save middleware to update the updatedAt field
MemberSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Method to get member with calculated age
MemberSchema.methods.toJSON = function() {
  const member = this.toObject();
  member.age = this.age;
  return member;
};

// Static method to get statistics
MemberSchema.statics.getStatistics = function() {
  return this.aggregate([
    { $match: { isActive: true } },
    {
      $facet: {
        totalCount: [{ $count: "count" }],
        genderDistribution: [
          { $group: { _id: "$headOfFamily", count: { $sum: 1 } } }
        ],
        casteBreakdown: [
          { $group: { _id: "$caste", count: { $sum: 1 } } }
        ],
        occupationStats: [
          { $group: { _id: "$occupationType", count: { $sum: 1 } } }
        ],
        ageDistribution: [
          {
            $addFields: {
              age: {
                $floor: {
                  $divide: [
                    { $subtract: [new Date(), "$dateOfBirth"] },
                    31557600000 // milliseconds in a year
                  ]
                }
              }
            }
          },
          {
            $bucket: {
              groupBy: "$age",
              boundaries: [0, 18, 30, 45, 60, 100],
              default: "Unknown",
              output: { count: { $sum: 1 } }
            }
          }
        ]
      }
    }
  ]);
};

module.exports = mongoose.model('Member', MemberSchema);
