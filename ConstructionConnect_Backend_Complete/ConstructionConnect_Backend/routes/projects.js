const express = require("express");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateToken);

router.post("/", async (req, res) => {
  try {
    if (!["client", "engineer", "contractor"].includes(req.user.role)) {
      return res.status(403).json({ message: "Your role cannot post projects" });
    }
    const { title, description, location, project_type, requirements, start_date } = req.body;
    if (!title || !location) {
      return res.status(400).json({ message: "title and location are required" });
    }

    const [result] = await db.execute(
      `INSERT INTO projects
       (posted_by, title, description, location, project_type, requirements, start_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.userId, title, description || null, location, project_type || null,
       requirements || null, start_date || null]
    );
    res.status(201).json({ message: "Project created", projectId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not create project" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { location, status } = req.query;
    const conditions = [];
    const params = [];
    if (location) { conditions.push("p.location LIKE ?"); params.push(`%${location}%`); }
    if (status) { conditions.push("p.status = ?"); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await db.execute(
      `SELECT p.*, u.name AS posted_by_name, u.role AS posted_by_role
       FROM projects p JOIN users u ON p.posted_by = u.user_id
       ${where} ORDER BY p.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not retrieve projects" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { title, description, location, project_type, requirements, start_date, status } = req.body;
    const [result] = await db.execute(
      `UPDATE projects SET
       title=COALESCE(?, title), description=COALESCE(?, description),
       location=COALESCE(?, location), project_type=COALESCE(?, project_type),
       requirements=COALESCE(?, requirements), start_date=COALESCE(?, start_date),
       status=COALESCE(?, status)
       WHERE project_id=? AND posted_by=?`,
      [title ?? null, description ?? null, location ?? null, project_type ?? null,
       requirements ?? null, start_date ?? null, status ?? null, req.params.id, req.user.userId]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Project not found or not yours" });
    res.json({ message: "Project updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not update project" });
  }
});

module.exports = router;
