export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { action, prompt, videoType, requestId } = req.body || {};
    const key = process.env.FAL_KEY;

    if (!key) {
      return res.status(500).json({
        error: "FAL_KEY is missing in Vercel"
      });
    }

    const model = "fal-ai/wan-t2v";
    const base = `https://queue.fal.run/${model}`;

    // Submit a new video request
    if (action === "submit") {
      if (!prompt?.trim()) {
        return res.status(400).json({
          error: "Please enter a video prompt"
        });
      }

      const response = await fetch(base, {
        method: "POST",
        headers: {
          Authorization: `Key ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: `${videoType || "Video"}: ${prompt}`
        })
      });

      const data = await response.json();

      if (!response.ok) {
        return res.status(response.status).json({
          error: data.detail || data.message || data.error || JSON.stringify(data)
        });
      }

      return res.status(200).json({
        success: true,
        requestId: data.request_id,
        status: data.status || "IN_QUEUE"
      });
    }

    // Check video generation status and retrieve result
    if (action === "status") {
      if (!requestId || !/^[a-zA-Z0-9-]+$/.test(requestId)) {
        return res.status(400).json({
          error: "Invalid request ID"
        });
      }

      const statusResponse = await fetch(
        `${base}/requests/${requestId}/status`,
        {
          headers: {
            Authorization: `Key ${key}`
          }
        }
      );

      const statusData = await statusResponse.json();

      if (!statusResponse.ok) {
        return res.status(statusResponse.status).json({
          error: statusData.detail || statusData.message || JSON.stringify(statusData)
        });
      }

      if (statusData.status !== "COMPLETED") {
        return res.status(200).json(statusData);
      }

      const resultResponse = await fetch(
        `${base}/requests/${requestId}`,
        {
          headers: {
            Authorization: `Key ${key}`
          }
        }
      );

      const resultData = await resultResponse.json();

      if (!resultResponse.ok) {
        return res.status(resultResponse.status).json({
          error: resultData.detail || resultData.message || JSON.stringify(resultData)
        });
      }

      if (resultData.error) {
        return res.status(500).json({
          error: resultData.error
        });
      }

      return res.status(200).json({
        status: "COMPLETED",
        videoUrl: resultData.video?.url || null
      });
    }

    return res.status(400).json({
      error: "Invalid action"
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Server error"
    });
  }
}
