export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const {
      action,
      prompt,
      videoType,
      requestId,
      duration,
      resolution
    } = req.body || {};

    const key = process.env.MAGIC_HOUR_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "MAGIC_HOUR_API_KEY is missing in Vercel"
      });
    }

    const headers = {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json"
    };

    // SUBMIT VIDEO REQUEST
    if (action === "submit") {
      if (typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({
          error: "Please enter a video prompt"
        });
      }

      // Free Plan server-side duration validation
      const requestedDuration = Number(duration);

      if (
        !Number.isInteger(requestedDuration) ||
        requestedDuration < 1 ||
        requestedDuration > 10
      ) {
        return res.status(403).json({
          error: "Free Plan allows videos from 1 to 10 seconds only."
        });
      }

      // Free Plan supports 480p only
      if ((resolution || "480p") !== "480p") {
        return res.status(403).json({
          error: "Free Plan supports 480p only. Pro quality is coming soon."
        });
      }

      const response = await fetch(
        "https://api.magichour.ai/v1/text-to-video",
        {
          method: "POST",
          headers: {
            ...headers,
            "Idempotency-Key": crypto.randomUUID()
          },
          body: JSON.stringify({
            end_seconds: requestedDuration,
            style: {
              prompt: `${videoType || "Video"}: ${prompt.trim()}`
            },
            aspect_ratio: "9:16",
            resolution: "480p",
            model: "minimax-h3",
            audio: true,
            name: "AI Video Generator"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return res.status(response.status).json({
          error:
            data.detail ||
            data.message ||
            data.error ||
            JSON.stringify(data)
        });
      }

      if (!data.id) {
        return res.status(500).json({
          error: "Video request ID was not received"
        });
      }

      return res.status(200).json({
        success: true,
        requestId: data.id,
        status: "IN_QUEUE",
        creditsCharged: data.credits_charged
      });
    }

    // CHECK VIDEO STATUS
    if (action === "status") {
      if (
        typeof requestId !== "string" ||
        !/^[a-zA-Z0-9-]+$/.test(requestId)
      ) {
        return res.status(400).json({
          error: "Invalid request ID"
        });
      }

      const statusResponse = await fetch(
        `https://api.magichour.ai/v1/video-projects/${encodeURIComponent(requestId)}`,
        { headers }
      );

      const statusData = await statusResponse.json();

      if (!statusResponse.ok) {
        return res.status(statusResponse.status).json({
          error:
            statusData.detail ||
            statusData.message ||
            JSON.stringify(statusData)
        });
      }

      if (statusData.status === "error") {
        return res.status(500).json({
          error:
            statusData.error?.message ||
            statusData.error ||
            "Video generation failed"
        });
      }

      if (statusData.status === "canceled") {
        return res.status(500).json({
          error: "Video generation was canceled"
        });
      }

      if (statusData.status !== "complete") {
        return res.status(200).json({
          status:
            statusData.status === "rendering"
              ? "IN_PROGRESS"
              : "IN_QUEUE"
        });
      }

      const videoUrl = statusData.downloads?.[0]?.url;

      if (!videoUrl) {
        return res.status(500).json({
          error: "Video URL not found in result"
        });
      }

      return res.status(200).json({
        status: "COMPLETED",
        videoUrl,
        duration: statusData.end_seconds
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
