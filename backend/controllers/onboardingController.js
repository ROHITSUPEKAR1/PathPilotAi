const db = require('../config/db');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

function cleanJson(text) {
    let cleaned = text.trim();
    if (cleaned.startsWith("```json")) cleaned = cleaned.substring(7);
    else if (cleaned.startsWith("```")) cleaned = cleaned.substring(3);
    if (cleaned.endsWith("```")) cleaned = cleaned.substring(0, cleaned.length - 3);
    return cleaned.trim();
}

// ==========================================
// POST /api/onboarding/submit
// Save onboarding answers & predict careers
// ==========================================
exports.submitOnboarding = async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            marks_10, marks_12, marks_fy, marks_sy, marks_ty,
            degree, strong_subjects, weak_subjects,
            skills, interests, career_interests,
            financial_condition, weekly_study_hours, daily_study_time,
            academic_year
        } = req.body;

        // Check if profile exists
        const [existing] = await db.query('SELECT id FROM student_profiles WHERE user_id = ?', [userId]);

        if (existing.length > 0) {
            await db.query(`UPDATE student_profiles SET 
                marks_10 = ?, marks_12 = ?, marks_fy = ?, marks_sy = ?, marks_ty = ?,
                degree = ?, strong_subjects = ?, weak_subjects = ?,
                skills = ?, interests = ?, career_interests = ?,
                financial_condition = ?, weekly_study_hours = ?, daily_study_time = ?
                WHERE user_id = ?`, [
                marks_10, marks_12, marks_fy || null, marks_sy || null, marks_ty || null,
                degree, strong_subjects, weak_subjects,
                skills, interests, career_interests,
                financial_condition, weekly_study_hours || 0, daily_study_time,
                userId
            ]);
        } else {
            await db.query(`INSERT INTO student_profiles 
                (user_id, marks_10, marks_12, marks_fy, marks_sy, marks_ty, degree, strong_subjects, weak_subjects, skills, interests, career_interests, financial_condition, weekly_study_hours, daily_study_time) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                userId, marks_10, marks_12, marks_fy || null, marks_sy || null, marks_ty || null,
                degree, strong_subjects, weak_subjects,
                skills, interests, career_interests,
                financial_condition, weekly_study_hours || 0, daily_study_time
            ]);
        }

        // Update academic year on users table
        if (academic_year) {
            await db.query('UPDATE users SET academic_year = ? WHERE id = ?', [academic_year, userId]);
        }

        // Generate career predictions using Gemini AI
        const prompt = `You are a career counselor AI for Indian college students. Based on the following student profile, predict the top 3 most suitable career paths.

Student Profile:
- Degree: ${degree || 'Not specified'}
- Academic Year: ${academic_year || 'Not specified'}
- 10th Marks: ${marks_10 || 'N/A'}%
- 12th Marks: ${marks_12 || 'N/A'}%
- Current Year Marks: ${marks_fy || marks_sy || marks_ty || 'N/A'}%
- Strong Subjects: ${strong_subjects || 'Not specified'}
- Weak Subjects: ${weak_subjects || 'Not specified'}
- Skills: ${skills || 'Not specified'}
- Interests: ${interests || 'Not specified'}
- Career Interests: ${career_interests || 'Not specified'}
- Weekly Study Hours Available: ${weekly_study_hours || 'Not specified'}

Respond ONLY with a JSON array of exactly 3 objects. Each object must have:
- "title": career name (string)
- "suitability": percentage match 0-100 (number)
- "required_skills": array of 4-5 key skills needed (string array)
- "demand_level": one of "Very High", "High", "Medium" (string)
- "salary_range": annual salary range in INR like "4-8 LPA" (string)
- "description": brief 1-2 sentence why this suits the student (string)`;

        let predictions;

        const fallbackPredictions = [
            { title: "Software Developer", suitability: 88, required_skills: ["JavaScript", "React", "Node.js", "SQL", "Git"], demand_level: "Very High", salary_range: "5-12 LPA", description: "Strong analytical skills and coding interest make this an excellent fit." },
            { title: "Data Analyst", suitability: 74, required_skills: ["Python", "SQL", "Excel", "Statistics", "Power BI"], demand_level: "High", salary_range: "4-8 LPA", description: "Good match for students who enjoy data patterns and problem solving." },
            { title: "UI/UX Designer", suitability: 65, required_skills: ["Figma", "Adobe XD", "CSS", "User Research", "Prototyping"], demand_level: "High", salary_range: "4-10 LPA", description: "Creative interests combined with technical skills open this path." }
        ];

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            predictions = fallbackPredictions;
        } else {
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
                const result = await model.generateContent(prompt);
                const text = result.response.text();
                predictions = JSON.parse(cleanJson(text));
            } catch (aiError) {
                console.warn('Gemini AI failed, using mock predictions:', aiError.message);
                predictions = fallbackPredictions;
            }
        }

        // Cache predictions in DB
        await db.query('DELETE FROM career_predictions WHERE user_id = ?', [userId]);
        await db.query('INSERT INTO career_predictions (user_id, predictions) VALUES (?, ?)', [userId, JSON.stringify(predictions)]);

        res.json({ success: true, predictions });
    } catch (error) {
        console.error('Onboarding error:', error);
        res.status(500).json({ success: false, message: 'Failed to process onboarding' });
    }
};

// ==========================================
// POST /api/onboarding/select-career
// Student selects ONE career goal
// ==========================================
exports.selectCareer = async (req, res) => {
    try {
        const userId = req.user.id;
        const { career } = req.body;

        if (!career) {
            return res.status(400).json({ success: false, message: 'Career selection is required' });
        }

        await db.query('UPDATE users SET selected_career = ? WHERE id = ?', [career, userId]);

        // Get academic year to determine duration options
        const [users] = await db.query('SELECT academic_year FROM users WHERE id = ?', [userId]);
        const year = users[0]?.academic_year || 'FY';

        let durationOptions = [];
        if (year === 'FY') {
            durationOptions = [
                { value: '6_months', label: '6 Month Fast Track', description: 'Intensive accelerated program covering core skills' },
                { value: '2_years', label: '2 Year Deep Learning Plan', description: 'Comprehensive mastery with projects and internship prep' }
            ];
        } else if (year === 'SY') {
            durationOptions = [
                { value: '6_months', label: '6 Month Plan', description: 'Focused skill building with practical projects' },
                { value: '1_year', label: '1 Year Plan', description: 'Balanced learning with portfolio development' }
            ];
        } else {
            durationOptions = [
                { value: '3_months', label: '3 Month Intensive', description: 'Job-ready crash course with interview prep' },
                { value: '6_months', label: '6 Month Job Preparation', description: 'Thorough preparation with mock interviews and projects' }
            ];
        }

        res.json({ success: true, career, durationOptions });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to select career' });
    }
};

// ==========================================
// POST /api/onboarding/select-duration
// Student selects learning duration → generate roadmap
// ==========================================
exports.selectDuration = async (req, res) => {
    try {
        const userId = req.user.id;
        const { duration } = req.body;

        await db.query('UPDATE users SET learning_duration = ?, onboarding_complete = TRUE WHERE id = ?', [duration, userId]);

        // Get user details to generate roadmap
        const [users] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
        const user = users[0];

        const [profiles] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);
        const profile = profiles[0] || {};

        // Determine total months
        const durationMap = { '3_months': 3, '6_months': 6, '1_year': 12, '2_years': 24 };
        const totalMonths = durationMap[duration] || 6;

        // Generate the adaptive roadmap
        const difficultyLevel = user.academic_year === 'FY' ? 'foundation' :
                                user.academic_year === 'SY' ? 'intermediate' : 'advanced';

        const prompt = `You are an AI career mentor for Indian college students. Generate a detailed learning roadmap.

Student Context:
- Career Goal: ${user.selected_career}
- Academic Year: ${user.academic_year}
- Duration: ${totalMonths} months
- Difficulty: ${difficultyLevel}
- Strong Subjects: ${profile.strong_subjects || 'Not specified'}
- Weak Subjects: ${profile.weak_subjects || 'Not specified'}
- Weekly Study Hours: ${profile.weekly_study_hours || 10}
- Financial Condition: ${profile.financial_condition || 'moderate'}

Generate a roadmap for Month 1 ONLY (4 weeks). Each week must have 5 days of tasks.

Respond ONLY with a JSON object:
{
  "month_title": "Month 1: Foundation",
  "weeks": [
    {
      "week": 1,
      "theme": "Getting Started with ...",
      "days": [
        { "day": 1, "concept": "...", "task": "...", "duration_hours": 2 },
        { "day": 2, "concept": "...", "task": "...", "duration_hours": 2 },
        { "day": 3, "concept": "...", "task": "...", "duration_hours": 2 },
        { "day": 4, "concept": "...", "task": "...", "duration_hours": 2 },
        { "day": 5, "concept": "...", "task": "...", "duration_hours": 2 }
      ],
      "practice_task": "...",
      "mini_project": "..."
    }
  ],
  "portfolio_milestone": "..."
}`;

        let roadmapData;

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            roadmapData = generateMockRoadmap(user.selected_career, difficultyLevel);
        } else {
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
                const result = await model.generateContent(prompt);
                const text = result.response.text();
                roadmapData = JSON.parse(cleanJson(text));
            } catch (aiError) {
                console.warn('Gemini AI failed, using mock roadmap:', aiError.message);
                roadmapData = generateMockRoadmap(user.selected_career, difficultyLevel);
            }
        }

        // Store each week in the adaptive_roadmaps table
        if (roadmapData.weeks) {
            for (const week of roadmapData.weeks) {
                await db.query(
                    `INSERT INTO adaptive_roadmaps 
                    (user_id, career, duration, academic_year, month_number, week_number, day_tasks, concepts, practice_tasks, mini_project, portfolio_milestone, difficulty) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        userId, user.selected_career, duration, user.academic_year,
                        1, week.week,
                        JSON.stringify(week.days),
                        week.theme || '',
                        week.practice_task || '',
                        week.mini_project || '',
                        roadmapData.portfolio_milestone || '',
                        difficultyLevel
                    ]
                );
            }
        }

        // Log first consistency entry
        const today = new Date().toISOString().split('T')[0];
        await db.query(
            'INSERT IGNORE INTO consistency_logs (user_id, log_date, logged_in) VALUES (?, ?, TRUE)',
            [userId, today]
        );

        res.json({
            success: true,
            message: 'Onboarding complete! Your adaptive roadmap has been generated.',
            roadmap: roadmapData,
            totalMonths
        });
    } catch (error) {
        console.error('Duration selection error:', error);
        res.status(500).json({ success: false, message: 'Failed to generate roadmap' });
    }
};

// ==========================================
// GET /api/onboarding/status
// Check if student has completed onboarding
// ==========================================
exports.getOnboardingStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        const [users] = await db.query(
            'SELECT onboarding_complete, selected_career, learning_duration, academic_year FROM users WHERE id = ?',
            [userId]
        );

        const user = users[0];
        res.json({
            success: true,
            onboarding_complete: user?.onboarding_complete || false,
            selected_career: user?.selected_career,
            learning_duration: user?.learning_duration,
            academic_year: user?.academic_year
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to get status' });
    }
};

// ==========================================
// GET /api/onboarding/roadmap
// Get current adaptive roadmap
// ==========================================
exports.getRoadmap = async (req, res) => {
    try {
        const userId = req.user.id;
        const [rows] = await db.query(
            'SELECT * FROM adaptive_roadmaps WHERE user_id = ? ORDER BY month_number, week_number',
            [userId]
        );

        // Parse day_tasks JSON
        const roadmap = rows.map(r => ({
            ...r,
            day_tasks: typeof r.day_tasks === 'string' ? JSON.parse(r.day_tasks) : r.day_tasks
        }));

        res.json({ success: true, roadmap });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch roadmap' });
    }
};

// ==========================================
// GET /api/onboarding/consistency
// Get consistency score & data
// ==========================================
exports.getConsistency = async (req, res) => {
    try {
        const userId = req.user.id;

        // Last 30 days
        const [logs] = await db.query(
            'SELECT * FROM consistency_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 30',
            [userId]
        );

        // Calculate streak
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < logs.length; i++) {
            const logDate = new Date(logs[i].log_date);
            const diffDays = Math.floor((today - logDate) / (1000 * 60 * 60 * 24));
            if (diffDays === i && logs[i].logged_in) {
                streak++;
            } else {
                break;
            }
        }

        // Calculate consistency score (0-100)
        const totalDays = logs.length || 1;
        const loggedInDays = logs.filter(l => l.logged_in).length;
        const tasksCompleted = logs.reduce((sum, l) => sum + (l.tasks_completed || 0), 0);
        const testsTaken = logs.filter(l => l.test_taken).length;
        const totalHours = logs.reduce((sum, l) => sum + parseFloat(l.study_hours || 0), 0);

        const loginScore = (loggedInDays / Math.min(totalDays, 30)) * 25;
        const taskScore = Math.min((tasksCompleted / (totalDays * 3)) * 25, 25);
        const testScore = Math.min((testsTaken / Math.ceil(totalDays / 7)) * 25, 25);
        const hourScore = Math.min((totalHours / (totalDays * 2)) * 25, 25);

        const consistencyScore = Math.round(loginScore + taskScore + testScore + hourScore);

        res.json({
            success: true,
            consistency: {
                score: Math.min(consistencyScore, 100),
                streak,
                loggedInDays,
                tasksCompleted,
                testsTaken,
                totalHours: Math.round(totalHours * 10) / 10,
                logs: logs.slice(0, 7)
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to calculate consistency' });
    }
};

// Log daily activity
exports.logActivity = async (req, res) => {
    try {
        const userId = req.user.id;
        const { tasks_completed, study_hours } = req.body;
        const today = new Date().toISOString().split('T')[0];

        await db.query(
            `INSERT INTO consistency_logs (user_id, log_date, logged_in, tasks_completed, study_hours)
             VALUES (?, ?, TRUE, ?, ?)
             ON DUPLICATE KEY UPDATE logged_in = TRUE, tasks_completed = tasks_completed + ?, study_hours = study_hours + ?`,
            [userId, today, tasks_completed || 0, study_hours || 0, tasks_completed || 0, study_hours || 0]
        );

        res.json({ success: true, message: 'Activity logged' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to log activity' });
    }
};


function generateMockRoadmap(career, difficulty) {
    return {
        month_title: `Month 1: ${difficulty === 'foundation' ? 'Foundation' : difficulty === 'intermediate' ? 'Intermediate Skills' : 'Job-Ready Training'}`,
        weeks: [
            {
                week: 1,
                theme: `Introduction to ${career} fundamentals`,
                days: [
                    { day: 1, concept: `What is ${career}?`, task: "Research and write a 1-page summary", duration_hours: 2 },
                    { day: 2, concept: "Core tools and setup", task: "Install all necessary tools and IDE", duration_hours: 2 },
                    { day: 3, concept: "Basic concepts overview", task: "Complete beginner tutorial", duration_hours: 3 },
                    { day: 4, concept: "Hands-on practice", task: "Build a simple Hello World project", duration_hours: 2 },
                    { day: 5, concept: "Week review", task: "Document everything learned this week", duration_hours: 1 }
                ],
                practice_task: "Complete 10 basic exercises",
                mini_project: "Personal introduction page"
            },
            {
                week: 2,
                theme: `Core ${career} skills deep dive`,
                days: [
                    { day: 1, concept: "Core skill 1", task: "Study and practice fundamentals", duration_hours: 2 },
                    { day: 2, concept: "Core skill 2", task: "Solve 5 practice problems", duration_hours: 3 },
                    { day: 3, concept: "Integration", task: "Combine skills learned so far", duration_hours: 2 },
                    { day: 4, concept: "Real-world example", task: "Analyze a production project", duration_hours: 2 },
                    { day: 5, concept: "Mini challenge", task: "Build a small feature from scratch", duration_hours: 3 }
                ],
                practice_task: "Complete a coding challenge set",
                mini_project: "Simple utility tool"
            },
            {
                week: 3,
                theme: "Building practical experience",
                days: [
                    { day: 1, concept: "Project planning", task: "Design wireframe and architecture", duration_hours: 2 },
                    { day: 2, concept: "Implementation part 1", task: "Build core functionality", duration_hours: 3 },
                    { day: 3, concept: "Implementation part 2", task: "Add features and polish", duration_hours: 3 },
                    { day: 4, concept: "Testing basics", task: "Test your project thoroughly", duration_hours: 2 },
                    { day: 5, concept: "Documentation", task: "Write a README file", duration_hours: 1 }
                ],
                practice_task: "Submit project for review",
                mini_project: "Portfolio-worthy mini project"
            },
            {
                week: 4,
                theme: "Review, consolidate and prepare for Month 2",
                days: [
                    { day: 1, concept: "Month review", task: "Review all concepts from Month 1", duration_hours: 2 },
                    { day: 2, concept: "Weak area identification", task: "Practice weak topics", duration_hours: 3 },
                    { day: 3, concept: "Advanced preview", task: "Explore Month 2 topics briefly", duration_hours: 2 },
                    { day: 4, concept: "Mock assessment", task: "Take a self-assessment quiz", duration_hours: 2 },
                    { day: 5, concept: "Goal setting", task: "Set Month 2 goals", duration_hours: 1 }
                ],
                practice_task: "Complete revision exercises",
                mini_project: "Update portfolio with Month 1 work"
            }
        ],
        portfolio_milestone: `Complete foundational ${career} portfolio piece`
    };
}
