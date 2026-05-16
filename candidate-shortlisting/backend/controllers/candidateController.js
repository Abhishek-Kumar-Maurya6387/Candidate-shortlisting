const Candidate = require("../models/Candidate");

const addCandidate = async (req, res) => {
  const { name, email, skills, experience, bio } = req.body;

  try {
    const normalizedSkills = Array.isArray(skills)
      ? skills.map((skill) => String(skill).trim()).filter(Boolean)
      : [];

    const candidate = await Candidate.create({
      name,
      email,
      skills: normalizedSkills,
      experience,
      bio,
    });

    return res.status(201).json(candidate);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getCandidates = async (req, res) => {
  try {
    const { search, minExp, maxExp } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { skills: { $elemMatch: { $regex: search, $options: "i" } } },
      ];
    }

    if (minExp) query.experience = { ...query.experience, $gte: Number(minExp) };
    if (maxExp) query.experience = { ...query.experience, $lte: Number(maxExp) };

    const candidates = await Candidate.find(query).sort({ createdAt: -1 });
    return res.json(candidates);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getCandidateById = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    return res.json(candidate);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    return res.json({ message: "Candidate deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const saveCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    const alreadySaved = candidate.savedBy.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (alreadySaved) {
      candidate.savedBy = candidate.savedBy.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
    } else {
      candidate.savedBy.push(req.user._id);
    }

    await candidate.save();
    return res.json({ saved: !alreadySaved, candidate });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getSavedCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find({ savedBy: req.user._id }).sort({ createdAt: -1 });
    return res.json(candidates);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addCandidate,
  getCandidates,
  getCandidateById,
  deleteCandidate,
  saveCandidate,
  getSavedCandidates,
};
