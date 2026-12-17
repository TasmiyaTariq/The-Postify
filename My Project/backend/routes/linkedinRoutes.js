
require("dotenv").config();

const express = require("express");
const crypto = require("crypto");
const multer = require("multer");
const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ===============================
// LINKEDIN CONFIGURATION
// ===============================

const LINKEDIN_AUTHORIZE_URL =
  "https://www.linkedin.com/oauth/v2/authorization";

const LINKEDIN_TOKEN_URL =
  "https://www.linkedin.com/oauth/v2/accessToken";

const LINKEDIN_USERINFO_URL =
  "https://api.linkedin.com/v2/userinfo";

const LINKEDIN_POSTS_URL =
  "https://api.linkedin.com/rest/posts";

const LINKEDIN_IMAGES_URL =
  "https://api.linkedin.com/rest/images";

const LINKEDIN_VIDEOS_URL =
  "https://api.linkedin.com/rest/videos";

const LINKEDIN_VERSION = "202601";

const REDIRECT_URI =
  process.env.LINKEDIN_REDIRECT_URI ||
  "http://localhost:5000/api/auth/linkedin/callback";

const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:5173";

const LINKEDIN_SCOPES =
  "openid profile email w_member_social";

// ===============================
// MEDIA UPLOAD CONFIGURATION
// ===============================

const MAX_MEDIA_SIZE = 50 * 1024 * 1024;

const linkedinMediaUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_MEDIA_SIZE,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
    ];

    const isImage = allowedImageTypes.includes(
      file.mimetype
    );

    const isVideo =
      file.mimetype === "video/mp4";

    if (!isImage && !isVideo) {
      return callback(
        new Error(
          "Only JPG, PNG, GIF and MP4 files are supported by LinkedIn."
        )
      );
    }

    callback(null, true);
  },
});

// ===============================
// TOKEN ENCRYPTION
// ===============================

function getEncryptionKey() {
  const keyHex =
    process.env.LINKEDIN_TOKEN_ENCRYPTION_KEY;

  if (
    !keyHex ||
    !/^[a-fA-F0-9]{64}$/.test(keyHex)
  ) {
    throw new Error(
      "LINKEDIN_TOKEN_ENCRYPTION_KEY must be 64 hexadecimal characters."
    );
  }

  return Buffer.from(keyHex, "hex");
}

function encryptToken(token) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    key,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  return [
    iv.toString("hex"),
    cipher.getAuthTag().toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

function decryptToken(encryptedToken) {
  const parts = encryptedToken.split(":");

  if (parts.length !== 3) {
    throw new Error(
      "Invalid encrypted LinkedIn token."
    );
  }

  const [ivHex, authTagHex, encryptedHex] =
    parts;

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(
    Buffer.from(authTagHex, "hex")
  );

  return Buffer.concat([
    decipher.update(
      Buffer.from(encryptedHex, "hex")
    ),
    decipher.final(),
  ]).toString("utf8");
}

// ===============================
// GET VALID LINKEDIN TOKEN
// ===============================

function getLinkedInConnection(userId) {
  const connection = db.prepare(`
    SELECT
      access_token_encrypted,
      token_expires_at,
      scopes
    FROM linkedin_connections
    WHERE user_id = ?
  `).get(userId);

  if (!connection) {
    const error = new Error(
      "LinkedIn is not connected."
    );

    error.status = 404;
    throw error;
  }

  if (
    connection.token_expires_at <= Date.now()
  ) {
    const error = new Error(
      "LinkedIn access token has expired. Reconnect your account."
    );

    error.status = 401;
    throw error;
  }

  return {
    accessToken: decryptToken(
      connection.access_token_encrypted
    ),

    scopes: connection.scopes || "",
  };
}

// ===============================
// CHECK LINKEDIN PUBLISHING SCOPE
// ===============================

function checkLinkedInPublishingScope(scopes) {
  const grantedScopes = scopes
    .split(/[,\s]+/)
    .filter(Boolean);

  if (
    !grantedScopes.includes("w_member_social")
  ) {
    const error = new Error(
      "LinkedIn publishing permission is missing. Please reconnect LinkedIn."
    );

    error.status = 403;
    throw error;
  }
}

// ===============================
// GET LINKEDIN PROFILE
// ===============================

async function getLinkedInProfile(accessToken) {
  const response = await fetch(
    LINKEDIN_USERINFO_URL,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  const profile = await response.json();

  if (!response.ok || !profile.sub) {
    const error = new Error(
      "Could not verify LinkedIn profile."
    );

    error.status = 401;
    throw error;
  }

  return profile;
}

// ===============================
// LINKEDIN API REQUEST HELPER
// ===============================

async function linkedinApiRequest(
  url,
  accessToken,
  body
) {
  const response = await fetch(url, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
      "Linkedin-Version": LINKEDIN_VERSION,
    },

    body: JSON.stringify(body),
  });

  const responseText = await response.text();

  let data = {};

  try {
    data = responseText
      ? JSON.parse(responseText)
      : {};
  } catch {
    data = {
      response: responseText,
    };
  }

  if (!response.ok) {
    console.error(
      "LinkedIn API error:",
      response.status,
      data
    );

    const error = new Error(
      data.message ||
      data.error_description ||
      `LinkedIn API request failed (${response.status}).`
    );

    error.status = response.status;

    throw error;
  }

  return {
    data,
    headers: response.headers,
  };
}

// ===============================
// START LINKEDIN OAUTH
// ===============================

router.get(
  "/connect",
  authMiddleware,
  (req, res) => {
    try {
      const clientId =
        process.env.LINKEDIN_CLIENT_ID;

      const clientSecret =
        process.env.LINKEDIN_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        return res.status(500).json({
          message:
            "LinkedIn OAuth credentials are missing.",
        });
      }

      const state = crypto
        .randomBytes(32)
        .toString("hex");

      const stateHash = crypto
        .createHash("sha256")
        .update(state)
        .digest("hex");

      db.prepare(`
        INSERT INTO linkedin_oauth_states
          (state_hash, user_id, expires_at)
        VALUES (?, ?, ?)
      `).run(
        stateHash,
        req.user.id,
        Date.now() + 10 * 60 * 1000
      );

      const params = new URLSearchParams({
        response_type: "code",
        client_id: clientId,
        redirect_uri: REDIRECT_URI,
        state,
        scope: LINKEDIN_SCOPES,
      });

      return res.json({
        authorizationUrl:
          `${LINKEDIN_AUTHORIZE_URL}?${params.toString()}`,
      });

    } catch (error) {
      console.error(
        "LinkedIn connect error:",
        error.message
      );

      return res.status(500).json({
        message:
          "Could not start LinkedIn authorization.",
      });
    }
  }
);

// ===============================
// LINKEDIN OAUTH CALLBACK
// ===============================

router.get(
  "/callback",
  async (req, res) => {
    try {
      const {
        code,
        state,
        error,
      } = req.query;

      if (error) {
        return res.redirect(
          `${FRONTEND_URL}/settings?linkedin=denied`
        );
      }

      if (
        typeof code !== "string" ||
        typeof state !== "string"
      ) {
        return res.status(400).send(
          "Missing LinkedIn authorization code or state."
        );
      }

      const stateHash = crypto
        .createHash("sha256")
        .update(state)
        .digest("hex");

      const savedState = db.prepare(`
        SELECT user_id, expires_at
        FROM linkedin_oauth_states
        WHERE state_hash = ?
      `).get(stateHash);

      // OAuth state can only be used once.
      db.prepare(`
        DELETE FROM linkedin_oauth_states
        WHERE state_hash = ?
      `).run(stateHash);

      if (
        !savedState ||
        savedState.expires_at < Date.now()
      ) {
        return res.status(400).send(
          "Invalid or expired LinkedIn authorization state."
        );
      }

      const clientId =
        process.env.LINKEDIN_CLIENT_ID;

      const clientSecret =
        process.env.LINKEDIN_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        throw new Error(
          "LinkedIn OAuth credentials are missing."
        );
      }

      const tokenResponse = await fetch(
        LINKEDIN_TOKEN_URL,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },

          body: new URLSearchParams({
            grant_type: "authorization_code",
            code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: REDIRECT_URI,
          }),
        }
      );

      const tokenData =
        await tokenResponse.json();

      if (
        !tokenResponse.ok ||
        !tokenData.access_token
      ) {
        console.error(
          "LinkedIn token exchange failed:",
          tokenData.error ||
            tokenResponse.status
        );

        return res.redirect(
          `${FRONTEND_URL}/settings?linkedin=failed`
        );
      }

      if (
        !Number.isFinite(tokenData.expires_in) ||
        tokenData.expires_in <= 0
      ) {
        throw new Error(
          "Invalid LinkedIn token expiry."
        );
      }

      const encryptedToken = encryptToken(
        tokenData.access_token
      );

      const tokenExpiresAt =
        Date.now() +
        tokenData.expires_in * 1000;

      const scopes =
        typeof tokenData.scope === "string"
          ? tokenData.scope
          : LINKEDIN_SCOPES;

      db.prepare(`
        INSERT INTO linkedin_connections (
          user_id,
          access_token_encrypted,
          token_expires_at,
          scopes,
          updated_at
        )
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)

        ON CONFLICT(user_id) DO UPDATE SET
          access_token_encrypted =
            excluded.access_token_encrypted,
          token_expires_at =
            excluded.token_expires_at,
          scopes = excluded.scopes,
          updated_at = CURRENT_TIMESTAMP
      `).run(
        savedState.user_id,
        encryptedToken,
        tokenExpiresAt,
        scopes
      );

      return res.redirect(
        `${FRONTEND_URL}/settings?linkedin=connected`
      );

    } catch (error) {
      console.error(
        "LinkedIn callback error:",
        error.message
      );

      return res.redirect(
        `${FRONTEND_URL}/settings?linkedin=failed`
      );
    }
  }
);

// ===============================
// LINKEDIN PROFILE API
// ===============================

router.get(
  "/profile",
  authMiddleware,
  async (req, res) => {
    try {
      const { accessToken } =
        getLinkedInConnection(req.user.id);

      const data = await getLinkedInProfile(
        accessToken
      );

      return res.status(200).json({
        connected: true,

        profile: {
          id: data.sub,

          personUrn:
            `urn:li:person:${data.sub}`,

          name: data.name || "",
          firstName: data.given_name || "",
          lastName: data.family_name || "",
          picture: data.picture || null,
          email: data.email || null,
        },

        message:
          "LinkedIn profile retrieved successfully.",
      });

    } catch (error) {
      console.error(
        "LinkedIn profile error:",
        error.message
      );

      return res.status(
        error.status || 500
      ).json({
        connected: false,
        message: error.message,
      });
    }
  }
);

// ===============================
// UPLOAD IMAGE TO LINKEDIN
// ===============================

async function uploadLinkedInImage(
  file,
  accessToken,
  authorUrn
) {
  const initialized = await linkedinApiRequest(
    `${LINKEDIN_IMAGES_URL}?action=initializeUpload`,
    accessToken,
    {
      initializeUploadRequest: {
        owner: authorUrn,
      },
    }
  );

  const uploadData = initialized.data.value;

  const uploadUrl = uploadData?.uploadUrl;
  const imageUrn = uploadData?.image;

  if (!uploadUrl || !imageUrn) {
    throw new Error(
      "LinkedIn image upload initialization failed."
    );
  }

  const uploadResponse = await fetch(
    uploadUrl,
    {
      method: "PUT",

      headers: {
        "Content-Type": file.mimetype,
      },

      body: file.buffer,
    }
  );

  if (!uploadResponse.ok) {
    const error = new Error(
      `LinkedIn image upload failed (${uploadResponse.status}).`
    );

    error.status = uploadResponse.status;

    throw error;
  }

  return imageUrn;
}

// ===============================
// UPLOAD VIDEO TO LINKEDIN
// ===============================

async function uploadLinkedInVideo(
  file,
  accessToken,
  authorUrn
) {
  if (file.size < 75 * 1024) {
    throw new Error(
      "LinkedIn videos must be at least 75 KB."
    );
  }

  const initialized = await linkedinApiRequest(
    `${LINKEDIN_VIDEOS_URL}?action=initializeUpload`,
    accessToken,
    {
      initializeUploadRequest: {
        owner: authorUrn,
        fileSizeBytes: file.size,
        uploadCaptions: false,
        uploadThumbnail: false,
      },
    }
  );

  const uploadData = initialized.data.value;

  if (
    !uploadData?.video ||
    !Array.isArray(uploadData.uploadInstructions) ||
    uploadData.uploadInstructions.length === 0
  ) {
    throw new Error(
      "LinkedIn video upload initialization failed."
    );
  }

  const uploadedPartIds = [];

  // Upload every video part.
  for (
    const instruction of uploadData.uploadInstructions
  ) {
    const start = instruction.firstByte;
    const end = instruction.lastByte;

    const chunk = file.buffer.subarray(
      start,
      end + 1
    );

    const uploadResponse = await fetch(
      instruction.uploadUrl,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/octet-stream",
        },

        body: chunk,
      }
    );

    if (!uploadResponse.ok) {
      const error = new Error(
        `LinkedIn video upload failed (${uploadResponse.status}).`
      );

      error.status = uploadResponse.status;

      throw error;
    }

    const etag =
      uploadResponse.headers.get("etag");

    if (!etag) {
      throw new Error(
        "LinkedIn did not return an ETag for a video upload part."
      );
    }

    uploadedPartIds.push(
      etag.replace(/^"|"$/g, "")
    );
  }

  // Finalize the video upload.
  await linkedinApiRequest(
    `${LINKEDIN_VIDEOS_URL}?action=finalizeUpload`,
    accessToken,
    {
      finalizeUploadRequest: {
        video: uploadData.video,

        uploadToken:
          uploadData.uploadToken || "",

        uploadedPartIds,
      },
    }
  );

  return uploadData.video;
}

// ===============================
// PUBLISH LINKEDIN IMAGE / VIDEO
// ===============================

router.post(
  "/publish-media",
  authMiddleware,

  // Handle Multer errors without crashing the route.
  (req, res, next) => {
    linkedinMediaUpload.single("media")(
      req,
      res,
      (error) => {
        if (error) {
          return res.status(
            error.code === "LIMIT_FILE_SIZE"
              ? 413
              : 400
          ).json({
            success: false,

            message:
              error.code === "LIMIT_FILE_SIZE"
                ? "Media file cannot exceed 50 MB."
                : error.message ||
                  "Media upload failed.",
          });
        }

        next();
      }
    );
  },

  async (req, res) => {
    try {
      const { content, postId } = req.body;

      if (
        typeof content !== "string" ||
        !content.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Post content is required.",
        });
      }

      if (content.length > 5000) {
        return res.status(400).json({
          success: false,

          message:
            "Post content cannot exceed 5000 characters.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,

          message:
            "Please attach an image or MP4 video.",
        });
      }

      // Validate optional Postify post ownership.
      if (postId !== undefined) {
        const savedPost = db.prepare(`
          SELECT id, content, platforms
          FROM posts
          WHERE id = ? AND user_id = ?
        `).get(postId, req.user.id);

        if (!savedPost) {
          return res.status(404).json({
            success: false,
            message: "Post not found.",
          });
        }

        let platforms = [];

        try {
          platforms = JSON.parse(
            savedPost.platforms || "[]"
          );
        } catch {
          return res.status(400).json({
            success: false,
            message:
              "Saved post has invalid platform data.",
          });
        }

        if (!platforms.includes("LinkedIn")) {
          return res.status(400).json({
            success: false,

            message:
              "LinkedIn is not selected for this post.",
          });
        }
      }

      const { accessToken, scopes } =
        getLinkedInConnection(req.user.id);

      checkLinkedInPublishingScope(scopes);

      const profile = await getLinkedInProfile(
        accessToken
      );

      const authorUrn =
        `urn:li:person:${profile.sub}`;

      const isVideo =
        req.file.mimetype === "video/mp4";

      // Upload media before creating the LinkedIn post.
      const mediaUrn = isVideo
        ? await uploadLinkedInVideo(
            req.file,
            accessToken,
            authorUrn
          )
        : await uploadLinkedInImage(
            req.file,
            accessToken,
            authorUrn
          );

      const postBody = {
        author: authorUrn,

        commentary: content.trim(),

        visibility: "PUBLIC",

        distribution: {
          feedDistribution: "MAIN_FEED",
          targetEntities: [],
          thirdPartyDistributionChannels: [],
        },

        content: {
          media: {
            id: mediaUrn,

            ...(isVideo
              ? {
                  title:
                    req.file.originalname ||
                    "LinkedIn Video",
                }
              : {}),
          },
        },

        lifecycleState: "PUBLISHED",

        isReshareDisabledByAuthor: false,
      };

      const postResult = await linkedinApiRequest(
        LINKEDIN_POSTS_URL,
        accessToken,
        postBody
      );

      const linkedinPostId =
        postResult.headers.get("x-restli-id") ||
        postResult.data.id ||
        null;

      // Mark Postify post Published only after
      // LinkedIn confirms successful publishing.
      if (postId !== undefined) {
        db.prepare(`
          UPDATE posts
          SET status = 'Published'
          WHERE id = ? AND user_id = ?
        `).run(
          postId,
          req.user.id
        );
      }

      return res.status(201).json({
        success: true,

        message:
          isVideo
            ? "LinkedIn video post published successfully."
            : "LinkedIn image post published successfully.",

        linkedinPostId,
        mediaUrn,

        mediaType:
          isVideo ? "video" : "image",

        post: postResult.data,
      });

    } catch (error) {
      console.error(
        "LinkedIn media publishing error:",
        error
      );

      return res.status(
        error.status || 500
      ).json({
        success: false,

        message:
          error.message ||
          "Could not publish LinkedIn media post.",
      });
    }
  }
);

// ===============================
// PUBLISH LINKEDIN TEXT POST
// ===============================

router.post(
  "/publish",
  authMiddleware,
  async (req, res) => {
    try {
      const { content, postId } = req.body;

      if (
        typeof content !== "string" ||
        !content.trim()
      ) {
        return res.status(400).json({
          message: "Post content is required.",
        });
      }

      if (content.length > 5000) {
        return res.status(400).json({
          message:
            "Post content cannot exceed 5000 characters.",
        });
      }

      // Validate optional Postify post ownership.
      if (postId !== undefined) {
        const savedPost = db.prepare(`
          SELECT id, content, platforms
          FROM posts
          WHERE id = ? AND user_id = ?
        `).get(postId, req.user.id);

        if (!savedPost) {
          return res.status(404).json({
            message: "Post not found.",
          });
        }

        let platforms = [];

        try {
          platforms = JSON.parse(
            savedPost.platforms || "[]"
          );
        } catch {
          return res.status(400).json({
            message:
              "Saved post has invalid platform data.",
          });
        }

        if (!platforms.includes("LinkedIn")) {
          return res.status(400).json({
            message:
              "LinkedIn is not selected for this post.",
          });
        }
      }

      const { accessToken, scopes } =
        getLinkedInConnection(req.user.id);

      checkLinkedInPublishingScope(scopes);

      const profile = await getLinkedInProfile(
        accessToken
      );

      const authorUrn =
        `urn:li:person:${profile.sub}`;

      const postBody = {
        author: authorUrn,

        commentary: content.trim(),

        visibility: "PUBLIC",

        distribution: {
          feedDistribution: "MAIN_FEED",
          targetEntities: [],
          thirdPartyDistributionChannels: [],
        },

        lifecycleState: "PUBLISHED",

        isReshareDisabledByAuthor: false,
      };

      const postResult = await linkedinApiRequest(
        LINKEDIN_POSTS_URL,
        accessToken,
        postBody
      );

      const linkedinPostId =
        postResult.headers.get("x-restli-id") ||
        postResult.data.id ||
        null;

      // Update local status after successful publishing.
      if (postId !== undefined) {
        db.prepare(`
          UPDATE posts
          SET status = 'Published'
          WHERE id = ? AND user_id = ?
        `).run(
          postId,
          req.user.id
        );
      }

      return res.status(201).json({
        success: true,

        message:
          "LinkedIn post published successfully.",

        linkedinPostId,

        post: postResult.data,
      });

    } catch (error) {
      console.error(
        "LinkedIn publishing error:",
        error.message
      );

      return res.status(
        error.status || 500
      ).json({
        success: false,

        message:
          error.message ||
          "Could not publish LinkedIn post.",
      });
    }
  }
);

// ===============================
// LINKEDIN CONNECTION STATUS
// ===============================

router.get(
  "/status",
  authMiddleware,
  (req, res) => {
    try {
      const connection = db.prepare(`
        SELECT token_expires_at, scopes
        FROM linkedin_connections
        WHERE user_id = ?
      `).get(req.user.id);

      if (!connection) {
        return res.json({
          connected: false,

          message:
            "LinkedIn is not connected.",
        });
      }

      const expired =
        connection.token_expires_at <= Date.now();

      return res.json({
        connected: !expired,
        expired,
        scopes: connection.scopes,

        message: expired
          ? "LinkedIn connection has expired."
          : "LinkedIn is connected.",
      });

    } catch (error) {
      console.error(
        "LinkedIn status error:",
        error.message
      );

      return res.status(500).json({
        message:
          "Could not check LinkedIn connection.",
      });
    }
  }
);

// ===============================
// EXPORT ROUTER
// ===============================

module.exports = router;
