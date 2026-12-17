import React, { useState } from "react";
import Auth from "./Auth.jsx";

function App() {
  const [prompt, setPrompt] = useState("");
  const [videoType, setVideoType] = useState("Gaming Video");
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please describe your video first!");
      return;
    }

    setLoading(true);
    setError("");
    setVideoUrl("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          videoType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Video generation failed");
      }

      if (data.video?.url) {
        setVideoUrl(data.video.url);
      } else if (data.request_id) {
        setError("Your video request has been submitted. Video processing is not yet connected.");
      } else {
        setError("Video response received, but video URL is not available yet.");
      }

    } catch (err) {
      setError(err.message);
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
        />

        <h3>Choose Video Type</h3>

        <div className="video-types">
          {["Gaming Video", "Animation", "Cartoon Video", "Realistic Video"].map((type) => (
            <button
              key={type}
              onClick={() => setVideoType(type)}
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
          {loading ? "Generating..." : "🚀 Generate Video"}
        </button>

        {error && <p style={{ color: "red" }}>{error}</p>}

        {videoUrl && (
          <div>
            <h3>Your Generated Video</h3>
            <video src={videoUrl} controls width="100%" />
            <a href={videoUrl} target="_blank" rel="noreferrer">
              Download Video
            </a>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
