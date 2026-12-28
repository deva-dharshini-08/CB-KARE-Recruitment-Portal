
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const getAllowedAdminEmails = () =>
  (process.env.ADMIN_EMAILS || process.env.AUTHORIZED_ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

// Admin Login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password.",
      });
    }

    // Find admin
    const admin = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "admin",
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Admin login failed.",
    });
  }
};

// Admin Google OAuth Login
const adminGoogleLogin = async (req, res) => {
  try {
    const { accessToken, credential } = req.body;
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const allowedEmails = getAllowedAdminEmails();

    if (!googleClientId || allowedEmails.length === 0) {
      return res.status(500).json({
        success: false,
        message: "Google admin authentication is not configured on the server.",
      });
    }

    if (!accessToken && !credential) {
      return res.status(400).json({
        success: false,
        message: "Google authentication token is required.",
      });
    }

    const oauthClient = new OAuth2Client(googleClientId);
    let email = "";
    let emailVerified = false;
    let displayName = "";

    if (credential) {
      const ticket = await oauthClient.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
      });
      const payload = ticket.getPayload();
      email = String(payload?.email || "").trim().toLowerCase();
      emailVerified = Boolean(payload?.email_verified);
      displayName = payload?.name || "";
    } else {
      const tokenInfo = await oauthClient.getTokenInfo(accessToken);

      if (tokenInfo.aud !== googleClientId && tokenInfo.azp !== googleClientId) {
        return res.status(401).json({
          success: false,
          message: "Google token audience mismatch.",
        });
      }

      email = String(tokenInfo.email || "").trim().toLowerCase();
      emailVerified =
        tokenInfo.email_verified === true ||
        tokenInfo.email_verified === "true";

      try {
        oauthClient.setCredentials({ access_token: accessToken });
        const userInfoResponse = await oauthClient.request({
          url: "https://www.googleapis.com/oauth2/v3/userinfo",
        });
        displayName = userInfoResponse?.data?.name || "";
      } catch {
        displayName = "";
      }
    }

    if (!email || !emailVerified) {
      return res.status(401).json({
        success: false,
        message: "Google account email is not verified.",
      });
    }

    if (!allowedEmails.includes(email)) {
      console.warn(
        `[Google Auth] Access denied for "${email}". Authorised allowlist count: ${allowedEmails.length}`
      );
      return res.status(403).json({
        success: false,
        message: `Access denied. The Google account (${email}) is not authorised for admin access.`,
      });
    }

    const existingAdmin = await User.findOne({ email, role: "admin" });

    const token = jwt.sign(
      {
        id: existingAdmin?._id || email,
        email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin Google login successful.",
      token,
      admin: {
        id: existingAdmin?._id || email,
        name: existingAdmin?.name || displayName || email.split("@")[0],
        email,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin Google Login Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired Google authentication token.",
    });
  }
};

module.exports = { adminLogin, adminGoogleLogin };
