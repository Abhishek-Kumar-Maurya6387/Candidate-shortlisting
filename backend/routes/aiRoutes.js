const express = require("express");
const { aiShortlist, generateInterviewQuestions } = require("../controllers/aiController");
const { protect, recruiterOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/shortlist", protect, recruiterOnly, aiShortlist);
router.post("/interview-questions", protect, recruiterOnly, generateInterviewQuestions);

module.exports = router;
