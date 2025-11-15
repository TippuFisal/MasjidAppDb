const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Member = require('../models/Member');

// Test database
const MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/masjid_members_test';

describe('Member API', () => {
  beforeAll(async () => {
    await mongoose.connect(MONGODB_URI);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Member.deleteMany({});
  });

  describe('POST /api/members', () => {
    const validMemberData = {
      headOfFamily: 'Husband',
      fullName: 'Ahmed Ali Khan',
      phoneNumber: '9876543210',
      dateOfBirth: '1985-06-15',
      caste: 'Dakni',
      occupationType: 'Working',
      houseType: 'OwnHouse',
      address: '123 Main Street, Hyderabad, Telangana 500001',
      father: JSON.stringify({
        name: 'Ali Khan',
        status: 'Alive'
      }),
      mother: JSON.stringify({
        name: 'Fatima Khan',
        status: 'Alive'
      })
    };

    it('should create a new member successfully', async () => {
      const response = await request(app)
        .post('/api/members')
        .field(validMemberData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Member created successfully');
      expect(response.body.data.fullName).toBe(validMemberData.fullName);
      expect(response.body.data.phoneNumber).toBe(validMemberData.phoneNumber);
    });

    it('should return validation error for missing required fields', async () => {
      const invalidData = {
        fullName: 'Test User'
        // Missing required fields
      };

      const response = await request(app)
        .post('/api/members')
        .field(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toBeDefined();
    });

    it('should return error for invalid phone number', async () => {
      const invalidData = {
        ...validMemberData,
        phoneNumber: '123456789' // Invalid phone number
      };

      const response = await request(app)
        .post('/api/members')
        .field(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.phoneNumber).toBeDefined();
    });
  });

  describe('GET /api/members', () => {
    beforeEach(async () => {
      // Create test members
      const testMembers = [
        {
          headOfFamily: 'Husband',
          fullName: 'Ahmed Ali Khan',
          phoneNumber: '9876543210',
          dateOfBirth: new Date('1985-06-15'),
          caste: 'Dakni',
          occupationType: 'Working',
          houseType: 'OwnHouse',
          address: '123 Main Street, Hyderabad'
        },
        {
          headOfFamily: 'Wife',
          fullName: 'Fatima Begum',
          phoneNumber: '9876543211',
          dateOfBirth: new Date('1990-03-20'),
          caste: 'Labbai',
          occupationType: 'Business',
          houseType: 'RentHouse',
          address: '456 Second Street, Hyderabad'
        }
      ];

      await Member.insertMany(testMembers);
    });

    it('should get all members with default pagination', async () => {
      const response = await request(app)
        .get('/api/members')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.meta.totalCount).toBe(2);
      expect(response.body.meta.currentPage).toBe(1);
    });

    it('should filter members by caste', async () => {
      const response = await request(app)
        .get('/api/members?caste=Dakni')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].caste).toBe('Dakni');
    });

    it('should search members by name', async () => {
      const response = await request(app)
        .get('/api/members?search=Ahmed')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].fullName).toContain('Ahmed');
    });
  });

  describe('GET /api/members/:id', () => {
    let memberId;

    beforeEach(async () => {
      const member = new Member({
        headOfFamily: 'Husband',
        fullName: 'Test User',
        phoneNumber: '9876543210',
        dateOfBirth: new Date('1985-06-15'),
        caste: 'Dakni',
        occupationType: 'Working',
        houseType: 'OwnHouse',
        address: '123 Test Street'
      });
      const savedMember = await member.save();
      memberId = savedMember._id;
    });

    it('should get member by ID', async () => {
      const response = await request(app)
        .get(`/api/members/${memberId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(memberId.toString());
      expect(response.body.data.fullName).toBe('Test User');
    });

    it('should return 404 for non-existent member', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/members/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Member not found');
    });
  });

  describe('GET /api/members/stats', () => {
    beforeEach(async () => {
      const testMembers = [
        {
          headOfFamily: 'Husband',
          fullName: 'Ahmed Khan',
          phoneNumber: '9876543210',
          dateOfBirth: new Date('1985-06-15'),
          caste: 'Dakni',
          occupationType: 'Working',
          houseType: 'OwnHouse',
          address: '123 Test Street'
        },
        {
          headOfFamily: 'Wife',
          fullName: 'Fatima Begum',
          phoneNumber: '9876543211',
          dateOfBirth: new Date('1990-03-20'),
          caste: 'Labbai',
          occupationType: 'Business',
          houseType: 'RentHouse',
          address: '456 Test Street'
        }
      ];

      await Member.insertMany(testMembers);
    });

    it('should get statistics', async () => {
      const response = await request(app)
        .get('/api/members/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalMembers).toBe(2);
      expect(response.body.data.genderDistribution).toBeDefined();
      expect(response.body.data.casteBreakdown).toBeDefined();
      expect(response.body.data.occupationStats).toBeDefined();
    });
  });
});
