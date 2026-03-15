const db = require('../config/db');

exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const [users] = await db.query('SELECT name, email, college, course, year FROM users WHERE id = ?', [userId]);
        const [profiles] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);

        res.json({
            success: true,
            user: users[0],
            profile: profiles[0] || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { marks_10, marks_12, skills, interests, financial_condition, daily_study_time } = req.body;

        const [existing] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);

        if (existing.length > 0) {
            await db.query(
                `UPDATE student_profiles SET 
                marks_10 = ?, marks_12 = ?, skills = ?, interests = ?, 
                financial_condition = ?, daily_study_time = ? 
                WHERE user_id = ?`,
                [marks_10, marks_12, skills, interests, financial_condition, daily_study_time, userId]
            );
        } else {
            await db.query(
                `INSERT INTO student_profiles 
                (user_id, marks_10, marks_12, skills, interests, financial_condition, daily_study_time) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [userId, marks_10, marks_12, skills, interests, financial_condition, daily_study_time]
            );
        }

        res.json({ success: true, message: 'Profile updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
