const express = require("express");
const {
  addCandidate,
  getCandidates,
  getCandidateById,
  deleteCandidate,
  saveCandidate,
  getSavedCandidates,
} = require("../controllers/candidateController");
const { protect, recruiterOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getCandidates);
router.post("/", protect, addCandidate);
router.get("/saved", protect, recruiterOnly, getSavedCandidates);
router.get("/:id", protect, getCandidateById);
router.delete("/:id", protect, recruiterOnly, deleteCandidate);
router.post("/:id/save", protect, recruiterOnly, saveCandidate);

module.exports = router;
