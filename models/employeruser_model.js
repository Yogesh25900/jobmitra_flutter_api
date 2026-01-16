const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Nested schema for social links
const socialLinksSchema = new mongoose.Schema({
  linkedin: {
    type: String,
    default: "",
    trim: true,
  },
  facebook: {
    type: String,
    default: "",
    trim: true,
  },
  twitter: {
    type: String,
    default: "",
    trim: true,
  },
}, { _id: false });

// Main Employer User schema
const employerUserSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: [true, "Company name is required"],
    minlength: 2,
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please add a valid email",
    ],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: 3,
    select: false, // Don't include password in queries by default
  },
  phoneNumber: {
    type: String,
    trim: true,
    default: null,
  },
  website: {
    type: String,
    default: "",
    trim: true,
  },
  industry: {
    type: String,
    default: "",
    trim: true,
  },
  location: {
    type: String,
    default: "",
    trim: true,
  },
  companySize: {
    type: String,
    default: "",
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
  contactName: {
    type: String,
    default: "",
    trim: true,
  },
  contactEmail: {
    type: String,
    default: "",
    trim: true,
  },
  logoPath: {
    type: String,
    default: "",
    trim: true,
  },
  role: {
    type: String,
    enum: ["employer"],
    default: "employer",
  },
  socialLinks: {
    type: socialLinksSchema,
    default: {
      linkedin: "",
      facebook: "",
      twitter: "",
    },
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  googleId: {
    type: String,
    default: null,
    trim: true,
  },
  googleProfilePicture: {
    type: String,
    default: "",
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Encrypt password using bcrypt before saving
employerUserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
employerUserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Match user entered password to hashed password in database
employerUserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("EmployerUser", employerUserSchema);
