// Utility to send audio file to AssemblyAI and return transcript
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'https://api.assemblyai.com/v2';

export async function transcribeAudio(filePath) {
    const ASSEMBLY_API_KEY = process.env.ASSEMBLY_API_KEY;
    console.log("[AssemblyAI DEBUG] API Key:", ASSEMBLY_API_KEY);
    if (!ASSEMBLY_API_KEY) throw new Error("AssemblyAI API key is missing. Check your .env and dotenv setup.");
    // 1. Upload audio file to AssemblyAI
    const audioData = fs.readFileSync(filePath);
    const uploadRes = await axios.post(`${BASE_URL}/upload`, audioData, {
        headers: {
            'authorization': ASSEMBLY_API_KEY,
            'transfer-encoding': 'chunked',
        },
    });
    const audioUrl = uploadRes.data.upload_url;

    // 2. Request transcription
    const transcriptRes = await axios.post(`${BASE_URL}/transcript`, {
        audio_url: audioUrl,
        auto_chapters: false
    }, {
        headers: {
            'authorization': ASSEMBLY_API_KEY,
            'content-type': 'application/json',
        },
    });
    const transcriptId = transcriptRes.data.id;

    // 3. Poll until transcription is complete
    let transcript;
    while (true) {
        const pollRes = await axios.get(`${BASE_URL}/transcript/${transcriptId}`, {
            headers: { 'authorization': ASSEMBLY_API_KEY }
        });
        if (pollRes.data.status === 'completed') {
            transcript = pollRes.data.text;
            break;
        } else if (pollRes.data.status === 'failed') {
            throw new Error('Transcription failed');
        }
        await new Promise(res => setTimeout(res, 3000));
    }
    return transcript;
}
