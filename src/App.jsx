import React, { useState } from "react";
import Auth from "./Auth.jsx";

function App() {
  const [prompt, setPrompt] = useState("");
  const [videoType, setVideoType] = useState("Gaming Video");
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [error, setError] = useState("");

  const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please describe your video first!");
      return;
    }

    setLoading(true);
    setError("");
    setVideoUrl("");

    try {
      // Submit video request
      const submitResponse = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: "submit",
          prompt,
          videoType
        })
      });

      const submitData = await submitResponse.json();

      if (!submitResponse.ok) {
        throw new Error(submitData.error || "Request failed");
      }

      const requestId = submitData.requestId;

      if (!requestId) {
        throw new Error("Video request ID was not received");
      }

      // Check video status
      for (let i = 0; i < 60; i++) {
        await sleep(5000);

        const statusResponse = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            action: "status",
            requestId
          })
        });

        const statusData = await statusResponse.json();

        if (!statusResponse.ok) {
          throw new Error(statusData.error || "Status check failed");
        }

        if (statusData.status === "COMPLETED") {
          if (!statusData.videoUrl) {
            throw new Error("Video completed, but URL was not received");
          }

          setVideoUrl(statusData.videoUrl);
          return;
        }

        if (
          statusData.status === "FAILED" ||
          statusData.status === "CANCELLED"
        ) {
          throw new Error("Video generation failed. Please try again.");
        }
      }

      throw new Error("Video is taking longer than expected. Please check again later.");

    } catch (err) {
      setError(err.message || "Video generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎬 AI Video Generator</h1>
        <p>Create amazing videos with AI</p>
      </header>

      <main className="main">
        <Auth />

        <h2>Welcome to AI Video Generator</h2>
        <p>Turn your ideas into amazing videos.</p>

        <h3>Describe Your Video</h3>

        <textarea
          placeholder="Describe the video you want to create..."
          rows="5"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={loading}
        />

        <h3>Choose Video Type</h3>

        <div className="video-types">
          {["Gaming Video", "Animation", "Cartoon Video", "Realistic Video"].map((type) => (
            <button
              key={type}
              onClick={() => setVideoType(type)}
              disabled={loading}
              style={{
                background: videoType === type ? "#2563eb" : "#333",
                color: "white"
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <p>Selected: {videoType}</p>

        <button onClick={handleGenerate} disabled={loading}>
          {loading ? "Generating... Please wait" : "🚀 Generate Video"}
        </button>

        {error && <p style={{ color: "red" }}>{error}</p>}

        {videoUrl && (
          <div>
            <h3>Your Generated Video</h3>
            <video src={videoUrl} controls width="100%" />
            <p>
              <a href={videoUrl} target="_blank" rel="noreferrer">
                Download Video
              </a>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
