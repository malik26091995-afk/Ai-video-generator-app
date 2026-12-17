import React, { useState } from "react";
import Auth from "./Auth.jsx";

function App() {
const [prompt, setPrompt] = useState("");
const [videoType, setVideoType] = useState("Gaming Video");

const handleGenerate = () => {
if (!prompt.trim()) {
alert("Please describe your video first!");
return;
}

alert("Your video request is ready! AI generation API will be connected next.");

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

    <button onClick={handleGenerate}>
      🚀 Generate Video
    </button>
  </main>
</div>

);
}

export default App;
