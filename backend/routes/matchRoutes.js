const express = require("express");
const { matchCandidates } = require("../controllers/matchController");
const { protect, recruiterOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, recruiterOnly, matchCandidates);

module.exports = router;
