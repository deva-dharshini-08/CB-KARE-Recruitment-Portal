export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "" : "http://localhost:5000");

export const BENEFITS = [
  { iconKey: "trophy", label: "Presidential Opportunity" },
  { iconKey: "users", label: "Leadership Skills" },
  { iconKey: "gift", label: "Exclusive Swags" },
  { iconKey: "briefcase", label: "Industry Access" },
  { iconKey: "graduationCap", label: "Discounted Courses" },
  { iconKey: "award", label: "Certificate & Recognition" },
  { iconKey: "rocket", label: "Lead Our Initiatives" },
];

export const POSITIONS = [
  {
    title: "Technical",
    teams: [
      "Technical Team",
      "Web Development Team",
      "Competitive Team",
    ],
  },
  {
    title: "Creative",
    teams: [
      "Content Writing Team",
      "UI/UX Designing Team",
      "Media Team",
    ],
  },
  {
    title: "Management",
    teams: ["Event Management Team"],
  },
];

export const DOMAINS = [
  "Technical Team",
  "Web Development Team",
  "Competitive Team",
  "UI/UX Designing Team",
  "Content Writing Team",
  "Media Team",
  "Event Management Team",
];
