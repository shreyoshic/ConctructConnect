const express = require("express");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateToken);

// Create or update the logged-in user's profile.
router.put("/me", async (req, res) => {
  try {
    const { qualifications, specialisation, experience_years, location, availability, bio } = req.body;
    const years = experience_years === undefined ? 0 : Number(experience_years);

    if (!Number.isInteger(years) || years < 0) {
      return res.status(400).json({ message: "experience_years must be a non-negative integer" });
    }

    await db.execute(
      `INSERT INTO profiles
       (user_id, qualifications, specialisation, experience_years, location, availability, bio)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       qualifications=VALUES(qualifications),
       specialisation=VALUES(specialisation),
       experience_years=VALUES(experience_years),
       location=VALUES(location),
       availability=VALUES(availability),
       bio=VALUES(bio)`,
      [
        req.user.userId, qualifications || null, specialisation || null, years,
        location || null, availability || "available", bio || null
      ]
    );

    res.json({ message: "Profile saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not save profile" });
  }
});

// Get own profile, including own phone number.
router.get("/me", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.user_id, u.name, u.email, u.phone, u.role,
              p.qualifications, p.specialisation, p.experience_years,
              p.location, p.availability, p.bio,
(
  SELECT GROUP_CONCAT(s.skill_name SEPARATOR ', ')
  FROM user_skills us
  JOIN skills s ON s.skill_id = us.skill_id
  WHERE us.user_id = u.user_id
) AS skills
       FROM users u LEFT JOIN profiles p ON u.user_id = p.user_id
       WHERE u.user_id = ?`,
      [req.user.userId]
    );
    res.json(rows[0] || null);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not retrieve profile" });
  }
});

// Search profiles. Contact details are deliberately not returned here.
router.get("/", async (req, res) => {
  try {
    const { role, skill, location, availability } = req.query;
    const conditions = [];
    const params = [];

    if (role) { conditions.push("u.role = ?"); params.push(role); }
    if (location) { conditions.push("p.location LIKE ?"); params.push(`%${location}%`); }
    if (availability) { conditions.push("p.availability = ?"); params.push(availability); }
    if (skill) {
      conditions.push(`EXISTS (
        SELECT 1 FROM user_skills us
        JOIN skills s ON s.skill_id = us.skill_id
        WHERE us.user_id = u.user_id AND s.skill_name LIKE ?
      )`);
      params.push(`%${skill}%`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await db.execute(
      `SELECT u.user_id, u.name, u.role,
              p.qualifications, p.specialisation, p.experience_years,
              p.location, p.availability, p.bio
       FROM users u LEFT JOIN profiles p ON u.user_id = p.user_id
       ${where} ORDER BY u.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Profile search failed" });
  }
});

// Replace the logged-in user's skill list.
router.put("/me/skills", async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { skills } = req.body;
    if (!Array.isArray(skills) || skills.some(s => typeof s !== "string" || !s.trim())) {
      return res.status(400).json({ message: "skills must be an array of skill names" });
    }

    await connection.beginTransaction();
    await connection.execute("DELETE FROM user_skills WHERE user_id = ?", [req.user.userId]);

    for (const skillName of [...new Set(skills.map(s => s.trim()))]) {
      await connection.execute("INSERT IGNORE INTO skills (skill_name) VALUES (?)", [skillName]);
      const [skillRows] = await connection.execute("SELECT skill_id FROM skills WHERE skill_name = ?", [skillName]);
      await connection.execute(
        "INSERT INTO user_skills (user_id, skill_id) VALUES (?, ?)",
        [req.user.userId, skillRows[0].skill_id]
      );
    }

    await connection.commit();
    res.json({ message: "Skills updated successfully" });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Could not update skills" });
  } finally {
    connection.release();
  }
});

module.exports = router;
