
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
      match: /^[\p{L}\p{M} .'-]+$/u,
    },

    registerNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^\d{4,20}$/,
    },

    year: {
      type: String,
      required: true,
      enum: ["1st Year", "2nd Year"],
    },

    institutionalEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    department: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
      match: /^[\p{L}\p{M} ]+$/u,
    },

    section: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 10,
      match: /^[a-zA-Z0-9]+$/,
    },

    primaryRole: {
      type: String,
      required: true,
      trim: true,
    },

    secondaryRole: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: function (value) {
          return !value || value !== this.primaryRole;
        },
        message: "Primary and secondary roles must be different",
      },
    },

    domains: {
      type: [String],
      required: true,
      validate: [
        {
          validator: (domains) => domains.length > 0,
          message: "Please select at least one domain",
        },
        {
          validator: function (domains) {
            return (
              domains.includes(this.primaryRole) &&
              (!this.secondaryRole || domains.includes(this.secondaryRole)) &&
              new Set(domains).size === domains.length
            );
          },
          message: "Selected domains do not match the chosen roles",
        },
      ],
    },

    skills: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 1000,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 1000,
    },

    portfolioUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: function (value) {
          if (!value) return true;

          const urls = value.split(",").map((url) => url.trim());

          return urls.every((url) => {
            try {
              const parsedUrl = new URL(url);
              return (
                ["http:", "https:"].includes(parsedUrl.protocol) &&
                parsedUrl.hostname.includes(".")
              );
            } catch {
              return false;
            }
          });
        },
        message: "Please provide valid portfolio URLs",
      },
    },

    status: {
      type: String,
      enum: ["Pending", "Shortlisted", "Rejected"],
      default: "Pending",
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
