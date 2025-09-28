import axios from 'axios';

export const getInterviewFeedback = async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required.' });
    }

    // Compose a prompt for OpenAI
    const prompt = `You are a professional interview coach. Here is the interview question: "${question}"\nThe candidate answered: "${answer}"\nPlease provide constructive, concise feedback (2-3 sentences) on how the candidate can improve their answer, mentioning specifics if possible.`;

    // Call OpenAI API
    const openaiRes = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are an expert interview coach.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 100,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const feedback = openaiRes.data.choices[0].message.content.trim();
    return res.json({ feedback });
  } catch (error) {
    console.error('OpenAI Interview Feedback Error:', error?.response?.data || error.message);
    return res.status(500).json({ message: 'Failed to get feedback from AI.' });
  }
};
