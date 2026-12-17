export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { prompt, videoType } = req.body || {};

    if (!prompt?.trim()) {
      return res.status(400).json({ error: "Please enter a video prompt" });
    }

    if (!process.env.FAL_KEY) {
      return res.status(500).json({ error: "FAL_KEY is missing" });
    }

    const response = await fetch("https://fal.run/fal-ai/wan-t2v", {
      method: "POST",
      headers: {
        Authorization: `Key ${process.env.FAL_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: `${videoType || "Video"}: ${prompt}`
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({ error: "Video generation failed" });
  }
}
