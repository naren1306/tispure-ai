export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!process.env.HF_TOKEN) {
    res.status(500).json({ error: "HF_TOKEN is not configured" });
    return;
  }

  const upstream = await fetch("https://router.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.HF_MODEL || "meta-llama/Llama-3.1-8B-Instruct:fastest",
      messages: req.body.messages || [],
      max_tokens: req.body.max_tokens || 300,
      temperature: req.body.temperature ?? 0.35,
    }),
  });

  const data = await upstream.json();
  res.status(upstream.status).json(data);
}
