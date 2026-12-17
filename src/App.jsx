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

  const buttonStyle = {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "11px 16px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "bold"
  };

  const cardStyle = {
    background: "#111a35",
    border: "1px solid #26365e",
    borderRadius: "16px",
    padding: "22px",
    marginBottom: "20px"
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#070b19",
      color: "white",
      fontFamily: "Arial, sans-serif"
    }}>

      <header style={{
        padding: "18px 15px",
        background: "#10172d",
        borderBottom: "1px solid #26365e",
        textAlign: "center"
      }}>
        <h1 style={{
          margin: "5px",
          color: "#60a5fa",
          fontSize: "27px"
        }}>
          🎬 AI Video Generator
        </h1>

        <p style={{ color: "#b8c5e5" }}>
          Turn Your Ideas Into Amazing AI Videos
        </p>

        <nav style={{
          display: "flex",
          justifyContent: "center",
          gap: "8px",
          flexWrap: "wrap",
          marginTop: "18px"
        }}>
          {[
            ["Home", "home"],
            ["About Us", "about"],
            ["Contact Us", "contact"],
            ["Privacy Policy", "privacy"],
            ["Terms & Conditions", "terms"],
            ["AI Video Tutorials", "tutorials"]
          ].map(([label, value]) => (
            <button
              key={value}
              onClick={() => setPage(value)}
              style={{
                ...buttonStyle,
                background: page === value ? "#7c3aed" : "#26365e",
                fontSize: "13px"
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main style={{
        width: "100%",
        maxWidth: "1050px",
        margin: "auto",
        padding: "20px 14px",
        boxSizing: "border-box"
      }}>

        <div style={cardStyle}>
          <Auth />
        </div>

        {page === "home" ? (
          <>

            {/* GAMING HERO SECTION */}
            <section style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "25px",
              alignItems: "center",
              padding: "28px 18px",
              background: "linear-gradient(135deg,#080d25,#171044,#092b50)",
              border: "1px solid #394c91",
              borderRadius: "20px",
              marginBottom: "25px",
              boxShadow: "0 0 25px rgba(59,130,246,0.15)"
            }}>

              <div>
                <p style={{
                  color: "#a78bfa",
                  fontWeight: "bold",
                  letterSpacing: "2px"
                }}>
                  YOUR AI GAMING WORLD
                </p>

                <h1 style={{
                  fontSize: "clamp(30px, 5vw, 48px)",
                  color: "#60a5fa",
                  margin: "10px 0"
                }}>
                  Create Your Gaming World
                </h1>

                <h2 style={{ fontSize: "22px" }}>
                  Turn Your Ideas Into AI Videos
                </h2>

                <p style={{
                  color: "#cbd5e1",
                  lineHeight: "1.7"
                }}>
                  Create Gaming, Animation, Cartoon and
                  Realistic videos with AI.
                </p>

                <button
                  onClick={() =>
                    document.getElementById("video-generator")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  style={{
                    ...buttonStyle,
                    background: "linear-gradient(90deg,#2563eb,#9333ea)",
                    padding: "14px 23px",
                    fontSize: "16px",
                    marginTop: "10px"
                  }}
                >
                  🚀 Start Creating
                </button>
              </div>

              <div style={{ textAlign: "center" }}>
                <img
                  src="/hero-gamer.png"
                  alt="AI Gaming Hero"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  style={{
                    width: "100%",
                    maxWidth: "380px",
                    maxHeight: "380px",
                    borderRadius: "20px",
                    objectFit: "cover"
                  }}
                />

                <p style={{ color: "#a5b4fc", fontSize: "12px" }}>
                  Your Gaming Hero
                </p>
              </div>
            </section>

            {/* VIDEO GENERATOR */}
            <section id="video-generator" style={cardStyle}>
              <h2 style={{
                textAlign: "center",
                color: "#60a5fa",
                fontSize: "28px"
              }}>
                AI Video Creator
              </h2>

              <p style={{
                textAlign: "center",
                color: "#cbd5e1"
              }}>
                Turn your imagination into videos.
              </p>

              <h3>Describe Your Video</h3>

              <textarea
                placeholder="Describe the video you want to create..."
                rows="5"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={loading}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "14px",
                  borderRadius: "10px",
                  background: "#080f24",
                  color: "white",
                  border: "1px solid #394c91",
                  fontSize: "15px",
                  resize: "vertical"
                }}
              />

              <h3>Choose Video Type</h3>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px"
              }}>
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
                      ...buttonStyle,
                      background:
                        videoType === type ? "#7c3aed" : "#26365e"
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <p style={{ color: "#a5b4fc" }}>
                Selected: {videoType}
              </p>

              <button
                onClick={handleGenerate}
                disabled={loading}
                style={{
                  ...buttonStyle,
                  width: "100%",
                  padding: "15px",
                  fontSize: "17px",
                  background: loading
                    ? "#475569"
                    : "linear-gradient(90deg,#2563eb,#9333ea)",
                  marginTop: "12px"
                }}
              >
                {loading
                  ? "Generating... Please wait"
                  : "🚀 Generate Video"}
              </button>

              {loading && (
                <p style={{ color: "#93c5fd", textAlign: "center" }}>
                  Your video is being generated. Please wait...
                </p>
              )}

              {error && (
                <p style={{ color: "#f87171" }}>{error}</p>
              )}

              {videoUrl && (
                <div style={{ marginTop: "25px" }}>
                  <h3>Your Generated Video</h3>

                  <video
                    src={videoUrl}
                    controls
                    style={{
                      width: "100%",
                      borderRadius: "12px"
                    }}
                  />

                  <p>
                    <a
                      href={videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#60a5fa" }}
                    >
                      ⬇ Download Video
                    </a>
                  </p>
                </div>
              )}
            </section>

          </>

        ) : page === "about" ? (
          <section style={cardStyle}>
            <h2 style={{ color: "#60a5fa" }}>About Us</h2>
            <p>
              Welcome to AI Video Generator! Our mission is to
              make AI video creation simple and accessible.
            </p>
            <h3>Our Features</h3>
            <ul>
              <li>AI Gaming Videos</li>
              <li>Animation Videos</li>
              <li>Cartoon Videos</li>
              <li>Realistic Videos</li>
            </ul>
          </section>

        ) : page === "contact" ? (
          <section style={cardStyle}>
            <h2 style={{ color: "#60a5fa" }}>Contact Us</h2>
            <p>Have a question or suggestion? Contact us.</p>
            <p>
              Email:{" "}
              <a
                href="mailto:malik26091995@gmail.com"
                style={{ color: "#60a5fa" }}
              >
                malik26091995@gmail.com
              </a>
            </p>
          </section>

        ) : page === "privacy" ? (
          <section style={cardStyle}>
            <h2 style={{ color: "#60a5fa" }}>Privacy Policy</h2>
            <p>Last Updated: December 2026</p>

            <h3>1. Information We Collect</h3>
            <p>
              Information may include your email address,
              account information, video prompts and technical
              information needed to operate the service.
            </p>

            <h3>2. Login and Authentication</h3>
            <p>
              Our website uses Firebase Authentication for
              account login and signup.
            </p>

            <h3>3. AI Video Generation</h3>
            <p>
              Video prompts and selected video types may be
              sent to our AI service provider, fal.ai, to
              process generation requests.
            </p>

            <h3>4. Third-Party Services</h3>
            <p>
              Firebase and fal.ai may process information
              under their own privacy policies.
            </p>

            <h3>5. Data Security</h3>
            <p>
              We take reasonable steps to protect information.
              No internet service can guarantee complete security.
            </p>

            <h3>6. Contact</h3>
            <p>
              <a
                href="mailto:malik26091995@gmail.com"
                style={{ color: "#60a5fa" }}
              >
                Contact us by email
              </a>
            </p>
          </section>

        ) : page === "terms" ? (
          <section style={cardStyle}>
            <h2 style={{ color: "#60a5fa" }}>
              Terms & Conditions
            </h2>
            <p>Last Updated: December 2026</p>

            <h3>1. Acceptance of Terms</h3>
            <p>
              By using AI Video Generator, you agree to
              these Terms & Conditions.
            </p>

            <h3>2. Use of Service</h3>
            <p>
              You may use this website to create lawful
              AI video content. You are responsible for
              your use of the service.
            </p>

            <h3>3. User Accounts</h3>
            <p>
              You are responsible for keeping your account
              credentials secure.
            </p>

            <h3>4. Prohibited Content</h3>
            <p>
              Do not submit illegal, harmful, abusive or
              rights-infringing content.
            </p>

            <h3>5. AI Generated Content</h3>
            <p>
              AI results may be inaccurate or unexpected.
              Review generated content before sharing it.
            </p>

            <h3>6. Third-Party Services</h3>
            <p>
              Some features rely on services such as
              Firebase and fal.ai.
            </p>

            <h3>7. Availability</h3>
            <p>
              We do not guarantee uninterrupted availability
              of the service.
            </p>

            <h3>8. Payments</h3>
            <p>
              If paid plans are introduced, their prices
              and conditions will be shown before purchase.
            </p>

            <h3>9. Contact</h3>
            <p>
              <a
                href="mailto:malik26091995@gmail.com"
                style={{ color: "#60a5fa" }}
              >
                Contact us by email
              </a>
            </p>
          </section>

        ) : page === "tutorials" ? (
          <section style={cardStyle}>
            <h2 style={{ color: "#60a5fa" }}>
              AI Video Tutorials
            </h2>

            <h3>1. Gaming Videos</h3>
            <p>
              Choose a gaming idea, write a prompt and
              select Gaming Video.
            </p>

            <h3>2. Animation Videos</h3>
            <p>
              Describe your characters, background and movement.
            </p>

            <h3>3. Cartoon Videos</h3>
            <p>
              Write a story and describe your cartoon characters.
            </p>

            <h3>4. Realistic Videos</h3>
            <p>
              Describe the scene, lighting and camera movement.
            </p>

            <h3>5. Better AI Prompts</h3>
            <ul>
              <li>Write clear descriptions.</li>
              <li>Explain what should happen in the video.</li>
              <li>Describe the background and camera movement.</li>
              <li>Review the result before sharing it.</li>
            </ul>

            <h3>Example Prompt</h3>
            <p>
              A cinematic gaming character running through
              a futuristic city, dramatic lighting,
              smooth camera movement, high detail.
            </p>
          </section>
        ) : null}

      </main>

      <footer style={{
        textAlign: "center",
        padding: "22px",
        background: "#10172d",
        color: "#94a3b8",
        borderTop: "1px solid #26365e"
      }}>
        <p>© 2026 AI Video Generator. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default App;
