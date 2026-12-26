import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { loadSource, saveSource } from "../detection/calibration";
import { getToken, isDemo } from "../auth";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
// Files stay on this device and survive dashboard tab changes, not reloads.
const selectedFiles = new Map();
const sessionSources = new Map();

import {
  Video,
  Power,
  Play,
  SlidersHorizontal,
} from "lucide-react";

import { classNames } from "../utils";

/* =========================================================
   CONGESTION COLORS
========================================================= */

const CONGESTION_DOT = {
  low: "bg-signal-green",
  medium: "bg-signal-cyan",
  high: "bg-signal-amber",
  severe: "bg-signal-red",
};

/* =========================================================
   LIVE CLOCK
========================================================= */

function LiveClock() {
  const [now, setNow] =
    useState(new Date());

  useEffect(() => {
    const timer =
      setInterval(() => {
        setNow(new Date());
      }, 1000);

    return () =>
      clearInterval(timer);
  }, []);

  return (
    <span>
      {now.toLocaleTimeString(
        "en-IN",
        {
          hour12: true,
        }
      )}
    </span>
  );
}

/* =========================================================
   CAMERA FEED CARD
========================================================= */

export default function CameraFeedCard({
  camera,
  latestDetection,
  isEnabled = true,
  onToggle,
  settings,
  engine,
}) {
  /* =======================================================
     VIDEO FILE NAME

     CAM-001 → Cam-001.mp4
     CAM-002 → Cam-002.mp4
     ...
  ======================================================= */

  const videoName =
    camera.cameraId
      ? camera.cameraId.replace(
          /^CAM/i,
          "Cam"
        )
      : "";

  const videoSrc =
    `/videos/${videoName}.mp4`;

  /* =======================================================
     VIDEO SOURCE: recorded clip | webcam | live stream URL
  ======================================================= */

  const [source, setSource] = useState(() => {
    const saved = loadSource(camera.cameraId);
    if (isDemo()) {
  return sessionSources.get(camera.cameraId) || {
    mode: "file",
    url: "",
  };
}
    // Never request camera permission just because a previous visit used a webcam.
    return sessionSources.get(camera.cameraId) || (saved.mode === "webcam" ? { mode: "recording", url: "" } : saved);
  });
  const [sourceDraft, setSourceDraft] = useState(source);
  const [file, setFile] = useState(() => selectedFiles.get(camera.cameraId) || null);
  const [liveError, setLiveError] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [retry, setRetry] = useState(0);
  const sourceMode = source.mode;
  const videoRef = useRef(null);

  function applySource(next) {
    next = { mode: next.mode, url: next.mode === "stream" ? next.url.trim() : "" };
    setSource(next);
    setSourceDraft(next);
    sessionSources.set(camera.cameraId, next);
    // Do not store stream credentials or webcam preferences across visits.
    saveSource(camera.cameraId, next.mode === "stream" || next.mode === "webcam"
      ? { mode: "recording", url: "" } : next);
    setLiveError(null);
    setPlaying(false);
    setRetry((n) => n + 1);
  }

  const cameraMonitoring = settings?.cameraMonitoring !== false;
  const videoPlayback = settings?.videoPlayback !== false;
  // The switch controls this browser's preview, not the database camera record.
  const isOnline = cameraMonitoring && isEnabled;
  const shouldShowVideo = isOnline && videoPlayback;

  useEffect(() => {
    const video = videoRef.current;
    setLiveError(null);
    setPlaying(false);
    if (!video || !shouldShowVideo) return undefined;
    let cancelled = false;
    let mediaStream, hls, objectUrl;
    const fail = (message) => {
      if (!cancelled) {
        setPlaying(false);
        setLiveError(message);
      }
    };

    (async () => {
      try {
        if (sourceMode === "recording") {
          video.src = videoSrc;
        } else if (sourceMode === "file") {
          if (!file) throw new Error("Connect a video source to begin AI monitoring. Choose your webcam, traffic footage or live stream.");
          objectUrl = URL.createObjectURL(file);
          video.src = objectUrl;
        } else if (sourceMode === "webcam") {
          if (!navigator.mediaDevices?.getUserMedia) throw new Error("Webcam requires HTTPS or localhost and browser camera permission.");
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false,
          });
          if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
          mediaStream = stream;
          video.srcObject = stream;
        } else if (sourceMode === "stream") {
          if (!source.url?.trim()) throw new Error("Enter a direct video or HLS URL.");
          let playUrl = source.url.trim();
          let bridged = false;
          if (/^(rtsp|rtmp):\/\//i.test(playUrl)) {
            if (isDemo()) throw new Error("RTSP relay requires secure login. Use a local file or HTTPS stream.");
            const { data } = await api.post("/streams", { cameraId: camera.cameraId, url: playUrl });
            playUrl = API_URL + data.hlsUrl;
            bridged = true;
          }
          if (cancelled) return;
          const parsed = new URL(playUrl);
          if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("Use a direct HTTPS MP4 or HLS (.m3u8) URL.");
          if (window.location.protocol === "https:" && parsed.protocol !== "https:") throw new Error("An HTTPS site requires an HTTPS stream.");
          if (!bridged && (parsed.username || parsed.password)) throw new Error("Use a browser-accessible stream without embedded login credentials.");
          if (/\.m3u8(?:$|[?#])/i.test(playUrl)) {
            const Hls = (await import("hls.js")).default;
            if (cancelled) return;
            if (Hls.isSupported()) {
              const bridgeOrigin = new URL(API_URL).origin;
              hls = new Hls({
                lowLatencyMode: true,
                // Never send the application's JWT to a third-party video host.
                ...(bridged ? { xhrSetup: (xhr, url) => {
                  const target = new URL(url, API_URL);
                  if (target.origin === bridgeOrigin && target.pathname.startsWith("/streams/")) {
                    xhr.setRequestHeader("Authorization", `Bearer ${getToken()}`);
                  }
                } } : {}),
              });
              hls.on(Hls.Events.ERROR, (_e, d) => {
                if (d.fatal) { fail("Stream unavailable: " + d.details + ". Check URL, access and CORS."); hls?.destroy(); hls = null; }
              });
              hls.attachMedia(video);
              hls.loadSource(playUrl);
              return;
            }
            if (bridged) throw new Error("This browser cannot play the authenticated HLS relay. Try Chrome or Edge.");
            if (!video.canPlayType("application/vnd.apple.mpegurl")) throw new Error("This browser does not support HLS playback.");
          }
          video.src = playUrl;
        }
        if (!cancelled) await video.play().catch((err) => {
          if (err.name !== "AbortError" && err.name !== "NotSupportedError") fail("Playback could not start. Choose another source or retry.");
        });
      } catch (err) {
        fail(err.response?.data?.error || err.message || "Could not open the video source");
      }
    })();

    return () => {
      cancelled = true;
      hls?.destroy();
      mediaStream?.getTracks().forEach((t) => t.stop());
      video.pause();
      video.srcObject = null;
      video.removeAttribute("src");
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [sourceMode, source.url, shouldShowVideo, camera.cameraId, videoSrc, file, retry]);

  // Videos scrolled off-screen are paused: decoding six HD videos at once is the
  // heaviest thing this page does, and nobody is looking at the hidden ones.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldShowVideo || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.05 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [shouldShowVideo, sourceMode, retry]);

  /* =======================================================
     AI DETECTION (browser-side, see src/detection/)
  ======================================================= */

  const overlayRef = useRef(null);
  const zoomRef = useRef(null);
  const [showSetup, setShowSetup] = useState(false);
  const [calibMode, setCalibMode] = useState(null); // "line" | "signal" | null
  const [pendingPoint, setPendingPoint] = useState(null);
  const [calib, setCalib] = useState(() =>
    engine ? engine.getCalibration(camera.cameraId) : null
  );

  useEffect(() => {
    if (!engine || !shouldShowVideo || liveError) return undefined;
    const video = videoRef.current;
    const canvas = overlayRef.current;
    if (!video || !canvas) return undefined;
    engine.register(camera.cameraId, { video, canvas, zoomEl: zoomRef.current });
    setCalib(engine.getCalibration(camera.cameraId));
    return () => engine.unregister(camera.cameraId);
  }, [engine, shouldShowVideo, camera.cameraId, liveError, sourceMode, source.url, retry]);

  useEffect(() => {
    engine?.setCalibrating(camera.cameraId, !!calibMode);
  }, [engine, calibMode, camera.cameraId]);

  const [collect, setCollect] = useState({ on: false, count: 0 });
  useEffect(() => {
    if (!engine) return undefined;
    const id = setInterval(() => setCollect(engine.collectInfo(camera.cameraId)), 1000);
    return () => clearInterval(id);
  }, [engine, camera.cameraId]);

  function toggleCollect() {
    engine.setCollecting(camera.cameraId, !collect.on);
    setCollect(engine.collectInfo(camera.cameraId));
  }

  function updateCalib(patch) {
    const next = { ...calib, ...patch };
    setCalib(next);
    engine?.setCalibration(camera.cameraId, next);
  }

  // Which calibration mode draws which line.
  const LINE_MODES = {
    line: { label: "stop line", set: (c, pts) => ({ line: pts }) },
    speedA: { label: "speed line A", set: (c, pts) => ({ speed: { ...c.speed, A: pts } }) },
    speedB: { label: "speed line B", set: (c, pts) => ({ speed: { ...c.speed, B: pts } }) },
  };

  function handleOverlayClick(e) {
    if (!calibMode || !engine) return;
    const point = engine.toNormalized(camera.cameraId, e.clientX, e.clientY);
    if (!point) return;
    if (calibMode === "signal") {
      updateCalib({ signal: point });
      setCalibMode(null);
    } else if (LINE_MODES[calibMode]) {
      if (!pendingPoint) {
        setPendingPoint(point);
        engine.setPending(camera.cameraId, point);
      } else {
        updateCalib(LINE_MODES[calibMode].set(calib, [pendingPoint, point]));
        setPendingPoint(null);
        engine.setPending(camera.cameraId, null);
        setCalibMode(null);
      }
    }
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="overflow-hidden rounded-xl border border-white/5 bg-ink-850/70 shadow-panel">

      {/* ===================================================
          VIDEO AREA
      =================================================== */}

      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-ink-900 to-ink-700">

        {/* =================================================
            ACTUAL VIDEO
        ================================================= */}

        {shouldShowVideo ? (
          <div
            ref={zoomRef}
            className="absolute inset-0 origin-top-left will-change-transform"
          >
          <video
            ref={videoRef}
            crossOrigin="anonymous"
            autoPlay
            muted
            loop={sourceMode === "recording" || sourceMode === "file"}
            playsInline
            preload="metadata"
            onPlaying={() => { setPlaying(true); setLiveError(null); }}
            onPause={() => setPlaying(false)}
            onWaiting={() => setPlaying(false)}
            onError={(event) => {
              if (!event.currentTarget.getAttribute("src") && !event.currentTarget.srcObject) return;
              setPlaying(false);
              setLiveError(sourceMode === "recording"
                ? "Demo video is missing or unsupported. Open Video source to choose a local file or HTTPS stream."
                : "Video could not load. Check the file format, stream URL and CORS permissions.");
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center">

            <div className="flex flex-col items-center gap-2">

              {!isOnline ? (
                <>
                  <Power
                    size={30}
                    className="text-signal-red/40"
                  />

                  <span className="text-[11px] font-medium tracking-wide text-signal-red/70">
                    CAMERA OFFLINE
                  </span>
                </>
              ) : !videoPlayback ? (
                <>
                  <Video
                    size={30}
                    className="text-signal-amber/40"
                  />

                  <span className="text-[11px] font-medium text-signal-amber/70">
                    VIDEO PLAYBACK DISABLED
                  </span>
                </>
              ) : (
                <>
                  <Video
                    size={30}
                    className="text-signal-red/40"
                  />

                  <span className="text-[11px] font-medium text-signal-red/70">
                    VIDEO UNAVAILABLE
                  </span>

                  <span className="font-mono text-[9px] text-slate-600">
                    {videoSrc}
                  </span>
                </>
              )}

            </div>

          </div>
        )}

        {/* =================================================
            OFFLINE OVERLAY
        ================================================= */}

        {!isOnline && (
          <div className="pointer-events-none absolute inset-0 bg-black/50" />
        )}

        {/* =================================================
            DETECTION BOX
        ================================================= */}

        {/* Live AI overlay: boxes on real vehicles, stop line, signal */}
        {engine && shouldShowVideo && (
          <canvas
            ref={overlayRef}
            onClick={handleOverlayClick}
            className={
              "absolute inset-0 h-full w-full " +
              (calibMode ? "cursor-crosshair" : "pointer-events-none")
            }
          />
        )}

        {calibMode && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 z-20 mx-auto w-fit rounded bg-signal-amber/90 px-2 py-1 text-[11px] font-semibold text-ink-950">
            {calibMode === "signal"
              ? "Click on the traffic light"
              : pendingPoint
                ? `Click the second end of the ${LINE_MODES[calibMode]?.label}`
                : `Click the first end of the ${LINE_MODES[calibMode]?.label}`}
          </div>
        )}

        {/* =================================================
            ALERT BANNER
        ================================================= */}

        {latestDetection &&
          playing && !liveError && (
            <div className="pointer-events-none absolute inset-x-0 top-9 z-10 mx-auto w-fit rounded bg-signal-red/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
              ⚠ {latestDetection}
            </div>
          )}

        {/* =================================================
            CLOCK
        ================================================= */}

        <div className="absolute left-2 top-2 z-10 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[11px] text-slate-200">
          <LiveClock />
        </div>

        {/* =================================================
            RECORDING
        ================================================= */}

        {playing && !liveError && (
            <div className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5">

              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal-red" />

              <span className="text-[10px] font-semibold tracking-wide text-slate-200">
                {sourceMode === "recording" || sourceMode === "file" ? "RECORDED CLIP" : "LIVE"}
              </span>

            </div>
          )}

        {shouldShowVideo && liveError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-ink-950/90 px-5 text-center">
            <Video size={25} className="text-signal-amber" />
            <p className="max-w-xs text-xs text-slate-300">{liveError}</p>
            <button type="button" onClick={() => setShowSetup(true)} className="rounded bg-signal-cyan/15 px-3 py-1.5 text-xs text-signal-cyan">Choose source</button>
            {!(sourceMode === "file" && !file) && (
  <button
    type="button"
    onClick={() => setRetry((n) => n + 1)}
    className="text-xs text-slate-400 underline"
  >
    Retry
  </button>
)}
          </div>
        )}

        {(
          <button
            type="button"
            onClick={() => setShowSetup((v) => !v)}
            title="Video source and AI setup"
            aria-label="Video source and AI setup"
            className="absolute bottom-2 left-2 z-20 grid h-9 w-9 place-items-center rounded-lg bg-black/50 text-slate-200 ring-1 ring-white/10 backdrop-blur-md hover:bg-black/70"
          >
            <SlidersHorizontal size={15} />
          </button>
        )}

        {/* =================================================
            CAMERA ON/OFF BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={onToggle}
          title={
            isEnabled
              ? "Turn camera off"
              : "Turn camera on"
          }
          className={
            "absolute bottom-2 right-2 z-20 grid h-9 w-9 place-items-center rounded-lg backdrop-blur-md transition-all " +
            (isEnabled
              ? "bg-signal-red/20 text-signal-red ring-1 ring-signal-red/30 hover:bg-signal-red/30"
              : "bg-signal-green/20 text-signal-green ring-1 ring-signal-green/30 hover:bg-signal-green/30")
          }
        >
          {isEnabled ? (
            <Power size={16} />
          ) : (
            <Play
              size={16}
              fill="currentColor"
            />
          )}
        </button>

      </div>

      <button type="button" onClick={() => setShowSetup((v) => !v)} aria-expanded={showSetup}
        className="flex w-full items-center justify-between border-t border-white/5 px-3 py-2 text-xs font-medium text-signal-cyan hover:bg-white/5">
        <span className="flex items-center gap-2"><SlidersHorizontal size={14} /> Video source &amp; setup</span>
        <span>{showSetup ? "−" : "+"}</span>
      </button>
      {showSetup && (
        <div className="space-y-2.5 border-t border-white/5 bg-ink-900/60 px-3 py-3 text-[11px] text-slate-300">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1">
                Video source
                <select
                  value={sourceDraft.mode}
                  onChange={(e) => {
                    const mode = e.target.value;
                    if (mode === "stream") setSourceDraft({ ...sourceDraft, mode });
                    else applySource({ ...sourceDraft, mode });
                  }}
                  className="rounded bg-ink-800 px-1.5 py-1 text-slate-200 ring-1 ring-white/10"
                >
                  <option value="recording">Built-in demo clip</option>
                  <option value="file">Choose local video file</option>
                  <option value="webcam">Webcam / phone camera (live)</option>
                  <option value="stream">Stream URL (live)</option>
                </select>
              </label>
            </div>
            {sourceDraft.mode === "file" && (
              <div className="space-y-1">
                <input type="file" accept="video/*,.mp4,.webm,.mov"
                  onChange={(e) => {
                    const next = e.target.files?.[0];
                    if (!next) return;
                    selectedFiles.set(camera.cameraId, next);
                    setFile(next);
                    applySource({ mode: "file", url: "" });
                  }}
                  className="w-full text-slate-300 file:mr-2 file:rounded file:border-0 file:bg-ink-700 file:px-2 file:py-1 file:text-slate-200" />
                <p className="text-slate-400">{file ? file.name : "No file selected"} · Plays locally, without uploading. Select again after a refresh.</p>
              </div>
            )}
            {sourceDraft.mode === "stream" && (
              <div className="flex gap-2">
                <input
                  value={sourceDraft.url}
                  onChange={(e) => setSourceDraft({ ...sourceDraft, url: e.target.value })}
                  placeholder="https://…/index.m3u8 or https://…/clip.mp4"
                  className="min-w-0 flex-1 rounded bg-ink-800 px-2 py-1 text-slate-200 ring-1 ring-white/10 placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => applySource({ ...sourceDraft, mode: "stream" })}
                  className="rounded-md bg-signal-green/10 px-2 py-1 font-medium text-signal-green ring-1 ring-signal-green/25 hover:bg-signal-green/20"
                >
                  Connect
                </button>
              </div>
            )}
            <p className="text-[10px] text-slate-400">
              Webcam needs permission. HTTPS streams must allow cross-origin playback and AI frame access.
              RTSP/RTMP requires a separately enabled, trusted local FFmpeg relay.
            </p>
            {!isOnline && <p className="text-signal-amber">Turn on this preview to play the selected source.</p>}
          </div>
        </div>
      )}

      {engine && showSetup && calib && shouldShowVideo && !liveError && (
        <div className="space-y-2.5 border-t border-white/5 bg-ink-900/60 px-3 py-3 text-[11px] text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCalibMode(calibMode === "line" ? null : "line")}
              className="rounded-md bg-signal-amber/10 px-2 py-1 font-medium text-signal-amber ring-1 ring-signal-amber/25 hover:bg-signal-amber/20"
            >
              {calib.line ? "Redraw stop line" : "Set stop line"}
            </button>
            <button
              type="button"
              onClick={() => setCalibMode(calibMode === "signal" ? null : "signal")}
              className="rounded-md bg-signal-cyan/10 px-2 py-1 font-medium text-signal-cyan ring-1 ring-signal-cyan/25 hover:bg-signal-cyan/20"
            >
              {calib.signal ? "Move signal point" : "Set signal point"}
            </button>
            <label className="flex items-center gap-1">
              Traffic moves
              <select
                value={calib.direction}
                onChange={(e) => updateCalib({ direction: e.target.value })}
                className="rounded bg-ink-800 px-1.5 py-1 text-slate-200 ring-1 ring-white/10"
              >
                <option value="down">down</option>
                <option value="up">up</option>
                <option value="left">left</option>
                <option value="right">right</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => updateCalib({ line: null, signal: null, speed: { ...calib.speed, A: null, B: null } })}
              className="ml-auto text-slate-500 hover:text-slate-300"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {[
              ["tripleRiding", "Triple riding"],
              ["redLight", "Red light (needs line + signal)"],
              ["wrongSide", "Wrong side (one-way roads only)"],
              ["helmet", "No helmet (needs trained model)"],
              ["clips", "Record 10s evidence clip"],
              ["overspeed", "Over-speeding (needs speed lines)"],
              ["stopLine", "Stop-line (needs line + signal)"],
              ["noPlate", "Missing plate (experimental)"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={!!calib.rules?.[key]}
                  onChange={(e) =>
                    updateCalib({ rules: { ...calib.rules, [key]: e.target.checked } })
                  }
                />
                {label}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-2.5">
            <span className="text-slate-400">Speed</span>
            {["speedA", "speedB"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCalibMode(calibMode === m ? null : m)}
                className="rounded-md bg-signal-cyan/10 px-2 py-1 font-medium text-signal-cyan ring-1 ring-signal-cyan/25 hover:bg-signal-cyan/20"
              >
                {(m === "speedA" ? calib.speed?.A : calib.speed?.B) ? "Redraw" : "Set"} line {m === "speedA" ? "A" : "B"}
              </button>
            ))}
            <label className="flex items-center gap-1">
              distance
              <input
                type="number"
                min="1"
                value={calib.speed?.meters ?? 20}
                onChange={(e) => updateCalib({ speed: { ...calib.speed, meters: Number(e.target.value) || 20 } })}
                className="w-14 rounded bg-ink-800 px-1.5 py-1 text-slate-200 ring-1 ring-white/10"
              />
              m
            </label>
            <label className="flex items-center gap-1">
              limit
              <input
                type="number"
                min="5"
                value={calib.speed?.limit ?? 50}
                onChange={(e) => updateCalib({ speed: { ...calib.speed, limit: Number(e.target.value) || 50 } })}
                className="w-14 rounded bg-ink-800 px-1.5 py-1 text-slate-200 ring-1 ring-white/10"
              />
              km/h
            </label>
            <span className="text-[10px] text-slate-500">Measure the real distance between A and B on the road. Longer is more accurate.</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-2.5">
            <span className="text-slate-400">Helmet training data</span>
            <button
              type="button"
              onClick={toggleCollect}
              className={
                "rounded-md px-2 py-1 font-medium ring-1 " +
                (collect.on
                  ? "bg-signal-red/10 text-signal-red ring-signal-red/25"
                  : "bg-white/5 text-slate-200 ring-white/10 hover:bg-white/10")
              }
            >
              {collect.on ? "Stop collecting" : "Collect rider heads"}
            </button>
            <span className="font-mono text-slate-500">{collect.count} saved</span>
            <button
              type="button"
              disabled={!collect.count}
              onClick={() => engine.downloadCollected(camera.cameraId)}
              className="rounded-md bg-signal-green/10 px-2 py-1 font-medium text-signal-green ring-1 ring-signal-green/25 hover:bg-signal-green/20 disabled:opacity-40"
            >
              Download zip
            </button>
            <button
              type="button"
              disabled={!collect.count}
              onClick={() => {
                engine.clearCollected(camera.cameraId);
                setCollect(engine.collectInfo(camera.cameraId));
              }}
              className="text-slate-500 hover:text-slate-300 disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* ===================================================
          CAMERA INFORMATION
      =================================================== */}

      <div className="flex items-center justify-between px-3 py-2.5">

        <div>

          <div className="font-mono text-[13px] font-medium text-slate-100">
            {camera.cameraId}
          </div>

          <div className="text-xs text-slate-400">
            {camera.name}
          </div>
          <div className="text-[10px] text-slate-500">Configured status: {camera.status || "unknown"}</div>

        </div>

        <div className="flex items-center gap-1.5">

          <span
            className={classNames(
              "h-1.5 w-1.5 rounded-full",
              playing && !liveError
                ? CONGESTION_DOT[
                    camera
                      .congestionLevel
                  ] ||
                    "bg-signal-green"
                : "bg-signal-red"
            )}
          />

          <span
            className={classNames(
              "text-[11px] font-medium",
              playing && !liveError ? "text-signal-green" : isOnline ? "text-signal-amber" : "text-signal-red"
            )}
          >
            {!isOnline ? "Offline" : !videoPlayback ? "Disabled" : sourceMode === "file" && !file ? "Awaiting source" : liveError ? "Unavailable" : playing ? "Playing" : "Waiting / paused"}
          </span>

        </div>

      </div>

    </div>
  );
}