const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Nested schemas
const experienceSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
  },
  company: {
    type: String,
    trim: true,
  },
  period: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  isCurrent: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const educationSchema = new mongoose.Schema({
  degree: {
    type: String,
    trim: true,
  },
  institution: {
    type: String,
    trim: true,
  },
  period: {
    type: String,
    trim: true,
  },
}, { _id: false });

const certificationSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
  },
  issuer: {
    type: String,
    trim: true,
  },
}, { _id: false });

const portfolioSchema = new mongoose.Schema({
  id: {
    type: String,
    trim: true,
  },
  title: {
    type: String,
    trim: true,
  },
  portfolioLink: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
    trim: true,
  },
}, { _id: false });

const linksSchema = new mongoose.Schema({
  linkedin: {
    type: String,
    default: "",
    trim: true,
  },
  github: {
    type: String,
    default: "",
    trim: true,
  },
  portfolio: {
    type: String,
    default: "",
    trim: true,
  },
}, { _id: false });

// Main Talent User schema
const talentUserSchema = new mongoose.Schema({
  fname: {
    type: String,
    required: [true, "First name is required"],
    minlength: 2,
    trim: true,
  },
  lname: {
    type: String,
    required: [true, "Last name is required"],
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
  dateOfBirth: {
    type: String,
    default: null,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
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
  role: {
    type: String,
    enum: ["candidate", "employer"],
    default: "candidate",
  },
  profilePicturePath: {
    type: String,
    default: "",
    trim: true,
  },
  cvPath: {
    type: String,
    default: "",
    trim: true,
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
  location: {
    type: String,
    default: "",
    trim: true,
  },
  title: {
    type: String,
    default: "",
    trim: true,
  },
  summary: {
    type: String,
    default: "",
    trim: true,
  },
  experiences: {
    type: [experienceSchema],
    default: [],
  },
  education: {
    type: [educationSchema],
    default: [],
  },
  skills: {
    type: [String],
    default: [],
  },
  certifications: {
    type: [certificationSchema],
    default: [],
  },
  portfolio: {
    type: [portfolioSchema],
    default: [],
  },
  links: {
    type: linksSchema,
    default: {
      linkedin: "",
      github: "",
      portfolio: "",
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Encrypt password using bcrypt before saving
talentUserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
talentUserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Match user entered password to hashed password in database
talentUserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("TalentUser", talentUserSchema);
