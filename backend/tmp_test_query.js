const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'c:/Users/supek/OneDrive/Desktop/Path-pilot-AI/backend/.env' });

async function testQuery() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'system',
        database: process.env.DB_NAME || 'career_ai'
    });

    try {
        const userId = 1; // Assuming user 1 exists
        const marks_10 = 85;
        const marks_12 = 90;
        const marks_fy = "";
        const marks_sy = "";
        const marks_ty = "";
        const degree = "BCA";
        const strong_subjects = "Math";
        const weak_subjects = "Physics";
        const skills = "Programming";
        const interests = "Gaming";
        const career_interests = "Web Development";
        const financial_condition = "moderate";
        const weekly_study_hours = "10-15";
        const daily_study_time = "Morning";
        
        await connection.query(`INSERT INTO student_profiles 
                (user_id, marks_10, marks_12, marks_fy, marks_sy, marks_ty, degree, strong_subjects, weak_subjects, skills, interests, career_interests, financial_condition, weekly_study_hours, daily_study_time) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                userId, marks_10, marks_12, marks_fy || null, marks_sy || null, marks_ty || null,
                degree, strong_subjects, weak_subjects,
                skills, interests, career_interests,
                financial_condition, weekly_study_hours || '0', daily_study_time
            ]);
            
        console.log("Insert successful");
    } catch (e) {
        console.error("Insert error:", e.message);
    } finally {
        await connection.end();
    }
}
testQuery();
