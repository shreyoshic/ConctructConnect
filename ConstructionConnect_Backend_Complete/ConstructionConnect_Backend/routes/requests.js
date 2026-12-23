const express = require("express");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateToken);

router.post("/", async (req, res) => {
  try {
    const { receiver_id, project_id, requirement_id, message } = req.body;
    if (!receiver_id || (!project_id && !requirement_id)) {
      return res.status(400).json({ message: "receiver_id and a project_id or requirement_id are required" });
    }
    if (Number(receiver_id) === req.user.userId) {
      return res.status(400).json({ message: "You cannot send a request to yourself" });
    }

    const [result] = await db.execute(
      `INSERT INTO work_requests
       (sender_id, receiver_id, project_id, requirement_id, message)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.userId, receiver_id, project_id || null, requirement_id || null, message || null]
    );

    await db.execute(
      "INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)",
      [receiver_id, "You have received a new work request.", "work_request"]
    );

    res.status(201).json({ message: "Work request sent", requestId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not send request. Check that the receiver and listing exist." });
  }
});

router.get("/mine", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT wr.*,
              s.name AS sender_name, s.role AS sender_role,
              r.name AS receiver_name, r.role AS receiver_role
       FROM work_requests wr
       JOIN users s ON wr.sender_id = s.user_id
       JOIN users r ON wr.receiver_id = r.user_id
       WHERE wr.sender_id = ? OR wr.receiver_id = ?
       ORDER BY wr.request_date DESC`,
      [req.user.userId, req.user.userId]
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not retrieve requests" });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "declined"].includes(status)) {
      return res.status(400).json({ message: "status must be accepted or declined" });
    }

    const [result] = await db.execute(
      "UPDATE work_requests SET status = ? WHERE request_id = ? AND receiver_id = ? AND status = 'pending'",
      [status, req.params.id, req.user.userId]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Pending request not found or you are not its receiver" });
    }

    const [requestRows] = await db.execute(
      "SELECT sender_id FROM work_requests WHERE request_id = ?",
      [req.params.id]
    );
    await db.execute(
      "INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)",
      [requestRows[0].sender_id, `Your work request was ${status}.`, "request_update"]
    );

    res.json({ message: `Request ${status}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not update request" });
  }
});

// Contact details are returned only when the logged-in user is part of an accepted request.
router.get("/:id/contact", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.user_id, u.name, u.phone, u.email
       FROM work_requests wr
       JOIN users u ON u.user_id =
         CASE WHEN wr.sender_id = ? THEN wr.receiver_id ELSE wr.sender_id END
       WHERE wr.request_id = ?
         AND (wr.sender_id = ? OR wr.receiver_id = ?)
         AND wr.status = 'accepted'`,
      [req.user.userId, req.params.id, req.user.userId, req.user.userId]
    );
    if (!rows.length) {
      return res.status(403).json({ message: "Contact details are available only to participants of an accepted request" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not retrieve contact details" });
  }
});

module.exports = router;
