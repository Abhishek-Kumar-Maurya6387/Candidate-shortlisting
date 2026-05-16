const Candidate = require("../models/Candidate");

const callOpenRouter = async (prompt) => {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5173",
      "X-Title": "Candidate Shortlisting System",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1500,
    }),
  });

  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data.error?.message || "OpenRouter request failed");
  }

  return data.choices?.[0]?.message?.content || "No AI recommendation returned.";
};

const aiShortlist = async (req, res) => {
  const { requiredSkills = [], minExperience = 0, preferredSkills = [] } = req.body;

  try {
    const candidates = await Candidate.find({
      experience: { $gte: Number(minExperience) || 0 },
    });

    if (candidates.length === 0) {
      return res.json({ result: "No candidates found matching the experience criteria." });
    }

    const candidateList = candidates
      .map(
        (c, i) =>
          `${i + 1}. ${c.name} | Skills: ${c.skills.join(", ")} | Experience: ${c.experience} years | Bio: ${c.bio || "N/A"}`
      )
      .join("\n");

    const prompt = `
You are an expert HR recruiter AI. Analyze the following candidates and rank them for the job.

JOB REQUIREMENTS:
- Required Skills: ${requiredSkills.join(", ")}
- Minimum Experience: ${minExperience} years
- Preferred Skills: ${preferredSkills.join(", ") || "None"}

CANDIDATES:
${candidateList}

Please:
1. Rank all candidates from best to worst fit
2. Give each a match score out of 100
3. Explain why each candidate is or is not a good fit
4. Suggest top 3 candidates clearly

Format your response clearly with sections for each candidate.
`;

    const aiResult = await callOpenRouter(prompt);
    return res.json({ result: aiResult, candidateCount: candidates.length });
  } catch (error) {
    return res.status(500).json({ message: "AI Error: " + error.message });
  }
};

const generateInterviewQuestions = async (req, res) => {
  const { candidateId, jobRole, requiredSkills } = req.body;

  try {
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    const prompt = `
Generate 8 targeted interview questions for the following candidate applying for a ${jobRole || "Software Developer"} role.

Candidate Profile:
- Name: ${candidate.name}
- Skills: ${candidate.skills.join(", ")}
- Experience: ${candidate.experience} years
- Bio: ${candidate.bio || "N/A"}

Required Skills for Job: ${requiredSkills?.length ? requiredSkills.join(", ") : "General"}

Generate a mix of:
- 3 Technical questions based on their skills
- 2 Experience-based questions
- 2 Problem-solving questions
- 1 Culture fit question

Format as a numbered list with difficulty level (Easy/Medium/Hard) for each.
`;

    const questions = await callOpenRouter(prompt);
    return res.json({ questions, candidateName: candidate.name });
  } catch (error) {
    return res.status(500).json({ message: "AI Error: " + error.message });
  }
};

module.exports = { aiShortlist, generateInterviewQuestions };
