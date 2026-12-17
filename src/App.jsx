import React, { useState } from "react";
import Auth from "./Auth.jsx";

function App() {
  const [prompt, setPrompt] = useState("");
  const [videoType, setVideoType] = useState("Gaming Video");
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState("home");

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
      const submitResponse = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

      for (let i = 0; i < 60; i++) {
        await sleep(5000);

        const statusResponse = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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
            throw new Error("Video URL was not received");
          }

          setVideoUrl(statusData.videoUrl);
          return;
        }

        if (
          statusData.status === "FAILED" ||
          statusData.status === "CANCELLED"
        ) {
          throw new Error("Video generation failed");
        }
      }

      throw new Error("Video is taking longer than expected.");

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

        <nav style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap"
        }}>
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("about")}>About Us</button>
          <button onClick={() => setPage("contact")}>Contact Us</button>
          <button onClick={() => setPage("privacy")}>Privacy Policy</button>
        </nav>
      </header>

      <main className="main">
        <Auth />

        {page === "about" ? (
          <section>
            <h2>About Us</h2>
            <p>Welcome to AI Video Generator!</p>
            <p>
              Our mission is to make AI video creation
              simple and accessible for everyone.
            </p>
            <h3>Our Features</h3>
            <ul>
              <li>Gaming Video Ideas</li>
              <li>Animation Videos</li>
              <li>Cartoon Videos</li>
              <li>Realistic Video Ideas</li>
            </ul>
            <p>Thank you for visiting AI Video Generator!</p>
          </section>

        ) : page === "contact" ? (
          <section>
            <h2>Contact Us</h2>
            <p>
              Have a question, suggestion or need help?
              Contact our support team.
            </p>
            <h3>Email Support</h3>
            <p>
              <a href="mailto:malik26091995@gmail.com">
                malik26091995@gmail.com
              </a>
            </p>
            <p>We will try our best to respond to your message.</p>
          </section>

        ) : page === "privacy" ? (
          <section>
            <h2>Privacy Policy</h2>
            <p>Last Updated: December 2026</p>

            <h3>1. Introduction</h3>
            <p>
              Welcome to AI Video Generator. We respect your
              privacy and want you to understand how information
              may be handled when you use our website.
            </p>

            <h3>2. Information We Collect</h3>
            <p>
              When you use our website, information may include
              your email address, account information, video
              prompts and technical information needed to
              operate the service.
            </p>

            <h3>3. Login and Authentication</h3>
            <p>
              Our website uses Firebase Authentication for
              account login and signup. Your authentication
              information is processed by Google Firebase.
            </p>

            <h3>4. AI Video Generation</h3>
            <p>
              When you submit a video prompt, the prompt and
              selected video type may be sent to our third-party
              AI video service provider, fal.ai, to process
              your request.
            </p>

            <h3>5. Third-Party Services</h3>
            <p>
              We use third-party services such as Firebase
              and fal.ai. These providers may process information
              according to their own privacy policies and terms.
            </p>

            <h3>6. Data Security</h3>
            <p>
              We take reasonable steps to protect information.
              However, no internet service can guarantee
              complete security.
            </p>

            <h3>7. Children's Privacy</h3>
            <p>
              Our website is not intended for children under
              13 years of age.
            </p>

            <h3>8. Your Choices</h3>
            <p>
              You can contact us with questions about your
              information or requests concerning your account.
            </p>

            <h3>9. Policy Updates</h3>
            <p>
              We may update this Privacy Policy when our
              services or legal requirements change.
            </p>

            <h3>10. Contact Us</h3>
            <p>
              For privacy questions, contact:
            </p>
            <p>
              <a href="mailto:malik26091995@gmail.com">
                malik26091995@gmail.com
              </a>
            </p>
          </section>

        ) : (
          <>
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
              {[
                "Gaming Video",
                "Animation",
                "Cartoon Video",
                "Realistic Video"
              ].map((type) => (
                <button
                  key={type}
                  onClick={() => setVideoType(type)}
                  disabled={loading}
                  style={{
                    background:
                      videoType === type ? "#2563eb" : "#333",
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
          </>
        )}
      </main>
    </div>
  );
}

export default App;
