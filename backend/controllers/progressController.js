const db = require('../config/db');

exports.getProgress = async (req, res) => {
    try {
        const userId = req.user.id;
        const [progress] = await db.query('SELECT * FROM progress WHERE user_id = ?', [userId]);
        res.json({ success: true, progress });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateProgress = async (req, res) => {
    try {
        const userId = req.user.id;
        const { module, status, completion_percent } = req.body;

        const [existing] = await db.query('SELECT * FROM progress WHERE user_id = ? AND module = ?', [userId, module]);

        if (existing.length > 0) {
            await db.query(
                'UPDATE progress SET status = ?, completion_percent = ? WHERE user_id = ? AND module = ?',
                [status, completion_percent, userId, module]
            );
        } else {
            await db.query(
                'INSERT INTO progress (user_id, module, status, completion_percent) VALUES (?, ?, ?, ?)',
                [userId, module, status, completion_percent]
            );
        }

        res.json({ success: true, message: 'Progress updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
