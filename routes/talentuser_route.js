const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploads");
const { protect } = require("../middleware/auth");

const {
  registerTalentUser,
  loginTalentUser,
  getAllTalentUsers,
  getTalentUserById,
  updateTalentUser,
  deleteTalentUser,
  uploadProfilePicture,
  uploadCV,
  addExperience,
  addEducation,
  addSkill,
} = require("../controllers/talentuser_controller");

// Public routes
router.post("/register", registerTalentUser);
router.post("/login", loginTalentUser);
router.get("/", getAllTalentUsers);
router.get("/:id", getTalentUserById);

// Protected routes
router.put("/:id", protect, updateTalentUser);
router.delete("/:id", protect, deleteTalentUser);
router.post("/upload-profile", protect, upload.single("profilePicture"), uploadProfilePicture);
router.post("/upload-cv", protect, upload.single("cv"), uploadCV);

// Experience, Education, and Skills routes
router.post("/:id/experience", protect, addExperience);
router.post("/:id/education", protect, addEducation);
router.post("/:id/skill", protect, addSkill);

module.exports = router;
