const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.DASHSCOPE_API_KEY,
  baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
});

module.exports = async (req, res) => {
  const text = (req.body && req.body.text ? req.body.text : "").toString();
  if (!text) {
    res.status(400).end("no text");
    return;
  }
  try {
    const stream = await client.chat.completions.create({
      model: "qwen4-max",
      messages: [
        { role: "system", content: "你是一个医疗文本摘要助手，把用户粘贴的病历或报告浓缩成清晰的要点摘要，简洁分条。" },
        { role: "user", content: text },
      ],
      stream: true,
    });
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    for await (const chunk of stream) {
      res.write(chunk.choices[0]?.delta?.content || "");
    }
    res.end();
  } catch (e) {
    res.status(500).end("error: " + e.message);
  }
};