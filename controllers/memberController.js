const Member = require('../models/Member');
const { deleteFile, getFileUrl } = require('../middleware/upload');
const { asyncHandler } = require('../middleware/errorHandler');
const path = require('path');

// @desc    Create new member
// @route   POST /api/members
// @access  Public
const createMember = asyncHandler(async (req, res) => {
  try {
    // Parse JSON fields if they come as strings (from form data)
    const memberData = { ...req.body };
    
    // Parse nested objects and arrays that might come as JSON strings
    const fieldsToParseAsJSON = ['father', 'mother', 'wives', 'husband', 'children'];
    fieldsToParseAsJSON.forEach(field => {
      if (memberData[field] && typeof memberData[field] === 'string') {
        try {
          memberData[field] = JSON.parse(memberData[field]);
        } catch (e) {
          console.warn(`Failed to parse ${field} as JSON:`, e);
        }
      }
    });

    // Add photo path if file was uploaded
    if (req.file) {
      memberData.photo = req.file.filename;
    }

    // Create new member
    const member = new Member(memberData);
    await member.save();

    // Transform response to include full photo URL
    const memberResponse = member.toJSON();
    if (memberResponse.photo) {
      memberResponse.photoUrl = getFileUrl(memberResponse.photo);
    }

    res.status(201).json({
      success: true,
      message: 'Member created successfully',
      data: memberResponse
    });
  } catch (error) {
    // Delete uploaded file if member creation fails
    if (req.file) {
      deleteFile(req.file.path);
    }
    throw error;
  }
});

// @desc    Get all members with pagination, search, and filtering
// @route   GET /api/members
// @access  Public
const getMembers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Build query object
  const query = { isActive: true };

  // Search functionality
  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, 'i');
    query.$or = [
      { fullName: searchRegex },
      { phoneNumber: searchRegex },
      { emailId: searchRegex },
      { address: searchRegex }
    ];
  }

  // Filtering
  if (req.query.caste) {
    query.caste = req.query.caste;
  }

  if (req.query.occupationType) {
    query.occupationType = req.query.occupationType;
  }

  if (req.query.headOfFamily) {
    query.headOfFamily = req.query.headOfFamily;
  }

  // Execute queries
  const [members, totalCount] = await Promise.all([
    Member.find(query)
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Member.countDocuments(query)
  ]);

  // Add photo URLs to members
  const membersWithPhotoUrls = members.map(member => ({
    ...member,
    photoUrl: member.photo ? getFileUrl(member.photo) : null
  }));

  // Calculate pagination info
  const totalPages = Math.ceil(totalCount / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.json({
    success: true,
    message: 'Members retrieved successfully',
    data: membersWithPhotoUrls,
    meta: {
      currentPage: page,
      totalPages,
      totalCount,
      limit,
      hasNextPage,
      hasPrevPage
    }
  });
});

// @desc    Get single member by ID
// @route   GET /api/members/:id
// @access  Public
const getMemberById = asyncHandler(async (req, res) => {
  const member = await Member.findOne({ 
    _id: req.params.id, 
    isActive: true 
  }).select('-__v');

  if (!member) {
    return res.status(404).json({
      success: false,
      message: 'Member not found',
      errors: { id: 'Member does not exist or has been deleted' }
    });
  }

  // Add photo URL
  const memberResponse = member.toJSON();
  if (memberResponse.photo) {
    memberResponse.photoUrl = getFileUrl(memberResponse.photo);
  }

  res.json({
    success: true,
    message: 'Member retrieved successfully',
    data: memberResponse
  });
});

// @desc    Update member
// @route   PUT /api/members/:id
// @access  Public
const updateMember = asyncHandler(async (req, res) => {
  try {
    const member = await Member.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!member) {
      // Delete uploaded file if member not found
      if (req.file) {
        deleteFile(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: 'Member not found',
        errors: { id: 'Member does not exist or has been deleted' }
      });
    }

    // Parse JSON fields if they come as strings
    const updateData = { ...req.body };
    const fieldsToParseAsJSON = ['father', 'mother', 'wives', 'husband', 'children'];
    fieldsToParseAsJSON.forEach(field => {
      if (updateData[field] && typeof updateData[field] === 'string') {
        try {
          updateData[field] = JSON.parse(updateData[field]);
        } catch (e) {
          console.warn(`Failed to parse ${field} as JSON:`, e);
        }
      }
    });

    // Handle photo update
    if (req.file) {
      // Delete old photo if exists
      if (member.photo) {
        const oldPhotoPath = path.join(__dirname, '..', 'uploads', 'photos', member.photo);
        deleteFile(oldPhotoPath);
      }
      updateData.photo = req.file.filename;
    }

    // Update member
    const updatedMember = await Member.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-__v');

    // Add photo URL
    const memberResponse = updatedMember.toJSON();
    if (memberResponse.photo) {
      memberResponse.photoUrl = getFileUrl(memberResponse.photo);
    }

    res.json({
      success: true,
      message: 'Member updated successfully',
      data: memberResponse
    });
  } catch (error) {
    // Delete uploaded file if update fails
    if (req.file) {
      deleteFile(req.file.path);
    }
    throw error;
  }
});

// @desc    Delete member (soft delete)
// @route   DELETE /api/members/:id
// @access  Public
const deleteMember = asyncHandler(async (req, res) => {
  const member = await Member.findOne({ 
    _id: req.params.id, 
    isActive: true 
  });

  if (!member) {
    return res.status(404).json({
      success: false,
      message: 'Member not found',
      errors: { id: 'Member does not exist or has been deleted' }
    });
  }

  // Soft delete - mark as inactive
  member.isActive = false;
  await member.save();

  // Optionally delete associated photo file
  // Uncomment the following lines if you want to delete the photo file immediately
  /*
  if (member.photo) {
    const photoPath = path.join(__dirname, '..', 'uploads', 'photos', member.photo);
    deleteFile(photoPath);
  }
  */

  res.json({
    success: true,
    message: 'Member deleted successfully',
    data: { id: req.params.id }
  });
});

// @desc    Get dashboard statistics
// @route   GET /api/stats
// @access  Public
const getStatistics = asyncHandler(async (req, res) => {
  const stats = await Member.getStatistics();
  
  // Process the aggregation results
  const result = stats[0];
  
  const statistics = {
    totalMembers: result.totalCount[0]?.count || 0,
    genderDistribution: result.genderDistribution.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    casteBreakdown: result.casteBreakdown.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    occupationStats: result.occupationStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    ageDistribution: result.ageDistribution.reduce((acc, item) => {
      const ageGroup = typeof item._id === 'number' ? 
        `${item._id}-${item._id === 60 ? '100+' : item._id + 14}` : 
        item._id;
      acc[ageGroup] = item.count;
      return acc;
    }, {})
  };

  res.json({
    success: true,
    message: 'Statistics retrieved successfully',
    data: statistics
  });
});

// @desc    Get member count by various filters
// @route   GET /api/members/count
// @access  Public
const getMemberCount = asyncHandler(async (req, res) => {
  const query = { isActive: true };

  // Apply filters if provided
  if (req.query.caste) query.caste = req.query.caste;
  if (req.query.occupationType) query.occupationType = req.query.occupationType;
  if (req.query.headOfFamily) query.headOfFamily = req.query.headOfFamily;

  const count = await Member.countDocuments(query);

  res.json({
    success: true,
    message: 'Member count retrieved successfully',
    data: { count }
  });
});

module.exports = {
  createMember,
  getMembers,
  getMemberById,
  updateMember,
  deleteMember,
  getStatistics,
  getMemberCount
};
