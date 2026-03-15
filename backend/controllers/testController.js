const db = require('../config/db');

exports.getTests = async (req, res) => {
    try {
        const { career } = req.query;
        let query = 'SELECT * FROM tests';
        const params = [];

        if (career) {
            query += ' WHERE career_path = ?';
            params.push(career);
        }

        const [tests] = await db.query(query, params);
        res.json({ success: true, tests });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.submitTest = async (req, res) => {
    try {
        const userId = req.user.id;
        const { testId, score } = req.body;

        await db.query(
            'INSERT INTO test_results (user_id, test_id, score) VALUES (?, ?, ?)',
            [userId, testId, score]
        );

        res.json({ success: true, message: 'Test result submitted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
