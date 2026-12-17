export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const token = process.env.HF_TOKEN;

  if (!token) {
    return res.status(500).json({
      error: "HF_TOKEN is missing in Vercel"
    });
  }

  try {
    const { prompt, videoType } = req.body || {};

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        error: "Please enter a video prompt"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Backend connected successfully. Video model connection is the next step.",
      prompt,
      videoType
    });

  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong"
    });
  }
}
