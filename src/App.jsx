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
          <button onClick={() => setPage("terms")}>Terms & Conditions</button>
          <button onClick={() => setPage("tutorials")}>
            AI Video Tutorials
          </button>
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
              Information may include your email address,
              account information, video prompts and technical
              information needed to operate the service.
            </p>

            <h3>3. Login and Authentication</h3>
            <p>
              Our website uses Firebase Authentication for
              account login and signup.
            </p>

            <h3>4. AI Video Generation</h3>
            <p>
              Video prompts and selected video types may be sent
              to our third-party AI service provider, fal.ai,
              to process generation requests.
            </p>

            <h3>5. Third-Party Services</h3>
            <p>
              Firebase and fal.ai may process information under
              their own privacy policies and terms.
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
              information or account.
            </p>

            <h3>9. Policy Updates</h3>
            <p>
              We may update this Privacy Policy when our
              services or legal requirements change.
            </p>

            <h3>10. Contact Us</h3>
            <p>
              <a href="mailto:malik26091995@gmail.com">
                malik26091995@gmail.com
              </a>
            </p>
          </section>

        ) : page === "terms" ? (
          <section>
            <h2>Terms & Conditions</h2>
            <p>Last Updated: December 2026</p>

            <h3>1. Acceptance of Terms</h3>
            <p>
              By accessing or using AI Video Generator, you
              agree to these Terms & Conditions. If you do not
              agree, please do not use the service.
            </p>

            <h3>2. Use of Service</h3>
            <p>
              You may use this website to create AI video
              content for lawful and permitted purposes.
              You are responsible for your use of the service.
            </p>

            <h3>3. User Accounts</h3>
            <p>
              You are responsible for keeping your account
              credentials secure and for activity under
              your account.
            </p>

            <h3>4. Prohibited Content</h3>
            <p>
              You must not submit illegal, harmful, abusive,
              misleading or rights-infringing prompts or
              content. Do not use the service to violate
              another person's privacy or intellectual
              property rights.
            </p>

            <h3>5. AI Generated Content</h3>
            <p>
              AI generated results may be inaccurate,
              incomplete or unexpected. Please review
              generated content before using or sharing it.
              You are responsible for ensuring that your
              use of generated content follows applicable laws.
            </p>

            <h3>6. Third-Party Services</h3>
            <p>
              Some features may rely on third-party services
              such as Firebase and fal.ai. Their own terms
              and policies may also apply.
            </p>

            <h3>7. Availability</h3>
            <p>
              We may change, suspend or discontinue features
              when necessary. We do not guarantee that the
              service will always be available or error-free.
            </p>

            <h3>8. Payments and Subscriptions</h3>
            <p>
              If paid plans or subscriptions are introduced,
              their prices, features, renewal and cancellation
              conditions will be shown before purchase.
              No paid plan is offered by this section alone.
            </p>

            <h3>9. Limitation of Liability</h3>
            <p>
              To the extent permitted by applicable law,
              we are not responsible for losses arising
              from misuse of the service or reliance on
              AI generated results.
            </p>

            <h3>10. Changes to Terms</h3>
            <p>
              We may update these terms from time to time.
              Continued use after changes means you accept
              the updated terms.
            </p>

            <h3>11. Contact Us</h3>
            <p>
              Questions about these terms? Contact:
            </p>
            <p>
              <a href="mailto:malik26091995@gmail.com">
                malik26091995@gmail.com
              </a>
            </p>
          </section>

        ) : page === "tutorials" ? (
          <section>
            <h2>AI Video Tutorials</h2>
            <p>
              Welcome to our AI Video Tutorials!
              Learn how to create videos using Artificial Intelligence.
            </p>

            <h3>1. How to Create AI Gaming Videos</h3>
            <p>
              Choose a gaming idea, write a clear prompt,
              select Gaming Video and submit your request.
            </p>

            <h3>2. How to Create AI Animation Videos</h3>
            <p>
              Describe your characters, background,
              movement and animation style.
            </p>

            <h3>3. How to Create AI Cartoon Videos</h3>
            <p>
              Write a story, describe your cartoon
              characters and choose a suitable visual style.
            </p>

            <h3>4. How to Create Realistic AI Videos</h3>
            <p>
              Describe the scene, lighting, camera angle
              and realistic movements in your prompt.
            </p>

            <h3>5. Tips for Better AI Video Prompts</h3>
            <ul>
              <li>Write clear and detailed descriptions.</li>
              <li>Explain what should happen in the video.</li>
              <li>Describe the background and camera movement.</li>
              <li>Check the result before sharing it.</li>
            </ul>

            <h3>Example AI Video Prompt</h3>
            <p>
              A cinematic gaming character running through
              a futuristic city, dramatic lighting,
              smooth camera movement, high detail.
            </p>

            <p>
              Keep learning and exploring AI video creation!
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
