const asyncHandler = require("../middleware/async");
const EmployerUser = require("../models/employeruser_model");
const path = require("path");
const fs = require("fs");

// Helper function to send token response
const sendTokenResponse = (employerUser, statusCode, res) => {
  const token = employerUser.getSignedJwtToken();
  const employerUserResponse = employerUser.toObject();
  delete employerUserResponse.password;
  res.status(statusCode).json({
    success: true,
    token,
    data: employerUserResponse,
  });
};

// @desc    Register a new employer user
// @route   POST /api/employerusers/register
// @access  Public
exports.registerEmployerUser = asyncHandler(async (req, res) => {
  const { companyName, email, password, phoneNumber } = req.body;

  // Validation
  if (!companyName || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide company name, email, and password",
    });
  }

  // Check if email already exists
  const existingEmail = await EmployerUser.findOne({ email: email.toLowerCase() });
  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: "Email already registered",
    });
  }

  // Create the employer user
  const employerUser = await EmployerUser.create({
    companyName,
    email: email.toLowerCase(),
    password,
    phoneNumber,
  });

  sendTokenResponse(employerUser, 201, res);
});

// @desc    Login employer user
// @route   POST /api/employerusers/login
// @access  Public
exports.loginEmployerUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide email and password",
    });
  }

  // Check if employer user exists
  const employerUser = await EmployerUser.findOne({ email: email.toLowerCase() }).select("+password");

  if (!employerUser || !(await employerUser.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  sendTokenResponse(employerUser, 200, res);
});

// @desc    Get all employer users
// @route   GET /api/employerusers
// @access  Public
exports.getAllEmployerUsers = asyncHandler(async (req, res) => {
  const employerUsers = await EmployerUser.find().select("-password");

  res.status(200).json({
    success: true,
    count: employerUsers.length,
    data: employerUsers,
  });
});

// @desc    Get an employer user by ID
// @route   GET /api/employerusers/:id
// @access  Public
exports.getEmployerUserById = asyncHandler(async (req, res) => {
  const employerUser = await EmployerUser.findById(req.params.id).select("-password");

  if (!employerUser) {
    return res.status(404).json({
      success: false,
      message: "Employer user not found",
    });
  }

  res.status(200).json({
    success: true,
    data: employerUser,
  });
});

// @desc    Update an employer user
// @route   PUT /api/employerusers/:id
// @access  Private
exports.updateEmployerUser = asyncHandler(async (req, res) => {
  const {
    companyName,
    email,
    phoneNumber,
    website,
    industry,
    location,
    companySize,
    description,
    contactName,
    contactEmail,
    socialLinks,
  } = req.body;

  const employerUser = await EmployerUser.findById(req.params.id);

  if (!employerUser) {
    return res.status(404).json({
      success: false,
      message: "Employer user not found",
    });
  }

  // Authorization check: Make sure user is updating their own profile
  if (employerUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to update this profile",
    });
  }

  // Update fields
  if (companyName) employerUser.companyName = companyName;
  if (email) employerUser.email = email.toLowerCase();
  if (phoneNumber) employerUser.phoneNumber = phoneNumber;
  if (website) employerUser.website = website;
  if (industry) employerUser.industry = industry;
  if (location) employerUser.location = location;
  if (companySize) employerUser.companySize = companySize;
  if (description) employerUser.description = description;
  if (contactName) employerUser.contactName = contactName;
  if (contactEmail) employerUser.contactEmail = contactEmail;
  if (socialLinks) employerUser.socialLinks = socialLinks;

  await employerUser.save();

  const employerUserResponse = employerUser.toObject();
  delete employerUserResponse.password;

  res.status(200).json({
    success: true,
    message: "Employer user updated successfully",
    data: employerUserResponse,
  });
});

// @desc    Delete an employer user
// @route   DELETE /api/employerusers/:id
// @access  Private
exports.deleteEmployerUser = asyncHandler(async (req, res) => {
  const employerUser = await EmployerUser.findById(req.params.id);

  if (!employerUser) {
    return res.status(404).json({
      success: false,
      message: "Employer user not found",
    });
  }

  // Authorization check: Make sure user is deleting their own profile
  if (employerUser._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to delete this profile",
    });
  }

  await EmployerUser.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Employer user deleted successfully",
  });
});

// @desc    Upload company logo
// @route   POST /api/employerusers/upload-logo
// @access  Private
exports.uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  const employerUser = await EmployerUser.findById(req.user._id);

  if (!employerUser) {
    return res.status(404).json({
      success: false,
      message: "Employer user not found",
    });
  }

  // Delete old logo if exists
  if (employerUser.logoPath && employerUser.logoPath !== "") {
    const oldLogoPath = path.join(__dirname, "..", employerUser.logoPath);
    if (fs.existsSync(oldLogoPath)) {
      fs.unlinkSync(oldLogoPath);
    }
  }

  employerUser.logoPath = `/uploads/${req.file.filename}`;
  await employerUser.save();

  const employerUserResponse = employerUser.toObject();
  delete employerUserResponse.password;

  res.status(200).json({
    success: true,
    message: "Company logo uploaded successfully",
    data: employerUserResponse,
  });
});
