const db = require('../config/db');

exports.getResources = async (req, res) => {
    try {
        const { career, difficulty, price_type } = req.query;
        let query = 'SELECT * FROM resources WHERE 1=1';
        const params = [];

        if (career) {
            query += ' AND career_path = ?';
            params.push(career);
        }
        if (difficulty) {
            query += ' AND difficulty = ?';
            params.push(difficulty);
        }
        if (price_type) {
            query += ' AND price_type = ?';
            params.push(price_type);
        }

        const [resources] = await db.query(query, params);
        res.json({ success: true, resources });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
