const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'c:/Users/supek/OneDrive/Desktop/Path-pilot-AI/backend/.env' });

async function fix() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'system',
        database: process.env.DB_NAME || 'career_ai'
    });

    try {
        await connection.query("ALTER TABLE student_profiles MODIFY COLUMN weekly_study_hours VARCHAR(50);");
        console.log("Fixed weekly_study_hours column type");
    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await connection.end();
    }
}
fix();
