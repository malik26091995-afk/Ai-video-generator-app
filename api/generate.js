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
      duration = 4
    } = req.body || {};

    const key = process.env.FAL_KEY;

    if (!key) {
      return res.status(500).json({
        error: "FAL_KEY is missing in Vercel"
      });
    }

    const model = "fal-ai/wan/v2.7/text-to-video";
    const endpoint = `https://queue.fal.run/${model}`;
    const queueBase = "https://queue.fal.run/fal-ai/wan";

    const headers = {
      Authorization: `Key ${key}`,
      "Content-Type": "application/json"
    };

    // SUBMIT VIDEO REQUEST
    if (action === "submit") {
      if (typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({
          error: "Please enter a video prompt"
        });
      }

      // DURATION: 2 TO 15 SECONDS
      if (
        !Number.isInteger(Number(duration)) ||
        Number(duration) < 2 ||
        Number(duration) > 15
      ) {
        return res.status(400).json({
          error: "Duration must be between 2 and 15 seconds"
        });
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: `${videoType || "Video"}: ${prompt.trim()}`,
          resolution: "720p",
          duration: Number(duration)
        })
      });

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

      if (!data.request_id) {
        return res.status(500).json({
          error: "Request ID was not received"
        });
      }

      return res.status(200).json({
        success: true,
        requestId: data.request_id,
        status: "IN_QUEUE"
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
        `${queueBase}/requests/${requestId}/status`,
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

      if (statusData.status === "FAILED") {
        return res.status(500).json({
          error: statusData.error || "Video generation failed"
        });
      }

      if (statusData.status !== "COMPLETED") {
        return res.status(200).json(statusData);
      }

      // GET FINAL VIDEO RESULT
      const resultResponse = await fetch(
        `${queueBase}/requests/${requestId}`,
        { headers }
      );

      const resultData = await resultResponse.json();

      if (!resultResponse.ok) {
        return res.status(resultResponse.status).json({
          error:
            resultData.detail ||
            resultData.message ||
            JSON.stringify(resultData)
        });
      }

      const videoUrl = resultData.video?.url;

      if (!videoUrl) {
        return res.status(500).json({
          error: "Video URL not found in result"
        });
      }

      return res.status(200).json({
        status: "COMPLETED",
        videoUrl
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
