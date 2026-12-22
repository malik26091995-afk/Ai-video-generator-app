import React, { useState, useCallback, useEffect } from "react";
import Auth from "./Auth.jsx";
import { auth, db } from "./firebase";
import { signOut } from "firebase/auth";

import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";

const styles = `
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #070817;
  color: white;
  font-family: Arial, sans-serif;
}
button, textarea, input, select { font-family: inherit; }
button { cursor: pointer; }
button:disabled { opacity: .6; cursor: not-allowed; }

.app {
  min-height: 100vh;
  background: radial-gradient(circle at 50% 10%, #171344, #070817 55%);
}
.header {
  padding: 18px 5%;
  background: rgba(8,10,29,.95);
  border-bottom: 1px solid #29245b;
}
.brand {
  color: #a78bfa;
  font-size: 25px;
  font-weight: 900;
}
.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}
.nav button, .logout {
  background: #171b3d;
  border: 1px solid #37316f;
  color: white;
  padding: 10px 13px;
  border-radius: 8px;
}
.nav button.active, .primary {
  background: linear-gradient(90deg,#2563eb,#9333ea);
  border: none;
}
.logout { background: #991b1b; }
.main {
  max-width: 1120px;
  margin: auto;
  padding: 25px 16px;
}
.hero {
  display: grid;
  grid-template-columns: 1.1fr .9fr;
  align-items: center;
  gap: 25px;
  padding: 35px;
  border: 1px solid #5540a3;
  border-radius: 22px;
  background: linear-gradient(125deg,#101b46,#251052,#101b39);
  box-shadow: 0 0 35px #35218a55;
  overflow: hidden;
}
.eyebrow {
  color: #c4b5fd;
  letter-spacing: 3px;
  font-size: 12px;
  font-weight: bold;
}
.hero h1 {
  font-size: clamp(34px,5vw,57px);
  line-height: 1.08;
}
.gradient {
  background: linear-gradient(90deg,#60a5fa,#c084fc);
  color: transparent;
  background-clip: text;
}
.hero p, .muted { color: #cbd5e1; line-height: 1.8; }
.hero img {
  width: 100%;
  max-height: 410px;
  object-fit: contain;
}
.primary {
  color: white;
  padding: 14px 22px;
  border-radius: 9px;
  font-weight: bold;
  font-size: 15px;
}
.section {
  margin-top: 28px;
  padding: 25px;
  border: 1px solid #292b58;
  border-radius: 18px;
  background: #10132b;
}
.section h2 { color: #a78bfa; }
.center { text-align: center; }
.types {
  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: 12px;
  margin: 15px 0;
}
.type {
  padding: 18px 8px;
  border: 1px solid #37316f;
  background: #171b3b;
  color: white;
  border-radius: 12px;
  font-weight: bold;
}
.type.selected {
  border: 2px solid #a78bfa;
  background: #30205e;
}
textarea {
  width: 100%;
  padding: 15px;
  background: #080c20;
  border: 1px solid #414078;
  border-radius: 10px;
  color: white;
  font-size: 15px;
  resize: vertical;
}
select {
  padding: 12px;
  border-radius: 8px;
  background: #080c20;
  color: white;
  border: 1px solid #414078;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 15px;
}
.infoCard {
  background: #171a38;
  border: 1px solid #34305f;
  padding: 20px;
  border-radius: 14px;
  min-width: 0;
}
.infoCard h3 { color: #c4b5fd; }
.videoHistory {
  width: 100%;
  border-radius: 12px;
  margin-top: 10px;
  background: #080c20;
}
.footer {
  margin-top: 35px;
  padding: 28px 15px;
  text-align: center;
  background: #0b0d20;
  border-top: 1px solid #29245b;
  color: #aeb8d2;
}
a { color: #93c5fd; }
.authPage {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}
.authContainer {
  width: 100%;
  max-width: 430px;
  background: #10132b;
  border: 1px solid #5540a3;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 0 35px #35218a55;
}
.authContainer input {
  width: 100%;
  padding: 14px;
  margin: 10px 0;
  border-radius: 8px;
  background: #080c20;
  color: white;
  border: 1px solid #414078;
}
.authContainer button { margin-top: 10px; }

.lockedOption {
  padding: 12px;
  border-radius: 8px;
  background: #171b3d;
  border: 1px solid #6d4aa8;
  color: #c4b5fd;
  opacity: .75;
  cursor: not-allowed;
  text-align: center;
}
.proControls {
  margin-top: 20px;
  padding: 18px;
  border: 1px solid #6d4aa8;
  border-radius: 12px;
  background: #17132e;
}
.proQualityGrid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 10px;
  margin-top: 10px;
}
.lockLabel {
  display: inline-block;
  font-size: 11px;
  color: #fbbf24;
  margin-top: 5px;
}
.creditBox {
  padding: 15px;
  margin: 18px 0;
  border: 1px solid #7c3aed;
  border-radius: 12px;
  background: #17132e;
  text-align: center;
}
.creditNumber {
  color: #c4b5fd;
  font-size: 30px;
  font-weight: bold;
}
@media(max-width:700px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 23px;
    text-align: center;
  }
  .hero img { max-height: 300px; }
  .types { grid-template-columns: repeat(2,1fr); }
  .cards { grid-template-columns: 1fr; }
  .nav { justify-content: center; }
  .brand { text-align: center; }
  .proQualityGrid { grid-template-columns: 1fr; }
}
`;

function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [prompt, setPrompt] = useState("");
  const [videoType, setVideoType] = useState("Gaming Video");
  const [duration, setDuration] = useState(3);
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [error, setError] = useState("");
  const [historySaveMessage, setHistorySaveMessage] = useState("");
  const [page, setPage] = useState("home");

  const [videos, setVideos] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [freeCredits, setFreeCredits] = useState(null);
  const [creditsLoading, setCreditsLoading] = useState(false);
  const [creditsError, setCreditsError] = useState("");

  const handleLogin = useCallback((currentUser) => {
    setUser(currentUser);
    setAuthReady(true);
  }, []);

  // Get a fresh Firebase login token for secure API requests.
  const getApiHeaders = async () => {
    if (!auth.currentUser) {
      throw new Error("Please login again.");
    }

    const token = await auth.currentUser.getIdToken();

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };
  };

  // Load credits from the secure server.
  const loadCredits = useCallback(async () => {
    if (!auth.currentUser) return;

    setCreditsLoading(true);
    setCreditsError("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: await (async () => {
          const token = await auth.currentUser.getIdToken();
          return {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          };
        })(),
        body: JSON.stringify({ action: "credits" })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Credits load nahi ho sake.");
      }

      setFreeCredits(Number(data.freeCredits || 0));
    } catch (err) {
      console.error("Credits loading error:", err);
      setCreditsError(err.message || "Credits load nahi ho sake.");
    } finally {
      setCreditsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadCredits();
    } else {
      setFreeCredits(null);
    }
  }, [user, loadCredits]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setAuthReady(true);
      setPage("home");
      setVideoUrl("");
      setPrompt("");
      setVideos([]);
      setError("");
      setHistorySaveMessage("");
      setFreeCredits(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  const showProMessage = () => {
    alert("Pro Plan अभी Coming Soon है। Payment और membership शुरू होने पर यह सुविधा उपलब्ध होगी।");
  };

  const saveVideoToHistory = async (url) => {
    try {
      await addDoc(collection(db, "users", user.uid, "videos"), {
        prompt,
        videoType,
        videoUrl: url,
        duration,
        resolution: "480p",
        createdAt: serverTimestamp()
      });
      setHistorySaveMessage("Video आपकी My Videos History में सेव हो गई है।");
    } catch (err) {
      console.error("History save error:", err);
      setHistorySaveMessage("वीडियो बन गई, लेकिन History सेव नहीं हुई: " + err.message);
    }
  };

  const loadVideoHistory = async () => {
    if (!user) return;
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const videosRef = collection(db, "users", user.uid, "videos");
      const videosQuery = query(videosRef, orderBy("createdAt", "desc"));
      const snapshot = await getDocs(videosQuery);

      setVideos(snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));
    } catch (err) {
      console.error("History loading error:", err);
      setHistoryError(err.message || "History load नहीं हो सकी।");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (user && page === "videos") loadVideoHistory();
  }, [user, page]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please describe your video first!");
      return;
    }

    if (freeCredits === null || creditsLoading) {
      setError("कृपया Credits लोड होने तक इंतजार करें।");
      return;
    }

    if (freeCredits < 1) {
      setError("आपके Free Credits खत्म हो गए हैं। Pro Plan जल्द उपलब्ध होगा।");
      return;
    }

    if (!Number.isInteger(duration) || duration < 1 || duration > 10) {
      setError("Free Plan में 1 से 10 सेकंड तक का वीडियो बना सकते हैं।");
      return;
    }

    setLoading(true);
    setError("");
    setHistorySaveMessage("");
    setVideoUrl("");

    const jobId = crypto.randomUUID();

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: await getApiHeaders(),
        body: JSON.stringify({
          action: "submit",
          jobId,
          prompt,
          videoType,
          duration,
          resolution: "480p"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (typeof data.freeCredits === "number") {
          setFreeCredits(data.freeCredits);
        }
        throw new Error(data.error || "Request failed");
      }

      if (typeof data.freeCredits === "number") {
        setFreeCredits(data.freeCredits);
      } else {
        await loadCredits();
      }

      for (let i = 0; i < 60; i++) {
        await sleep(5000);

        const statusResponse = await fetch("/api/generate", {
          method: "POST",
          headers: await getApiHeaders(),
          body: JSON.stringify({
            action: "status",
            jobId
          })
        });

        const statusData = await statusResponse.json();

        if (!statusResponse.ok) {
          throw new Error(statusData.error || "Status check failed");
        }

        if (typeof statusData.freeCredits === "number") {
          setFreeCredits(statusData.freeCredits);
        }

        if (statusData.status === "COMPLETED") {
          if (!statusData.videoUrl) {
            throw new Error("Video URL was not received");
          }

          setVideoUrl(statusData.videoUrl);
          await saveVideoToHistory(statusData.videoUrl);
          return;
        }

        if (["FAILED", "CANCELLED"].includes(statusData.status)) {
          throw new Error(
            statusData.status === "CANCELLED"
              ? "Video generation cancelled. Your credit has been returned."
              : "Video generation failed. Your credit has been returned."
          );
        }
      }

      throw new Error(
        "Video is taking longer than expected. आपका Request अभी चल सकता है। कुछ देर बाद फिर से Credits और Status जाँचें।"
      );

    } catch (err) {
      setError(err.message || "Video generation failed");
      await loadCredits();
    } finally {
      setLoading(false);
    }
  };

  const goToCreator = () => {
    document.getElementById("video-generator")?.scrollIntoView({ behavior: "smooth" });
  };

  const card = (icon, heading, description) => (
    <div className="infoCard">
      <div style={{ fontSize: 30 }}>{icon}</div>
      <h3>{heading}</h3>
      <p className="muted">{description}</p>
    </div>
  );

  if (!authReady || !user) {
    return (
      <div className="app">
        <style>{styles}</style>
        <div className="authPage">
          <div className="authContainer">
            <div className="center">
              <h1 style={{ color: "#a78bfa" }}>🎬 AI VIDEO GENERATOR</h1>
              <p className="muted">Create Your Imagination. Bring It To Life.</p>
              {!authReady && <p className="muted">Checking your account...</p>}
            </div>
            <Auth onLogin={handleLogin} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <style>{styles}</style>

      <header className="header">
        <div className="brand">🎬 AI VIDEO GENERATOR</div>
        <p className="muted">Create Your Imagination. Bring It To Life.</p>
        <p className="muted">Welcome, {user.email}</p>
        <button className="logout" onClick={handleLogout}>Logout</button>

        <nav className="nav">
          {[
            ["Home", "home"],
            ["My Videos", "videos"],
            ["About Us", "about"],
            ["Contact Us", "contact"],
            ["Privacy Policy", "privacy"],
            ["Terms", "terms"],
            ["AI Tutorials", "tutorials"]
          ].map(([label, value]) => (
            <button key={value} className={page === value ? "active" : ""} onClick={() => setPage(value)}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        {page === "home" ? (
          <>
            <section className="section center" id="plans">
              <div className="eyebrow">CHOOSE YOUR PLAN</div>
              <h2>Free &amp; Pro Plans</h2>
              <p className="muted">Start creating for free or unlock longer videos and higher quality with Pro.</p>

              <div className="cards">
                <div className="infoCard">
                  <div style={{ fontSize: 30 }}>🎬</div>
                  <h3>Free Plan</h3>
                  <h2>FREE</h2>
                  <p className="muted">For getting started with AI videos.</p>
                  <ul className="muted" style={{ textAlign: "left", lineHeight: 2 }}>
                    <li>3 Free Credits for eligible new users</li>
                    <li>Video duration: 1–10 seconds</li>
                    <li>Video quality: 480p</li>
                    <li>Gaming, Animation, Cartoon &amp; Realistic styles</li>
                  </ul>
                  <button className="primary" style={{ width: "100%" }} onClick={goToCreator}>START FREE</button>
                </div>

                <div className="infoCard" style={{ border: "2px solid #a78bfa", boxShadow: "0 0 22px #7c3aed33" }}>
                  <div style={{ fontSize: 30 }}>👑</div>
                  <h3>Pro Plan</h3>
                  <h2 className="gradient">PRO</h2>
                  <p className="muted">For creators who want more control and quality.</p>
                  <ul className="muted" style={{ textAlign: "left", lineHeight: 2 }}>
                    <li>Video duration: 11–30 seconds</li>
                    <li>720p and 1080p quality</li>
                    <li>4K quality with compatible models</li>
                  </ul>
                  <button className="primary" style={{ width: "100%" }} onClick={showProMessage}>
                    👑 UPGRADE TO PRO — COMING SOON
                  </button>
                </div>
              </div>

              <p className="muted" style={{ fontSize: 12, marginTop: 16 }}>
                Pro pricing and payments will be added later. 4K requires a compatible video model.
              </p>
            </section>

            <section className="hero">
              <div>
                <div className="eyebrow">YOUR PERSONAL AI VIDEO CREATOR</div>
                <h1>Create Your <span className="gradient">Gaming World</span></h1>
                <h2>Turn Your Ideas Into AI Videos</h2>
                <p>Bring your imagination to life with Gaming, Animation, Cartoon and Realistic AI videos.</p>
                <button className="primary" onClick={goToCreator}>🚀 START CREATING</button>
              </div>
              <div>
                <img src="/hero-gamer.png" alt="Your Gaming Hero" />
              </div>
            </section>

            <section className="section center">
              <h2>Choose Your Video Style</h2>
              <p className="muted">Select the type of video you want to create.</p>
              <div className="types">
                {[
                  ["🎮", "Gaming Video"],
                  ["🎨", "Animation"],
                  ["🧸", "Cartoon Video"],
                  ["🎥", "Realistic Video"]
                ].map(([icon, type]) => (
                  <button key={type} className={"type " + (videoType === type ? "selected" : "")} onClick={() => setVideoType(type)}>
                    <div style={{ fontSize: 27 }}>{icon}</div>
                    {type}
                  </button>
                ))}
              </div>
            </section>

            <section className="section" id="video-generator">
              <h2 className="center">✨ AI VIDEO CREATOR</h2>
              <p className="muted center">Create your AI video with your selected duration.</p>

              <div className="creditBox">
                <div className="muted">YOUR FREE CREDITS</div>

                {creditsLoading ? (
                  <p className="muted">Credits लोड हो रहे हैं...</p>
                ) : freeCredits !== null ? (
                  <div className="creditNumber">{freeCredits} / 3</div>
                ) : (
                  <p style={{ color: "#f87171" }}>Credits उपलब्ध नहीं हैं।</p>
                )}

                {creditsError && (
                  <p style={{ color: "#f87171" }}>{creditsError}</p>
                )}

                <button
                  type="button"
                  className="primary"
                  onClick={loadCredits}
                  disabled={creditsLoading || loading}
                  style={{ marginTop: 8 }}
                >
                  ↻ Refresh Credits
                </button>

                {freeCredits === 0 && (
                  <p style={{ color: "#fbbf24" }}>
                    आपके Free Credits खत्म हो गए हैं।
                  </p>
                )}
              </div>

              <h3>Your Video Prompt</h3>
              <textarea
                rows="5"
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                disabled={loading}
                placeholder="Example: A cinematic gaming hero running through a futuristic city, dramatic lighting, smooth camera movement..."
              />

              <p className="muted">Selected video type: {videoType}</p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 15, alignItems: "center", margin: "18px 0" }}>
                <label style={{ color: "#cbd5e1" }}>
                  Video Duration:
                  <select
                    value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    disabled={loading}
                    style={{ display: "block", marginTop: 8 }}
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map(seconds => (
                      <option key={seconds} value={seconds}>{seconds} seconds (Free)</option>
                    ))}
                  </select>
                </label>

                <div style={{ color: "#cbd5e1" }}>
                  Video Quality:
                  <div style={{ marginTop: 8, padding: 12, borderRadius: 8, background: "#171b3d", border: "1px solid #414078" }}>
                    480p (Free) ✓
                  </div>
                </div>
              </div>

              <div className="proControls">
                <h3 style={{ color: "#c4b5fd", marginTop: 0 }}>👑 Pro Plan Options</h3>
                <p className="muted">
                  ये सुविधाएँ Pro Plan के लिए हैं। अभी लॉक हैं और जल्द उपलब्ध होंगी।
                </p>

                <p style={{ color: "#cbd5e1", fontWeight: "bold" }}>
                  🔒 Pro Video Duration (11–30 seconds)
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(85px,1fr))", gap: 8 }}>
                  {Array.from({ length: 20 }, (_, i) => i + 11).map(seconds => (
                    <button
                      key={seconds}
                      type="button"
                      className="lockedOption"
                      disabled
                      title="Pro Plan Coming Soon"
                    >
                      🔒 {seconds}s
                    </button>
                  ))}
                </div>

                <p style={{ color: "#cbd5e1", fontWeight: "bold", marginTop: 20 }}>
                  🔒 Pro Video Quality
                </p>

                <div className="proQualityGrid">
                  {["720p", "1080p", "4K"].map(quality => (
                    <button
                      key={quality}
                      type="button"
                      className="lockedOption"
                      disabled
                    >
                      🔒 {quality}
                      <span className="lockLabel">PRO ONLY</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="primary"
                  style={{ width: "100%", marginTop: 20 }}
                  onClick={showProMessage}
                >
                  👑 UPGRADE TO PRO — COMING SOON
                </button>
              </div>

              <p className="muted">
                Free Plan limit: 1–10 seconds at 480p. हर सफल वीडियो पर 1 Credit इस्तेमाल होगा।
              </p>

              <button
                className="primary"
                style={{ width: "100%" }}
                onClick={handleGenerate}
                disabled={loading || creditsLoading || freeCredits === null || freeCredits < 1}
              >
                {loading
                  ? "⏳ GENERATING... PLEASE WAIT"
                  : freeCredits === 0
                  ? "❌ NO FREE CREDITS LEFT"
                  : "🚀 GENERATE VIDEO"}
              </button>

              {loading && <p className="muted center">Your video is being processed. Please wait...</p>}
              {error && <p style={{ color: "#f87171" }}>{error}</p>}
              {historySaveMessage && <p className="muted">{historySaveMessage}</p>}

              {videoUrl && (
                <div style={{ marginTop: 22 }}>
                  <h3>Your Generated Video</h3>
                  <video src={videoUrl} controls className="videoHistory" />
                  <p><a href={videoUrl} target="_blank" rel="noreferrer" download>⬇ Download Video</a></p>
                </div>
              )}
            </section>

            <section className="section center">
              <h2>Why Choose AI Video Generator?</h2>
              <div className="cards">
                {card("🎮", "Multiple Video Styles", "Explore gaming, animation, cartoon and realistic video styles.")}
                {card("✨", "Simple Creation", "Describe your idea and submit your video generation request.")}
                {card("📱", "Easy to Use", "Use the website on your mobile phone or computer.")}
              </div>
            </section>

            <section className="section center">
              <h2>How It Works</h2>
              <div className="cards">
                {card("01", "Write Your Idea", "Describe the video you want to create.")}
                {card("02", "Choose a Style", "Select your preferred video category.")}
                {card("03", "Generate Video", "Submit your request and wait for the result.")}
              </div>
            </section>
          </>
        ) : page === "videos" ? (
          <section className="section">
            <h2>🎬 My Videos</h2>
            <p className="muted">यहाँ आपके बनाए हुए वीडियो दिखाई देंगे।</p>
            <button className="primary" onClick={loadVideoHistory} disabled={historyLoading}>
              {historyLoading ? "Loading..." : "↻ Refresh History"}
            </button>

            {historyLoading ? (
              <p className="muted">आपकी वीडियो History लोड हो रही है...</p>
            ) : historyError ? (
              <p style={{ color: "#f87171" }}>{historyError}</p>
            ) : videos.length === 0 ? (
              <p className="muted">अभी तक आपने कोई वीडियो सेव नहीं की है।</p>
            ) : (
              <div className="cards" style={{ marginTop: 20 }}>
                {videos.map(video => (
                  <div className="infoCard" key={video.id}>
                    <h3>{video.videoType}</h3>
                    <p className="muted">{video.prompt}</p>
                    {video.videoUrl && (
                      <>
                        <video src={video.videoUrl} controls className="videoHistory" />
                        <p><a href={video.videoUrl} target="_blank" rel="noreferrer" download>⬇ Download Video</a></p>
                      </>
                    )}
                    <p className="muted">Duration: {video.duration || 3} seconds</p>
                    <p className="muted">
                      {video.createdAt?.toDate ? video.createdAt.toDate().toLocaleString() : "Date unavailable"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : page === "about" ? (
          <section className="section">
            <h2>About Us</h2>
            <p className="muted">AI Video Generator helps people explore AI-powered video creation through a simple interface.</p>
            <h3>Our Video Categories</h3>
            <p>Gaming, Animation, Cartoon and Realistic videos.</p>
          </section>
        ) : page === "contact" ? (
          <section className="section">
            <h2>Contact Us</h2>
            <p className="muted">Have a question or suggestion? Contact us by email.</p>
            <a href="mailto:malik26091995@gmail.com">malik26091995@gmail.com</a>
          </section>
        ) : page === "privacy" ? (
          <section className="section">
            <h2>Privacy Policy</h2>
            <p className="muted">Last Updated: December 2026</p>
            <h3>Information</h3>
            <p className="muted">Your account email, video prompts and technical information may be processed to operate the service.</p>
            <h3>Authentication</h3>
            <p className="muted">Firebase Authentication is used for account login and signup.</p>
            <h3>Video Generation</h3>
            <p className="muted">Video prompts and selected video types may be sent to Magic Hour to process generation requests.</p>
            <h3>Contact</h3>
            <a href="mailto:malik26091995@gmail.com">Contact us by email</a>
          </section>
        ) : page === "terms" ? (
          <section className="section">
            <h2>Terms &amp; Conditions</h2>
            <p className="muted">Last Updated: December 2026</p>
            <h3>Using the Service</h3>
            <p className="muted">Use the service only for lawful purposes and do not submit harmful or rights-infringing content.</p>
            <h3>AI Results</h3>
            <p className="muted">AI-generated results may be inaccurate or unexpected. Review your content before sharing it.</p>
            <h3>Third-Party Services</h3>
            <p className="muted">Firebase and Magic Hour may have their own terms and privacy policies.</p>
            <h3>Availability</h3>
            <p className="muted">Features may change and uninterrupted availability is not guaranteed.</p>
          </section>
        ) : page === "tutorials" ? (
          <section className="section">
            <h2>AI Video Tutorials</h2>
            <h3>1. Gaming Videos</h3>
            <p className="muted">Describe your gaming scene, character and action.</p>
            <h3>2. Animation</h3>
            <p className="muted">Explain the characters, movement and background.</p>
            <h3>3. Cartoon Videos</h3>
            <p className="muted">Describe your story and cartoon characters.</p>
            <h3>4. Realistic Videos</h3>
            <p className="muted">Describe lighting, camera angle and scene details.</p>
            <h3>Prompt Tip</h3>
            <p className="muted">Write clear details about the scene, movement, background and camera style.</p>
          </section>
        ) : null}
      </main>

      <footer className="footer">
        <h3>🎬 AI VIDEO GENERATOR</h3>
        <p>Create Your Imagination. Bring It To Life.</p>
        <p>© 2026 AI Video Generator. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
