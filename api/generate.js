import { adminAuth, adminDb } from "./firebaseAdmin.js";
import { FieldValue } from "firebase-admin/firestore";

const FREE_CREDITS = 3;

// 22 December 2026, midnight Indian time.
// Only accounts created on or after this date qualify.
const FREE_CREDITS_START_AT = Date.parse(
  "2026-12-22T00:00:00+05:30"
);

const MAGIC_HOUR_URL = "https://api.magichour.ai/v1";

async function authenticate(req) {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer (.+)$/);

  if (!match) {
    throw new Error("Please login again. Authentication token missing.");
  }

  const decoded = await adminAuth.verifyIdToken(match[1]);
  const userRecord = await adminAuth.getUser(decoded.uid);

  return {
    uid: decoded.uid,
    email: userRecord.email || "",
    creationTime: Date.parse(userRecord.metadata.creationTime)
  };
}

// Create 3 credits only for qualifying new accounts.
// Existing accounts without a credit field receive 0.
async function getOrCreateCredits(user) {
  const userRef = adminDb.collection("Users").doc(user.uid);

  return await adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(userRef);
    const data = snapshot.exists ? snapshot.data() : {};

    if (typeof data.freeCredits === "number") {
      return data.freeCredits;
    }

    const isNewEligibleUser =
      Number.isFinite(user.creationTime) &&
      user.creationTime >= FREE_CREDITS_START_AT;

    const credits = isNewEligibleUser ? FREE_CREDITS : 0;

    transaction.set(
      userRef,
      {
        uid: user.uid,
        email: user.email,
        freeCredits: credits
      },
      { merge: true }
    );

    return credits;
  });
}

async function refundCredit(jobRef, uid, finalStatus) {
  const userRef = adminDb.collection("Users").doc(uid);

  await adminDb.runTransaction(async (transaction) => {
    const jobSnapshot = await transaction.get(jobRef);

    if (!jobSnapshot.exists) return;

    const job = jobSnapshot.data();

    if (
      job.uid !== uid ||
      job.creditReserved !== true ||
      job.refunded === true ||
      job.status === "completed"
    ) {
      return;
    }

    const userSnapshot = await transaction.get(userRef);
    const userData = userSnapshot.exists ? userSnapshot.data() : {};
    const currentCredits = Number(userData.freeCredits || 0);

    transaction.set(
      userRef,
      { freeCredits: currentCredits + 1 },
      { merge: true }
    );

    transaction.update(jobRef, {
      status: finalStatus,
      refunded: true,
      updatedAt: FieldValue.serverTimestamp()
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  let user;

  try {
    user = await authenticate(req);
  } catch (error) {
    return res.status(401).json({
      error: "Login verification failed. Please login again."
    });
  }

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

  const body = req.body || {};
  const action = body.action;

  // GET REMAINING CREDITS
  if (action === "credits") {
    try {
      const credits = await getOrCreateCredits(user);

      return res.status(200).json({
        success: true,
        freeCredits: credits
      });
    } catch (error) {
      console.error("Credits error:", error);

      return res.status(500).json({
        error: "Could not load credits."
      });
    }
  }

  // SUBMIT VIDEO REQUEST
  if (action === "submit") {
    const {
      prompt,
      videoType,
      duration,
      resolution,
      jobId
    } = body;

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        error: "Please enter a video prompt."
      });
    }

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

    if ((resolution || "480p") !== "480p") {
      return res.status(403).json({
        error: "Free Plan supports 480p only."
      });
    }

    // The client must send one unique UUID per generation request.
    if (
      typeof jobId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(jobId)
    ) {
      return res.status(400).json({
        error: "A valid jobId is required."
      });
    }

    const jobRef = adminDb.collection("VideoJobs").doc(jobId);
    const userRef = adminDb.collection("Users").doc(user.uid);

    try {
      // Reserve one credit and create the job atomically.
      const reservation = await adminDb.runTransaction(async (transaction) => {
        const existingJob = await transaction.get(jobRef);

        if (existingJob.exists) {
          const existing = existingJob.data();

          if (existing.uid !== user.uid) {
            throw new Error("This job ID is already in use.");
          }

          if (existing.providerRequestId) {
            return {
              alreadySubmitted: true,
              providerRequestId: existing.providerRequestId
            };
          }

          throw new Error("This request is already being processed.");
        }

        const userSnapshot = await transaction.get(userRef);
        const userData = userSnapshot.exists ? userSnapshot.data() : {};

        let credits = userData.freeCredits;

        if (typeof credits !== "number") {
          const isNewEligibleUser =
            Number.isFinite(user.creationTime) &&
            user.creationTime >= FREE_CREDITS_START_AT;

          credits = isNewEligibleUser ? FREE_CREDITS : 0;
        }

        if (credits < 1) {
          throw new Error("NO_FREE_CREDITS");
        }

        transaction.set(
          userRef,
          {
            uid: user.uid,
            email: user.email,
            freeCredits: credits - 1
          },
          { merge: true }
        );

        transaction.set(jobRef, {
          uid: user.uid,
          status: "submitting",
          creditReserved: true,
          refunded: false,
          prompt: prompt.trim(),
          videoType: videoType || "Video",
          duration: requestedDuration,
          resolution: "480p",
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });

        return {
          alreadySubmitted: false,
          remainingCredits: credits - 1
        };
      });

      if (reservation.alreadySubmitted) {
        return res.status(200).json({
          success: true,
          jobId,
          requestId: reservation.providerRequestId,
          status: "IN_QUEUE"
        });
      }

      // Send the request to Magic Hour.
      const response = await fetch(
        `${MAGIC_HOUR_URL}/text-to-video`,
        {
          method: "POST",
          headers: {
            ...headers,
            "Idempotency-Key": jobId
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

      if (!response.ok || !data.id) {
        await refundCredit(jobRef, user.uid, "failed");

        return res.status(response.ok ? 500 : response.status).json({
          error:
            data.detail ||
            data.message ||
            data.error ||
            "Video request failed. Your credit has been returned."
        });
      }

      await jobRef.update({
        providerRequestId: data.id,
        status: "queued",
        updatedAt: FieldValue.serverTimestamp()
      });

      return res.status(200).json({
        success: true,
        jobId,
        requestId: data.id,
        status: "IN_QUEUE",
        freeCredits: reservation.remainingCredits
      });

    } catch (error) {
      console.error("Video submit error:", error);

      if (error.message === "NO_FREE_CREDITS") {
        return res.status(403).json({
          error: "आपके Free Credits खत्म हो गए हैं।"
        });
      }

      // If the job was reserved but submission failed, return its credit.
      try {
        const snapshot = await jobRef.get();

        if (snapshot.exists) {
          await refundCredit(jobRef, user.uid, "failed");
        }
      } catch (refundError) {
        console.error("Credit refund error:", refundError);
      }

      return res.status(500).json({
        error: error.message || "Video generation request failed."
      });
    }
  }

  // CHECK VIDEO STATUS
  if (action === "status") {
    const { jobId } = body;

    if (
      typeof jobId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(jobId)
    ) {
      return res.status(400).json({
        error: "Invalid job ID."
      });
    }

    try {
      const jobRef = adminDb.collection("VideoJobs").doc(jobId);
      const jobSnapshot = await jobRef.get();

      if (!jobSnapshot.exists || jobSnapshot.data().uid !== user.uid) {
        return res.status(404).json({
          error: "Video request not found."
        });
      }

      const job = jobSnapshot.data();

      if (job.status === "completed") {
        return res.status(200).json({
          status: "COMPLETED",
          videoUrl: job.videoUrl,
          freeCredits: await getOrCreateCredits(user)
        });
      }

      if (job.status === "failed" || job.status === "cancelled") {
        return res.status(200).json({
          status: job.status === "failed" ? "FAILED" : "CANCELLED",
          freeCredits: await getOrCreateCredits(user)
        });
      }

      if (!job.providerRequestId) {
        return res.status(200).json({
          status: "IN_QUEUE"
        });
      }

      const statusResponse = await fetch(
        `${MAGIC_HOUR_URL}/video-projects/${encodeURIComponent(job.providerRequestId)}`,
        { headers }
      );

      const statusData = await statusResponse.json();

      if (!statusResponse.ok) {
        return res.status(502).json({
          error:
            statusData.detail ||
            statusData.message ||
            "Could not check video status."
        });
      }

      if (
        statusData.status === "error" ||
        statusData.status === "canceled"
      ) {
        const finalStatus =
          statusData.status === "canceled" ? "cancelled" : "failed";

        await refundCredit(jobRef, user.uid, finalStatus);

        return res.status(200).json({
          status: finalStatus === "failed" ? "FAILED" : "CANCELLED",
          freeCredits: await getOrCreateCredits(user)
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
        await refundCredit(jobRef, user.uid, "failed");

        return res.status(200).json({
          status: "FAILED",
          error: "Video URL not found. Your credit has been returned.",
          freeCredits: await getOrCreateCredits(user)
        });
      }

      await jobRef.update({
        status: "completed",
        videoUrl,
        completedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      });

      return res.status(200).json({
        status: "COMPLETED",
        videoUrl,
        duration: statusData.end_seconds,
        freeCredits: await getOrCreateCredits(user)
      });

    } catch (error) {
      console.error("Video status error:", error);

      return res.status(500).json({
        error: error.message || "Could not check video status."
      });
    }
  }

  return res.status(400).json({
    error: "Invalid action."
  });
}
