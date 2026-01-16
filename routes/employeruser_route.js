const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploads");
const { protect } = require("../middleware/auth");

const {
  registerEmployerUser,
  loginEmployerUser,
  getAllEmployerUsers,
  getEmployerUserById,
  updateEmployerUser,
  deleteEmployerUser,
  uploadLogo,
} = require("../controllers/employeruser_controller");

// Public routes
router.post("/register", registerEmployerUser);
router.post("/login", loginEmployerUser);
router.get("/", getAllEmployerUsers);
router.get("/:id", getEmployerUserById);

// Protected routes
router.put("/:id", protect, updateEmployerUser);
router.delete("/:id", protect, deleteEmployerUser);
router.post("/upload-logo", protect, upload.single("logo"), uploadLogo);

module.exports = router;
