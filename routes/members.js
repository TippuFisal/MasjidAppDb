const express = require('express');
const router = express.Router();

const {
  createMember,
  getMembers,
  getMemberById,
  updateMember,
  deleteMember,
  getStatistics,
  getMemberCount
} = require('../controllers/memberController');

const {
  validateMemberCreation,
  validateMemberUpdate,
  validateMemberId,
  validateMemberQuery
} = require('../middleware/validation');

const { uploadPhoto, handleMulterError } = require('../middleware/upload');

/**
 * @swagger
 * tags:
 *   - name: Members
 *     description: Member management operations
 *   - name: Statistics
 *     description: Dashboard and analytics endpoints
 *   - name: System
 *     description: System health and information endpoints
 */

/**
 * @swagger
 * /api/members/stats:
 *   get:
 *     summary: Get dashboard statistics
 *     description: Retrieve comprehensive statistics for dashboard display including member counts, distributions, and demographics
 *     tags: [Statistics]
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Statistics'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/members/count:
 *   get:
 *     summary: Get member count with optional filters
 *     description: Get the total count of members with optional filtering by caste, occupation, or head of family
 *     tags: [Statistics]
 *     parameters:
 *       - in: query
 *         name: caste
 *         schema:
 *           type: string
 *           enum: [Dakni, Labbai, Others]
 *         description: Filter by caste
 *       - in: query
 *         name: occupationType
 *         schema:
 *           type: string
 *           enum: [Working, Business, Unemployed, Retired]
 *         description: Filter by occupation type
 *       - in: query
 *         name: headOfFamily
 *         schema:
 *           type: string
 *           enum: [Husband, Wife]
 *         description: Filter by head of family
 *     responses:
 *       200:
 *         description: Member count retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         count:
 *                           type: number
 *                           description: Total count of members matching filters
 *                           example: 25
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/members:
 *   post:
 *     summary: Create a new member
 *     description: Register a new member with complete family details and optional photo upload
 *     tags: [Members]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - headOfFamily
 *               - fullName
 *               - phoneNumber
 *               - dateOfBirth
 *               - caste
 *               - occupationType
 *               - houseType
 *               - address
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: Member photo (JPEG/PNG, max 2MB)
 *               headOfFamily:
 *                 type: string
 *                 enum: [Husband, Wife]
 *                 description: Head of family designation
 *               fullName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 description: Full name of the member
 *               phoneNumber:
 *                 type: string
 *                 pattern: '^[6-9]\d{9}$'
 *                 description: 10-digit Indian mobile number
 *               alternateNumber:
 *                 type: string
 *                 pattern: '^[6-9]\d{9}$'
 *                 description: Alternate mobile number
 *               emailId:
 *                 type: string
 *                 format: email
 *                 description: Email address
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 description: Date of birth (YYYY-MM-DD)
 *               caste:
 *                 type: string
 *                 enum: [Dakni, Labbai, Others]
 *                 description: Caste category
 *               aadharNumber:
 *                 type: string
 *                 pattern: '^[2-9]\d{11}$'
 *                 description: 12-digit Aadhar number
 *               qualification:
 *                 type: string
 *                 description: Educational qualification
 *               occupationType:
 *                 type: string
 *                 enum: [Working, Business, Unemployed, Retired]
 *                 description: Type of occupation
 *               occupationDetails:
 *                 type: string
 *                 description: Occupation details
 *               companyName:
 *                 type: string
 *                 description: Company or business name
 *               monthlyIncome:
 *                 type: string
 *                 description: Monthly income amount
 *               houseType:
 *                 type: string
 *                 enum: [OwnHouse, RentHouse]
 *                 description: Type of residence
 *               address:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 500
 *                 description: Complete residential address
 *               father:
 *                 type: string
 *                 description: Father details as JSON string
 *                 example: '{"name":"Ali Khan","status":"Alive"}'
 *               mother:
 *                 type: string
 *                 description: Mother details as JSON string
 *                 example: '{"name":"Fatima Khan","status":"Alive"}'
 *               wives:
 *                 type: string
 *                 description: Wives array as JSON string (for male applicants)
 *                 example: '[{"name":"Ayesha Khan","dateOfBirth":"1990-03-20","marriageDate":"2010-05-15","caste":"Dakni","maritalStatus":"Present"}]'
 *               husband:
 *                 type: string
 *                 description: Husband details as JSON string (for female applicants)
 *               children:
 *                 type: string
 *                 description: Children array as JSON string
 *                 example: '[{"name":"Omar Khan","gender":"Male","dateOfBirth":"2015-08-10","marriageStatus":"Single"}]'
 *               remarks:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Additional remarks
 *     responses:
 *       201:
 *         description: Member created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Member'
 *       400:
 *         description: Validation error or duplicate data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/members:
 *   get:
 *     summary: Get all members
 *     description: Retrieve all members with pagination, search, and filtering capabilities
 *     tags: [Members]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description: Search term (searches in name, phone, email, address)
 *       - in: query
 *         name: caste
 *         schema:
 *           type: string
 *           enum: [Dakni, Labbai, Others]
 *         description: Filter by caste
 *       - in: query
 *         name: occupationType
 *         schema:
 *           type: string
 *           enum: [Working, Business, Unemployed, Retired]
 *         description: Filter by occupation type
 *       - in: query
 *         name: headOfFamily
 *         schema:
 *           type: string
 *           enum: [Husband, Wife]
 *         description: Filter by head of family
 *     responses:
 *       200:
 *         description: Members retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Member'
 *                     meta:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/members/{id}:
 *   get:
 *     summary: Get member by ID
 *     description: Retrieve a single member's complete details by their ID
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: MongoDB ObjectId of the member
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: Member retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Member'
 *       404:
 *         description: Member not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       400:
 *         description: Invalid member ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   put:
 *     summary: Update member
 *     description: Update an existing member's information with optional photo replacement
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: MongoDB ObjectId of the member
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: New member photo (optional)
 *               fullName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               phoneNumber:
 *                 type: string
 *                 pattern: '^[6-9]\d{9}$'
 *               emailId:
 *                 type: string
 *                 format: email
 *               monthlyIncome:
 *                 type: string
 *               address:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 500
 *               remarks:
 *                 type: string
 *                 maxLength: 1000
 *               # Add other updatable fields as needed
 *     responses:
 *       200:
 *         description: Member updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Member'
 *       404:
 *         description: Member not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       400:
 *         description: Validation error or invalid ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     summary: Delete member
 *     description: Soft delete a member (marks as inactive instead of permanent deletion)
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: MongoDB ObjectId of the member
 *     responses:
 *       200:
 *         description: Member deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           description: ID of the deleted member
 *       404:
 *         description: Member not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       400:
 *         description: Invalid member ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

module.exports = router;
