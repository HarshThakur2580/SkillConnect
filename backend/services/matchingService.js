/**
 * Skill Matching Algorithm Service
 *
 * Match Percentage = (Number of Matching Required Skills / Total Required Skills) * 100
 */

const normalizeSkill = (skill) => String(skill || '').trim().toLowerCase();

/**
 * Extract normalized skill names from a User's skills array.
 */
const extractUserSkillNames = (user) => {
  if (!user || !Array.isArray(user.skills)) return [];
  return user.skills
    .map((s) => (typeof s === 'string' ? s : s?.name))
    .filter(Boolean);
};

/**
 * Compute match score between a student's skills and a project's required skills.
 */
const calculateProjectMatch = (userSkillsInput, projectRequiredSkills = []) => {
  const userSkillNames = Array.isArray(userSkillsInput)
    ? userSkillsInput.map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean)
    : [];

  const required = Array.isArray(projectRequiredSkills)
    ? projectRequiredSkills.filter(Boolean)
    : [];

  if (required.length === 0) {
    return {
      matchPercentage: 100,
      matchingSkills: [],
      missingSkills: [],
    };
  }

  const normalizedUserSet = new Set(userSkillNames.map(normalizeSkill));
  const matchingSkills = [];
  const missingSkills = [];

  for (const reqSkill of required) {
    if (normalizedUserSet.has(normalizeSkill(reqSkill))) {
      matchingSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  const matchPercentage = Math.round((matchingSkills.length / required.length) * 100);

  return {
    matchPercentage,
    matchingSkills,
    missingSkills,
  };
};

/**
 * Compute teammate recommendation score between a target student and a candidate student.
 * Considers:
 *  1) Skills needed by the target student's open projects that the candidate possesses.
 *  2) Complementary skills the candidate has that the target student does not have.
 *  3) Shared interests / same college bonus.
 */
const calculateTeammateMatch = (currentUser, candidate, neededSkillsFromMyProjects = []) => {
  const mySkills = extractUserSkillNames(currentUser);
  const candidateSkills = extractUserSkillNames(candidate);

  const mySkillSet = new Set(mySkills.map(normalizeSkill));
  const candidateSkillMap = new Map();
  candidateSkills.forEach((s) => candidateSkillMap.set(normalizeSkill(s), s));

  const complementarySkills = candidateSkills.filter(
    (s) => !mySkillSet.has(normalizeSkill(s))
  );
  const sharedSkills = candidateSkills.filter((s) => mySkillSet.has(normalizeSkill(s)));

  // If the current user has projects with unmet skills, prioritize those
  const uniqueNeeded = [...new Set(neededSkillsFromMyProjects.filter(Boolean))];
  if (uniqueNeeded.length > 0) {
    const projectMatch = calculateProjectMatch(candidateSkills, uniqueNeeded);
    return {
      matchPercentage: projectMatch.matchPercentage,
      matchingSkills: projectMatch.matchingSkills,
      missingSkills: projectMatch.missingSkills,
      complementarySkills,
      sharedSkills,
      basis: 'project_requirements',
    };
  }

  // Otherwise calculate complementarity + shared interest score
  const myInterests = new Set((currentUser.interests || []).map(normalizeSkill));
  const sharedInterests = (candidate.interests || []).filter((i) =>
    myInterests.has(normalizeSkill(i))
  );

  const totalUnique = new Set([
    ...mySkills.map(normalizeSkill),
    ...candidateSkills.map(normalizeSkill),
  ]).size;

  let score = 0;
  if (candidateSkills.length > 0 && totalUnique > 0) {
    const complementaryRatio = complementarySkills.length / Math.max(candidateSkills.length, 1);
    const overlapBonus = sharedSkills.length > 0 ? 15 : 0;
    const interestBonus = Math.min(sharedInterests.length * 10, 20);
    score = Math.min(100, Math.round(complementaryRatio * 65 + overlapBonus + interestBonus));
  }

  return {
    matchPercentage: score,
    matchingSkills: sharedSkills,
    missingSkills: [],
    complementarySkills,
    sharedSkills,
    sharedInterests,
    basis: 'complementary_skills',
  };
};

module.exports = {
  normalizeSkill,
  extractUserSkillNames,
  calculateProjectMatch,
  calculateTeammateMatch,
};
