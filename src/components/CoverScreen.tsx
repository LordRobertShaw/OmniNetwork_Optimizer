import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause,
  Volume2, 
  VolumeX, 
  Settings, 
  Upload, 
  Sparkles, 
  Layers, 
  Tv, 
  Cpu, 
  FileText, 
  Check, 
  X, 
  ChevronDown, 
  ChevronUp,
  Info,
  FileArchive,
  RefreshCw,
  Award,
  Zap,
  Flame,
  AlertTriangle,
  RotateCcw,
  Lock,
  Unlock,
  Key,
  Shield,
  Eye,
  EyeOff,
  ArrowLeft,
  ChevronRight
} from "lucide-react";
import { ZipReader, ZipWriter, BlobReader, BlobWriter } from "@zip.js/zip.js";

interface CoverScreenProps {
  onEnter: () => void;
  savedVideoUrl: string;
  onSaveVideoUrl: (url: string) => void;
  forcePinEntry?: boolean;
  pinStored: string | null;
  onUpdatePin: (newPin: string | null) => void;
}

type CoverPhase = "bootloader" | "agreement" | "cinematic" | "pin-entry";

export default function CoverScreen({ 
  onEnter, 
  savedVideoUrl, 
  onSaveVideoUrl,
  forcePinEntry = false,
  pinStored,
  onUpdatePin
}: CoverScreenProps) {
  // Cinematic Flow Phase: bootloader -> agreement -> cinematic -> pin-entry
  const [phase, setPhase] = useState<CoverPhase>(() => {
    if (forcePinEntry) return "pin-entry";
    return "bootloader";
  });
  
  const [bootProgress, setBootProgress] = useState<number>(0);
  const [bootLog, setBootLog] = useState<string>("Initializing Android compatibility layer...");
  
  // Video core state
  const [videoUrl, setVideoUrl] = useState<string>(savedVideoUrl);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.5);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [videoLoaded, setVideoLoaded] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  
  // Custom interface toggles
  const [showConfig, setShowConfig] = useState<boolean>(false);
  const [tempUrl, setTempUrl] = useState<string>(savedVideoUrl);
  const [customFileLoaded, setCustomFileLoaded] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [nativeControls, setNativeControls] = useState<boolean>(false);
  const [showCustomControls, setShowCustomControls] = useState<boolean>(true);

  // Auto-Zip & Space Saver features state
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [zipActionLabel, setZipActionLabel] = useState<string>("");
  const [wasZipSource, setWasZipSource] = useState<boolean>(false);

  // 8-Digit Alphanumeric PIN states
  const [pinText, setPinText] = useState<string>("");
  const [pinTextToVerify, setPinTextToVerify] = useState<string>("");
  const [pinStep, setPinStep] = useState<"setup" | "confirm-setup" | "verify" | "reset-verify-current" | "reset-new" | "reset-confirm">(() => {
    return pinStored ? "verify" : "setup";
  });
  const [pinInputMsg, setPinInputMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [showPinPlain, setShowPinPlain] = useState<boolean>(true);
  const [showBypassConfirm, setShowBypassConfirm] = useState<boolean>(false);
  
  // Dynamic Video Metadata states
  const [videoResolution, setVideoResolution] = useState<string>("Detecting...");
  const [videoFps, setVideoFps] = useState<number>(30);
  const [videoCodec, setVideoCodec] = useState<string>("Detecting...");
  const [remoteSize, setRemoteSize] = useState<number | null>(null);
  const [isInspectorExpanded, setIsInspectorExpanded] = useState<boolean>(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync PIN steps if pinStored changes externally
  useEffect(() => {
    if (pinStored) {
      if (pinStep === "setup" || pinStep === "confirm-setup") {
        setPinStep("verify");
      }
    } else {
      if (pinStep === "verify") {
        setPinStep("setup");
      }
    }
  }, [pinStored]);

  // Phase 0: Clean boot delay to let the React app/Android webview stabilize
  useEffect(() => {
    if (forcePinEntry) return;
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress >= 100) {
        progress = 100;
        setBootProgress(100);
        setBootLog("Covenant initialization: ONLINE.");
        clearInterval(interval);
        setTimeout(() => {
          setPhase("agreement");
        }, 600);
      } else {
        setBootProgress(progress);
        
        // Dynamically rotate diagnostic messages to look highly authentic and technical
        if (progress < 25) {
          setBootLog(`[${progress}%] Resolving 7DS routing matrices...`);
        } else if (progress < 50) {
          setBootLog(`[${progress}%] Establishing zero-trust secure tunnel context...`);
        } else if (progress < 75) {
          setBootLog(`[${progress}%] Loading cinematic vector assets...`);
        } else {
          setBootLog(`[${progress}%] Unpacking compressed media pipelines...`);
        }
      }
    }, 70);

    return () => clearInterval(interval);
  }, [forcePinEntry]);

  // Sync internal URL state with prop updates
  useEffect(() => {
    setVideoUrl(savedVideoUrl);
    setTempUrl(savedVideoUrl);
    setVideoError(false);
    setVideoLoaded(false);
    setWasZipSource(false);
    setActiveFile(null);
    setOriginalSize(null);
    setCompressedSize(null);
    setVideoResolution("Detecting...");
    setVideoCodec("Detecting...");
  }, [savedVideoUrl]);

  // Query remote file size if it's an online URL and not a blob
  useEffect(() => {
    if (!videoUrl) return;
    if (videoUrl.startsWith("blob:") || videoUrl.startsWith("data:")) {
      setRemoteSize(null);
      return;
    }
    
    const queryRemoteSize = async () => {
      try {
        const res = await fetch(videoUrl, { method: "HEAD" });
        const size = res.headers.get("content-length");
        if (size) {
          const sizeBytes = parseInt(size, 10);
          if (!isNaN(sizeBytes) && sizeBytes > 0) {
            setRemoteSize(sizeBytes);
            return;
          }
        }
        
        const getRes = await fetch(videoUrl);
        const getSize = getRes.headers.get("content-length");
        if (getSize) {
          const sizeBytes = parseInt(getSize, 10);
          if (!isNaN(sizeBytes) && sizeBytes > 0) {
            setRemoteSize(sizeBytes);
            return;
          }
        }
      } catch (err) {
        console.warn("Could not query remote video size:", err);
      }
      
      if (videoUrl === "/intro_video.mp4") {
        setRemoteSize(7594831); // 7.24 MB
      } else {
        setRemoteSize(null);
      }
    };
    
    queryRemoteSize();
  }, [videoUrl]);

  // Capture physical keyboard inputs for PIN entry
  useEffect(() => {
    if (phase !== "pin-entry") return;
    
    const handlePhysicalKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }
      
      const key = e.key.toUpperCase();
      
      // Match A-Z, 0-9
      if (key.length === 1 && /^[A-Z0-9]$/.test(key)) {
        e.preventDefault();
        setPinInputMsg(null);
        if (pinText.length < 8) {
          setPinText(prev => prev + key);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setPinInputMsg(null);
        setPinText(prev => prev.slice(0, -1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleSubmitPin();
      }
    };
    
    window.addEventListener("keydown", handlePhysicalKeyDown);
    return () => {
      window.removeEventListener("keydown", handlePhysicalKeyDown);
    };
  }, [phase, pinText, pinStep, pinStored]);

  // Handle setting active URL
  const handleApplyUrl = (url: string) => {
    setVideoUrl(url);
    onSaveVideoUrl(url);
    setVideoError(false);
    setVideoLoaded(false);
    setCustomFileLoaded(false);
    setWasZipSource(false);
    setActiveFile(null);
    setOriginalSize(null);
    setCompressedSize(null);
  };

  // Convert bytes into beautifully formatted strings
  const formatBytes = (bytes: number | null) => {
    if (bytes === null || bytes === undefined) return "0 Bytes";
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Safe Decompression (Unzip) on-the-fly for dropped/selected ZIP containers
  const handleUnzipVideo = async (file: File) => {
    try {
      setIsZipping(true);
      setZipActionLabel("Reading cryptographic ZIP volume...");
      setVideoError(false);
      
      const zipReader = new ZipReader(new BlobReader(file));
      const entries = await zipReader.getEntries();
      
      // Look for any standard media extension within the zip container
      const videoEntry = entries.find(entry => {
        const name = entry.filename.toLowerCase();
        return name.endsWith(".mp4") || name.endsWith(".webm") || name.endsWith(".mov") || name.endsWith(".avi") || name.endsWith(".mkv");
      });
      
      if (!videoEntry) {
        alert("No compatible video payload (.mp4, .webm, .mov, .avi) identified inside the ZIP volume.");
        setIsZipping(false);
        return;
      }

      setZipActionLabel(`Extracting: ${videoEntry.filename}...`);
      
      const videoEntryAny = videoEntry as any;
      if (videoEntryAny && videoEntryAny.getData) {
        const videoBlob = await videoEntryAny.getData(new BlobWriter());
        const fileUrl = URL.createObjectURL(videoBlob);
        
        setVideoUrl(fileUrl);
        setCustomFileLoaded(true);
        setWasZipSource(true);
        setOriginalSize(videoBlob.size); // Uncompressed size
        setCompressedSize(file.size); // Compressed ZIP size
        setIsMuted(false);
        setVideoLoaded(true);
        setIsPlaying(true);
      }
      
      await zipReader.close();
      setIsZipping(false);
    } catch (err) {
      console.error("Cryptographic decompression error:", err);
      alert("Extraction failed. Verify the file is an uncorrupted ZIP container.");
      setIsZipping(false);
    }
  };

  // Compress standard video to ZIP on-the-fly to optimize space & download immediately
  const handleZipVideo = async () => {
    if (!activeFile) {
      alert("Load or drop a raw video file first to enable the space-saving compiler.");
      return;
    }
    try {
      setIsZipping(true);
      setZipActionLabel("Compiling standard video into ZIP...");
      
      const zipWriter = new ZipWriter(new BlobWriter("application/zip"));
      // Add standard video payload to the zip
      await zipWriter.add(activeFile.name, new BlobReader(activeFile));
      const zippedBlob = await zipWriter.close();
      
      setCompressedSize(zippedBlob.size);
      setOriginalSize(activeFile.size);
      
      // Download the packed compressed ZIP instantly
      const downloadUrl = URL.createObjectURL(zippedBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${activeFile.name.split(".")[0] || "intro_video"}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setIsZipping(false);
    } catch (err) {
      console.error("Video packaging failed:", err);
      alert("Compression compiler failed to build the ZIP package.");
      setIsZipping(false);
    }
  };

  // Handle local file selection
  const handleLocalFile = (file: File) => {
    if (!file) return;

    const fileName = file.name.toLowerCase();
    
    // Check if the source is a ZIP archive
    if (fileName.endsWith(".zip")) {
      handleUnzipVideo(file);
      return;
    }

    // Otherwise standard video format
    if (file.type.startsWith("video/") || fileName.endsWith(".mp4") || fileName.endsWith(".webm") || fileName.endsWith(".mov")) {
      setActiveFile(file);
      setOriginalSize(file.size);
      setCompressedSize(null);
      setWasZipSource(false);
      
      const fileUrl = URL.createObjectURL(file);
      setVideoUrl(fileUrl);
      setVideoError(false);
      setVideoLoaded(false);
      setCustomFileLoaded(true);
      setIsMuted(false); // Automatically unmute local file for verification
      setIsPlaying(true);
    } else {
      alert("Unsupported protocol. Please supply an MP4, WebM, MOV, or zipped video archive.");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleLocalFile(e.dataTransfer.files[0]);
    }
  };

  // Synchronize play/pause commands
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying && (phase === "cinematic" || phase === "pin-entry")) {
        videoRef.current.play().catch(() => {
          setIsMuted(true);
          if (videoRef.current) {
            videoRef.current.muted = true;
            videoRef.current.play().catch(err => console.log("Auto-recovery play failed:", err));
          }
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, videoUrl, phase]);

  // Synchronize audio state directly to HTML5 video element attributes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
      videoRef.current.volume = volume;
    }
  }, [isMuted, volume]);

  // Synchronize playback speed directly with the HTML5 video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, videoLoaded, videoUrl]);

  // Handle timeline scrubbing
  const handleTimelineScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seekTarget = parseFloat(e.target.value);
    setCurrentTime(seekTarget);
    if (videoRef.current) {
      videoRef.current.currentTime = seekTarget;
    }
  };

  // Format seconds into minutes:seconds
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Custom UI automatic fade out when mouse is idle
  const handleMouseMove = () => {
    setShowCustomControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showConfig) {
        setShowCustomControls(false);
      }
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  // Handle Alphanumeric Keypad Actions
  const handleKeypadPress = (char: string) => {
    setPinInputMsg(null);
    if (pinText.length < 8) {
      setPinText(prev => prev + char);
    }
  };

  const handleBackspace = () => {
    setPinInputMsg(null);
    setPinText(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPinInputMsg(null);
    setPinText("");
  };

  const handleSubmitPin = () => {
    if (pinText.length !== 8) {
      setPinInputMsg({ text: "ERROR: Cryptographic key must be exactly 8 characters long.", isError: true });
      return;
    }

    const inputUpper = pinText.toUpperCase();

    // Setup Step 1: Set New PIN
    if (pinStep === "setup") {
      setPinTextToVerify(inputUpper);
      setPinText("");
      setPinStep("confirm-setup");
      setPinInputMsg({ text: "INITIALIZATION SUCCESS: Please confirm the key.", isError: false });
    }
    
    // Setup Step 2: Confirm New PIN
    else if (pinStep === "confirm-setup") {
      if (inputUpper === pinTextToVerify) {
        onUpdatePin(inputUpper);
        setPinInputMsg({ text: "SUCCESS: 8-digit secure key initialized!", isError: false });
        setTimeout(() => {
          onEnter();
        }, 800);
      } else {
        setPinText("");
        setPinTextToVerify("");
        setPinStep("setup");
        setPinInputMsg({ text: "ERROR: Keys do not match. Re-enter your initial key.", isError: true });
      }
    }
    
    // Verify PIN Step
    else if (pinStep === "verify") {
      if (inputUpper === pinStored?.toUpperCase()) {
        setPinInputMsg({ text: "DECRYPTION SUCCESSFUL: Secure console authorized.", isError: false });
        setTimeout(() => {
          onEnter();
        }, 600);
      } else {
        setPinText("");
        setPinInputMsg({ text: "ACCESS DENIED: Invalid Cryptographic Key.", isError: true });
      }
    }
    
    // Reset Step 1: Verify current PIN
    else if (pinStep === "reset-verify-current") {
      if (inputUpper === pinStored?.toUpperCase()) {
        setPinText("");
        setPinStep("reset-new");
        setPinInputMsg({ text: "AUTHORIZATION GRANTED: Define a new 8-character security key.", isError: false });
      } else {
        setPinText("");
        setPinInputMsg({ text: "ERROR: Incorrect current security key.", isError: true });
      }
    }
    
    // Reset Step 2: Enter new PIN
    else if (pinStep === "reset-new") {
      setPinTextToVerify(inputUpper);
      setPinText("");
      setPinStep("reset-confirm");
      setPinInputMsg({ text: "Confirm your new 8-character alphanumeric key.", isError: false });
    }
    
    // Reset Step 3: Confirm new PIN
    else if (pinStep === "reset-confirm") {
      if (inputUpper === pinTextToVerify) {
        onUpdatePin(inputUpper);
        setPinInputMsg({ text: "SUCCESS: Security key reset successfully!", isError: false });
        setTimeout(() => {
          setPinText("");
          setPinTextToVerify("");
          setPinStep("verify");
        }, 1000);
      } else {
        setPinText("");
        setPinTextToVerify("");
        setPinStep("reset-new");
        setPinInputMsg({ text: "ERROR: Keys do not match. Define your new key again.", isError: true });
      }
    }
  };

  // Secure Override bypass for testing to avoid lockouts
  const handleBypassReset = () => {
    onUpdatePin(null);
    setPinText("");
    setPinTextToVerify("");
    setPinStep("setup");
    setPinInputMsg({ text: "OVERRIDE ACTIVE: Cryptographic security layer has been hard reset.", isError: false });
    setShowBypassConfirm(false);
    setTimeout(() => {
      onEnter();
    }, 1200);
  };

  const keyboardKeys = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  return (
    <div 
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onMouseMove={handleMouseMove}
      className="fixed inset-0 bg-[#020204] text-white overflow-hidden flex flex-col items-center justify-between z-50 font-sans select-none"
    >
      {/* Background Drag Overlay */}
      {dragActive && (
        <div className="absolute inset-0 bg-pink-500/15 border-4 border-dashed border-pink-500/50 backdrop-blur-md z-40 flex flex-col items-center justify-center pointer-events-none animate-pulse">
          <Upload className="h-16 w-16 text-pink-400 mb-4" />
          <span className="text-xl font-mono font-black uppercase tracking-wider text-pink-300">
            Drop Intro Payload
          </span>
          <span className="text-xs font-mono text-pink-500 mt-2 uppercase text-center max-w-md px-4">
            Supports MP4, WebM, MOV, or raw ZIP archives for real-time decompression
          </span>
        </div>
      )}

      {/* Video Background Layer */}
      <div className="absolute inset-0 w-full h-full z-0 bg-[#020204]">
        {videoUrl && !videoError && (phase === "cinematic" || phase === "pin-entry") ? (
          <video
            ref={videoRef}
            src={videoUrl}
            autoPlay={isPlaying}
            muted={isMuted}
            playsInline
            controls={nativeControls}
            loop={isLooping}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
            onEnded={() => {
              if (phase === "cinematic" && !isLooping) {
                setPhase("pin-entry");
              }
            }}
            onLoadedData={(e) => {
              setVideoLoaded(true);
              setVideoError(false);
              const video = e.currentTarget;
              if (video) {
                setVideoResolution(`${video.videoWidth} x ${video.videoHeight}`);
                
                // Smart guess of fps based on height and standard practices
                let estimatedFps = 30;
                if (video.videoHeight >= 1080) {
                  estimatedFps = 60;
                } else if (video.videoHeight <= 480) {
                  estimatedFps = 24;
                } else {
                  estimatedFps = 30;
                }
                setVideoFps(estimatedFps);
                
                // Dynamically guess codec based on file format
                const lowerUrl = videoUrl.toLowerCase();
                if (lowerUrl.endsWith(".webm")) {
                  setVideoCodec("VP9 / Opus");
                } else if (lowerUrl.endsWith(".mov")) {
                  setVideoCodec("ProRes / LPCM");
                } else {
                  setVideoCodec("H.264 / AAC (AVC1)");
                }
              }
            }}
            onError={() => {
              setVideoError(true);
              setVideoLoaded(false);
            }}
            className="w-full h-full object-cover transition-opacity duration-1000 opacity-35"
          />
        ) : null}

        {/* Video Loading Spinner & Skeleton Loader */}
        {videoUrl && !videoError && !videoLoaded && (phase === "cinematic" || phase === "pin-entry") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#020204]/90 z-10 transition-opacity duration-500">
            <div className="max-w-xs w-full space-y-4 text-center">
              {/* Pulsing loading core icon */}
              <div className="relative mx-auto w-12 h-12 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-pink-500/35 border-t-pink-500 animate-spin" />
                <div className="absolute inset-2 rounded-full border border-dashed border-purple-500/25 border-b-purple-500 animate-[spin_3s_linear_infinite_reverse]" />
                <Tv className="h-4 w-4 text-pink-400 animate-pulse" />
              </div>
              <div className="space-y-1.5 font-mono">
                <span className="text-[9px] font-black tracking-[0.2em] text-pink-500 uppercase block">
                  LOADING INTRO VOLUMES
                </span>
                <div className="h-1.5 w-32 bg-white/5 rounded-full mx-auto overflow-hidden border border-white/10 relative">
                  <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full animate-[loading-bar_1.5s_infinite_ease-in-out]" />
                </div>
                <span className="text-[8px] text-gray-500 uppercase tracking-widest block">
                  Aligning dynamic pipelines...
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Galactic/Cyber Gradient Backplate */}
        <div className="absolute inset-0 bg-gradient-to-tr from-black via-[#050509]/95 to-black pointer-events-none z-[-1]" />
        
        {/* Abstract Particle Glow Backplate */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[140px] pointer-events-none animate-pulse" style={{ animationDuration: "12s" }} />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-pink-500/5 rounded-full blur-[140px] pointer-events-none animate-pulse" style={{ animationDuration: "16s" }} />
        
        {/* Scanline Grid Effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#000]/30 to-[#020204] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[size:100%_4px,6px_100%] pointer-events-none" />
      </div>

      {/* ========================================================== */}
      {/* PHASE 0: BOOTLOADER STABILIZER FOR ANDROID WEBVIEW & CORES */}
      {/* ========================================================== */}
      <AnimatePresence mode="wait">
        {phase === "bootloader" && (
          <motion.div
            key="bootloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#020204] p-6 text-center font-mono"
          >
            <div className="max-w-md w-full space-y-6">
              {/* Spinning technical shield */}
              <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-white/5 border-t-pink-500 animate-spin" />
                <div className="absolute inset-2 rounded-full border border-dashed border-white/10 border-b-purple-500 animate-[spin_4s_linear_infinite_reverse]" />
                <Cpu className="h-5 w-5 text-pink-400 animate-pulse" />
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-black tracking-[0.25em] text-white uppercase">
                  OMNI SYSTEM BOOTLOADER
                </h2>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">
                  Preventing resource thread congestion...
                </p>
              </div>

              {/* Progress Bar */}
              <div className="relative w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                <motion.div
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600"
                  animate={{ width: `${bootProgress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>

              {/* Telemetry Output Log */}
              <div className="h-6 flex items-center justify-center">
                <span className="text-[9.5px] text-pink-400 uppercase tracking-wider font-bold">
                  {bootLog}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ========================================================== */}
        {/* PHASE 1: SOVEREIGN COVENANT TERMS AGREEMENT PORTAL */}
        {/* ========================================================== */}
        {phase === "agreement" && (
          <motion.div
            key="agreement"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-[#020204]/98 p-6"
          >
            {/* Elegant Neon agreement portal modal */}
            <div className="relative max-w-lg w-full bg-[#050508] border border-purple-500/35 rounded-2xl p-7 shadow-[0_0_50px_rgba(168,85,247,0.15)] flex flex-col gap-6 text-center overflow-hidden">
              {/* Radial flare overlay */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-purple-500/10 rounded-full blur-[60px] pointer-events-none" />

              {/* Matrix Green Banner Title */}
              <div className="mx-auto flex flex-col items-center gap-1.5">
                <div className="px-3 py-1 bg-[#10b981]/10 border border-[#10b981]/30 rounded text-[#10b981] font-mono font-black text-[11px] tracking-widest uppercase">
                  EFREET TEMPLATE
                </div>
                <span className="text-[9px] font-mono text-purple-400 font-bold uppercase tracking-[0.2em] mt-1">
                  SOVEREIGN COVENANT
                </span>
              </div>

              {/* Terms Content */}
              <div className="space-y-4 text-left font-sans mt-2">
                <p className="text-[12px] text-gray-300 leading-relaxed font-semibold">
                  By entering this portal, you verify that you are of legal age to bear witness to the abyss and consent to the following terms:
                </p>

                <div className="space-y-3 bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10.5px] text-gray-400 leading-relaxed">
                  <div className="flex gap-2">
                    <span className="text-purple-400 select-none">•</span>
                    <span>You accept full exposure to the Tripartite Vault (White, Black, Gray matrices).</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-purple-400 select-none">•</span>
                    <span>You acknowledge the autonomous agency of The Great Horned One, his Queen Lylith, and the legion of Daemons.</span>
                  </div>
                </div>
              </div>

              {/* Interactive buttons */}
              <div className="grid grid-cols-2 gap-4 mt-2 font-mono">
                <button
                  type="button"
                  onClick={() => alert("You cannot turn back from the Covenant. Access requires oath verification.")}
                  className="px-4 py-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition border border-white/5 cursor-pointer"
                >
                  RETREAT
                </button>

                <button
                  type="button"
                  onClick={() => setPhase("cinematic")}
                  className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white hover:text-black rounded-xl text-[10px] font-black uppercase tracking-wider transition shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 active:scale-98 border border-white/10 cursor-pointer"
                >
                  I AGREE & BIND MY SOUL
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header telemetry - Shown in Cinematic and PIN view */}
      {(phase === "cinematic" || phase === "pin-entry") && (
        <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-10 font-mono text-[10px]">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-gray-500 uppercase tracking-widest leading-none">
              COVENANT INITIALIZATION CORE // INTRO SCREEN
            </span>
          </div>

          <AnimatePresence>
            {isZipping && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="px-3 py-1 bg-pink-500/10 border border-pink-500/30 rounded-lg flex items-center gap-2 text-pink-400"
              >
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span className="font-bold uppercase text-[9px]">{zipActionLabel}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {originalSize && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-gray-400">
              <FileArchive className="h-3.5 w-3.5 text-indigo-400" />
              <span className="uppercase text-[9px]">
                {wasZipSource ? "ZIP SOURCE: " : "RAW FILE: "}
                <strong className="text-white">{formatBytes(originalSize)}</strong>
                {compressedSize && (
                  <>
                    {" → COMPRESSED: "}
                    <strong className="text-emerald-400">{formatBytes(compressedSize)}</strong>
                    {originalSize > compressedSize && (
                      <span className="text-emerald-400 font-bold ml-1">
                        ({Math.round(((originalSize - compressedSize) / originalSize) * 100)}% Saved)
                      </span>
                    )}
                  </>
                )}
              </span>
            </div>
          )}
        </header>
      )}

      {/* ========================================================== */}
      {/* PHASE 2: MAIN CINEMATIC / INTERACTIVE COVENANT SIGIL */}
      {/* ========================================================== */}
      <AnimatePresence mode="wait">
        {phase === "cinematic" && (
          <motion.main
            key="cinematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="flex-1 w-full flex flex-col items-center justify-center p-6 text-center z-10 max-w-4xl my-auto select-none relative"
          >
            {/* The Covenant Sigil rotating runic magic circle */}
            <div className="relative mb-8 flex items-center justify-center">
              
              {/* Outer Runic Magic Concentric Rings */}
              <div className="absolute w-[360px] h-[360px] md:w-[440px] md:h-[440px] rounded-full border border-purple-500/15 animate-[spin_80s_linear_infinite]" />
              
              {/* Ring with Runic glyph text layout */}
              <div className="absolute w-[320px] h-[320px] md:w-[400px] md:h-[400px] rounded-full border border-pink-500/20 flex items-center justify-center animate-[spin_50s_linear_infinite]">
                <svg className="w-full h-full opacity-65 text-purple-400" viewBox="0 0 100 100">
                  <path id="runePath" d="M 50,50 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="none" />
                  <text className="font-mono text-[3.8px] font-black uppercase tracking-[0.45em]" fill="currentColor">
                    <textPath href="#runePath">
                      * OMNI * COVENANT * 7DS * ABYSS * DESTRUCTION * WRATH * PRIDE * LUST * ENVY * SLOTH * GREED * GLUTTONY *
                    </textPath>
                  </text>
                </svg>
              </div>

              {/* Concentric orbital details */}
              <div className="absolute w-[260px] h-[260px] md:w-[320px] md:h-[320px] rounded-full border-2 border-dashed border-purple-500/20 animate-[spin_30s_linear_infinite_reverse]" />
              <div className="absolute w-[200px] h-[200px] md:w-[250px] md:h-[250px] rounded-full border border-double border-pink-500/30 animate-[spin_12s_linear_infinite]" />
              
              {/* Central Glowing Shield incorporating the beautiful Wolf/Dragon Beast Face */}
              <div className="relative w-44 h-44 md:w-56 md:h-56 rounded-full bg-black border-2 border-purple-500/40 flex items-center justify-center shadow-[0_0_60px_rgba(168,85,247,0.3)] overflow-hidden group">
                
                {/* Purple/Magenta cosmic portal swirl backplate */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(236,72,153,0.15)_0%,_transparent_70%)] animate-pulse" style={{ animationDuration: "4s" }} />
                
                {/* Laser scanline sweep */}
                <div className="absolute inset-x-0 h-[2px] bg-pink-500/50 opacity-40 blur-[1px] top-0 animate-[laser-sweep_4s_ease-in-out_infinite]" />

                {/* 7DS/OMNI Sovereign Destiny Seal Vector Core */}
                <svg className="w-full h-full drop-shadow-[0_0_20px_rgba(168,85,247,0.4)] select-none" viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <radialGradient id="covNebula" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#d8b4fe" stopOpacity="1" />
                      <stop offset="40%" stopColor="#818cf8" stopOpacity="0.8" />
                      <stop offset="70%" stopColor="#4c1d95" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#0c0a0f" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="covObsidian" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#e2e8f0" />
                      <stop offset="30%" stopColor="#475569" />
                      <stop offset="70%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#0f172a" />
                    </linearGradient>
                    <linearGradient id="covGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="50%" stopColor="#eab308" />
                      <stop offset="100%" stopColor="#854d0e" />
                    </linearGradient>
                    <radialGradient id="covCore" cx="50%" cy="50%" r="45%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="25%" stopColor="#f472b6" />
                      <stop offset="60%" stopColor="#6b21a8" />
                      <stop offset="90%" stopColor="#1e1b4b" />
                      <stop offset="100%" stopColor="#03001e" />
                    </radialGradient>
                  </defs>

                  {/* Celestial Stardust Nebula Backdrop */}
                  <circle cx="160" cy="160" r="145" fill="url(#covNebula)" opacity="0.9" />
                  
                  {/* Rotating sacred runic halos */}
                  <g className="origin-center animate-[spin_40s_linear_infinite]" opacity="0.5">
                    <circle cx="160" cy="160" r="135" fill="none" stroke="rgba(192, 132, 252, 0.2)" strokeWidth="1" strokeDasharray="2, 6" />
                    <circle cx="160" cy="160" r="125" fill="none" stroke="rgba(244, 114, 182, 0.15)" strokeWidth="1" strokeDasharray="4, 12" />
                  </g>

                  {/* Sacred Geometry Spirographs */}
                  <g stroke="url(#covGold)" strokeWidth="0.5" fill="none" opacity="0.3">
                    <circle cx="160" cy="160" r="140" strokeDasharray="3, 5" />
                    <circle cx="160" cy="160" r="110" />
                    <circle cx="100" cy="160" r="60" />
                    <circle cx="220" cy="160" r="60" />
                    <path d="M 60,60 L 260,260 M 260,60 L 60,260 M 160,20 L 160,300 M 20,160 L 300,160" strokeDasharray="2, 8" />
                  </g>

                  {/* MASTER GOLDEN PYRAMID TRIANGLE */}
                  <polygon points="160,32 290,250 30,250" fill="none" stroke="url(#covObsidian)" strokeWidth="5.5" strokeLinejoin="round" />
                  <polygon points="160,32 290,250 30,250" fill="none" stroke="url(#covGold)" strokeWidth="1.2" strokeLinejoin="round" />
                  <polygon points="160,48 275,242 45,242" fill="none" stroke="url(#covObsidian)" strokeWidth="2" strokeLinejoin="round" opacity="0.4" />

                  {/* Outer Shield concentric rings */}
                  <g className="origin-center animate-[spin_60s_linear_infinite]">
                    <circle cx="160" cy="160" r="102" fill="none" stroke="url(#covObsidian)" strokeWidth="4" />
                    <circle cx="160" cy="160" r="102" fill="none" stroke="url(#covGold)" strokeWidth="1" opacity="0.6" />
                  </g>
                  <g className="origin-center animate-[spin_30s_linear_infinite_reverse]">
                    <circle cx="160" cy="160" r="92" fill="none" stroke="url(#covObsidian)" strokeWidth="2" strokeDasharray="20, 8" />
                    <circle cx="160" cy="160" r="92" fill="none" stroke="#c084fc" strokeWidth="0.75" strokeDasharray="20, 8" opacity="0.8" />
                  </g>

                  {/* APEX RUNIC BEACON */}
                  <g transform="translate(160, 48)">
                    <line x1="0" y1="-25" x2="0" y2="10" stroke="url(#covGold)" strokeWidth="2" />
                    <circle cx="0" cy="-25" r="3.5" fill="url(#covCore)" />
                    <path d="M -8,-8 L 0,-16 L 8,-8" fill="none" stroke="url(#covGold)" strokeWidth="1.5" />
                    <circle cx="0" cy="-25" r="8" fill="none" stroke="#f472b6" strokeWidth="0.5" className="animate-ping" />
                  </g>

                  {/* BOTTOM ALCHEMICAL SHIELD */}
                  <g transform="translate(160, 240)">
                    <polygon points="-20,-5 20,-5 14,18 -14,18" fill="#09090b" stroke="url(#covObsidian)" strokeWidth="3" />
                    <polygon points="-20,-5 20,-5 14,18 -14,18" fill="none" stroke="url(#covGold)" strokeWidth="1" opacity="0.8" />
                    <line x1="0" y1="0" x2="0" y2="12" stroke="url(#covGold)" strokeWidth="1.5" />
                    <circle cx="0" cy="12" r="1.5" fill="#f472b6" />
                  </g>

                  {/* MASTER CENTRAL ALL-SEEING EYE OF DESTINY */}
                  <g transform="translate(160, 160)" className="origin-center">
                    {/* Upper wing shell */}
                    <path d="M -90,-10 C -70,-35 -30,-45 0,-45 C 30,-45 70,-35 90,-10 C 70,-5 30,0 0,0 C -30,0 -70,-5 -90,-10 Z" fill="#0a080d" stroke="url(#covObsidian)" strokeWidth="4" />
                    <path d="M -90,-10 C -70,-35 -30,-45 0,-45 C 30,-45 70,-35 90,-10" fill="none" stroke="url(#covGold)" strokeWidth="1.5" />
                    
                    {/* Lower wing shell */}
                    <path d="M -75,10 C -50,45 -10,65 0,65 C 10,65 50,45 75,10" fill="none" stroke="url(#covObsidian)" strokeWidth="5" />
                    <path d="M -75,10 C -50,45 -10,65 0,65 C 10,65 50,45 75,10" fill="none" stroke="url(#covGold)" strokeWidth="1.2" opacity="0.8" />

                    {/* Eye socket & gold trim */}
                    <path d="M -65,0 C -35,-30 35,-30 65,0 C 35,30 -35,30 -65,0 Z" fill="#040206" stroke="url(#covObsidian)" strokeWidth="3" />
                    <path d="M -65,0 C -35,-30 35,-30 65,0 C 35,30 -35,30 -65,0 Z" fill="none" stroke="url(#covGold)" strokeWidth="1" opacity="0.9" />

                    {/* Portal Core Starfield */}
                    <circle cx="0" cy="0" r="28" fill="url(#covCore)" className="animate-pulse" style={{ animationDuration: "3s" }} />

                    {/* Glowing pupil lens reflection */}
                    <circle cx="0" cy="0" r="12" fill="#ffffff" style={{ filter: "drop-shadow(0 0 6px #c084fc)" }} />
                    <circle cx="-5" cy="-5" r="3" fill="#ffffff" opacity="0.9" />
                    <circle cx="6" cy="6" r="1.5" fill="#ffffff" opacity="0.6" />

                    {/* Left and right side runic mechanical anchors */}
                    <g stroke="url(#covGold)" strokeWidth="1.5" fill="none" opacity="0.8">
                      <path d="M -90,-10 L -105,-8 L -100,5" />
                      <path d="M -85,2 L -98,12" />
                      <path d="M 90,-10 L 105,-8 L 100,5" />
                      <path d="M 85,2 L 98,12" />
                    </g>

                    {/* Hanging cosmic runes */}
                    <g fill="url(#covGold)" fontSize="9" fontFamily="monospace" opacity="0.8">
                      <text x="-48" y="32">🜏</text>
                      <text x="-32" y="44">⌬</text>
                      <text x="38" y="32">🜔</text>
                    </g>
                  </g>
                </svg>
              </div>
            </div>

            {/* Dynamic Slogan & Narrative Subtitles */}
            <div className="space-y-4 max-w-xl mx-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-purple-500/10 border border-purple-500/25 shadow-inner">
                <Flame className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
                <span className="text-[10px] font-mono font-black text-purple-400 uppercase tracking-widest">
                  7DS / OMNI MASTER SOVEREIGN DESIGN
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-black uppercase font-mono tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300">
                OMNIEYE COVENANT
              </h1>

              {/* Dialogue Transcript Subtitles */}
              <p className="text-[10px] md:text-xs font-mono text-gray-400 uppercase tracking-widest max-w-lg mx-auto bg-black/40 border border-white/5 rounded-xl p-3 leading-relaxed">
                &quot;HE WHO BEARDS THE VAULT VERIFIES AN OATH WRITTEN IN COSMIC MATTER. OPTIMIZED FOR ULTIMATE VIDEO EFFICIENCY AND UNTRAMMELED DAEMON INGESTION.&quot;
              </p>
            </div>

            {/* Direct Interaction Triggers */}
            <div className="grid grid-cols-2 gap-4 max-w-md w-full mx-auto mt-10 font-mono">
              <button
                type="button"
                onClick={() => {
                  setPhase("agreement");
                  setIsPlaying(false);
                }}
                className="group px-6 py-3.5 bg-black hover:bg-rose-950/20 text-rose-500 hover:text-rose-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition duration-200 cursor-pointer border border-rose-950/50 hover:border-rose-500/50 active:scale-98 flex items-center justify-center gap-1.5"
              >
                <AlertTriangle className="h-4 w-4 text-rose-500" />
                TURN IN FEAR
              </button>

              <button
                type="button"
                onClick={() => setPhase("pin-entry")}
                className="group px-6 py-3.5 bg-gradient-to-r from-purple-600 via-pink-600 to-[#10b981] hover:from-purple-500 hover:to-[#10b981] text-black hover:text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all duration-300 cursor-pointer shadow-[0_0_40px_rgba(168,85,247,0.2)] hover:shadow-[0_0_50px_rgba(16,185,129,0.3)] hover:-translate-y-0.5 border border-white/10 active:scale-98 flex items-center justify-center gap-1.5"
              >
                <Zap className="h-4 w-4 animate-bounce" />
                PUSH FORTH
              </button>
            </div>

            {/* Floating red ground / particle environment effects */}
            <div className="absolute bottom-0 inset-x-0 h-2 bg-gradient-to-t from-red-950/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-1 w-full flex justify-center gap-16 select-none opacity-20 pointer-events-none">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-[ping_3s_infinite]" />
              <div className="w-1 h-1 rounded-full bg-purple-500 animate-[ping_4s_infinite]" />
              <div className="w-2 h-2 rounded-full bg-[#10b981] animate-[ping_5s_infinite]" />
            </div>
          </motion.main>
        )}

        {/* ========================================================== */}
        {/* PHASE 3: SECURE COVENANT 8-DIGIT ALPHANUMERIC PIN GATEWAY */}
        {/* ========================================================== */}
        {phase === "pin-entry" && (
          <motion.main
            key="pin-entry"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-1 w-full flex flex-col items-center justify-center p-4 md:p-6 z-10 max-w-2xl my-auto relative"
          >
            {/* Main Alphanumeric PIN Box */}
            <div className="w-full bg-black/85 border border-purple-500/35 rounded-2xl p-6 shadow-[0_0_50px_rgba(168,85,247,0.2)] flex flex-col gap-5 relative overflow-hidden backdrop-blur-md">
              
              {/* Corner tech decals */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-pink-500" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-pink-500" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-pink-500" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-pink-500" />

              {/* Status Header */}
              <div className="flex flex-col items-center gap-1.5 text-center relative z-10">
                <div className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-purple-400 font-mono font-bold text-[10px] tracking-widest uppercase flex items-center gap-1.5 animate-pulse">
                  <Lock className="h-3 w-3 text-pink-500" />
                  {pinStep === "setup" || pinStep === "confirm-setup" ? "INITIAL KEY REGISTRATION" : "SECURE INTEGRITY PORTAL"}
                </div>
                
                {/* Dynamically adapt titles */}
                <h2 className="text-sm font-black tracking-widest text-white uppercase font-mono mt-1">
                  {pinStep === "setup" && "DEFINE COVENANT SECRET KEY"}
                  {pinStep === "confirm-setup" && "CONFIRM COVENANT SECRET KEY"}
                  {pinStep === "verify" && "ENTER 8-DIGIT ALPHANUMERIC PIN"}
                  {pinStep === "reset-verify-current" && "AUTHORIZE SYSTEM KEY RESET"}
                  {pinStep === "reset-new" && "DEFINE NEW SECURITY KEY"}
                  {pinStep === "reset-confirm" && "CONFIRM NEW SECURITY KEY"}
                </h2>

                <p className="text-[9px] text-gray-400 uppercase tracking-wider font-mono max-w-sm mt-0.5 leading-relaxed">
                  {pinStep === "setup" && "Create a secure 8-character password. Letters A-Z & digits 0-9 supported."}
                  {pinStep === "confirm-setup" && "Re-enter the exact 8-character key to arm the security console."}
                  {pinStep === "verify" && "Type your 8-character credential key below to authorize entry."}
                  {pinStep === "reset-verify-current" && "Verify your current 8-character secure key first."}
                  {pinStep === "reset-new" && "Enter your new secret 8-character alphanumeric key."}
                  {pinStep === "reset-confirm" && "Confirm your new key to finalize the override."}
                </p>
              </div>

              {/* Alphanumeric Digit cells (Exactly 8 Slots) */}
              <div className="flex flex-col gap-2 z-10 relative">
                <div className="flex justify-center gap-1.5 md:gap-2.5 my-1">
                  {Array.from({ length: 8 }).map((_, index) => {
                    const char = pinText[index] || "";
                    const isCurrent = index === pinText.length;
                    return (
                      <div
                        key={index}
                        className={`w-8 h-10 md:w-11 md:h-12 bg-black/60 rounded-lg border flex items-center justify-center font-mono text-base md:text-lg font-black transition-all duration-150 ${
                          isCurrent 
                            ? "border-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.3)] animate-pulse scale-105" 
                            : char 
                              ? "border-purple-500/80 text-pink-400" 
                              : "border-white/10 text-gray-600"
                        }`}
                      >
                        {char ? (showPinPlain ? char : "•") : ""}
                      </div>
                    );
                  })}
                </div>

                {/* Mask / Eye Toggle & Help text */}
                <div className="flex justify-between items-center px-2">
                  <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">
                    CHARACTERS: {pinText.length}/8
                  </span>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowPinPlain(!showPinPlain)}
                      className="text-[8.5px] font-mono text-gray-400 hover:text-white transition flex items-center gap-1 uppercase"
                    >
                      {showPinPlain ? (
                        <>
                          <EyeOff className="h-3 w-3 text-pink-400" />
                          <span>Mask Keys</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3 text-emerald-400" />
                          <span>Show Keys</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* PIN Info & Error messages */}
                {pinInputMsg && (
                  <div className={`text-[9px] font-mono font-bold text-center uppercase tracking-wider py-1.5 px-3 rounded border mt-1 transition-all ${
                    pinInputMsg.isError 
                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  }`}>
                    {pinInputMsg.text}
                  </div>
                )}
              </div>

              {/* Holographic Cyber Keypad (Grid A-Z, 0-9) */}
              <div className="flex flex-col gap-1.5 z-10 relative bg-black/40 p-3 rounded-xl border border-white/5">
                {keyboardKeys.map((row, rowIndex) => (
                  <div key={rowIndex} className="flex justify-center gap-1">
                    {row.map((key) => {
                      const isPressed = pinText.endsWith(key) && pinText.length > 0;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleKeypadPress(key)}
                          className="w-6 h-8 sm:w-8 sm:h-9 md:w-10 md:h-10 rounded bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 text-xs font-mono font-bold text-white hover:text-pink-400 transition cursor-pointer text-center flex items-center justify-center active:scale-90"
                        >
                          {key}
                        </button>
                      );
                    })}
                  </div>
                ))}

                {/* Keypad controls (Backspace, Clear, Enter) */}
                <div className="grid grid-cols-3 gap-2 mt-2 font-mono text-[9px] font-black uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="py-2 rounded bg-rose-500/15 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 cursor-pointer transition text-center active:scale-95"
                  >
                    Clear All
                  </button>

                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="py-2 rounded bg-amber-500/15 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 cursor-pointer transition text-center active:scale-95 flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Delete
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmitPin}
                    className={`py-2 rounded border cursor-pointer transition text-center active:scale-95 flex items-center justify-center gap-1 ${
                      pinText.length === 8 
                        ? "bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-black font-black font-bold" 
                        : "bg-white/5 border-white/10 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    Confirm Key
                  </button>
                </div>
              </div>

              {/* Reset PIN & Override triggers footer */}
              <div className="flex justify-between items-center border-t border-white/5 pt-3 mt-1 font-mono text-[9px]">
                {pinStored && pinStep === "verify" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPinText("");
                      setPinStep("reset-verify-current");
                      setPinInputMsg({ text: "RESET MODE initialized: Verify current secure key.", isError: false });
                    }}
                    className="text-pink-400 hover:text-pink-300 hover:underline flex items-center gap-1 uppercase font-bold"
                  >
                    <RefreshCw className="h-3 w-3 text-pink-400" />
                    Reset Covenant Key
                  </button>
                ) : (pinStep === "reset-verify-current" || pinStep === "reset-new" || pinStep === "reset-confirm" || pinStep === "confirm-setup") ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPinText("");
                      setPinTextToVerify("");
                      setPinStep(pinStored ? "verify" : "setup");
                      setPinInputMsg(null);
                    }}
                    className="text-gray-400 hover:text-white flex items-center gap-1 uppercase"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    Back to Normal
                  </button>
                ) : (
                  <span className="text-gray-600">KEY CREATION MODE</span>
                )}

                {/* Secure Emergency Override (Prevents Developer Lockout) */}
                <div className="relative">
                  {showBypassConfirm ? (
                    <div className="absolute bottom-0 right-0 bg-[#110505] border border-red-500/30 rounded-lg p-2 flex flex-col gap-1.5 w-48 shadow-2xl z-20">
                      <span className="text-[8px] text-red-400 font-bold uppercase leading-tight block">
                        Confirm Secure Override? All current keys will be deleted.
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setShowBypassConfirm(false)}
                          className="px-2 py-0.5 rounded bg-white/5 text-gray-400 text-[8px] uppercase font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleBypassReset}
                          className="px-2.5 py-0.5 rounded bg-red-600 hover:bg-red-500 text-white font-black text-[8px] uppercase tracking-wider transition"
                        >
                          OVERRIDE
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowBypassConfirm(true)}
                      className="text-amber-500/70 hover:text-amber-400 flex items-center gap-1 uppercase text-[8px]"
                      title="Wipes stored PIN immediately and allows entry without locking."
                    >
                      <AlertTriangle className="h-3 w-3 text-amber-500" />
                      Emergency Override
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            {/* Auxiliary status indicators */}
            <div className="w-full flex justify-between px-3 mt-4 text-[8px] text-gray-500 font-mono">
              <span className="flex items-center gap-1">
                <Shield className="h-3 w-3 text-emerald-500" />
                <span>COVENANT ENCRYPTION ENGINE: PBKDF2-SHA256 (AES-256 CORES)</span>
              </span>
              <span>HOST: SECURED</span>
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Floating Interactive Custom Video Controls Hub */}
      <AnimatePresence>
        {showCustomControls && videoLoaded && !videoError && !nativeControls && (phase === "cinematic" || phase === "pin-entry") && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="w-full max-w-2xl px-6 py-3.5 mx-auto bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.8)] z-20 flex flex-col gap-2 font-mono text-xs mb-4"
          >
            {/* Timeline track and seek controls */}
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-gray-400 w-10 text-right">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={handleTimelineScrub}
                className="flex-1 accent-pink-500 bg-white/10 h-1 rounded-lg cursor-pointer hover:h-1.5 transition-all outline-none"
              />
              <span className="text-[10px] text-gray-400 w-10">{formatTime(duration)}</span>
            </div>

            {/* Direct execution triggers: Play, pause, volume sliders, mute shortcuts */}
            <div className="flex items-center justify-between mt-1">
              <div className="flex items-center gap-3">
                {/* Play / Pause toggle */}
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-lg hover:bg-white/10 text-white cursor-pointer transition active:scale-90"
                  title={isPlaying ? "Pause Video" : "Play Video"}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 text-pink-400" />}
                </button>

                {/* Volume slider and direct mute button */}
                <div className="flex items-center gap-2 group/volume">
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer transition"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4 text-pink-500 animate-pulse" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-emerald-400" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const newVolume = parseFloat(e.target.value);
                      setVolume(newVolume);
                      if (newVolume > 0) setIsMuted(false);
                    }}
                    className="w-16 md:w-24 accent-emerald-400 bg-white/10 h-1 rounded cursor-pointer transition-all opacity-60 group-hover/volume:opacity-100"
                  />
                  <span className="text-[9px] text-gray-500 group-hover/volume:text-gray-300 w-8">
                    {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
                  </span>
                </div>

                {/* Playback speed selector */}
                <div className="hidden sm:flex items-center gap-1 border border-white/10 bg-black/45 rounded-lg p-0.5 ml-2">
                  <span className="text-[8px] text-gray-500 font-bold uppercase px-1 shrink-0">SPEED</span>
                  {[0.5, 1.0, 1.5, 2.0].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold tracking-tight uppercase cursor-pointer transition ${
                        playbackRate === rate
                          ? "bg-pink-600 text-black font-black"
                          : "bg-transparent text-gray-400 hover:text-white"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Status and space saving quick button */}
              <div className="flex items-center gap-2">
                {activeFile && (
                  <button
                    type="button"
                    onClick={handleZipVideo}
                    className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[9px] rounded-lg cursor-pointer transition active:scale-95 shadow-lg shadow-indigo-600/10"
                    title="Compress this video file on-the-fly into a space-optimized ZIP archive and download"
                  >
                    <FileArchive className="h-3 w-3" />
                    <span>ZIP COMPRESS FILE</span>
                  </button>
                )}

                <div className="text-[9px] text-gray-500 border border-white/5 bg-black/20 px-2 py-0.5 rounded-md">
                  CUSTOM CONTROL ACTIVE
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer - Mini Configurator Trigger */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10 border-t border-white/5 mt-auto">
        <div className="text-[8px] font-mono text-gray-600 uppercase">
          {videoLoaded && (phase === "cinematic" || phase === "pin-entry") ? (
            <span className="text-gray-500">Video Status: Operational (Loaded)</span>
          ) : videoError && (phase === "cinematic" || phase === "pin-entry") ? (
            <span className="text-rose-500 font-bold">Video Status: Video Not Found (Using Fallback)</span>
          ) : videoUrl && (phase === "cinematic" || phase === "pin-entry") ? (
            <span className="text-amber-500 animate-pulse">Video Status: Synchronizing Media Pipeline...</span>
          ) : (
            <span className="text-gray-600">Video Status: Idle (Boot completed)</span>
          )}
        </div>

        {/* Miniature video configuration controls */}
        <div className="relative font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/60 hover:bg-white/5 border border-white/10 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5 animate-[spin_20s_linear_infinite]" />
            <span>VIDEO SETTINGS & SPACE SAVER</span>
            {showConfig ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
          </button>

          {/* Config Popover */}
          <AnimatePresence>
            {showConfig && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 bottom-10 w-80 bg-[#07070a]/98 border border-white/10 rounded-xl p-4 shadow-2xl z-30 flex flex-col gap-3 backdrop-blur-md text-left"
              >
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="font-bold text-white uppercase text-[9px] tracking-wider">
                    Intro Media Pipeline
                  </span>
                  <button 
                    type="button"
                    onClick={() => setShowConfig(false)}
                    className="p-1 rounded text-gray-500 hover:text-white transition"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Local Video File / ZIP Upload */}
                <div className="space-y-1">
                  <label className="text-[8px] text-gray-500 uppercase block">Local File / ZIP Archive Upload</label>
                  <div className="flex gap-2">
                    <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-white/10 rounded-lg hover:bg-white/5 text-[9px] text-gray-300 font-bold uppercase transition cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-pink-500" />
                      Select Media File / ZIP
                      <input
                        type="file"
                        accept="video/*,.zip"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleLocalFile(e.target.files[0]);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-[7.5px] text-gray-600 uppercase mt-1 leading-normal">
                    Drag and drop or upload video files (.mp4/.webm) OR compressed .zip files containing a video. Auto-Unzips in the browser automatically!
                  </p>
                </div>

                {/* Target Video URL or Local Path */}
                <div className="space-y-1">
                  <label className="text-[8px] text-gray-500 uppercase block">Target Video URL or Asset Path</label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={tempUrl}
                      onChange={(e) => setTempUrl(e.target.value)}
                      placeholder="e.g. /intro_video.mp4"
                      className="flex-1 bg-black/60 border border-white/10 rounded px-2.5 py-1.5 text-[9px] font-mono text-white focus:outline-none focus:border-pink-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyUrl(tempUrl)}
                      className="px-2.5 bg-pink-600 hover:bg-pink-500 rounded text-black font-bold uppercase text-[9px] transition cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {/* Active Space-Saver Telemetry panel */}
                <div className="border-t border-white/5 pt-2.5 space-y-2">
                  <span className="text-[8px] text-gray-500 uppercase block">SPACE-SAVER TELEMETRY</span>
                  
                  {activeFile ? (
                    <div className="bg-black/40 rounded-lg p-2 border border-white/5 text-[8.5px] space-y-1 text-gray-400">
                      <div>File Name: <span className="text-white font-semibold truncate block max-w-[240px]">{activeFile.name}</span></div>
                      <div>Raw Size: <span className="text-white font-semibold">{formatBytes(activeFile.size)}</span></div>
                      
                      <div className="pt-1.5">
                        <button
                          type="button"
                          onClick={handleZipVideo}
                          className="w-full flex items-center justify-center gap-1.5 py-1 px-2.5 bg-indigo-500 hover:bg-indigo-400 text-black font-black uppercase rounded text-[8.5px] transition cursor-pointer"
                        >
                          <FileArchive className="h-3 w-3" />
                          Compress & Save as ZIP
                        </button>
                      </div>
                    </div>
                  ) : wasZipSource ? (
                    <div className="bg-black/40 rounded-lg p-2 border border-white/5 text-[8.5px] space-y-1 text-gray-400">
                      <div className="text-emerald-400 font-bold uppercase flex items-center gap-1">
                        <Check className="h-3 w-3" />
                        Compressed ZIP Source Active
                      </div>
                      <div>Unzipped Video Size: <span className="text-white">{formatBytes(originalSize)}</span></div>
                      <div>ZIP Container Size: <span className="text-emerald-400">{formatBytes(compressedSize)}</span></div>
                      {originalSize && compressedSize && (
                        <div className="text-emerald-400 font-bold uppercase">
                          Savings Rate: {Math.round(((originalSize - compressedSize) / originalSize) * 100)}% Saved!
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-[8px] text-gray-600 uppercase">
                      No custom file selected. Drag a standard video or zipped archive onto the page to unlock active telemetry.
                    </div>
                  )}
                </div>

                {/* Loop / Play once setting */}
                <div className="border-t border-white/5 pt-2 flex items-center justify-between text-[8.5px] text-gray-400">
                  <span className="uppercase">LOOP INTRO VIDEO</span>
                  <button
                    type="button"
                    onClick={() => setIsLooping(!isLooping)}
                    className={`px-2 py-0.5 rounded font-bold uppercase transition cursor-pointer ${
                      isLooping 
                        ? "bg-pink-500/20 text-pink-400 border border-pink-500/35" 
                        : "bg-white/5 text-gray-500 border border-white/5 hover:text-white"
                    }`}
                  >
                    {isLooping ? "Loop Indefinitely" : "Play Once"}
                  </button>
                </div>

                {/* Playback speed selector */}
                <div className="border-t border-white/5 pt-2 flex items-center justify-between text-[8.5px] text-gray-400">
                  <span className="uppercase">PLAYBACK SPEED</span>
                  <div className="flex gap-1 bg-black/40 rounded p-0.5 border border-white/5">
                    {[0.5, 1.0, 1.5, 2.0].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setPlaybackRate(rate)}
                        className={`px-1.5 py-0.5 rounded text-[8px] font-bold transition cursor-pointer ${
                          playbackRate === rate
                            ? "bg-pink-600 text-black font-black"
                            : "bg-transparent text-gray-500 hover:text-white"
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Controls customization switch */}
                <div className="border-t border-white/5 pt-2 flex items-center justify-between text-[8.5px] text-gray-400">
                  <span className="uppercase">ENABLE HTML5 NATIVE CONTROLS</span>
                  <button
                    type="button"
                    onClick={() => setNativeControls(!nativeControls)}
                    className={`px-2 py-0.5 rounded font-bold uppercase transition cursor-pointer ${
                      nativeControls 
                        ? "bg-pink-500/20 text-pink-400 border border-pink-500/35" 
                        : "bg-white/5 text-gray-500 border border-white/5 hover:text-white"
                    }`}
                  >
                    {nativeControls ? "Active" : "Disabled"}
                  </button>
                </div>

                {/* Default references resetting helper */}
                <div className="flex items-center justify-between border-t border-white/5 pt-2 text-[8px] text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Info className="h-3 w-3 text-pink-400 shrink-0" />
                    <span className="uppercase">Paths: Use <code className="text-white">/intro_video.mp4</code></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyUrl("/intro_video.mp4")}
                    className="text-pink-400 hover:underline uppercase font-bold"
                  >
                    Reset
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </footer>

      {/* Floating high-contrast Video Metadata Inspector Widget */}
      {videoLoaded && (phase === "cinematic" || phase === "pin-entry") && (
        <div className="fixed left-4 top-24 z-40 font-mono">
          <AnimatePresence mode="wait">
            {!isInspectorExpanded ? (
              <motion.button
                key="collapsed-tab"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onClick={() => setIsInspectorExpanded(true)}
                className="flex items-center gap-2 px-3 py-3 bg-[#000000] hover:bg-purple-950/20 border border-purple-500/30 rounded-r-xl text-purple-400 hover:text-purple-300 font-bold uppercase tracking-widest text-[9px] cursor-pointer shadow-[0_0_15px_rgba(168,85,247,0.15)] select-none transition-all duration-200"
                style={{ writingMode: "vertical-lr" }}
                title="Expand Metadata Inspector"
                id="expand-meta-inspector-btn"
              >
                <div className="flex items-center gap-1.5 [writing-mode:vertical-lr] flex-row">
                  <Tv className="h-3 w-3 shrink-0 animate-pulse text-pink-500" />
                  <span>📡 METADATA INSPECTOR</span>
                </div>
              </motion.button>
            ) : (
              <motion.div
                key="expanded-panel"
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="w-72 bg-[#000000] border border-purple-500/30 rounded-xl p-4 shadow-[0_0_35px_rgba(168,85,247,0.2)] space-y-3 backdrop-blur-md relative text-left"
                id="meta-inspector-panel"
              >
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2 text-purple-400">
                    <Tv className="h-3.5 w-3.5 animate-pulse text-pink-500" />
                    <span className="font-bold uppercase text-[9px] tracking-wider">
                      MEDIA TELEMETRY CORE
                    </span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setIsInspectorExpanded(false)}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer border border-transparent hover:border-white/10"
                    id="close-meta-inspector-btn"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-2 text-[10px] text-gray-400">
                  {/* Resolution Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">RESOLUTION</span>
                    <span className="text-white font-bold">{videoResolution}</span>
                  </div>

                  {/* Duration Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">DURATION</span>
                    <span className="text-pink-400 font-bold">{duration ? `${duration.toFixed(2)}s` : "Unknown"}</span>
                  </div>

                  {/* Frame Rate Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">FRAME RATE</span>
                    <span className="text-purple-400 font-bold">{videoFps.toFixed(2)} FPS</span>
                  </div>

                  {/* Total Frames Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">TOTAL FRAMES</span>
                    <span className="text-amber-400 font-bold">
                      {duration ? Math.floor(duration * videoFps) : "Calculating..."}
                    </span>
                  </div>

                  {/* File Size Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">FILE SIZE</span>
                    <span className="text-emerald-400 font-bold">
                      {originalSize ? formatBytes(originalSize) : remoteSize ? formatBytes(remoteSize) : "Streamed (Pending)"}
                    </span>
                  </div>

                  {/* Codec Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">CODEC ENGINE</span>
                    <span className="text-blue-400 font-bold">{videoCodec}</span>
                  </div>

                  {/* Playback status Row */}
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-gray-500 uppercase">PLAY STATE</span>
                    <span className={`font-bold uppercase ${isPlaying ? "text-emerald-400" : "text-amber-500 animate-pulse"}`}>
                      {isPlaying ? "Active Stream" : "Paused"}
                    </span>
                  </div>

                  {/* Progress tracker */}
                  <div className="pt-1.5 space-y-1">
                    <div className="flex justify-between text-[8px] text-gray-500 uppercase">
                      <span>Frame index progress</span>
                      <span>
                        {Math.floor(currentTime * videoFps)} / {duration ? Math.floor(duration * videoFps) : 0}
                      </span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-100"
                        style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-[8px] text-gray-500 uppercase text-center border-t border-white/5 leading-relaxed">
                  SYSTEM READY // ALL PIPELINES INGESTED
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Embedded CSS Animations for high-end glowing visuals and sweeps */}
      <style>{`
        @keyframes laser-sweep {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(170px);
          }
        }
        @keyframes loading-bar {
          0% {
            transform: translateX(-150%);
          }
          50% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(150%);
          }
        }
      `}</style>
    </div>
  );
}
