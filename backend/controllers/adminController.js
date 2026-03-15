const db = require('../config/db');

exports.addResource = async (req, res) => {
    try {
        const { title, link, career_path, difficulty, platform, price_type, price } = req.body;
        await db.query(
            `INSERT INTO resources (title, link, career_path, difficulty, platform, price_type, price) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [title, link, career_path, difficulty, platform, price_type, price]
        );
        res.status(201).json({ success: true, message: 'Resource added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.deleteResource = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM resources WHERE id = ?', [id]);
        res.json({ success: true, message: 'Resource deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.addTest = async (req, res) => {
    try {
        const { question, optionA, optionB, optionC, optionD, correct_option, career_path } = req.body;
        await db.query(
            `INSERT INTO tests (question, optionA, optionB, optionC, optionD, correct_option, career_path) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [question, optionA, optionB, optionC, optionD, correct_option, career_path]
        );
        res.status(201).json({ success: true, message: 'Test added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
