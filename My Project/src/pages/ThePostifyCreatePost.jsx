
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api/posts";

const LINKEDIN_PUBLISH_URL =
  "http://localhost:5000/api/auth/linkedin/publish";

const LINKEDIN_MEDIA_PUBLISH_URL =
  "http://localhost:5000/api/auth/linkedin/publish-media";

const SERVER_URL = "http://localhost:5000";

const getAuthHeaders = () => {
  const token = localStorage.getItem("thePostifyToken");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token || ""}`,
  };
};

const getMediaUrl = (mediaPath) => {
  if (!mediaPath) return "";

  if (
    mediaPath.startsWith("http://") ||
    mediaPath.startsWith("https://")
  ) {
    return mediaPath;
  }

  if (mediaPath.startsWith("/uploads/")) {
    return `${SERVER_URL}${mediaPath}`;
  }

  return `${SERVER_URL}/uploads/${encodeURIComponent(mediaPath)}`;
};

const ThePostifyCreatePost = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);

  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const [selectedPlatforms, setSelectedPlatforms] = useState(["LinkedIn"]);
  const [content, setContent] = useState("");

  const [mediaName, setMediaName] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState("");

  const [scheduledAt, setScheduledAt] = useState("");
  const [message, setMessage] = useState("");

  const [aiPrompt, setAiPrompt] = useState("");
  const [tone, setTone] = useState("Professional");
  const [postLength, setPostLength] = useState("Medium");

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(false);

  const platforms = [
    {
      name: "LinkedIn",
      icon: "in",
      description: "Professional network",
    },
    {
      name: "Bluesky",
      icon: "🦋",
      description: "Social networking and conversations",
    },
    {
      name: "Telegram",
      icon: "➤",
      description: "Channels and messaging",
    },
  ];

  // ===============================
  // LOAD USER PREFERENCES
  // ===============================

  useEffect(() => {
    if (isEditMode) return;

    try {
      const preferences = JSON.parse(
        localStorage.getItem("thePostifyPreferences") || "null"
      );

      if (!preferences) return;

      if (preferences.defaultTone) {
        setTone(preferences.defaultTone);
      }

      if (
        preferences.defaultPlatform &&
        platforms.some(
          (p) => p.name === preferences.defaultPlatform
        )
      ) {
        setSelectedPlatforms([
          preferences.defaultPlatform,
        ]);
      }
    } catch (error) {
      console.error("Preferences error:", error);
    }
  }, [isEditMode]);

  // ===============================
  // LOAD EXISTING POST
  // ===============================

  useEffect(() => {
    if (!isEditMode) return;

    const fetchPost = async () => {
      const token = localStorage.getItem("thePostifyToken");

      if (!token) {
        setMessage("Please log in again.");
        return;
      }

      setIsLoadingPost(true);
      setMessage("");

      try {
        const response = await fetch(
          `${API_URL}/${editId}`,
          {
            headers: getAuthHeaders(),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load post."
          );
        }

        const post = data.post;

        if (!post) {
          throw new Error("Post data not found.");
        }

        setContent(post.content || "");

        const supportedPlatforms = [
          "LinkedIn",
          "Bluesky",
          "Telegram",
        ];

        const savedPlatforms = Array.isArray(post.platforms)
          ? post.platforms.filter((p) =>
              supportedPlatforms.includes(p)
            )
          : [];

        setSelectedPlatforms(
          savedPlatforms.length
            ? savedPlatforms
            : ["LinkedIn"]
        );

        setMediaName(post.media_name || "");
        setMediaFile(null);
        setMediaPreview("");

        setScheduledAt(
          post.scheduled_at
            ? post.scheduled_at.slice(0, 16)
            : ""
        );

      } catch (error) {
        console.error("Load post error:", error);
        setMessage(error.message);
      } finally {
        setIsLoadingPost(false);
      }
    };

    fetchPost();
  }, [editId, isEditMode]);

  // ===============================
  // CREATE MEDIA PREVIEW
  // ===============================

  useEffect(() => {
    if (!mediaFile) {
      setMediaPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(mediaFile);

    setMediaPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [mediaFile]);

  // ===============================
  // TOGGLE PLATFORMS
  // ===============================

  const togglePlatform = (platformName) => {
    setSelectedPlatforms((current) => {
      if (current.includes(platformName)) {
        return current.filter(
          (p) => p !== platformName
        );
      }

      return [...current, platformName];
    });
  };

  // ===============================
  // SELECT MEDIA
  // ===============================

  const handleMediaChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      setMessage(
        "Please select an image or video file."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setMessage(
        "File size cannot exceed 50 MB."
      );

      event.target.value = "";
      return;
    }

    setMediaFile(file);
    setMediaName("");
    setMessage("");
  };

  // ===============================
  // REMOVE MEDIA
  // ===============================

  const removeMedia = () => {
    setMediaFile(null);
    setMediaName("");
    setMediaPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ===============================
  // GENERATE AI CONTENT
  // ===============================

  const generatePost = async () => {
    if (!aiPrompt.trim()) {
      setMessage(
        "Please enter a topic or prompt first."
      );
      return;
    }

    if (!selectedPlatforms.length) {
      setMessage(
        "Please select at least one platform."
      );
      return;
    }

    if (!localStorage.getItem("thePostifyToken")) {
      setMessage("Please log in again.");
      return;
    }

    setIsGenerating(true);
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/ai/generate",
        {
          method: "POST",

          headers: getAuthHeaders(),

          body: JSON.stringify({
            topic: aiPrompt.trim(),
            platform: selectedPlatforms.join(", "),
            tone,
            language: "English",
            audience: "General audience",

            keywords:
              `Requested post length: ${postLength}. Please keep the generated post ${postLength.toLowerCase()} in length.`,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to generate AI content."
        );
      }

      if (
        typeof data.content !== "string" ||
        !data.content.trim()
      ) {
        throw new Error(
          "AI returned empty content."
        );
      }

      setContent(data.content.trim());

      setMessage(
        "AI content generated successfully!"
      );

    } catch (error) {
      console.error(
        "AI generation error:",
        error
      );

      setMessage(
        error.message || "AI generation failed."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // ===============================
  // MINIMUM SCHEDULING DATE
  // ===============================

  const getMinimumDateTime = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(
      now.getTime() - offset * 60000
    )
      .toISOString()
      .slice(0, 16);
  };

  // ===============================
  // GET SAVED POST ID
  // ===============================

  const getSavedPostId = (data) => {
    return (
      data?.post?.id ||
      data?.post?.post_id ||
      data?.id ||
      data?.postId ||
      editId ||
      null
    );
  };

  // ===============================
  // GET FILE FOR LINKEDIN
  // ===============================

  const getLinkedInMediaFile = async () => {
    // Newly selected file.
    if (mediaFile) {
      return mediaFile;
    }

    // Existing uploaded media from Content Library.
    if (mediaName) {
      const mediaUrl = getMediaUrl(mediaName);

      const response = await fetch(mediaUrl);

      if (!response.ok) {
        throw new Error(
          "Could not load your previously uploaded media. Please select the file again."
        );
      }

      const blob = await response.blob();

      const fileName =
        mediaName.split("/").pop() ||
        "linkedin-media";

      return new File(
        [blob],
        fileName,
        {
          type:
            blob.type ||
            "application/octet-stream",
        }
      );
    }

    return null;
  };

  // ===============================
  // PUBLISH LINKEDIN POST
  // ===============================

  const publishToLinkedIn = async (
    savedPostId
  ) => {
    let endpoint = LINKEDIN_PUBLISH_URL;
    let requestOptions = {};

    if (mediaFile || mediaName) {
      setMessage(
        "Preparing your image or video for LinkedIn..."
      );

      const file = await getLinkedInMediaFile();

      if (!file) {
        throw new Error(
          "Please select an image or video."
        );
      }

      const isSupportedImage = [
        "image/jpeg",
        "image/png",
        "image/gif",
      ].includes(file.type);

      const isSupportedVideo =
        file.type === "video/mp4";

      if (
        !isSupportedImage &&
        !isSupportedVideo
      ) {
        throw new Error(
          "LinkedIn supports JPG, PNG, GIF images and MP4 videos. Please select a supported file."
        );
      }

      if (file.size > 50 * 1024 * 1024) {
        throw new Error(
          "LinkedIn media file cannot exceed 50 MB."
        );
      }

      if (
        isSupportedVideo &&
        file.size < 75 * 1024
      ) {
        throw new Error(
          "LinkedIn videos must be at least 75 KB."
        );
      }

      const formData = new FormData();

      formData.append(
        "content",
        content.trim()
      );

      formData.append("media", file);

      if (savedPostId) {
        formData.append(
          "postId",
          String(savedPostId)
        );
      }

      endpoint = LINKEDIN_MEDIA_PUBLISH_URL;

      requestOptions = {
        method: "POST",

        headers: {
          Authorization:
            `Bearer ${localStorage.getItem("thePostifyToken") || ""}`,
        },

        body: formData,
      };

    } else {
      endpoint = LINKEDIN_PUBLISH_URL;

      requestOptions = {
        method: "POST",

        headers: getAuthHeaders(),

        body: JSON.stringify({
          content: content.trim(),

          ...(savedPostId
            ? { postId: savedPostId }
            : {}),
        }),
      };
    }

    setMessage(
      mediaFile || mediaName
        ? "Uploading media and publishing on LinkedIn..."
        : "Publishing your post on LinkedIn..."
    );

    const response = await fetch(
      endpoint,
      requestOptions
    );

    const data = await response.json();

    if (
      !response.ok ||
      data.success !== true
    ) {
      throw new Error(
        data.message ||
          "LinkedIn publishing failed."
      );
    }

    return data;
  };

  // ===============================
  // SAVE / SCHEDULE / PUBLISH
  // ===============================

  const savePost = async (status) => {
    const token = localStorage.getItem(
      "thePostifyToken"
    );

    if (!token) {
      setMessage(
        "Your session is missing. Please log in again."
      );
      return;
    }

    if (!content.trim()) {
      setMessage(
        "Please write some content before saving."
      );
      return;
    }

    if (content.length > 5000) {
      setMessage(
        "Post cannot exceed 5000 characters."
      );
      return;
    }

    if (!selectedPlatforms.length) {
      setMessage(
        "Please select at least one platform."
      );
      return;
    }

    // Only LinkedIn publishing is connected.
    if (status === "Published") {
      const unsupportedPlatforms =
        selectedPlatforms.filter(
          (p) => p !== "LinkedIn"
        );

      if (unsupportedPlatforms.length) {
        setMessage(
          `API integration for ${unsupportedPlatforms.join(
            ", "
          )} is not connected yet. Please select LinkedIn only or save this post as Draft.`
        );
        return;
      }

      if (!selectedPlatforms.includes("LinkedIn")) {
        setMessage(
          "Please select LinkedIn to publish."
        );
        return;
      }
    }

    if (status === "Scheduled") {
      if (!scheduledAt) {
        setMessage(
          "Please select a date and time."
        );
        return;
      }

      if (
        new Date(scheduledAt).getTime() <=
        Date.now()
      ) {
        setMessage(
          "Please select a future date and time."
        );
        return;
      }
    }

    setIsSaving(true);
    setMessage("");

    let linkedinPublished = false;
    let linkedinPostId = null;

    try {
      // =================================
      // STEP 1: SAVE POST TO CONTENT LIBRARY
      // =================================

      // For Published, initially save as Draft.
      // The LinkedIn backend changes it to Published
      // only after LinkedIn confirms success.

      const localStatus =
        status === "Published"
          ? "Draft"
          : status;

      const formData = new FormData();

      formData.append(
        "content",
        content.trim()
      );

      formData.append(
        "platforms",
        JSON.stringify(selectedPlatforms)
      );

      formData.append(
        "status",
        localStatus
      );

      formData.append(
        "scheduledAt",
        status === "Scheduled"
          ? scheduledAt
          : ""
      );

      formData.append(
        "mediaName",
        mediaName || ""
      );

      if (mediaFile) {
        formData.append(
          "media",
          mediaFile
        );
      }

      const uploadHeaders = {
        Authorization: `Bearer ${token}`,
      };

      setMessage(
        status === "Published"
          ? "Saving your post before publishing..."
          : status === "Scheduled"
          ? "Saving your scheduled post..."
          : "Saving your draft..."
      );

      const response = isEditMode
        ? await fetch(
            `${API_URL}/${editId}`,
            {
              method: "PUT",
              headers: uploadHeaders,
              body: formData,
            }
          )
        : await fetch(
            API_URL,
            {
              method: "POST",
              headers: uploadHeaders,
              body: formData,
            }
          );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to save post."
        );
      }

      // Get post ID from API response.
      const savedPostId =
        getSavedPostId(data);

      if (
        status === "Published" &&
        !savedPostId
      ) {
        throw new Error(
          "Post was saved, but its ID was not returned by the server. Please check Content Library before trying again."
        );
      }

      // =================================
      // STEP 2: PUBLISH TO LINKEDIN
      // =================================

      if (status === "Published") {
        const linkedinData =
          await publishToLinkedIn(
            savedPostId
          );

        linkedinPublished = true;

        linkedinPostId =
          linkedinData.linkedinPostId || null;
      }

      // =================================
      // STEP 3: SHOW SUCCESS MESSAGE
      // =================================

      if (status === "Draft") {
        setMessage(
          isEditMode
            ? "Draft updated successfully!"
            : "Draft saved successfully!"
        );

      } else if (status === "Scheduled") {
        setMessage(
          isEditMode
            ? "Schedule updated successfully!"
            : "Post scheduled successfully!"
        );

      } else {
        setMessage(
          `LinkedIn published successfully! ${
            linkedinPostId
              ? "Post ID: " + linkedinPostId
              : ""
          }`
        );
      }

      // =================================
      // STEP 4: REDIRECT
      // =================================

      setTimeout(() => {
        navigate("/content-library");
      }, 1800);

    } catch (error) {
      console.error(
        "Save/Publish error:",
        error
      );

      if (linkedinPublished) {
        setMessage(
          "LinkedIn published successfully, but another operation failed. Check Content Library before retrying to avoid duplicate publishing."
        );

      } else {
        setMessage(
          error.message ||
            "Something went wrong."
        );
      }

    } finally {
      setIsSaving(false);
    }
  };

  // ===============================
  // MEDIA PREVIEW DATA
  // ===============================

  const existingMediaUrl =
    getMediaUrl(mediaName);

  const previewUrl =
    mediaPreview || existingMediaUrl;

  const previewIsVideo = mediaFile
    ? mediaFile.type.startsWith("video/")
    : /\.(mp4|webm|ogg|mov|m4v)$/i.test(
        mediaName
      );

  // ===============================
  // UI
  // ===============================

  return (
    <div className="min-h-screen bg-black text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-cyan-400/20 bg-black/90 px-6 py-5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <Link
              to="/dashboard"
              className="text-xl font-bold text-white hover:text-cyan-300 transition-colors"
            >
              The Postify
            </Link>

            <p className="mt-1 text-xs text-slate-500">
              {isEditMode ? "Edit Post" : "Create Post"}
            </p>
          </div>

          <Link
            to="/content-library"
            className="rounded-xl border border-cyan-400/20 px-4 py-2.5 text-sm text-slate-300 hover:border-cyan-400/40 hover:bg-cyan-400/10 transition"
          >
            Content Library
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">

        {/* HEADING */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">
            {isEditMode ? "Content Management" : "Content Workspace"}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-cyan-300 sm:text-4xl">
            {isEditMode ? "Edit Post" : "Create New Post"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Create, customize and prepare your content for LinkedIn,
            Bluesky and Telegram.
          </p>
        </div>

        {isLoadingPost && (
          <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-4 text-sm text-cyan-200">
            Loading your post...
          </div>
        )}

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">

          {/* LEFT SIDE */}
          <div className="space-y-6">

            {/* AI STUDIO */}
            <section className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6 shadow-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                AI Content Studio
              </p>

              <h2 className="mt-2 text-xl font-semibold">
                Generate content with AI
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter a topic and let The Postify create a ready-to-edit post.
              </p>

              <div className="mt-6">
                <label className="mb-2 block text-sm text-slate-300">
                  What do you want to write about?
                </label>

                <textarea
                  value={aiPrompt}
                  onChange={(e) =>
                    setAiPrompt(e.target.value)
                  }
                  rows={4}
                  placeholder="Enter your post topic..."
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-sm text-white outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30"
                />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Tone
                  </label>

                  <select
                    value={tone}
                    onChange={(e) =>
                      setTone(e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-cyan-400 outline-none"
                  >
                    <option>Professional</option>
                    <option>Friendly</option>
                    <option>Inspirational</option>
                    <option>Educational</option>
                    <option>Casual</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Post Length
                  </label>

                  <select
                    value={postLength}
                    onChange={(e) =>
                      setPostLength(e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-cyan-400 outline-none"
                  >
                    <option>Short</option>
                    <option>Medium</option>
                    <option>Long</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={generatePost}
                disabled={isGenerating || isSaving}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-5 py-3.5 text-sm font-semibold text-black shadow-lg shadow-cyan-500/10 transition hover:from-cyan-300 hover:to-cyan-500 disabled:opacity-50"
              >
                {isGenerating
                  ? "Generating Content..."
                  : content
                  ? "Regenerate Content"
                  : "Generate Content"}
              </button>
            </section>

            {/* CONTENT EDITOR */}
            <section className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Content Editor
              </p>

              <h2 className="mt-2 text-xl font-semibold">
                Write your post
              </h2>

              <textarea
                value={content}
                onChange={(e) =>
                  setContent(e.target.value)
                }
                maxLength={5000}
                rows={14}
                placeholder="Start writing your post..."
                className="mt-5 w-full resize-y rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-sm leading-7 text-slate-200 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20"
              />

              <div className="mt-3 flex justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setContent((current) =>
                      current.trim()
                    )
                  }
                  className="text-xs text-cyan-300 hover:text-cyan-200"
                >
                  Clean formatting
                </button>

                <span className="text-xs text-slate-500">
                  {content.length}/5000
                </span>
              </div>
            </section>

            {/* MEDIA */}
            <section className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Media
              </p>

              <h2 className="mt-2 text-xl font-semibold">
                Add media
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Attach an image or video to your content. Maximum file size: 50 MB.
              </p>

              <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-400/20 bg-black/30 px-6 py-10 text-center hover:border-cyan-400/60 hover:bg-cyan-400/[0.03] transition">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl text-cyan-300">
                  📎
                </div>

                <p className="mt-4 text-sm font-medium">
                  Click to choose a file
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Images and videos
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={handleMediaChange}
                />
              </label>

              {previewUrl && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-cyan-400/20 bg-black/40 p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium text-cyan-200">
                      {mediaFile?.name ||
                        mediaName.split("/").pop()}
                    </p>

                    <button
                      type="button"
                      onClick={removeMedia}
                      className="shrink-0 rounded-lg border border-red-400/20 px-3 py-1.5 text-xs text-red-400 hover:bg-red-400/10"
                    >
                      Remove
                    </button>
                  </div>

                  {previewIsVideo ? (
                    <video
                      src={previewUrl}
                      controls
                      className="max-h-80 w-full rounded-xl bg-black object-contain"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Selected media preview"
                      className="max-h-80 w-full rounded-xl bg-black object-contain"
                    />
                  )}

                  <p className="mt-3 text-xs text-green-400">
                    {mediaFile
                      ? "New file selected. It will upload when you save the post."
                      : "Previously uploaded media"}
                  </p>
                </div>
              )}

              {!previewUrl && (
                <p className="mt-4 text-xs text-slate-500">
                  No media attached.
                </p>
              )}
            </section>

            {/* PLATFORMS */}
            <section className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Publishing Platforms
              </p>

              <h2 className="mt-2 text-xl font-semibold">
                Choose platforms
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Select where you want to publish this content.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {platforms.map((platform) => {
                  const isSelected =
                    selectedPlatforms.includes(
                      platform.name
                    );

                  return (
                    <button
                      key={platform.name}
                      type="button"
                      onClick={() =>
                        togglePlatform(platform.name)
                      }
                      className={`rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-cyan-400/50 bg-cyan-400/10 shadow-lg shadow-cyan-500/5"
                          : "border-white/10 bg-black/20 hover:border-cyan-400/30 hover:bg-cyan-400/[0.04]"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-lg font-bold text-cyan-300">
                          {platform.icon}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold">
                            {platform.name}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {platform.description}
                          </p>
                        </div>

                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                            isSelected
                              ? "border-cyan-400 bg-cyan-400 text-black"
                              : "border-white/20 text-transparent"
                          }`}
                        >
                          ✓
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* SCHEDULE */}
            <section className="rounded-3xl border border-cyan-400/20 bg-cyan-400/[0.03] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Scheduling
              </p>

              <h2 className="mt-2 text-xl font-semibold">
                Schedule your post
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Select a date and time for your scheduled post.
              </p>

              <div className="mt-5">
                <label className="mb-2 block text-sm text-slate-300">
                  Date &amp; Time
                </label>

                <input
                  type="datetime-local"
                  value={scheduledAt}
                  min={getMinimumDateTime()}
                  onChange={(e) =>
                    setScheduledAt(e.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-cyan-400 outline-none"
                />
              </div>

              {scheduledAt && (
                <div className="mt-4 rounded-xl border border-cyan-400/10 bg-black/30 px-4 py-3">
                  <p className="text-xs text-slate-500">
                    Selected schedule
                  </p>

                  <p className="mt-1 text-sm font-medium text-cyan-300">
                    {new Date(
                      scheduledAt
                    ).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              )}
            </section>

            {/* MESSAGE */}
            {message && (
              <div
                role="status"
                className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.06] px-5 py-4"
              >
                <p className="text-sm text-cyan-200">
                  {message}
                </p>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <section className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">

                <button
                  type="button"
                  onClick={() =>
                    savePost("Draft")
                  }
                  disabled={
                    isSaving ||
                    isGenerating ||
                    isLoadingPost
                  }
                  className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/5 disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : isEditMode
                    ? "Update Draft"
                    : "Save Draft"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    savePost("Scheduled")
                  }
                  disabled={
                    isSaving ||
                    isGenerating ||
                    isLoadingPost
                  }
                  className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20 disabled:opacity-50"
                >
                  {isSaving
                    ? "Scheduling..."
                    : isEditMode
                    ? "Update Schedule"
                    : "Schedule Post"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    savePost("Published")
                  }
                  disabled={
                    isSaving ||
                    isGenerating ||
                    isLoadingPost
                  }
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-cyan-500/10 transition hover:from-cyan-300 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving
                    ? "Publishing..."
                    : isEditMode
                    ? "Update & Publish"
                    : "Publish Now"}
                </button>

              </div>
            </section>
          </div>

          {/* RIGHT SIDE */}
          <div className="space-y-6">

            {/* LIVE PREVIEW */}
            <section className="sticky top-28 rounded-3xl border border-cyan-400/20 bg-white/[0.03] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                    Live Preview
                  </p>

                  <h2 className="mt-2 text-xl font-semibold">
                    Post Preview
                  </h2>
                </div>

                <span className="rounded-lg bg-green-500/10 px-2.5 py-1 text-xs text-green-400">
                  Live
                </span>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-cyan-400/10 bg-black/50">
                <div className="border-b border-white/5 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-cyan-600 text-sm font-bold text-black">
                      T
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        Tasmiya Tariq
                      </p>

                      <p className="text-xs text-slate-500">
                        The Postify
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-5">
                  {content ? (
                    <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
                      {content}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      <div className="h-3 w-full rounded bg-white/5" />
                      <div className="h-3 w-11/12 rounded bg-white/5" />
                      <div className="h-3 w-9/12 rounded bg-white/5" />
                      <div className="h-3 w-10/12 rounded bg-white/5" />
                    </div>
                  )}

                  {previewUrl && (
                    <div className="mt-4 overflow-hidden rounded-xl">
                      {previewIsVideo ? (
                        <video
                          src={previewUrl}
                          controls
                          className="max-h-72 w-full rounded-xl object-contain"
                        />
                      ) : (
                        <img
                          src={previewUrl}
                          alt="Post media"
                          className="max-h-72 w-full rounded-xl object-contain"
                        />
                      )}
                    </div>
                  )}
                </div>

                <div className="border-t border-white/5 px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    {selectedPlatforms.length ? (
                      selectedPlatforms.map(
                        (platform) => (
                          <span
                            key={platform}
                            className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-xs text-cyan-200"
                          >
                            {platform}
                          </span>
                        )
                      )
                    ) : (
                      <span className="text-xs text-slate-500">
                        No platform selected
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* PUBLISHING SUMMARY */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold">
                  Publishing Summary
                </h3>

                <div className="mt-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-xs text-slate-500">
                      Content Type
                    </span>

                    <span className="text-xs text-slate-300">
                      Social Post
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-xs text-slate-500">
                      Tone
                    </span>

                    <span className="text-xs text-slate-300">
                      {tone}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-xs text-slate-500">
                      Length
                    </span>

                    <span className="text-xs text-slate-300">
                      {postLength}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-xs text-slate-500">
                      Platforms
                    </span>

                    <span className="text-xs text-cyan-300">
                      {selectedPlatforms.length}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-xs text-slate-500">
                      AI Status
                    </span>

                    <span
                      className={`text-xs ${
                        content
                          ? "text-green-400"
                          : "text-slate-500"
                      }`}
                    >
                      {content
                        ? "Content Ready"
                        : "Not Generated"}
                    </span>
                  </div>

                  {scheduledAt && (
                    <div className="flex justify-between gap-4">
                      <span className="text-xs text-slate-500">
                        Scheduled
                      </span>

                      <span className="text-right text-xs text-cyan-300">
                        {new Date(
                          scheduledAt
                        ).toLocaleString([], {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      Media
                    </span>

                    <span className="text-right text-xs text-cyan-300">
                      {previewUrl
                        ? "Attached"
                        : "None"}
                    </span>
                  </div>
                </div>
              </div>

              {/* TIPS */}
              <div className="mt-6 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.03] p-4">
                <p className="text-xs font-semibold text-cyan-200">
                  Tip
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  LinkedIn currently supports text, images and MP4 videos through your connected account. Other platforms can still be saved as drafts.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ThePostifyCreatePost;
