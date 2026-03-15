const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../config/db');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

function cleanJsonResponse(text) {
    if (text.startsWith("```json") && text.endsWith("```")) {
        return text.substring(7, text.length - 3).trim();
    } else if (text.startsWith("```") && text.endsWith("```")) {
        return text.substring(3, text.length - 3).trim();
    }
    return text.trim();
}

exports.recommendCareer = async (req, res) => {
    try {
        const { interests, skills, year, course } = req.body;

        const prompt = `Based on the following student details, recommend 3 career paths with match scores and brief descriptions.
        Interests: ${interests}
        Skills: ${skills}
        Academic Year: ${year}
        Course: ${course}
        
        Respond ONLY with a JSON array of objects like: [{"title": "Web Development", "score": 85, "description": "..."}, ...]`;

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            const userInterests = interests.toLowerCase();
            let mockRecommendations = [];

            if (userInterests.includes('creative') || userInterests.includes('design')) {
                mockRecommendations.push({ title: 'UI/UX Design', score: 90, description: 'Suitable for creative individuals with an eye for detail.' });
                mockRecommendations.push({ title: 'Frontend Developer', score: 80, description: 'Perfect for building visual parts of web applications.' });
            }
            if (userInterests.includes('logic') || userInterests.includes('code')) {
                mockRecommendations.push({ title: 'Software Engineer', score: 88, description: 'Great for people who enjoy building interactive interfaces and systems.' });
                mockRecommendations.push({ title: 'Backend Developer', score: 85, description: 'Perfect for working on core logic and databases.' });
            }
            if (userInterests.includes('data')) {
                mockRecommendations.push({ title: 'Data Analytics', score: 92, description: 'Perfect for those who love finding patterns in data.' });
                mockRecommendations.push({ title: 'Data Scientist', score: 85, description: 'Building advanced machine learning models.' });
            }

            if (mockRecommendations.length === 0) {
               mockRecommendations = [
                    { title: 'Web Development', score: 85, description: 'Great for people who enjoy building interactive interfaces.' },
                    { title: 'Data Analytics', score: 70, description: 'Perfect for those who love finding patterns in data.' },
                    { title: 'UI/UX Design', score: 60, description: 'Suitable for creative individuals with an eye for detail.' }
               ];
            } else {
               mockRecommendations = mockRecommendations.slice(0, 3);
               if (mockRecommendations.length < 3) {
                  mockRecommendations.push({ title: 'Product Manager', score: 75, description: 'Good for managing complete product lifecycles.' });
               }
            }

            return res.json({
                success: true,
                recommendations: mockRecommendations
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        const recommendations = JSON.parse(cleanJsonResponse(text));

        res.json({
            success: true,
            recommendations
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to generate recommendations' });
    }
};

exports.generateRoadmap = async (req, res) => {
    try {
        const { career, userId } = req.body;

        const prompt = `Generate a 3-month detailed career roadmap for "${career}". 
        Include:
        - Month 1: Skills, Tasks, Projects
        - Month 2: Skills, Tasks, Projects
        - Month 3: Skills, Tasks, Projects
        
        Respond ONLY with a JSON object structured by month.`;

        let roadmapData;

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            roadmapData = {
                "Month 1": {
                    "title": `Foundation & Basics of ${career}`,
                    "skills": [`Introduction to ${career}`, "Core Concepts", "Basic Tools"],
                    "tasks": ["Read foundational literature", "Complete intro course", "Setup environment"],
                    "projects": ["Hello World equivalent", "Concept mapping"]
                },
                "Month 2": {
                    "title": `Intermediate Skills in ${career}`,
                    "skills": ["Advanced Frameworks", "Problem Solving", "Best Practices"],
                    "tasks": ["Implement intermediate patterns", "Handle complex logic", "Code review"],
                    "projects": ["Mid-scale project", "Integration exercise"]
                },
                "Month 3": {
                    "title": `Mastery & Deployment`,
                    "skills": ["System Architecture", "Optimization", "Advanced Theory"],
                    "tasks": ["Build a full system", "Optimize performance", "Prepare for interviews"],
                    "projects": [`Ultimate ${career} Showcase`, "Open Source Contribution"]
                }
            };
        } else {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await model.generateContent(prompt);
            const text = result.response.text();
            roadmapData = JSON.parse(cleanJsonResponse(text));
        }

        // Save to DB
        await db.query(
            'INSERT INTO roadmaps (user_id, career, roadmap_json) VALUES (?, ?, ?)',
            [userId || req.user.id, career, JSON.stringify(roadmapData)]
        );

        res.json({
            success: true,
            roadmap: roadmapData
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to generate roadmap' });
    }
};

exports.mentorChat = async (req, res) => {
    try {
        const { message, history } = req.body;
        const userId = req.user.id;

        // Get student profile and user details for context
        const [users] = await db.query('SELECT selected_career, academic_year FROM users WHERE id = ?', [userId]);
        const user = users[0] || {};
        
        const [profiles] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);
        const profile = profiles[0] || {};

        const systemPrompt = `You are PathPilotAi, an expert AI Career Mentor. You are advising a student.
        Context:
        - Career Goal: ${user.selected_career || 'Not yet decided'}
        - Academic Year: ${user.academic_year || 'Not specified'}
        - Interests: ${profile.interests || 'Not specified'}
        - Current Skills: ${profile.skills || 'Not specified'}
        - Financial Constraints: ${profile.financial_condition || 'Not specified'}
        
        Provide highly helpful, encouraging, and actionable career advice tailored to this context. Give concrete examples and resources when possible. Keep responses concise and engaging.`;

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            return res.json({
                success: true,
                response: "I'm currently in demo mode. Here is a generic piece of advice: Stay focused and keep coding!"
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const chatHistory = (history || []).map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content || "Hello" }]
        }));

        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: systemPrompt }] },
                { role: "model", parts: [{ text: "Understood. I will act as the AI Career Mentor." }] },
                ...chatHistory
            ]
        });

        const result = await chat.sendMessage(message);
        const responseText = result.response.text();

        res.json({
            success: true,
            response: responseText
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to chat with AI mentor' });
    }
};

exports.generateTest = async (req, res) => {
    try {
        const { topic } = req.body;
        const testTopic = topic || "General Web Development";

        const prompt = `Generate a 5-question multiple choice test about "${testTopic}".
        Respond ONLY with a JSON array where each object has:
        - "id": integer (1 to 5)
        - "question": string
        - "options": array of 4 string options
        - "correct": integer (0 to 3, index of the correct option)`;

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            return res.json({
                success: true,
                questions: [
                  { id: 1, question: `What is a core concept of ${testTopic}?`, options: ["Database Normalization", "Object-Oriented Programming", "RESTful APIs", "All of the above"], correct: 3 },
                  { id: 2, question: "Which language is primarily used for frontend web logic?", options: ["Python", "JavaScript", "C++", "Java"], correct: 1 },
                  { id: 3, question: "What does CSS stand for?", options: ["Cascading Style Sheets", "Computer Style Sheets", "Creative Style System", "Coded Style Sheets"], correct: 0 },
                  { id: 4, question: "Which tool is used for version control in software development?", options: ["Docker", "Git", "NPM", "Webpack"], correct: 1 },
                  { id: 5, question: "What is the primary purpose of a database?", options: ["To design UIs", "To style web pages", "To store and retrieve data", "To compile code"], correct: 2 },
                ]
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        const questions = JSON.parse(cleanJsonResponse(text));

        res.json({
            success: true,
            questions
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to generate test' });
    }
};

// ==========================================
// GET /api/ai/resources - Career-personalized resources
// ==========================================
exports.generateResources = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch user's career goal + financial condition
        const [users] = await db.query('SELECT selected_career, academic_year FROM users WHERE id = ?', [userId]);
        const [profiles] = await db.query('SELECT financial_condition FROM student_profiles WHERE user_id = ?', [userId]);
        const user = users[0] || {};
        const profile = profiles[0] || {};
        const career = user.selected_career || "Software Development";
        const financialCondition = profile.financial_condition || "moderate";

        const prompt = `You are a learning resource curator for Indian college students. Suggest 6 highly-rated YouTube video courses or tutorials for a student learning "${career}".
The student's financial condition is "${financialCondition}", so prioritize ${financialCondition === 'low' ? 'completely free resources only' : financialCondition === 'moderate' ? 'mostly free resources with some affordable paid options' : 'a mix of free and premium resources'}.

Respond ONLY with a JSON array of exactly 6 objects. Each object must have:
- "id": unique integer 1-6
- "title": descriptive title of the course (string)
- "platform": "YouTube"
- "type": "free"
- "level": one of "beginner", "intermediate", "advanced"
- "price": "Free"
- "rating": number between 4.5 and 5.0
- "youtubeId": a real, well-known YouTube video ID for this career topic (e.g. for React: "bMknfKXIFA8", for Python: "rfscVS0vtbw", for JS: "PkZNo7MFNFg")
- "description": one-line description of what the course covers`;

        let resources;

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            resources = getCareerResources(career);
        } else {
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                const result = await model.generateContent(prompt);
                const text = result.response.text();
                resources = JSON.parse(cleanJsonResponse(text));
                // Normalize the resources
                resources = resources.map(r => ({
                    ...r,
                    link: `https://www.youtube.com/embed/${r.youtubeId}`,
                    thumbnail: `https://i.ytimg.com/vi/${r.youtubeId}/maxresdefault.jpg`
                }));
            } catch (aiError) {
                console.warn('AI resource generation failed, using fallback:', aiError.message);
                resources = getCareerResources(career);
            }
        }

        res.json({ success: true, resources, career });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to generate resources' });
    }
};

function getCareerResources(career) {
    const careerLower = career.toLowerCase();
    
    if (careerLower.includes('web') || careerLower.includes('frontend') || careerLower.includes('full stack') || careerLower.includes('software')) {
        return [
            { id: 1, title: "React JS Full Course 2024 - Build an App and Master React", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/bMknfKXIFA8", thumbnail: "https://i.ytimg.com/vi/bMknfKXIFA8/maxresdefault.jpg", description: "Complete React course from basics to advanced concepts" },
            { id: 2, title: "JavaScript Full Course for Beginners", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/PkZNo7MFNFg", thumbnail: "https://i.ytimg.com/vi/PkZNo7MFNFg/maxresdefault.jpg", description: "Master JavaScript fundamentals from scratch" },
            { id: 3, title: "Node.js and Express.js Full Course", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.7, link: "https://www.youtube.com/embed/Oe421EPjeBE", thumbnail: "https://i.ytimg.com/vi/Oe421EPjeBE/maxresdefault.jpg", description: "Build backend APIs with Node.js and Express" },
            { id: 4, title: "HTML & CSS Full Course - Beginner to Pro", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/mU6anWqZJcc", thumbnail: "https://i.ytimg.com/vi/mU6anWqZJcc/maxresdefault.jpg", description: "Learn HTML and CSS from absolute zero" },
            { id: 5, title: "TypeScript Full Course for Beginners", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/30LWjhZzg50", thumbnail: "https://i.ytimg.com/vi/30LWjhZzg50/maxresdefault.jpg", description: "TypeScript crash course with practical examples" },
            { id: 6, title: "Git and GitHub for Beginners - Crash Course", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/RGOj5yH7evk", thumbnail: "https://i.ytimg.com/vi/RGOj5yH7evk/maxresdefault.jpg", description: "Master version control with Git and GitHub" },
        ];
    }
    if (careerLower.includes('data') || careerLower.includes('analytics') || careerLower.includes('scientist')) {
        return [
            { id: 1, title: "Python Full Course for Data Science", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/rfscVS0vtbw", thumbnail: "https://i.ytimg.com/vi/rfscVS0vtbw/maxresdefault.jpg", description: "Learn Python programming for data science" },
            { id: 2, title: "Data Analysis with Python - Full Course", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/r-uOLxNrNk8", thumbnail: "https://i.ytimg.com/vi/r-uOLxNrNk8/maxresdefault.jpg", description: "Pandas, NumPy, and Matplotlib for data analysis" },
            { id: 3, title: "SQL Full Course - Database Fundamentals", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.7, link: "https://www.youtube.com/embed/HXV3zeQKqGY", thumbnail: "https://i.ytimg.com/vi/HXV3zeQKqGY/maxresdefault.jpg", description: "Master SQL queries and database management" },
            { id: 4, title: "Machine Learning Course for Beginners", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/NWONeJKn6kc", thumbnail: "https://i.ytimg.com/vi/NWONeJKn6kc/maxresdefault.jpg", description: "Introduction to ML algorithms and scikit-learn" },
            { id: 5, title: "Statistics for Data Science", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.6, link: "https://www.youtube.com/embed/xxpc-HPKN28", thumbnail: "https://i.ytimg.com/vi/xxpc-HPKN28/maxresdefault.jpg", description: "Essential statistics concepts for data work" },
            { id: 6, title: "Power BI Full Course 2024", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.7, link: "https://www.youtube.com/embed/3u7MQz1EyPY", thumbnail: "https://i.ytimg.com/vi/3u7MQz1EyPY/maxresdefault.jpg", description: "Create dashboards and reports with Power BI" },
        ];
    }
    if (careerLower.includes('ui') || careerLower.includes('ux') || careerLower.includes('design')) {
        return [
            { id: 1, title: "UI/UX Design Tutorial – Wireframe, Mockup & Design in Figma", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/c9Wg6Cb_YlU", thumbnail: "https://i.ytimg.com/vi/c9Wg6Cb_YlU/maxresdefault.jpg", description: "Complete Figma design process from wireframes to high-fidelity" },
            { id: 2, title: "Figma Tutorial for Beginners", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/jwCmIBJ8Jtc", thumbnail: "https://i.ytimg.com/vi/jwCmIBJ8Jtc/maxresdefault.jpg", description: "Learn Figma from zero to designing real screens" },
            { id: 3, title: "Web Design Principles – UX & Accessibility", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.7, link: "https://www.youtube.com/embed/C72WkcUZvco", thumbnail: "https://i.ytimg.com/vi/C72WkcUZvco/maxresdefault.jpg", description: "UX design principles and accessibility best practices" },
            { id: 4, title: "CSS Animations and Transitions Full Course", platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/YszONjKpgg4", thumbnail: "https://i.ytimg.com/vi/YszONjKpgg4/maxresdefault.jpg", description: "Master CSS animations for rich web interfaces" },
            { id: 5, title: "Responsive Web Design Crash Course", platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.6, link: "https://www.youtube.com/embed/srvUrASNj0s", thumbnail: "https://i.ytimg.com/vi/srvUrASNj0s/maxresdefault.jpg", description: "Build mobile-first responsive layouts" },
            { id: 6, title: "Design Systems and Component Libraries", platform: "YouTube", type: "free", level: "advanced", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/wc2NlcWjQHw", thumbnail: "https://i.ytimg.com/vi/wc2NlcWjQHw/maxresdefault.jpg", description: "Build scalable design systems in Figma" },
        ];
    }
    // Default / generic
    return [
        { id: 1, title: `${career} Complete Beginner Guide`, platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/bMknfKXIFA8", thumbnail: "https://i.ytimg.com/vi/bMknfKXIFA8/maxresdefault.jpg", description: `Introduction to ${career} for complete beginners` },
        { id: 2, title: `${career} Intermediate Projects`, platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.7, link: "https://www.youtube.com/embed/jS4aFq5-91M", thumbnail: "https://i.ytimg.com/vi/jS4aFq5-91M/maxresdefault.jpg", description: `Build real projects in ${career}` },
        { id: 3, title: `Advanced ${career} Techniques`, platform: "YouTube", type: "free", level: "advanced", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/Oe421EPjeBE", thumbnail: "https://i.ytimg.com/vi/Oe421EPjeBE/maxresdefault.jpg", description: `Master advanced concepts in ${career}` },
        { id: 4, title: `${career} Interview Preparation`, platform: "YouTube", type: "free", level: "advanced", price: "Free", rating: 4.8, link: "https://www.youtube.com/embed/bUHFg8CZFws", thumbnail: "https://i.ytimg.com/vi/bUHFg8CZFws/maxresdefault.jpg", description: `Prepare for ${career} job interviews` },
        { id: 5, title: `${career} Portfolio Building`, platform: "YouTube", type: "free", level: "intermediate", price: "Free", rating: 4.6, link: "https://www.youtube.com/embed/UBOj6rqRUME", thumbnail: "https://i.ytimg.com/vi/UBOj6rqRUME/maxresdefault.jpg", description: `Build an impressive ${career} portfolio` },
        { id: 6, title: `${career} Roadmap 2024`, platform: "YouTube", type: "free", level: "beginner", price: "Free", rating: 4.9, link: "https://www.youtube.com/embed/PkZNo7MFNFg", thumbnail: "https://i.ytimg.com/vi/PkZNo7MFNFg/maxresdefault.jpg", description: `Complete learning path for ${career}` },
    ];
}
