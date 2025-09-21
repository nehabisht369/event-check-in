const express = require("express");
const {
  registerOrganizer,
  loginOrganizer,
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/authController");
const { protect } = require("../middlewares/auth");

const router = express.Router();

// Public routes
router.post("/register", registerOrganizer);
router.post("/login", loginOrganizer);

// Protected routes
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

module.exports = router;
