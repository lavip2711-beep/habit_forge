
const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
// ===================================
// GET CALENDAR COMPLETION HISTORY
// ===================================

router.get("/calendar", authMiddleware, async (req, res) => {
    try {
        const [history] = await db.query(
            `SELECT 
                habit_logs.completion_date,
                habits.habit_name
             FROM habit_logs
             INNER JOIN habits
             ON habit_logs.habit_id = habits.id
             WHERE habits.user_id = ?
             AND habit_logs.status = TRUE
             ORDER BY habit_logs.completion_date ASC`,
            [req.user.id]
        );

        res.json({
            success: true,
            history: history
        });

    } catch (error) {
        console.error("Calendar Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET ALL HABITS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const [habits] = await db.query(
            "SELECT * FROM habits WHERE user_id = ? ORDER BY id DESC",
            [req.user.id]
        );

        res.json({ success: true, habits });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ADD HABIT
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { habit_name, description, frequency } = req.body;

        if (!habit_name) {
            return res.status(400).json({
                success: false,
                message: "Habit name is required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO habits (user_id, habit_name, description, frequency) VALUES (?, ?, ?, ?)",
            [req.user.id, habit_name, description || "", frequency || "Daily"]
        );

        res.status(201).json({
            success: true,
            message: "Habit added successfully!",
            habitId: result.insertId
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// UPDATE HABIT
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { habit_name, description, frequency } = req.body;

        const [result] = await db.query(
            "UPDATE habits SET habit_name = ?, description = ?, frequency = ? WHERE id = ? AND user_id = ?",
            [habit_name, description || "", frequency || "Daily", req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Habit not found"
            });
        }

        res.json({ success: true, message: "Habit updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE HABIT
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM habits WHERE id = ? AND user_id = ?",
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Habit not found"
            });
        }

        res.json({ success: true, message: "Habit deleted successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// COMPLETE HABIT (10 XP)
router.post("/:id/complete", authMiddleware, async (req, res) => {
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [habits] = await connection.query(
            "SELECT id FROM habits WHERE id = ? AND user_id = ?",
            [req.params.id, req.user.id]
        );

        if (habits.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: "Habit not found"
            });
        }

        const [result] = await connection.query(
            "INSERT IGNORE INTO habit_logs (habit_id, completion_date, status) VALUES (?, CURDATE(), TRUE)",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(409).json({
                success: false,
                message: "Habit already completed today"
            });
        }

        await connection.query(
            "UPDATE users SET xp = xp + 10, level = FLOOR((xp + 10) / 100) + 1 WHERE id = ?",
            [req.user.id]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Habit completed! You earned 10 XP."
        });

    } catch (error) {
        if (connection) await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
