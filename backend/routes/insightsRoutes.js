const express = require("express");
const { generateInsights } = require("../controllers/insightsController");

const router = express.Router();

// Generate AI-powered insights
router.get("/", generateInsights);

module.exports = router;
