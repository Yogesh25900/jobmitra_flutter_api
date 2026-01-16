const asyncHandler = require("../middleware/async");
const TalentUser = require("../models/talentuser_model");
const path = require("path");
const fs = require("fs");

// Helper function to send token response
const sendTokenResponse = (talentUser, statusCode, res) => {
  const token = talentUser.getSignedJwtToken();
  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;
  res.status(statusCode).json({
    success: true,
    token,
    data: talentUserResponse,
  });
};

// @desc    Register a new talent user
// @route   POST /api/talentusers/register
// @access  Public
exports.registerTalentUser = asyncHandler(async (req, res) => {
  const { fname, lname, email, password, phoneNumber, role } = req.body;

  // Validation
  if (!fname || !lname || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide first name, last name, email, and password",
    });
  }

  // Check if email already exists
  const existingEmail = await TalentUser.findOne({ email: email.toLowerCase() });
  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: "Email already registered",
    });
  }

  // Create the talent user
  const talentUser = await TalentUser.create({
    fname,
    lname,
    email: email.toLowerCase(),
    password,
    phoneNumber,
    role: role || "candidate",
  });

  sendTokenResponse(talentUser, 201, res);
});

// @desc    Login talent user
// @route   POST /api/talentusers/login
// @access  Public
exports.loginTalentUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide email and password",
    });
  }

  // Check if talent user exists
  const talentUser = await TalentUser.findOne({ email: email.toLowerCase() }).select("+password");

  if (!talentUser || !(await talentUser.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  sendTokenResponse(talentUser, 200, res);
});

// @desc    Get all talent users
// @route   GET /api/talentusers
// @access  Public
exports.getAllTalentUsers = asyncHandler(async (req, res) => {
  const talentUsers = await TalentUser.find().select("-password");

  res.status(200).json({
    success: true,
    count: talentUsers.length,
    data: talentUsers,
  });
});

// @desc    Get a talent user by ID
// @route   GET /api/talentusers/:id
// @access  Public
exports.getTalentUserById = asyncHandler(async (req, res) => {
  const talentUser = await TalentUser.findById(req.params.id).select("-password");

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  res.status(200).json({
    success: true,
    data: talentUser,
  });
});

// @desc    Update a talent user
// @route   PUT /api/talentusers/:id
// @access  Private
exports.updateTalentUser = asyncHandler(async (req, res) => {
  const {
    fname,
    lname,
    email,
    phoneNumber,
    dateOfBirth,
    location,
    title,
    summary,
    experiences,
    education,
    skills,
    certifications,
    portfolio,
    links,
  } = req.body;

  const talentUser = await TalentUser.findById(req.params.id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  // Authorization check: Make sure user is updating their own profile
  if (talentUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to update this profile",
    });
  }

  // Update fields
  if (fname) talentUser.fname = fname;
  if (lname) talentUser.lname = lname;
  if (email) talentUser.email = email.toLowerCase();
  if (phoneNumber) talentUser.phoneNumber = phoneNumber;
  if (dateOfBirth) talentUser.dateOfBirth = dateOfBirth;
  if (location) talentUser.location = location;
  if (title) talentUser.title = title;
  if (summary) talentUser.summary = summary;
  if (experiences) talentUser.experiences = experiences;
  if (education) talentUser.education = education;
  if (skills) talentUser.skills = skills;
  if (certifications) talentUser.certifications = certifications;
  if (portfolio) talentUser.portfolio = portfolio;
  if (links) talentUser.links = links;

  await talentUser.save();

  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;

  res.status(200).json({
    success: true,
    message: "Talent user updated successfully",
    data: talentUserResponse,
  });
});

// @desc    Delete a talent user
// @route   DELETE /api/talentusers/:id
// @access  Private
exports.deleteTalentUser = asyncHandler(async (req, res) => {
  const talentUser = await TalentUser.findById(req.params.id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  // Authorization check: Make sure user is deleting their own profile
  if (talentUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to delete this profile",
    });
  }

  await TalentUser.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Talent user deleted successfully",
  });
});

// @desc    Upload profile picture
// @route   POST /api/talentusers/upload
// @access  Private
exports.uploadProfilePicture = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  const talentUser = await TalentUser.findById(req.user._id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  // Delete old profile picture if exists
  if (talentUser.profilePicturePath && talentUser.profilePicturePath !== "") {
    const oldImagePath = path.join(__dirname, "..", talentUser.profilePicturePath);
    if (fs.existsSync(oldImagePath)) {
      fs.unlinkSync(oldImagePath);
    }
  }

  talentUser.profilePicturePath = `/uploads/${req.file.filename}`;
  await talentUser.save();

  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;

  res.status(200).json({
    success: true,
    message: "Profile picture uploaded successfully",
    data: talentUserResponse,
  });
});

// @desc    Upload CV
// @route   POST /api/talentusers/upload-cv
// @access  Private
exports.uploadCV = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  const talentUser = await TalentUser.findById(req.user._id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  // Delete old CV if exists
  if (talentUser.cvPath && talentUser.cvPath !== "") {
    const oldCVPath = path.join(__dirname, "..", talentUser.cvPath);
    if (fs.existsSync(oldCVPath)) {
      fs.unlinkSync(oldCVPath);
    }
  }

  talentUser.cvPath = `/uploads/${req.file.filename}`;
  await talentUser.save();

  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;

  res.status(200).json({
    success: true,
    message: "CV uploaded successfully",
    data: talentUserResponse,
  });
});

// @desc    Add experience
// @route   POST /api/talentusers/:id/experience
// @access  Private
exports.addExperience = asyncHandler(async (req, res) => {
  const talentUser = await TalentUser.findById(req.params.id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  if (talentUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to add experience",
    });
  }

  talentUser.experiences.push(req.body);
  await talentUser.save();

  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;

  res.status(201).json({
    success: true,
    message: "Experience added successfully",
    data: talentUserResponse,
  });
});

// @desc    Add education
// @route   POST /api/talentusers/:id/education
// @access  Private
exports.addEducation = asyncHandler(async (req, res) => {
  const talentUser = await TalentUser.findById(req.params.id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  if (talentUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to add education",
    });
  }

  talentUser.education.push(req.body);
  await talentUser.save();

  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;

  res.status(201).json({
    success: true,
    message: "Education added successfully",
    data: talentUserResponse,
  });
});

// @desc    Add skill
// @route   POST /api/talentusers/:id/skill
// @access  Private
exports.addSkill = asyncHandler(async (req, res) => {
  const { skill } = req.body;

  if (!skill) {
    return res.status(400).json({
      success: false,
      message: "Skill is required",
    });
  }

  const talentUser = await TalentUser.findById(req.params.id);

  if (!talentUser) {
    return res.status(404).json({
      success: false,
      message: "Talent user not found",
    });
  }

  if (talentUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to add skill",
    });
  }

  talentUser.skills.push(skill);
  await talentUser.save();

  const talentUserResponse = talentUser.toObject();
  delete talentUserResponse.password;

  res.status(201).json({
    success: true,
    message: "Skill added successfully",
    data: talentUserResponse,
  });
});
