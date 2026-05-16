const Candidate = require("../models/Candidate");

const normalize = (value) => String(value).trim().toLowerCase();

const matchCandidates = async (req, res) => {
  const { requiredSkills = [], minExperience = 0, preferredSkills = [] } = req.body;

  try {
    const candidates = await Candidate.find({
      experience: { $gte: Number(minExperience) || 0 },
    });

    const requiredSet = new Set(requiredSkills.map(normalize).filter(Boolean));
    const preferredSet = new Set(preferredSkills.map(normalize).filter(Boolean));

    const results = candidates.map((candidate) => {
      const reqMatched = candidate.skills.filter((skill) => requiredSet.has(normalize(skill)));
      const prefMatched = candidate.skills.filter((skill) => preferredSet.has(normalize(skill)));

      const requiredScore = requiredSet.size > 0 ? reqMatched.length / requiredSet.size : 0;
      const preferredScore = preferredSet.size > 0 ? prefMatched.length / preferredSet.size : 0;
      const totalScore = Math.round((requiredScore * 0.7 + preferredScore * 0.3) * 100);

      let matchLevel = "Low";
      if (totalScore >= 70) matchLevel = "High";
      else if (totalScore >= 40) matchLevel = "Medium";

      return {
        ...candidate.toObject(),
        matchScore: totalScore,
        matchLevel,
        matchedRequired: reqMatched,
        matchedPreferred: prefMatched,
      };
    });

    results.sort((a, b) => b.matchScore - a.matchScore);
    return res.json(results);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { matchCandidates };
