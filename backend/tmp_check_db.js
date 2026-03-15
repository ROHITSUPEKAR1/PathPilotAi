const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config({ path: 'c:/Users/supek/OneDrive/Desktop/Path-pilot-AI/backend/.env' });

async function checkSchema() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'system',
        database: process.env.DB_NAME || 'career_ai'
    });

    try {
        let output = "";
        const [rows] = await connection.query('SHOW TABLES');
        output += "Tables: " + JSON.stringify(rows) + "\n";

        const [users] = await connection.query('DESCRIBE users');
        output += "Users: " + users.map(u => u.Field).join(", ") + "\n";
        
        const [profiles] = await connection.query('DESCRIBE student_profiles');
        output += "student_profiles: " + profiles.map(u => u.Field).join(", ") + "\n";

        fs.writeFileSync('db_out.txt', output, 'utf8');
    } catch (e) {
        fs.writeFileSync('db_out.txt', 'Error: ' + e.message, 'utf8');
    } finally {
        await connection.end();
    }
}
checkSchema();
