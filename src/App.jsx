import React from "react";

function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>🎬 AI Video Generator</h1>
        <p>Create amazing videos with AI</p>
      </header>

      <main className="main">
        <h2>Welcome to AI Video Generator</h2>
        <p>Turn your ideas into amazing videos.</p>

        <textarea
          placeholder="Describe the video you want to create..."
          rows="5"
        />

        <button onClick={() => alert("AI Video Generator is coming soon!")}>
          Generate Video
        </button>

        <h3>Choose Video Type</h3>

        <div className="video-types">
          <button>Gaming Video</button>
          <button>Animation</button>
          <button>Cartoon Video</button>
          <button>Realistic Video</button>
        </div>
      </main>
    </div>
  );
}

export default App;
