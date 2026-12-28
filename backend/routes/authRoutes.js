
const express = require("express");
const router = express.Router();

const {
  adminLogin,
  adminGoogleLogin,
} = require("../controllers/authController");

// Admin login route
router.post("/login", adminLogin);

// Admin Google OAuth login route
router.post("/google", adminGoogleLogin);

module.exports = router;
