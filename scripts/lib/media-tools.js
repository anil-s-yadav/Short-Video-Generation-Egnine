const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const HW_CACHE_VERSION = 3;

function findRemotionCompositorBinary(toolName, rootDir) {
  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.join(rootDir, "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (!entry.startsWith("compositor-")) continue;
      const candidate = path.join(remotionDir, entry, `${toolName}${ext}`);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function collectGlobs(baseDir, matchFn, maxDepth = 4, depth = 0) {
  if (depth > maxDepth || !fs.existsSync(baseDir)) return [];
  const results = [];
  let entries;
  try {
    entries = fs.readdirSync(baseDir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const full = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectGlobs(full, matchFn, maxDepth, depth + 1));
    } else if (matchFn(full, entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function checkFfmpegHasFullFilters(binPath) {
  try {
    const res = spawnSync(binPath, ["-hide_banner", "-filters"], {
      encoding: "utf8",
      timeout: 4000,
    });
    const out = `${res.stdout || ""}\n${res.stderr || ""}`;
    return out.includes("silenceremove") && out.includes("scale") && out.includes("crop");
  } catch {
    return false;
  }
}

/**
 * Locate the most capable `ffmpeg` & `ffprobe` on this machine across Windows/macOS/Linux.
 * Prefers a full system build (Gyan.FFmpeg / Homebrew / apt) over Remotion's stripped binary,
 * falling back cleanly to `@remotion/compositor-*` for basic stream copy / muxing.
 */
function findSystemFfmpegBinaries(rootDir) {
  const ext = process.platform === "win32" ? ".exe" : "";
  const candidates = [];

  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    candidates.push(process.env.FFMPEG_PATH);
  }

  // System PATH lookup
  try {
    const cmd = process.platform === "win32" ? "where.exe" : "which";
    const out = execFileSync(cmd, ["ffmpeg"], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
    for (const line of out.split(/\r?\n/)) {
      const p = line.trim();
      if (p && fs.existsSync(p)) candidates.push(p);
    }
  } catch {
    // not in PATH yet
  }

  // Known install locations across Windows / macOS / Linux (for fresh shells before reboot)
  if (process.platform === "win32") {
    const localApp = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    const wingetPkgDir = path.join(localApp, "Microsoft", "WinGet", "Packages");
    if (fs.existsSync(wingetPkgDir)) {
      for (const dirEntry of fs.readdirSync(wingetPkgDir, { withFileTypes: true })) {
        if (dirEntry.isDirectory() && /ffmpeg/i.test(dirEntry.name)) {
          candidates.push(
            ...collectGlobs(
              path.join(wingetPkgDir, dirEntry.name),
              (_f, name) => name.toLowerCase() === "ffmpeg.exe",
              4
            )
          );
        }
      }
    }
    const winExtras = [
      "C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe",
      "C:\\ffmpeg\\bin\\ffmpeg.exe",
      path.join(os.homedir(), "scoop", "apps", "ffmpeg", "current", "bin", "ffmpeg.exe"),
      path.join(localApp, "Microsoft", "WinGet", "Links", "ffmpeg.exe"),
    ];
    for (const p of winExtras) {
      if (fs.existsSync(p)) candidates.push(p);
    }
  } else {
    for (const p of ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"]) {
      if (fs.existsSync(p)) candidates.push(p);
    }
  }

  // Fallback check: imageio-ffmpeg static wheel works cross-platform without OS package managers
  for (const pyBin of process.platform === "win32" ? ["python", "py"] : ["python3", "python"]) {
    try {
      const pyFf = execFileSync(pyBin, ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"], {
        encoding: "utf8",
        timeout: 4000,
        stdio: ["pipe", "pipe", "pipe"],
      }).trim();
      if (pyFf && fs.existsSync(pyFf)) candidates.push(pyFf);
      break;
    } catch {
      // imageio-ffmpeg not installed under this python
    }
  }

  const deduped = [...new Set(candidates)];
  for (const bin of deduped) {
    const isFull = checkFfmpegHasFullFilters(bin);
    if (isFull) {
      const siblingProbe = path.join(path.dirname(bin), `ffprobe${ext}`);
      const remotionProbe = findRemotionCompositorBinary("ffprobe", rootDir);
      return {
        ffmpegBin: bin,
        ffprobeBin: fs.existsSync(siblingProbe)
          ? siblingProbe
          : remotionProbe || `ffprobe${ext}`,
        isFullBuild: true,
        binDir: path.dirname(bin),
      };
    }
  }

  const remotionFfmpeg = findRemotionCompositorBinary("ffmpeg", rootDir);
  const remotionProbe = findRemotionCompositorBinary("ffprobe", rootDir);
  return {
    ffmpegBin: remotionFfmpeg || `ffmpeg${ext}`,
    ffprobeBin: remotionProbe || `ffprobe${ext}`,
    isFullBuild: false,
    binDir: remotionFfmpeg ? path.dirname(remotionFfmpeg) : null,
  };
}

function testFfmpegHardwareEncoder(ffmpegBin, codecName) {
  const args = [
    "-v",
    "error",
    "-f",
    "lavfi",
    "-i",
    "color=c=black:s=256x256:r=30:d=0.05",
    "-pix_fmt",
    codecName === "h264_qsv" ? "nv12" : "yuv420p",
    "-c:v",
    codecName,
    "-f",
    "null",
    "-",
  ];
  const res = spawnSync(ffmpegBin, args, { encoding: "utf8", timeout: 6000 });
  return res.status === 0;
}

function probePythonWhisperAndTorch() {
  const pyCode = [
    "import json, importlib.util",
    "out = {'python': True, 'fasterWhisper': importlib.util.find_spec('faster_whisper') is not None, 'pyav': importlib.util.find_spec('av') is not None, 'cuda': False}",
    "try:",
    " import torch",
    " out['cuda'] = bool(torch.cuda.is_available())",
    "except Exception: pass",
    "print(json.dumps(out))",
  ].join("\n");

  for (const pyBin of process.platform === "win32" ? ["python", "py"] : ["python3", "python"]) {
    try {
      const out = execFileSync(pyBin, ["-c", pyCode], {
        encoding: "utf8",
        timeout: 6000,
        stdio: ["pipe", "pipe", "pipe"],
      }).trim();
      if (out.startsWith("{")) return { pythonBin: pyBin, ...JSON.parse(out) };
    } catch {
      // try next python executable
    }
  }
  return { pythonBin: null, python: false, fasterWhisper: false, pyav: false, cuda: false };
}

/**
 * Calibrate CPU, RAM, FFmpeg hardware encoders, and Whisper compute settings
 * for the current PC (auto-cached per hostname + CPU + RAM + FFmpeg binary).
 */
function detectHardwareCapabilities(rootDir, { forceRefresh = false } = {}) {
  const cpus = os.cpus() || [];
  const cpuModel = (cpus[0] && cpus[0].model ? cpus[0].model : "unknown").trim();
  const logicalCpus = Math.max(2, cpus.length);
  const physicalApprox = Math.max(1, Math.floor(logicalCpus / 2));
  const totalRamGb = Number((os.totalmem() / (1024 ** 3)).toFixed(1));
  const ramMb = Math.floor(os.totalmem() / (1024 * 1024));

  const mediaBins = findSystemFfmpegBinaries(rootDir);
  const cachePath = path.join(rootDir, ".remotion-tmp", "hw-profile.json");
  const machineKey = `${os.hostname()}|${process.platform}|${cpuModel}|${logicalCpus}|${totalRamGb}|${mediaBins.ffmpegBin}|${mediaBins.isFullBuild}`;

  if (!forceRefresh && fs.existsSync(cachePath)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, "utf8"));
      if (cached && cached.version === HW_CACHE_VERSION && cached.machineKey === machineKey) {
        return cached;
      }
    } catch {
      // rebuild stale cache
    }
  }

  const pyCaps = probePythonWhisperAndTorch();
  const encoderOrder =
    process.platform === "darwin"
      ? ["h264_videotoolbox", "libx264"]
      : ["h264_nvenc", "h264_qsv", "h264_amf", "libx264"];

  const availableEncoders = [];
  if (mediaBins.isFullBuild) {
    for (const enc of encoderOrder) {
      if (enc === "libx264" || testFfmpegHardwareEncoder(mediaBins.ffmpegBin, enc)) {
        availableEncoders.push(enc);
      }
    }
  } else {
    availableEncoders.push("libx264");
  }

  const preferredEncoder = availableEncoders[0] || "libx264";
  const hasHardwareVideoEncoder = preferredEncoder !== "libx264";
  // Remotion's native hardwareAcceleration only supports NVENC (Win/Linux) & VideoToolbox (macOS) — never Intel QSV/AMF
  const supportsRemotionHwEncode =
    availableEncoders.includes("h264_nvenc") || availableEncoders.includes("h264_videotoolbox");

  // Adaptive multi-PC resource allocation: protects weak 4-core/8GB PCs while scaling up high-end rigs
  let tier = "balanced";
  if (logicalCpus <= 4 || totalRamGb <= 8.5) {
    tier = "low";
  } else if (logicalCpus >= 10 && totalRamGb >= 14.5) {
    tier = "high";
  }

  let renderConcurrency;
  let offthreadVideoThreads;
  let clipWorkers;
  let x264PresetFinal;

  if (tier === "low") {
    renderConcurrency = 2;
    offthreadVideoThreads = 2;
    clipWorkers = 2;
    x264PresetFinal = "ultrafast";
  } else if (tier === "high") {
    renderConcurrency = Math.min(8, Math.max(4, Math.round(logicalCpus * 0.67)));
    offthreadVideoThreads = Math.min(4, Math.max(2, Math.floor(logicalCpus / 3)));
    clipWorkers = Math.min(8, Math.max(4, physicalApprox));
    x264PresetFinal = "superfast";
  } else {
    // Balanced 4C/8T laptops (e.g. i5-10310U) or 6-8T mid desktops
    renderConcurrency = Math.max(3, Math.min(6, Math.round(logicalCpus * 0.5)));
    offthreadVideoThreads = 2;
    clipWorkers = Math.min(4, Math.max(2, physicalApprox));
    x264PresetFinal = "veryfast";
  }

  const freeRamMb = Math.floor(os.freemem() / (1024 * 1024));
  const safeRamMb = Math.min(ramMb, Math.max(2048, freeRamMb));
  const offthreadCacheMb =
    tier === "low"
      ? Math.max(256, Math.min(512, Math.floor(safeRamMb * 0.04)))
      : Math.max(512, Math.min(1024, Math.floor(ramMb * 0.05)));
  const mediaCacheMb =
    tier === "low"
      ? Math.max(128, Math.min(256, Math.floor(safeRamMb * 0.02)))
      : Math.max(256, Math.min(512, Math.floor(ramMb * 0.025)));

  const profile = {
    version: HW_CACHE_VERSION,
    machineKey,
    detectedAt: new Date().toISOString(),
    hostname: os.hostname(),
    platform: process.platform,
    cpuModel,
    logicalCpus,
    physicalApprox,
    totalRamGb,
    tier,
    ffmpegBin: mediaBins.ffmpegBin,
    ffprobeBin: mediaBins.ffprobeBin,
    isFullFfmpegBuild: mediaBins.isFullBuild,
    availableEncoders,
    preferredEncoder,
    hasHardwareVideoEncoder,
    supportsRemotionHwEncode,
    remotionHardwareAcceleration: supportsRemotionHwEncode ? "if-possible" : "disable",
    renderConcurrency,
    offthreadVideoThreads,
    clipWorkers,
    x264PresetFinal,
    x264PresetDraft: "ultrafast",
    offthreadCacheMb,
    mediaCacheMb,
    whisperDevice: pyCaps.cuda ? "cuda" : "cpu",
    whisperComputeType: pyCaps.cuda ? "float16" : "int8",
    whisperCpuThreads: Math.max(2, Math.min(8, physicalApprox)),
    pythonBin: pyCaps.pythonBin,
    hasPyav: pyCaps.pyav,
    hasFasterWhisper: pyCaps.fasterWhisper,
  };

  try {
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify(profile, null, 2));
  } catch {
    // ignore cache write issues
  }

  return profile;
}

if (require.main === module) {
  const rootDir = path.resolve(__dirname, "..", "..");
  const refresh = process.argv.includes("--refresh");
  const hw = detectHardwareCapabilities(rootDir, { forceRefresh: refresh });
  console.log(JSON.stringify(hw, null, 2));
}

module.exports = {
  findSystemFfmpegBinaries,
  detectHardwareCapabilities,
};
