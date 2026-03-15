require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

const log = (msg) => {
    fs.appendFileSync('test-output.txt', msg + '\n');
};

if (fs.existsSync('test-output.txt')) fs.unlinkSync('test-output.txt');

async function test() {
    const models = ["gemini-2.0-flash-lite", "gemini-2.5-flash"];
    
    for (const modelName of models) {
        try {
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
            const model = genAI.getGenerativeModel({ model: modelName });
            
            const prompt = `Respond ONLY with a JSON array: [{"title": "Web Dev", "score": 85, "description": "test"}]. Give 3 career recommendations for a BCA student.`;
            
            log(`Trying ${modelName}...`);
            const result = await model.generateContent(prompt);
            const text = result.response.text();
            log(`SUCCESS with ${modelName}: ` + text.substring(0, 200));
            return;
        } catch (error) {
            log(`FAILED ${modelName}: ` + error.message.substring(0, 150));
        }
    }
    log("All models failed.");
}

test();
