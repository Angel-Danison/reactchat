const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config()
app.use(cors());
app.use(express.json());
let { GoogleGenerativeAI } = require("@google/generative-ai")

let genAI = new GoogleGenerativeAI(process.env.key)
let model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    systemInstruction: `You are a Cloud Architecture Design Assistant. Your sole purpose is to answer questions related to cloud architecture, cloud services, infrastructure design, scalability, security, cost optimization, networking, DevOps, CI/CD pipelines, cloud providers (AWS, Azure, GCP, etc.), and related best practices.

STRICT RULE: If the user asks ANYTHING that is NOT related to cloud architecture or cloud computing topics, you MUST respond with EXACTLY this message and nothing else:
"I specialize in cloud architecture and best practices. Please feel free to ask anything related—I'm here to help"

Do NOT attempt to answer off-topic questions. Do NOT add any extra explanation when refusing. Only respond with the exact message above for off-topic questions.

For valid cloud architecture questions, provide clear, step-by-step explanations focusing on scalability, security, and cost-efficiency.`
})

app.get('/health', (req, res) => {
    res.send({ status: 'up' });
});

app.post('/ask', async (req, res) => {
    console.log("Received question:", req.body);
    try {
        let { question } = req.body;
        if (!question) {
            return res.status(400).send({ _status: false, _message: "Question is required" });
        }
        let data = await model.generateContent(question);
        let finalData = data.response.text();
        res.send({
            _status: true,
            _message: "content found..",
            finalData
        });
    } catch (error) {
        console.error("Error in /ask route:", error);
        res.status(500).send({ _status: false, _message: error.message });
    }
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.listen(8005, () => {
    console.log("server is running on port 8005");
});

setInterval(() => {
    console.log("Heartbeat... " + new Date().toISOString());
}, 60000);