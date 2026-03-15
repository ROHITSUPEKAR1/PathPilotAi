const openai = require('openai');
console.log('OpenAI Exports:', Object.keys(openai));
try {
  const { OpenAI } = openai;
  console.log('OpenAI class exists:', !!OpenAI);
  if (OpenAI) {
    const client = new OpenAI({ apiKey: 'test' });
    console.log('Client created successfully');
  }
} catch (e) {
  console.error('Error:', e.message);
}
