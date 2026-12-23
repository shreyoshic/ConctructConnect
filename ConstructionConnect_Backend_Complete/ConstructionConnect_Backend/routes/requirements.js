const express = require("express");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateToken);

router.post("/", async (req, res) => {
  try {
    const { project_id, required_role, description, location, number_of_workers, required_date } = req.body;
    if (!required_role || !location) {
      return res.status(400).json({ message: "required_role and location are required" });
    }
    const count = number_of_workers === undefined ? 1 : Number(number_of_workers);
    if (!Number.isInteger(count) || count < 1) {
      return res.status(400).json({ message: "number_of_workers must be at least 1" });
    }

    const [result] = await db.execute(
      `INSERT INTO work_requirements
       (posted_by, project_id, required_role, description, location, number_of_workers, required_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.userId, project_id || null, required_role, description || null,
       location, count, required_date || null]
    );
    res.status(201).json({ message: "Work requirement posted", requirementId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not post requirement" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { location, required_role, status } = req.query;
    const conditions = [];
    const params = [];
    if (location) { conditions.push("wr.location LIKE ?"); params.push(`%${location}%`); }
    if (required_role) { conditions.push("wr.required_role LIKE ?"); params.push(`%${required_role}%`); }
    if (status) { conditions.push("wr.status = ?"); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await db.execute(
      `SELECT wr.*, u.name AS posted_by_name, u.role AS posted_by_role
       FROM work_requirements wr JOIN users u ON wr.posted_by = u.user_id
       ${where} ORDER BY wr.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not retrieve requirements" });
  }
});

module.exports = router;
