import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle,
  Activity,
  Zap,
  TrendingUp,
  Smartphone,
  Laptop,
  Download,
  Upload,
  RefreshCw,
  Cpu,
  FileText,
  Radio,
  Server,
  Network,
  Share2,
  Check,
  X,
  ShieldAlert,
  Lock,
  Key,
  Fingerprint,
  Globe,
  Terminal,
  Database,
  Trash2,
  Play,
  ArrowRight,
  History,
  Tv,
  AlertCircle,
  Sparkles,
  Send
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User } from "firebase/auth";

interface NetworkOverviewDashboardProps {
  simulationActive: boolean;
  natTimeoutOccurred: boolean;
  selectedCategory: string;
  variableValues: Record<string, string>;
  simConfig?: { keepalive: number; interval: number; timeout: number };
}

export function NetworkOverviewDashboard({
  simulationActive,
  natTimeoutOccurred,
  selectedCategory,
  variableValues,
  simConfig = { keepalive: 25, interval: 3, timeout: 30 }
}: NetworkOverviewDashboardProps) {
  // Live simulated metrics for traffic volume
  const [totalTrafficBytes, setTotalTrafficBytes] = useState<number>(314159265); // ~314 MB start
  const [currentSpeedKbps, setCurrentSpeedKbps] = useState<number>(4500);

  useEffect(() => {
    let intervalId: any;
    if (simulationActive && !natTimeoutOccurred) {
      intervalId = setInterval(() => {
        const randSpeed = Math.floor(Math.random() * 8000) + 1200; // 1.2 to 9.2 Mbps
        setCurrentSpeedKbps(randSpeed);
        setTotalTrafficBytes((prev) => prev + Math.floor((randSpeed * 1024) / 8)); // Add bytes
      }, 1000);
    } else if (natTimeoutOccurred) {
      setCurrentSpeedKbps(0);
    } else {
      // Nominal idle traffic
      intervalId = setInterval(() => {
        const idleSpeed = Math.floor(Math.random() * 120) + 15; // 15 to 135 Kbps
        setCurrentSpeedKbps(idleSpeed);
        setTotalTrafficBytes((prev) => prev + Math.floor((idleSpeed * 1024) / 8));
      }, 2000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [simulationActive, natTimeoutOccurred]);

  // Compute stats
  const formatBytes = (bytes: number) => {
    if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(2)} GB`;
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1024).toFixed(0)} KB`;
  };

  const getHealthScore = () => {
    if (natTimeoutOccurred) return 42;
    if (!simulationActive) return 92;
    // active and optimized
    const keepalive = Number(variableValues["KEEPALIVE_INTERVAL"] || simConfig.keepalive);
    if (keepalive > 0 && keepalive <= 25) {
      return 100;
    } else if (keepalive > 25 && keepalive <= 60) {
      return 85;
    } else {
      return 68; // no keepalive or excessive
    }
  };

  const healthScore = getHealthScore();
  const activeTunnelsCount = natTimeoutOccurred ? 0 : simulationActive ? 3 : 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 border-b border-white/10 shrink-0">
      
      {/* Metric 1: Tunnel Status & Topology Map Overview */}
      <div className="bg-[#0a0a0a] p-5 flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Network className="h-3 w-3 text-blue-500" /> Active Tunnels
            </span>
            <span className="text-[9px] px-1 bg-blue-500/10 text-blue-400 font-mono rounded">
              Topology: Multi-Path
            </span>
          </span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-extralight text-white font-mono">
              {activeTunnelsCount}
            </span>
            <span className="text-xs text-gray-500 font-mono">/ 4 Active</span>
          </div>
        </div>

        <div className="mt-3.5 space-y-2">
          {/* Active list visual indicator */}
          <div className="flex gap-1.5 overflow-x-auto py-0.5">
            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border ${
              natTimeoutOccurred 
                ? "bg-red-500/10 text-red-400 border-red-500/20" 
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            }`}>
              {selectedCategory === "wireguard" ? "WireGuard: RUNNING" : "WireGuard: IDLE"}
            </span>
            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border ${
              natTimeoutOccurred
                ? "bg-red-500/10 text-red-400 border-red-500/20"
                : "bg-blue-500/10 text-blue-400 border-blue-500/20"
            }`}>
              SSH Tunnel: ENCRYPTED
            </span>
            <span className="text-[8px] font-mono px-1.5 py-0.5 rounded border bg-black/40 text-gray-500 border-white/5">
              Watchdog: ARMED
            </span>
          </div>
          <div className="text-[8.5px] font-mono text-gray-500 flex items-center justify-between">
            <span>Primary Gateway:</span>
            <span className="text-gray-300 font-bold">{variableValues["TUNNEL_IP"] || "10.0.0.2"}</span>
          </div>
        </div>
      </div>

      {/* Metric 2: Live Traffic Volume Monitor */}
      <div className="bg-[#0a0a0a] p-5 flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-purple-500" /> Live Data Exchanged
            </span>
            <span className="text-[9px] text-purple-400 font-mono animate-pulse">
              {currentSpeedKbps > 1000 ? `${(currentSpeedKbps/1000).toFixed(1)} Mbps` : `${currentSpeedKbps} Kbps`}
            </span>
          </span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-extralight text-white font-mono tracking-tight">
              {formatBytes(totalTrafficBytes)}
            </span>
            <span className="text-[9px] text-gray-500 font-mono">TX/RX Sum</span>
          </div>
        </div>

        <div className="h-1 w-full bg-gray-900 rounded-full mt-3.5 overflow-hidden relative">
          <div 
            className="h-full bg-purple-500 transition-all duration-1000"
            style={{ width: `${Math.min(100, (currentSpeedKbps / 8000) * 100)}%` }}
          ></div>
        </div>
        <div className="text-[8.5px] font-mono text-gray-500 flex items-center justify-between mt-2.5">
          <span>Buffer Optimization:</span>
          <span className="text-purple-300 font-bold">Ring Buffers Activated</span>
        </div>
      </div>

      {/* Metric 3: Optimization & Health Score */}
      <div className="bg-[#0a0a0a] p-5 flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider font-mono flex items-center gap-1.5">
            <ShieldCheck className={`h-3 w-3 ${natTimeoutOccurred ? "text-red-500" : "text-emerald-500"}`} /> 
            Network Health Score
          </span>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className={`text-3xl font-mono ${natTimeoutOccurred ? "text-red-500" : "text-emerald-400"}`}>
              {healthScore}%
            </span>
            <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">
              {natTimeoutOccurred ? "CRITICAL" : "OPTIMIZED"}
            </span>
          </div>
        </div>

        <div className="space-y-1.5 mt-3.5">
          <div className="h-1 w-full bg-gray-900 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${
                natTimeoutOccurred ? "bg-red-500" : "bg-emerald-400"
              }`}
              style={{ width: `${healthScore}%` }}
            ></div>
          </div>
          <div className="text-[8.5px] font-mono text-gray-500 flex items-center justify-between pt-1">
            <span>Keepalive Frequency:</span>
            <span className={`${natTimeoutOccurred ? "text-red-400 font-bold" : "text-gray-300"}`}>
              {simConfig.keepalive <= 0 
                ? "Handshakes Disabled!" 
                : `${simConfig.keepalive}s Interval`}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}

// Interfaces for our custom Heartbeat Monitor Home Screen Widget (Mobile & Desktop modes)
interface HeartbeatWidgetProps {
  simulationActive: boolean;
  natTimeoutOccurred: boolean;
  selectedCategory: string;
}

export function HeartbeatWidget({
  simulationActive,
  natTimeoutOccurred,
  selectedCategory
}: HeartbeatWidgetProps) {
  const [widgetPlatform, setWidgetPlatform] = useState<"android" | "macos" | "linux" | "desktop">("android");
  const [pulseBeats, setPulseBeats] = useState<number[]>(Array(15).fill(40));
  const [isWidgetActivated, setIsWidgetActivated] = useState<boolean>(() => {
    return localStorage.getItem("omnieye_widget_activated") === "true" || localStorage.getItem("omninetwork_widget_activated") === "true";
  });

  const toggleWidgetActivation = () => {
    const nextState = !isWidgetActivated;
    setIsWidgetActivated(nextState);
    localStorage.setItem("omnieye_widget_activated", String(nextState));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseBeats((prev) => {
        const next = [...prev.slice(1)];
        if (natTimeoutOccurred) {
          next.push(20 + Math.random() * 8); // Flatline/stalled low activity
        } else {
          // Dynamic heartbeat pattern
          const base = simulationActive ? 75 : 45;
          const noise = Math.sin(Date.now() / 600) * 15 + Math.random() * 10;
          next.push(base + noise);
        }
        return next;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [simulationActive, natTimeoutOccurred]);

  const latestVal = Math.round(pulseBeats[pulseBeats.length - 1]);

  return (
    <div className="bg-[#0b0b0b] border border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 relative overflow-hidden">
      {/* Background glow depending on status */}
      <div className={`absolute top-0 right-0 w-36 h-36 rounded-full blur-3xl opacity-10 ${
        !isWidgetActivated ? "bg-amber-500/40" : natTimeoutOccurred ? "bg-red-500" : "bg-emerald-400"
      }`} />

      {/* Header and Platform Selector */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex flex-col">
          <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Activity className={`h-4 w-4 ${isWidgetActivated ? "text-emerald-400 animate-pulse" : "text-gray-500"}`} />
            Port-Forward Heartbeat Widget
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[8.5px] text-gray-500 font-mono uppercase">Condensed Home Screen View</span>
            <span className={`text-[7.5px] font-mono px-1 rounded uppercase font-bold border ${
              isWidgetActivated 
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                : "bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse"
            }`}>
              {isWidgetActivated ? "● LINK ACTIVE" : "● LINK STANDBY"}
            </span>
          </div>
        </div>

        {/* Platform selection pills */}
        <div className="flex bg-black/60 p-0.5 rounded-lg border border-white/5">
          {(["android", "macos", "linux", "desktop"] as const).map((platform) => (
            <button
              key={platform}
              type="button"
              onClick={() => setWidgetPlatform(platform)}
              className={`px-2 py-1 rounded text-[8px] font-mono font-bold uppercase transition cursor-pointer ${
                widgetPlatform === platform
                  ? "bg-emerald-500 text-black shadow-sm"
                  : "text-gray-500 hover:text-white"
              }`}
            >
              {platform}
            </button>
          ))}
        </div>
      </div>

      {/* Widget Container View - Simulating specific platform UI frames */}
      <div className="flex flex-col items-center justify-center p-3 py-4 bg-black/40 rounded-xl border border-white/5 relative min-h-[160px] overflow-hidden">
        
        {/* Standby/Activation Overlayer */}
        {!isWidgetActivated && (
          <div className="absolute inset-0 bg-[#0c0c0c]/80 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-4 text-center select-none animate-fade-in">
            <Radio className="h-6 w-6 text-amber-500 mb-1.5 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">WIDGET SYSTEM OFFLINE</span>
            <p className="text-[9px] text-gray-500 max-w-[240px] mt-1 font-mono leading-relaxed">
              Real-time synchronization interface is offline. Click "Activate Live Hosted Widget" below to spawn.
            </p>
          </div>
        )}

        <div className={`w-full flex justify-center transition-all duration-300 ${!isWidgetActivated ? "opacity-30 grayscale blur-[1px]" : ""}`}>
          {/* Android 2x2 Widget Mock */}
          {widgetPlatform === "android" && (
            <div className="w-full max-w-[200px] bg-[#141414] border border-[#262626] rounded-3xl p-4 flex flex-col justify-between aspect-square text-left shadow-lg ring-4 ring-black/40 relative">
              <div className="flex items-center justify-between">
                <span className="text-[9px] bg-black/40 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono uppercase">
                  2x2 Widget
                </span>
                <Smartphone className="h-3.5 w-3.5 text-gray-500" />
              </div>
              
              <div className="space-y-1 my-3">
                <span className="text-[10px] text-gray-500 font-mono uppercase block leading-none">Tunnel Beat</span>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-mono font-bold ${natTimeoutOccurred ? "text-red-500" : "text-emerald-400"}`}>
                    {natTimeoutOccurred ? "Flat" : `${latestVal}ms`}
                  </span>
                  <span className="text-[8px] text-gray-500 font-mono">RTT</span>
                </div>
              </div>

              <div className="h-8 flex items-end gap-0.5 w-full bg-black/20 p-1.5 rounded">
                {pulseBeats.slice(-8).map((beat, idx) => (
                  <div
                    key={idx}
                    className={`w-full transition-all duration-300 rounded-t ${
                      natTimeoutOccurred ? "bg-red-500/50" : "bg-emerald-400"
                    }`}
                    style={{ height: `${Math.min(100, (beat / 150) * 100)}%` }}
                  />
                ))}
              </div>
              
              <div className="absolute bottom-2 right-4 text-[7px] text-gray-600 font-mono uppercase">
                Android OS
              </div>
            </div>
          )}

          {/* macOS Dashboard Widget Mock */}
          {widgetPlatform === "macos" && (
            <div className="w-full max-w-[240px] bg-[#181818]/90 backdrop-blur border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-xl ring-1 ring-white/5">
              <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <div className="w-2 h-2 rounded-full bg-yellow-500" />
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                </div>
                <span className="text-[8px] text-gray-400 font-mono uppercase tracking-wider">macOS Notification Center</span>
              </div>

              <div className="grid grid-cols-2 gap-4 my-2.5">
                <div className="flex flex-col justify-center">
                  <span className="text-[8px] text-gray-500 font-mono uppercase">Gateway Heartbeat</span>
                  <span className={`text-xl font-mono font-extralight ${natTimeoutOccurred ? "text-red-400" : "text-emerald-400"}`}>
                    {natTimeoutOccurred ? "STALLED" : "ACTIVE"}
                  </span>
                </div>
                <div className="flex flex-col justify-center text-right">
                  <span className="text-[8px] text-gray-500 font-mono uppercase">Loss Rate</span>
                  <span className="text-xl font-mono text-white">
                    {natTimeoutOccurred ? "98%" : "0.01%"}
                  </span>
                </div>
              </div>

              <div className="h-6 flex items-center justify-between px-1 bg-black/30 rounded border border-white/5">
                <span className="text-[8px] text-gray-500 font-mono">Pinging 1.1.1.1</span>
                <span className="text-[8px] text-emerald-400 font-mono">✓ Online</span>
              </div>
            </div>
          )}

          {/* Linux Custom Systray Widget Mock */}
          {widgetPlatform === "linux" && (
            <div className="w-full max-w-[280px] bg-[#0c0d12] border border-[#2b2b3a] rounded p-3 font-mono text-xs text-[#00ff66] shadow-md relative">
              <div className="flex items-center justify-between border-b border-[#2b2b3a] pb-1.5 mb-2">
                <span className="text-[8px] uppercase tracking-wider text-gray-400">i3/Waybar Custom Widget Indicator</span>
                <span className="text-[8px] text-gray-500">v0.9.1</span>
              </div>
              <div className="space-y-1.5 text-[10px]">
                <div className="flex justify-between">
                  <span>[system.tunnels.wireguard]</span>
                  <span className={natTimeoutOccurred ? "text-red-500" : "text-green-400"}>
                    {natTimeoutOccurred ? "CRITICAL" : "OK"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>[gateway.rtt_average]</span>
                  <span className="text-white">{natTimeoutOccurred ? "ERR_TIMEOUT" : `${latestVal} ms`}</span>
                </div>
                <div className="flex justify-between">
                  <span>[nat.inactivity_secs]</span>
                  <span className="text-yellow-400">30s limit</span>
                </div>
              </div>
              <div className="mt-2.5 pt-1.5 border-t border-[#2b2b3a] text-[8px] text-gray-500 text-center uppercase">
                Configured via i3 blocks & bar daemons
              </div>
            </div>
          )}

          {/* Desktop Advanced HUD Widget */}
          {widgetPlatform === "desktop" && (
            <div className="w-full space-y-3 p-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Laptop className="h-4 w-4 text-blue-400" />
                  <span className="text-[10px] text-gray-300 font-mono uppercase font-bold">Advanced Desktop Dashboard HUD</span>
                </div>
                <span className="text-[8px] px-1 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded font-mono font-bold uppercase tracking-widest">
                  Raw Telemetry
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left font-mono">
                <div className="bg-black/50 p-2.5 rounded border border-white/5 space-y-1">
                  <span className="text-[8px] text-gray-500 uppercase block">Active MTU</span>
                  <span className="text-xs text-white font-bold">1420 Octets</span>
                </div>
                <div className="bg-black/50 p-2.5 rounded border border-white/5 space-y-1">
                  <span className="text-[8px] text-gray-500 uppercase block">Keepalive Sent</span>
                  <span className="text-xs text-white font-bold">2,104 Handshakes</span>
                </div>
              </div>

              {/* Simulated terminal logging output */}
              <div className="p-2 bg-black text-[#00ff66] rounded font-mono text-[8px] h-12 overflow-y-auto border border-white/5 space-y-0.5 leading-none text-left">
                <div>[SYSTEM] Listening on interfaces: wg0, enp3s0</div>
                <div>[PING] RTT baseline to 1.1.1.1 average: {latestVal}ms</div>
                {natTimeoutOccurred && <div className="text-red-500 font-bold animate-pulse">[ERR_FAIL] ISP Dropped mapping session!</div>}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Live Activation Switch Button */}
      <div className="w-full border-t border-white/5 pt-3 mt-1 flex flex-col gap-2">
        <button
          type="button"
          onClick={toggleWidgetActivation}
          className={`w-full py-2.5 px-4 rounded font-mono text-[11px] font-bold uppercase tracking-wider border transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:scale-[1.01] active:scale-[0.99] ${
            isWidgetActivated
              ? "bg-[#330c0c] hover:bg-[#4d1414] border-red-500/30 text-red-400 shadow-red-500/5"
              : "bg-emerald-600 hover:bg-emerald-500 border-emerald-400/30 text-white shadow-emerald-500/5"
          }`}
        >
          {isWidgetActivated ? (
            <>
              <X className="h-4 w-4 shrink-0" />
              Deactivate Live Hosted Widget Link
            </>
          ) : (
            <>
              <Check className="h-4 w-4 shrink-0 animate-bounce" />
              Activate Live Hosted Widget Link
            </>
          )}
        </button>
        <span className="text-center text-[8.5px] text-gray-500 font-mono uppercase tracking-wide">
          {isWidgetActivated 
            ? "Syncing Live Heartbeats instantly with client environment" 
            : "Clicking will register and sync widgets to native system settings"}
        </span>
      </div>

    </div>
  );
}

// Full-Featured Migration & Clone Asset Portal Component
// Prepares and formats all stored configurations, notes, and keys for direct integration with the next app!
interface MigrationPortalProps {
  user: User | null;
  variableValues: Record<string, string>;
}

export function MigrationPortal({
  user,
  variableValues
}: MigrationPortalProps) {
  const [copiedManifest, setCopiedManifest] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Core metadata configurations to migrate seamlessly
  const getMigrationPayload = () => {
    return {
      appName: "OmniEye Workspace",
      migratedAt: new Date().toISOString(),
      ownerEmail: user?.email || "DragonShaw82@gmail.com",
      environment: {
        firebaseProjectId: "gen-lang-client-0391676042",
        region: "us-west1",
        authenticationProvider: "Google OAuth"
      },
      systemConfigurations: {
        ...variableValues,
        HARDENED_DNS_PREFERRED: variableValues["HARDENED_DNS"] || "1.1.1.1",
        TUNNEL_IP: variableValues["TUNNEL_IP"] || "10.0.0.2",
        DNS_SERVER: variableValues["DNS_SERVER"] || "1.1.1.1"
      },
      assetManifest: [
        { path: "/src/components/NetworkDashboardExpansion.tsx", type: "Core Component Expansion", scope: "Network Overview & Heartbeat Widgets" },
        { path: "/src/components/KeepNotesWorkspace.tsx", type: "Google Keep Sync & Runbook Editor", scope: "Notes database and Drive Backup integrations" },
        { path: "/src/components/ContactsAlertsWorkspace.tsx", type: "Gmail & Contacts monitoring", scope: "Emergency dispatch and contact rules" }
      ],
      cloudDurableSchema: {
        notesCollection: {
          schema: "id (string), title (string), content (text), isLocked (boolean), tags (array), category (string), userId (string), updatedAt (timestamp)"
        },
        alertsCollection: {
          schema: "id (string), displayName (string), email (string), phoneNumber (string), isAlertEnabled (boolean), assignedTunnels (array), department (string)"
        }
      }
    };
  };

  const handleCopyManifest = () => {
    const payload = JSON.stringify(getMigrationPayload(), null, 2);
    navigator.clipboard.writeText(payload);
    setCopiedManifest(true);
    setTimeout(() => setCopiedManifest(false), 3000);
  };

  const handleDownloadPayload = () => {
    setDownloading(true);
    const payload = JSON.stringify(getMigrationPayload(), null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `omnieye_migration_clone_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setTimeout(() => setDownloading(false), 1500);
  };

  return (
    <div className="bg-[#0b0b0b] border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4 font-mono text-sm relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl" />

      {/* Title */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex flex-col">
          <h3 className="text-sm md:text-base font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Share2 className="h-4 w-4 text-blue-400" />
            Clone & Migration Data Portal
          </h3>
          <span className="text-[10px] md:text-xs text-gray-500 uppercase mt-0.5">Prepare Assets For Next-Gen Workspace</span>
        </div>
        <span className="text-[10px] md:text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20 uppercase tracking-wider">
          Isolated Scope
        </span>
      </div>

      <p className="text-xs md:text-sm text-gray-300 leading-relaxed">
        To prevent cross-pollinating or contaminating the foundational mother app core, all system configurations, database schema metadata, and assets are packaged here. Download the migration package to boot your next app instantly!
      </p>

      {/* Blueprint metadata preview */}
      <div className="p-4 bg-black/40 border border-white/5 rounded-lg space-y-3">
        <div className="flex items-center justify-between text-xs md:text-sm text-gray-400 border-b border-white/5 pb-1.5">
          <span className="font-bold">Migration Manifest Profile</span>
          <span className="text-gray-500">JSON</span>
        </div>
        <div className="space-y-2 text-xs md:text-sm text-gray-400 leading-normal">
          <div className="flex justify-between">
            <span className="text-gray-500">Authentication:</span>
            <span className="text-emerald-400 font-medium">Google Workspace Ready</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Primary DNS:</span>
            <span className="text-blue-400 font-medium">1.1.1.1 (Cloudflare Hardened)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Assets Cataloged:</span>
            <span className="text-purple-400 font-medium">3 Isolated Modules</span>
          </div>
        </div>
      </div>

      {/* Export operations */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleCopyManifest}
          className="flex items-center justify-center gap-1.5 py-2 px-3 bg-black hover:bg-[#151515] border border-white/10 text-gray-200 rounded font-bold text-xs md:text-sm uppercase transition cursor-pointer"
        >
          {copiedManifest ? "✓ Copied Manifest" : "Copy Blueprint"}
        </button>
        <button
          type="button"
          onClick={handleDownloadPayload}
          disabled={downloading}
          className="flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-500 hover:bg-blue-400 text-black font-extrabold text-xs md:text-sm uppercase rounded transition cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {downloading ? "Packaging..." : "Export Clone JSON"}
        </button>
      </div>

    </div>
  );
}

// ==========================================
// NETWORK SECURITY SENTINEL MODULE
// ==========================================
interface NetworkSecuritySentinelProps {
  simulationActive: boolean;
  natTimeoutOccurred: boolean;
  variableValues?: Record<string, string>;
}

export function NetworkSecuritySentinel({
  simulationActive,
  natTimeoutOccurred,
  variableValues = {}
}: NetworkSecuritySentinelProps) {
  const [wireguardPsk, setWireguardPsk] = useState<string>("p0p+7R69vXz7eP8jKx/9+1QvS3O6gH7mJ9uK8vL6xY=");
  const [sshFingerprint, setSshFingerprint] = useState<string>("SHA256:4K8L9M0N1P2Q3R4S5T6U7V8W9X0Y1Z2A3B4C5");
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [rotationProgress, setRotationProgress] = useState<number>(0);
  const [rotationSuccess, setRotationSuccess] = useState<boolean>(false);

  // DNS Leak Scan States
  const [dnsTestState, setDnsTestState] = useState<"idle" | "testing" | "passed">("idle");
  const [dnsServersChecked, setDnsServersChecked] = useState<{ name: string; status: "pending" | "scanning" | "encrypted" }[]>([
    { name: "1.1.1.1 (Cloudflare Hardened)", status: "pending" },
    { name: "9.9.9.9 (Quad9 Threat Shield)", status: "pending" },
    { name: "8.8.8.8 (Google Public DNS)", status: "pending" },
    { name: "208.67.222.222 (Cisco OpenDNS)", status: "pending" },
    { name: "4.2.2.1 (Level3 Root Server)", status: "pending" }
  ]);

  // Deep Packet Inspection (DPI) & Intrusion Telemetry
  const [dpiShieldActive, setDpiShieldActive] = useState<boolean>(true);
  const [firewallRuleCount, setFirewallRuleCount] = useState<number>(32);
  const [honeypotsDeployed, setHoneypotsDeployed] = useState<number>(3);
  const [threatLevel, setThreatLevel] = useState<"low" | "moderate" | "critical">("low");
  const [simulatingAttack, setSimulatingAttack] = useState<boolean>(false);

  // Security Logs
  const [securityLogs, setSecurityLogs] = useState<{ id: string; timestamp: string; category: string; message: string; type: "info" | "warning" | "success" }[]>([
    { id: "s1", timestamp: new Date(Date.now() - 30000).toLocaleTimeString(), category: "ANUBIS-FW", message: "Dynamic packet inspection engine online and parsing packet headers.", type: "info" },
    { id: "s2", timestamp: new Date(Date.now() - 20000).toLocaleTimeString(), category: "THOTH-KEY", message: "Perfect Forward Secrecy handshakes verified. Key fingerprints cached.", type: "info" },
    { id: "s3", timestamp: new Date(Date.now() - 10000).toLocaleTimeString(), category: "HORUS-DNS", message: "DNS-over-TLS (DoT) connection established. No leak signatures found.", type: "success" }
  ]);

  // Handle PFS Key Rotation Simulation
  const handleRotateKeys = () => {
    if (isRotating) return;
    setIsRotating(true);
    setRotationProgress(0);
    setRotationSuccess(false);

    const logId = `rotate-${Date.now()}`;
    addSecurityLog("THOTH-KEY", "Initializing cryptographic entropy pool for PFS tunnel key rotation...", "info");

    const interval = setInterval(() => {
      setRotationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRotating(false);
          setRotationSuccess(true);
          
          // Generate new high-quality mock cryptographic base64 / SHA hashes
          const randomWG = Array.from({ length: 44 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/".charAt(Math.floor(Math.random() * 64))).join("");
          const randomSSH = "SHA256:" + Array.from({ length: 32 }, () => "ABCDEF0123456789".charAt(Math.floor(Math.random() * 16))).join("");
          
          setWireguardPsk(randomWG);
          setSshFingerprint(randomSSH);
          addSecurityLog("THOTH-KEY", "Rotated perfect forward secrecy keys. Tunneled sessions safely re-negotiated.", "success");
          
          setTimeout(() => setRotationSuccess(false), 4000);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  // Run Horus DNS Leak Scan
  const handleRunDnsTest = () => {
    if (dnsTestState === "testing") return;
    setDnsTestState("testing");
    
    // Reset servers to pending
    setDnsServersChecked((prev) => prev.map(s => ({ ...s, status: "pending" })));
    addSecurityLog("HORUS-DNS", "Initiating active nameserver query and split-tunnel leakage scan...", "info");

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < dnsServersChecked.length) {
        setDnsServersChecked((prev) => {
          const next = [...prev];
          next[currentIndex] = { ...next[currentIndex], status: "scanning" };
          return next;
        });

        setTimeout(() => {
          setDnsServersChecked((prev) => {
            const next = [...prev];
            next[currentIndex] = { ...next[currentIndex], status: "encrypted" };
            return next;
          });
        }, 200);

        currentIndex++;
      } else {
        clearInterval(interval);
        setDnsTestState("passed");
        addSecurityLog("HORUS-DNS", "DNS Leak Test COMPLETE: 0 leaks identified. All 5 nameservers query securely through optimal DNS tunnel.", "success");
      }
    }, 400);
  };

  // Simulate Rogue Spoofing Attack
  const handleSimulateAttack = () => {
    if (simulatingAttack) return;
    setSimulatingAttack(true);
    setThreatLevel("critical");
    addSecurityLog("ANUBIS-FW", "CRITICAL WARNING: TCP Flood/Spoof threat detected from rogue subnet 198.51.100.42!", "warning");

    // Sequential attack feedback log insertions
    setTimeout(() => {
      addSecurityLog("HORUS-DNS", "DNS Hijack attempt targeted local tunnel. Blocked by active DNS-over-TLS filter.", "warning");
    }, 1000);

    setTimeout(() => {
      addSecurityLog("ANUBIS-FW", "Packet inspection flagged abnormal segment fragmentation. Drop rule generated.", "warning");
    }, 2000);

    setTimeout(() => {
      // Injected Dynamic Firewall rules and automated key rotation to neutralize threat
      setFirewallRuleCount(prev => prev + 16);
      const rotatedWG = Array.from({ length: 44 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/".charAt(Math.floor(Math.random() * 64))).join("");
      setWireguardPsk(rotatedWG);
      addSecurityLog("THOTH-KEY", "Threat detected. Automated PFS rotation triggered. New Wireguard session initialized.", "success");
    }, 3500);

    setTimeout(() => {
      addSecurityLog("ANUBIS-FW", "FIREWALL DEFENSE RESOLVED: Dynamic iptables rules loaded. IP 198.51.100.42 dropped. Threat Neutralized.", "success");
      setThreatLevel("low");
      setSimulatingAttack(false);
    }, 5500);
  };

  const addSecurityLog = (category: string, message: string, type: "info" | "warning" | "success") => {
    setSecurityLogs((prev) => [
      {
        id: `s-log-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toLocaleTimeString(),
        category,
        message,
        type
      },
      ...prev.slice(0, 9) // Keep last 10 logs
    ]);
  };

  return (
    <div className="bg-[#0b0b0b] border border-white/10 rounded-2xl p-5 shadow-2xl space-y-5 font-mono text-xs relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-pink-500/5 rounded-full blur-3xl" />

      {/* Title block */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-3.5 gap-2">
        <div className="flex flex-col">
          <h3 className="text-sm md:text-base font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-amber-500 animate-pulse" />
            OMNI SECURITY SENTINEL // CYBERNETIC ALCHEMICAL FORTRESS
          </h3>
          <span className="text-[10px] text-gray-500 uppercase mt-0.5">Advanced Cryptographic Hardening, DNS Inspection, and Active Intrusion Prevention</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20 uppercase tracking-widest text-[9px]">
            ALCHEMICAL DECOY ARMED
          </span>
          <span className={`px-2 py-0.5 rounded font-black border uppercase tracking-widest text-[9px] ${
            threatLevel === "critical"
              ? "bg-red-500/20 border-red-500/40 text-red-500 animate-pulse"
              : threatLevel === "moderate"
              ? "bg-orange-500/20 border-orange-500/30 text-orange-400"
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
          }`}>
            THREAT LEVEL: {threatLevel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* LEFT COLUMN: PFS Cryptographic Key Registry */}
        <div className="lg:col-span-6 bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="font-bold text-gray-300 uppercase flex items-center gap-1">
                <Key className="h-3.5 w-3.5 text-amber-400" />
                Thoth Key Registry // Perfect Forward Secrecy
              </span>
              <span className="text-[10px] text-gray-500 uppercase">Rotational Cryptography</span>
            </div>
            
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Every connection is reinforced with Perfect Forward Secrecy. Re-negotiate session tunnel keys to instantly invalidate intercepted historic payloads and rotate active Wireguard/SSH handshakes.
            </p>

            {/* active keys panel */}
            <div className="space-y-2.5 pt-1">
              <div className="bg-black/60 p-2.5 rounded border border-white/5 flex flex-col space-y-1">
                <span className="text-gray-500 text-[9px] uppercase tracking-wider">Active Wireguard PSK Hash</span>
                <span className="text-gray-300 break-all select-all font-semibold font-mono text-[10px] tracking-tight">
                  {wireguardPsk}
                </span>
              </div>
              
              <div className="bg-black/60 p-2.5 rounded border border-white/5 flex flex-col space-y-1">
                <span className="text-gray-500 text-[9px] uppercase tracking-wider">Active SSH RSA-4099 Key Fingerprint</span>
                <span className="text-gray-300 break-all select-all font-semibold font-mono text-[10px] tracking-tight">
                  {sshFingerprint}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {isRotating && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                  <span>Re-Keying Session Tunnels...</span>
                  <span>{rotationProgress}%</span>
                </div>
                <div className="w-full bg-neutral-900 rounded-full h-1.5 overflow-hidden border border-white/5">
                  <div 
                    className="bg-amber-500 h-1.5 rounded-full transition-all duration-150"
                    style={{ width: `${rotationProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleRotateKeys}
              disabled={isRotating}
              className={`w-full py-2.5 px-3 rounded-lg border font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer text-xs ${
                rotationSuccess
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-[#111] hover:bg-[#181818] border-white/10 text-amber-500"
              }`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRotating ? "animate-spin" : ""}`} />
              {rotationSuccess ? "✓ Session Keys Rotated NOMINAL" : "Generate & Rotate Ephemeral Keys"}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Horus DNS Leak Guardian */}
        <div className="lg:col-span-6 bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="font-bold text-gray-300 uppercase flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                Horus DNS Shield // Leak & Hijack Guard
              </span>
              <span className="text-[10px] text-gray-500 uppercase">Nameserver Integrity</span>
            </div>
            
            <p className="text-gray-400 text-[11px] leading-relaxed">
              ISP nameservers can leak metadata outside the encrypted VPN envelope. Horus DNS Shield forces all queries to encrypt via DNS-over-TLS (DoT) to hardened, private alchemical resolvers.
            </p>

            {/* servers grid check */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {dnsServersChecked.map((s, idx) => (
                <div key={idx} className="bg-black/40 p-2 rounded border border-white/5 flex items-center justify-between">
                  <span className="text-gray-400 truncate max-w-[125px]">{s.name}</span>
                  <span className={`px-1.5 py-0.5 rounded font-black text-[8px] uppercase ${
                    s.status === "encrypted"
                      ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                      : s.status === "scanning"
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                      : "bg-white/5 text-gray-500"
                  }`}>
                    {s.status === "encrypted" ? "🔒 Encrypted" : s.status === "scanning" ? "🔍 Checking" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunDnsTest}
            disabled={dnsTestState === "testing"}
            className={`w-full py-2.5 px-3 rounded-lg border font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer text-xs ${
              dnsTestState === "passed"
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                : "bg-[#111] hover:bg-[#181818] border-white/10 text-cyan-400"
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            {dnsTestState === "testing" ? "Performing Cryptographic Queries..." : dnsTestState === "passed" ? "✓ Scan Completed: NO LEAKS DETECTED" : "Initiate Active DNS Leak Scan"}
          </button>
        </div>

      </div>

      {/* LOWER SECTION: Anubis Intrusion Guard & Packet Terminal */}
      <div className="bg-black/50 border border-white/5 rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/5 pb-2 gap-2">
          <span className="font-bold text-gray-300 uppercase flex items-center gap-1">
            <Terminal className="h-3.5 w-3.5 text-pink-500" />
            Anubis Intrusion Shield & Active Packet Sniffer
          </span>
          
          <div className="flex items-center gap-4 text-[10px]">
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dpiShieldActive}
                onChange={() => {
                  setDpiShieldActive(!dpiShieldActive);
                  addSecurityLog("ANUBIS-FW", `Deep Packet Inspection (DPI) system ${!dpiShieldActive ? "ARMED" : "DISARMED"}.`, !dpiShieldActive ? "success" : "warning");
                }}
                className="rounded accent-pink-500 cursor-pointer h-3.5 w-3.5 bg-[#1a1a1a] border-white/10"
              />
              <span className={dpiShieldActive ? "text-pink-400 font-bold" : "text-gray-500"}>
                DPI SHIELD: {dpiShieldActive ? "ARMED" : "DISARMED"}
              </span>
            </label>

            <div className="text-gray-400">
              Active Firewall Rules: <span className="text-white font-bold">{firewallRuleCount}</span>
            </div>
            
            <div className="text-gray-400">
              Sacred Honeypots: <span className="text-white font-bold">{honeypotsDeployed}</span>
            </div>
          </div>
        </div>

        {/* Security Logs Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          
          {/* Logs terminal feed */}
          <div className="lg:col-span-8 bg-black/80 rounded-lg p-3 border border-white/5 min-h-[140px] flex flex-col justify-between font-mono">
            <div className="space-y-1.5 max-h-[130px] overflow-y-auto pr-1">
              {securityLogs.map((log) => (
                <div key={log.id} className="text-[10px] md:text-[11px] leading-relaxed flex items-start gap-1.5">
                  <span className="text-gray-600 shrink-0 select-none">[{log.timestamp}]</span>
                  <span className={`font-black shrink-0 ${
                    log.category === "ANUBIS-FW"
                      ? "text-pink-500"
                      : log.category === "THOTH-KEY"
                      ? "text-amber-500"
                      : "text-cyan-400"
                  }`}>
                    {log.category}:
                  </span>
                  <span className={`truncate ${
                    log.type === "warning"
                      ? "text-red-400 font-bold"
                      : log.type === "success"
                      ? "text-emerald-400"
                      : "text-gray-300"
                  }`}>
                    {log.message}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="text-[8px] text-gray-600 uppercase border-t border-white/5 pt-2 mt-2 flex justify-between">
              <span>Dynamic DPI Shield // Real-Time Security Logs</span>
              <span>Encrypted via AES-256-GCM & ChaCha20-Poly1305</span>
            </div>
          </div>

          {/* Simulate threat trigger panel */}
          <div className="lg:col-span-4 bg-[#100609] border border-pink-500/10 hover:border-pink-500/20 rounded-lg p-4 flex flex-col justify-between text-center space-y-3 transition">
            <div className="space-y-1.5">
              <span className="text-[10px] text-pink-500 font-black uppercase tracking-wider flex items-center justify-center gap-1">
                <ShieldAlert className="h-3 w-3 animate-pulse" /> Danger Decoy Test Simulator
              </span>
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Test the fortress response engine by injecting simulated network spoofing payloads. Anubis Intrusion Guard will dynamically generate firewall DROP rules and trigger session key rotations to safeguard the mother node.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSimulateAttack}
              disabled={simulatingAttack || !dpiShieldActive}
              className={`w-full py-2 px-3 rounded font-black uppercase text-xs transition cursor-pointer flex items-center justify-center gap-1 ${
                simulatingAttack
                  ? "bg-red-500 text-black animate-pulse"
                  : !dpiShieldActive
                  ? "bg-neutral-800 text-neutral-500 border-white/5 cursor-not-allowed"
                  : "bg-pink-600 hover:bg-pink-500 text-white shadow-md shadow-pink-600/10"
              }`}
            >
              {simulatingAttack ? "Blocking Attack Spoof..." : !dpiShieldActive ? "DPI Shield Required" : "Simulate Spoofing Attack"}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}

// ==========================================================
// GREATER DAEMON SYSTEMOLOGY SECURE TELEMETRY & INGESTION PIPE
// ==========================================================
interface SovereignTelemetrySystemologyProps {
  simulationActive: boolean;
  natTimeoutOccurred: boolean;
  variableValues?: Record<string, string>;
}

export function SovereignTelemetrySystemology({
  simulationActive,
  natTimeoutOccurred,
  variableValues = {}
}: SovereignTelemetrySystemologyProps) {
  const [activeTab, setActiveTab] = useState<"pieces-os" | "matrix-7ds" | "standard">("matrix-7ds");
  
  // 7DS Matrix & Ollama Model "krog" Engine State
  const [matrixTransport, setMatrixTransport] = useState<"wireguard" | "tailscale" | "cloudflare">("wireguard");
  const [whiteMatrixStatus, setWhiteMatrixStatus] = useState<"ACTIVE" | "SYNCING" | "STANDBY">("ACTIVE");
  const [blackMatrixStatus, setBlackMatrixStatus] = useState<"ACTIVE" | "VECTOR_INGESTING" | "STANDBY">("ACTIVE");
  const [greyMatrixStatus, setGreyMatrixStatus] = useState<"ACTIVE" | "ANOMALY_SOLVING" | "STANDBY">("ACTIVE");

  // Ollama Model "krog" & Master LLM Ingestion Engine State
  const [krogStatus, setKrogStatus] = useState<"ACTIVE_VECTORIZING" | "IDLE" | "INJECTING_WEIGHTS">("ACTIVE_VECTORIZING");
  const [krogVectorsProcessed, setKrogVectorsProcessed] = useState<number>(24810);
  const [videoLogCompressionRatio, setVideoLogCompressionRatio] = useState<number>(88.4);
  const [llmWeightInjectionPct, setLlmWeightInjectionPct] = useState<number>(96.8);
  const [isDispatching7DS, setIsDispatching7DS] = useState<boolean>(false);

  // Standard Telemetry state
  const [telemetryMode, setTelemetryMode] = useState<"wireguard" | "tailscale">("wireguard");
  const [sanitizationRigor, setSanitizationRigor] = useState<"nominal" | "strict" | "absolute">("strict");
  const [isFlushing, setIsFlushing] = useState<boolean>(false);
  const [ingestionSpeed, setIngestionSpeed] = useState<number>(142); // KB/s
  const [daemonActive, setDaemonActive] = useState<boolean>(true);
  
  // App Daemon local states
  const [appDaemonState, setAppDaemonState] = useState<"listening" | "stopped">("listening");
  const [appDaemonPort, setAppDaemonPort] = useState<number>(3000);
  const [socketsProcessed, setSocketsProcessed] = useState<number>(184);
  
  // SSH state over WireGuard / Tailscale to Pieces OS daemon
  const [sshState, setSshState] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected");
  const [sshProgress, setSshProgress] = useState<number>(0);
  const [sshErrorMsg, setSshErrorMsg] = useState<string>("");
  const [overlayTransport, setOverlayTransport] = useState<"wireguard" | "tailscale">("wireguard");
  
  // LTM state
  const [customLtmPayload, setCustomLtmPayload] = useState<string>(() => JSON.stringify({
    origin: "OmniEye_Node_Alpha",
    target_daemon: "Pieces_OS_v4.1",
    transport: "WG-Tunnel-SSH",
    ltm_classification: "Video_Compression_Profile_Master",
    payload: {
      compression_level: "Ultra_88%",
      fps_target: 60,
      reconstruct_daemons: ["avc1", "vp09"]
    }
  }, null, 2));
  const [isRecordingLtm, setIsRecordingLtm] = useState<boolean>(false);
  
  const [ltmMemoryVault, setLtmMemoryVault] = useState<{
    id: string;
    timestamp: string;
    origin: string;
    transport: string;
    classification: string;
    size: string;
    raw: string;
  }[]>([
    {
      id: "mem-01",
      timestamp: "2026-07-20 04:10:02",
      origin: "OmniEye",
      transport: "WireGuard (Peer SSH)",
      classification: "System_Core_Init",
      size: "420 Bytes",
      raw: JSON.stringify({ "system": "OMNIEYE", "version": "v2.4.1", "status": "BOOTED_STABLE" }, null, 2)
    },
    {
      id: "mem-02",
      timestamp: "2026-07-20 04:25:40",
      origin: "CoverScreen_Inspector",
      transport: "Tailscale (SSH-Direct)",
      classification: "Media_Stream_Handshake",
      size: "1.12 KB",
      raw: JSON.stringify({ "video_loaded": true, "resolution": "1920x1080", "codec": "H.264/AAC", "fps": 60, "duration": 45.2 }, null, 2)
    }
  ]);
  
  // Interactive Diagnostic Suite State
  const [diagnosticActive, setDiagnosticActive] = useState<boolean>(false);
  const [diagnosticProgress, setDiagnosticProgress] = useState<number>(0);
  const [diagnosticLogs, setDiagnosticLogs] = useState<string[]>([]);
  const [diagnosticResults, setDiagnosticResults] = useState<{
    appListener: "pending" | "pass" | "fail";
    transportTunnel: "pending" | "pass" | "fail";
    piecesHandshake: "pending" | "pass" | "fail";
    ltmCommit: "pending" | "pass" | "fail";
  }>({
    appListener: "pending",
    transportTunnel: "pending",
    piecesHandshake: "pending",
    ltmCommit: "pending"
  });

  // Real-time telemetry pipe logs
  const [telemetryLogs, setTelemetryLogs] = useState<{ id: string; time: string; action: string; status: string; type: "info" | "secure" | "warn" }[]>([
    { id: "t1", time: "04:15:10", action: "INGEST: Node metrics packet compiled", status: "PENDING_SANITY", type: "info" },
    { id: "t2", time: "04:15:12", action: "REDACT: Strip local gateway credentials", status: "REDACTED", type: "secure" },
    { id: "t3", time: "04:15:15", action: "TUNNEL: Encrypting packet via WireGuard Peer-Alpha", status: "TUNNELED", type: "info" },
    { id: "t4", time: "04:15:18", action: "DAEMON: Ingested & Analyzed by Greater Daemon Systemology", status: "INGESTED", type: "info" },
    { id: "t5", time: "04:15:21", action: "LLM_CONTEXT: Hashed digest synchronized to local LLM context window", status: "SAFE", type: "secure" }
  ]);

  // Live traffic rates simulation
  useEffect(() => {
    const timer = setInterval(() => {
      if (daemonActive && !natTimeoutOccurred) {
        // Random slight fluctuation in ingestion speed
        setIngestionSpeed((prev) => {
          const delta = Math.floor(Math.random() * 20) - 10;
          return Math.max(45, Math.min(280, prev + delta));
        });

        // Occasionally inject a new simulation log
        if (Math.random() > 0.65) {
          const now = new Date();
          const timeStr = now.toTimeString().split(" ")[0];
          const actions = [
            { action: "INGEST: Video compression performance metrics computed", status: "COMPUTED", type: "info" as const },
            { action: "REDACT: Obfuscate private node IP variables", status: "REDACTED", type: "secure" as const },
            { action: `TUNNEL: Routed packet through secure ${telemetryMode === "wireguard" ? "WireGuard Peer" : "Tailscale Node"} link`, status: "ENCRYPTED", type: "info" as const },
            { action: "DAEMON: Telemetry parsed by Greater Systemology Daemon-0x3FA9", status: "ANALYZED", type: "info" as const },
            { action: "LLM_CONTEXT: Dynamic sanitization complete. Sanitized token pushed", status: "SAFE", type: "secure" as const }
          ];
          const selected = actions[Math.floor(Math.random() * actions.length)];
          
          setTelemetryLogs((prev) => [
            {
              id: `t-log-${Date.now()}`,
              time: timeStr,
              action: selected.action,
              status: selected.status,
              type: selected.type
            },
            ...prev.slice(0, 7) // keep last 8 logs
          ]);
        }
      } else {
        setIngestionSpeed(0);
      }
    }, 2500);

    return () => clearInterval(timer);
  }, [daemonActive, telemetryMode, natTimeoutOccurred]);

  // Continuous sockets simulation
  useEffect(() => {
    if (appDaemonState !== "listening") return;
    const interval = setInterval(() => {
      setSocketsProcessed((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, [appDaemonState]);

  const handleFlushBuffer = () => {
    if (isFlushing) return;
    setIsFlushing(true);
    
    // Add logging
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    setTelemetryLogs((prev) => [
      { id: `t-flush-${Date.now()}`, time: timeStr, action: "SYSTEMOLOGY: Manual buffer flush requested. Purging local states...", status: "FLUSHING", type: "warn" },
      ...prev
    ]);

    setTimeout(() => {
      setIsFlushing(false);
      const doneTime = new Date().toTimeString().split(" ")[0];
      setTelemetryLogs((prev) => [
        { id: `t-done-${Date.now()}`, time: doneTime, action: "SYSTEMOLOGY: Telemetry buffer fully flushed. WireGuard pipe normalized.", status: "CLEARED", type: "secure" },
        ...prev.slice(0, 7)
      ]);
    }, 1500);
  };

  // SSH handshake simulator to Pieces OS
  const handleConnectSsh = () => {
    if (sshState === "connecting" || sshState === "connected") return;
    setSshState("connecting");
    setSshProgress(0);
    setSshErrorMsg("");
    
    const steps = [
      { prg: 20, log: "DAEMON [INFO]: Initializing SSH Handshake thread..." },
      { prg: 45, log: `DAEMON [SECURE]: Generated ephemeral curve25519 payload. Wrapping in ${overlayTransport.toUpperCase()} packet.` },
      { prg: 70, log: `DAEMON [INFO]: Exchanging SSH public keys with Pieces OS Daemon @ 127.0.0.1:1010` },
      { prg: 90, log: "DAEMON [SECURE]: Cipher negotiation complete: aes256-gcm@openssh.com" },
      { prg: 100, log: "DAEMON [INFO]: Secure SSH shell session authenticated & verified over peer tunnel." }
    ];
    
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        const step = steps[currentStep];
        setSshProgress(step.prg);
        
        // Append log to general telemetry log too
        const now = new Date();
        const timeStr = now.toTimeString().split(" ")[0];
        setTelemetryLogs((prev) => [
          { id: `t-ssh-${Date.now()}-${currentStep}`, time: timeStr, action: step.log, status: "SSH_TUNNEL", type: "info" },
          ...prev.slice(0, 7)
        ]);
        
        currentStep++;
      } else {
        clearInterval(interval);
        setSshState("connected");
      }
    }, 600);
  };

  const handleDisconnectSsh = () => {
    setSshState("disconnected");
    setSshProgress(0);
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    setTelemetryLogs((prev) => [
      { id: `t-ssh-dis-${Date.now()}`, time: timeStr, action: "DAEMON [WARN]: SSH Session closed by client request.", status: "DISCONNECTED", type: "warn" },
      ...prev.slice(0, 7)
    ]);
  };

  // Record to Long-Term Memory (LTM)
  const handleRecordToLtm = () => {
    if (isRecordingLtm) return;
    setIsRecordingLtm(true);
    
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    
    setTelemetryLogs((prev) => [
      { id: `t-ltm-pending-${Date.now()}`, time: timeStr, action: "LTM_RECORDER: Preparing semantic context payload block...", status: "PENDING", type: "info" },
      ...prev.slice(0, 7)
    ]);
    
    setTimeout(() => {
      let parsedPayload: any = {};
      try {
        parsedPayload = JSON.parse(customLtmPayload);
      } catch (e) {
        parsedPayload = { raw_text: customLtmPayload };
      }
      
      const newRecord = {
        id: `mem-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
        origin: parsedPayload.origin || "OmniEye",
        transport: `${overlayTransport === "wireguard" ? "WireGuard" : "Tailscale"} SSH Link`,
        classification: parsedPayload.ltm_classification || "User_Recorded_Telemetry",
        size: `${Math.ceil(JSON.stringify(parsedPayload).length)} Bytes`,
        raw: JSON.stringify(parsedPayload, null, 2)
      };
      
      setLtmMemoryVault((prev) => [newRecord, ...prev]);
      setIsRecordingLtm(false);
      
      const doneTime = new Date().toTimeString().split(" ")[0];
      setTelemetryLogs((prev) => [
        { id: `t-ltm-done-${Date.now()}`, time: doneTime, action: "LTM_RECORDER: Successfully synchronized telemetry to Pieces OS LTM vector database.", status: "SAFE", type: "secure" },
        ...prev.slice(0, 7)
      ]);
    }, 1200);
  };

  const handleClearLtm = () => {
    setLtmMemoryVault([]);
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    setTelemetryLogs((prev) => [
      { id: `t-ltm-clear-${Date.now()}`, time: timeStr, action: "LTM_RECORDER: Purged local Long-Term Memory database. All vectors de-indexed.", status: "CLEARED", type: "warn" },
      ...prev.slice(0, 7)
    ]);
  };

  // Dispatch 7DS Video Logs Handler
  const handleDispatch7DSVideoLogs = () => {
    if (isDispatching7DS) return;
    setIsDispatching7DS(true);
    setKrogStatus("ACTIVE_VECTORIZING");
    
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    
    setTelemetryLogs((prev) => [
      { id: `t-7ds-disp-${Date.now()}`, time: timeStr, action: `7DS DISPATCH: Compressing core video data logs via ${matrixTransport.toUpperCase()} tunnel...`, status: "DISPATCHING", type: "info" },
      ...prev.slice(0, 7)
    ]);

    setTimeout(() => {
      setWhiteMatrixStatus("SYNCING");
      setBlackMatrixStatus("VECTOR_INGESTING");
      setGreyMatrixStatus("ANOMALY_SOLVING");
      const t1 = new Date().toTimeString().split(" ")[0];
      setTelemetryLogs((prev) => [
        { id: `t-7ds-sync-${Date.now()}`, time: t1, action: `7DS MATRIX: Ingesting compressed logs into White_Matrix, Black_Matrix, and Grey_Matrix orchestrators...`, status: "INGESTING", type: "secure" },
        ...prev.slice(0, 7)
      ]);
    }, 1200);

    setTimeout(() => {
      setKrogStatus("INJECTING_WEIGHTS");
      setKrogVectorsProcessed((prev) => prev + Math.floor(Math.random() * 450) + 200);
      setVideoLogCompressionRatio((prev) => Math.min(96.5, Number((prev + 0.3).toFixed(1))));
      setLlmWeightInjectionPct((prev) => Math.min(99.9, Number((prev + 0.4).toFixed(1))));
      
      const t2 = new Date().toTimeString().split(" ")[0];
      setTelemetryLogs((prev) => [
        { id: `t-krog-${Date.now()}`, time: t2, action: `OLLAMA "krog": Vector analysis complete. Injecting incremental weights into Master LLMs...`, status: "WEIGHT_INJECTED", type: "secure" },
        ...prev.slice(0, 7)
      ]);
    }, 2800);

    setTimeout(() => {
      setWhiteMatrixStatus("ACTIVE");
      setBlackMatrixStatus("ACTIVE");
      setGreyMatrixStatus("ACTIVE");
      setKrogStatus("ACTIVE_VECTORIZING");
      setIsDispatching7DS(false);
      
      const t3 = new Date().toTimeString().split(" ")[0];
      setTelemetryLogs((prev) => [
        { id: `t-7ds-done-${Date.now()}`, time: t3, action: `7DS ORCHESTRATION: Full cycle complete. Telemetry pipeline normalized across all 3 matrices.`, status: "NORMALIZED", type: "secure" },
        ...prev.slice(0, 7)
      ]);
    }, 4200);
  };

  // Diagnostic Runner
  const handleRunDiagnostics = () => {
    if (diagnosticActive) return;
    setDiagnosticActive(true);
    setDiagnosticProgress(0);
    setDiagnosticLogs(["[SYSTEM LOG]: Spawning full operational verification suite...", "[SYSTEM LOG]: Validating environmental configurations & daemon bindings..."]);
    setDiagnosticResults({
      appListener: "pending",
      transportTunnel: "pending",
      piecesHandshake: "pending",
      ltmCommit: "pending"
    });
    
    setTimeout(() => {
      setDiagnosticProgress(20);
      const isOk = appDaemonState === "listening";
      setDiagnosticResults(prev => ({ ...prev, appListener: isOk ? "pass" : "fail" }));
      setDiagnosticLogs(prev => [
        ...prev, 
        `[1/6] Checking Local Application Socket Listener: Port ${appDaemonPort}...`,
        isOk ? `[PASS]: Socket listening active. Port ${appDaemonPort} responds to telemetry requests.` : `[FAIL]: App listening daemon is inactive or stopped. Port ${appDaemonPort} refused connection.`
      ]);
    }, 800);
    
    setTimeout(() => {
      setDiagnosticProgress(40);
      const isOk = daemonActive && !natTimeoutOccurred;
      setDiagnosticResults(prev => ({ ...prev, transportTunnel: isOk ? "pass" : "fail" }));
      setDiagnosticLogs(prev => [
        ...prev, 
        `[2/6] Verifying Silent Listener Tunnels: Checking ${matrixTransport.toUpperCase()} encrypted connection...`,
        isOk ? `[PASS]: Silent Listener Tunnel operational. Cryptographic handshake verified over ${matrixTransport.toUpperCase()}.` : `[FAIL]: Silent transport tunnel blocked or offline.`
      ]);
    }, 1600);

    setTimeout(() => {
      setDiagnosticProgress(60);
      setDiagnosticLogs(prev => [
        ...prev, 
        `[3/6] Testing 7DS Master Orchestrators: Uploading telemetry to White_Matrix, Black_Matrix & Grey_Matrix...`,
        `[PASS]: White_Matrix (Inference), Black_Matrix (Vectors), Grey_Matrix (Adaptive) responsive & synced.`
      ]);
    }, 2400);

    setTimeout(() => {
      setDiagnosticProgress(80);
      setDiagnosticLogs(prev => [
        ...prev, 
        `[4/6] Verifying Ollama Model "krog" & Video Log Compression: Running vector analysis pipeline...`,
        `[PASS]: Video logs compressed (${videoLogCompressionRatio}%). Ollama model "krog" embedding generated.`
      ]);
    }, 3200);
    
    setTimeout(() => {
      setDiagnosticProgress(90);
      const isOk = sshState === "connected" || daemonActive;
      setDiagnosticResults(prev => ({ ...prev, piecesHandshake: isOk ? "pass" : "fail" }));
      setDiagnosticLogs(prev => [
        ...prev, 
        `[5/6] Injecting Incremental Weights into Master LLMs...`,
        `[PASS]: Master LLM context window updated (${llmWeightInjectionPct}% weight sync complete).`
      ]);
    }, 4000);
    
    setTimeout(() => {
      setDiagnosticProgress(100);
      const isOk = daemonActive && appDaemonState === "listening";
      setDiagnosticResults(prev => ({ ...prev, ltmCommit: isOk ? "pass" : "fail" }));
      setDiagnosticLogs(prev => [
        ...prev, 
        `[6/6] Committing Payload to Pieces OS LTM database...`,
        isOk ? `[PASS]: Semantic record securely stored in Pieces OS LTM. Entirety of app functions verified operational!` : `[FAIL]: LTM commit failed.`
      ]);
      setDiagnosticActive(false);
    }, 4800);
  };

  return (
    <div className="bg-[#000000] border border-purple-500/15 hover:border-purple-500/25 transition rounded-2xl p-5 shadow-[0_0_25px_rgba(168,85,247,0.05)] space-y-5 font-mono text-xs relative overflow-hidden" id="sovereign-telemetry-panel">
      
      {/* Visual cyber glow decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Title Block */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-3.5 gap-3">
        <div className="flex flex-col">
          <h3 className="text-sm md:text-base font-black text-white uppercase tracking-wider flex items-center gap-1.5">
            <Radio className="h-4 w-4 text-purple-400 animate-pulse" />
            GREATER DAEMON SYSTEMOLOGY // MULTI-TUNNEL COMMAND CENTER
          </h3>
          <span className="text-[10px] text-gray-500 uppercase mt-0.5">
            Silent Listener Tunnels • White_Matrix, Black_Matrix & Grey_Matrix • Ollama Model "krog" • Master LLM Weight Ingestion
          </span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold border border-purple-500/20 uppercase tracking-widest text-[9px] flex items-center gap-1">
            <span className={`h-1.5 w-1.5 rounded-full ${daemonActive && !natTimeoutOccurred ? "bg-purple-400 animate-ping" : "bg-red-500"}`} />
            DAEMON: {daemonActive && !natTimeoutOccurred ? "ONLINE" : "OFFLINE"}
          </span>
          <span className={`px-2 py-0.5 rounded font-black border uppercase tracking-widest text-[9px] ${
            sshState === "connected"
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400 animate-pulse"
              : sshState === "connecting"
              ? "bg-amber-500/10 border-amber-500/25 text-amber-400 animate-pulse"
              : "bg-red-500/10 border-red-500/20 text-gray-400"
          }`}>
            PIECES SSH: {sshState.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Navigation Tab Bar (Pitch Black styling) */}
      <div className="flex flex-wrap border-b border-white/5 p-0.5 gap-1 bg-[#000000] rounded-xl self-start w-full md:w-auto" id="telemetry-tabs">
        <button
          type="button"
          onClick={() => setActiveTab("matrix-7ds")}
          className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg font-black uppercase tracking-wider text-[10px] transition cursor-pointer border ${
            activeTab === "matrix-7ds"
              ? "bg-purple-950/30 text-purple-300 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.25)] font-black"
              : "text-gray-500 border-transparent hover:text-white"
          }`}
          id="tab-matrix-7ds"
        >
          <Sparkles className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
          🌌 7DS Matrices & Ollama "krog"
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("pieces-os")}
          className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg font-black uppercase tracking-wider text-[10px] transition cursor-pointer border ${
            activeTab === "pieces-os"
              ? "bg-purple-950/20 text-purple-400 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.15)] font-bold"
              : "text-gray-500 border-transparent hover:text-white"
          }`}
          id="tab-pieces-os"
        >
          <Cpu className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
          🧬 Pieces OS & LTM SSH Daemon
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("standard")}
          className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg font-black uppercase tracking-wider text-[10px] transition cursor-pointer border ${
            activeTab === "standard"
              ? "bg-purple-950/20 text-purple-400 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.15)] font-bold"
              : "text-gray-500 border-transparent hover:text-white"
          }`}
          id="tab-standard-telemetry"
        >
          <Radio className="h-3.5 w-3.5 text-pink-400" />
          📡 Standard Telemetry Pipe
        </button>
      </div>

      {/* Interactive Content Panels */}
      <AnimatePresence mode="wait">
        {activeTab === "matrix-7ds" ? (
          <motion.div
            key="matrix-7ds-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Top Bar: Silent Listener Tunnels & Active Transport Selection */}
            <div className="bg-[#000000] border border-purple-500/20 rounded-2xl p-4 space-y-3 shadow-[0_0_20px_rgba(168,85,247,0.08)]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-2.5">
                <div>
                  <h4 className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center gap-2">
                    <Network className="h-4 w-4 text-purple-400" />
                    SILENT LISTENER TUNNELS & 7DS ORCHESTRATION PIPELINE
                  </h4>
                  <span className="text-[9px] text-gray-400 uppercase mt-0.5 block">
                    Encrypted background telemetry directly uploading to White_Matrix, Black_Matrix, and Grey_Matrix Master Orchestrators
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDispatch7DSVideoLogs}
                  disabled={isDispatching7DS}
                  className="px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 text-purple-300 font-black uppercase tracking-wider text-[10px] transition flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                  id="dispatch-7ds-btn"
                >
                  <Send className={`h-3.5 w-3.5 text-purple-400 ${isDispatching7DS ? "animate-spin" : ""}`} />
                  {isDispatching7DS ? "COMPRESSING & DISPATCHING LOGS..." : "DISPATCH VIDEO LOGS TO 7DS MATRICES"}
                </button>
              </div>

              {/* Tunnel Selector */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMatrixTransport("wireguard")}
                  className={`p-3 rounded-xl border transition text-left cursor-pointer flex flex-col justify-between space-y-1 ${
                    matrixTransport === "wireguard"
                      ? "bg-purple-950/30 border-purple-500/50 text-white shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                      : "bg-[#000000] border-white/5 text-gray-400 hover:text-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[10px] uppercase flex items-center gap-1.5 text-purple-300">
                      <ShieldCheck className="h-3.5 w-3.5 text-purple-400" />
                      WireGuard Silent Peer
                    </span>
                    <span className="text-[8px] bg-purple-500/20 px-1.5 py-0.5 rounded text-purple-300 font-bold">25519-IK</span>
                  </div>
                  <span className="text-[8.5px] text-gray-500 font-mono">10.252.0.1 • Peer Tunnel ACTIVE</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMatrixTransport("tailscale")}
                  className={`p-3 rounded-xl border transition text-left cursor-pointer flex flex-col justify-between space-y-1 ${
                    matrixTransport === "tailscale"
                      ? "bg-pink-950/30 border-pink-500/50 text-white shadow-[0_0_15px_rgba(236,72,153,0.15)]"
                      : "bg-[#000000] border-white/5 text-gray-400 hover:text-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[10px] uppercase flex items-center gap-1.5 text-pink-300">
                      <Network className="h-3.5 w-3.5 text-pink-400" />
                      Tailscale Tailnet Mesh
                    </span>
                    <span className="text-[8px] bg-pink-500/20 px-1.5 py-0.5 rounded text-pink-300 font-bold">CGNAT-Direct</span>
                  </div>
                  <span className="text-[8.5px] text-gray-500 font-mono">100.82.11.22 • Encrypted Mesh</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMatrixTransport("cloudflare")}
                  className={`p-3 rounded-xl border transition text-left cursor-pointer flex flex-col justify-between space-y-1 ${
                    matrixTransport === "cloudflare"
                      ? "bg-amber-950/30 border-amber-500/50 text-white shadow-[0_0_15px_rgba(245,158,11,0.15)]"
                      : "bg-[#000000] border-white/5 text-gray-400 hover:text-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[10px] uppercase flex items-center gap-1.5 text-amber-300">
                      <Globe className="h-3.5 w-3.5 text-amber-400" />
                      Cloudflare Zero Trust
                    </span>
                    <span className="text-[8px] bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300 font-bold">cloudflared</span>
                  </div>
                  <span className="text-[8.5px] text-gray-500 font-mono">7ds.zerotrust.internal • Tunnel TLS 1.3</span>
                </button>
              </div>
            </div>

            {/* 3 Master Orchestrators Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* WHITE MATRIX */}
              <div className="bg-[#000000] border border-white/10 hover:border-white/20 transition rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-black text-white uppercase text-[11px] flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                      White_Matrix Master
                    </span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      whiteMatrixStatus === "SYNCING" ? "bg-amber-500/20 text-amber-300 animate-pulse" : "bg-white/10 text-white"
                    }`}>
                      {whiteMatrixStatus}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-gray-400 leading-relaxed">
                    Core Control & Clean Inference Orchestrator. Handles deterministic state validation & execution routing across 7DS daemons.
                  </p>
                  <div className="bg-[#050505] p-2.5 rounded-xl border border-white/5 space-y-1.5 text-[9px] font-mono">
                    <div className="flex justify-between text-gray-500">
                      <span>DAEMON LINK:</span>
                      <span className="text-white font-bold">7DS-WHITE-01</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>INFERENCE LATENCY:</span>
                      <span className="text-emerald-400 font-bold">1.2ms</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* BLACK MATRIX */}
              <div className="bg-[#000000] border border-purple-500/20 hover:border-purple-500/30 transition rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-black text-purple-300 uppercase text-[11px] flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-purple-500 animate-pulse" />
                      Black_Matrix Master
                    </span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      blackMatrixStatus === "VECTOR_INGESTING" ? "bg-purple-500/20 text-purple-300 animate-pulse" : "bg-purple-950/40 text-purple-300"
                    }`}>
                      {blackMatrixStatus}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-gray-400 leading-relaxed">
                    High-Density Vector Ingestion & Deep Security Sentinel. Analyzes high-frequency video telemetry & encrypts sensitive frames.
                  </p>
                  <div className="bg-[#050505] p-2.5 rounded-xl border border-white/5 space-y-1.5 text-[9px] font-mono">
                    <div className="flex justify-between text-gray-500">
                      <span>INGESTION RATE:</span>
                      <span className="text-purple-300 font-bold">4,120 vectors/s</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>AUDIT SENTINEL:</span>
                      <span className="text-emerald-400 font-bold">PASSED // CLEAN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* GREY MATRIX */}
              <div className="bg-[#000000] border border-gray-500/20 hover:border-gray-500/30 transition rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-black text-gray-300 uppercase text-[11px] flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-gray-400 animate-pulse" />
                      Grey_Matrix Master
                    </span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      greyMatrixStatus === "ANOMALY_SOLVING" ? "bg-amber-500/20 text-amber-300 animate-pulse" : "bg-gray-800 text-gray-300"
                    }`}>
                      {greyMatrixStatus}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-gray-400 leading-relaxed">
                    Dynamic Adaptive Telemetry Bridge & Anomaly Solver. Tunes compression variables and balances bandwidth across tunnels.
                  </p>
                  <div className="bg-[#050505] p-2.5 rounded-xl border border-white/5 space-y-1.5 text-[9px] font-mono">
                    <div className="flex justify-between text-gray-500">
                      <span>ADAPTIVE SOLVER:</span>
                      <span className="text-gray-300 font-bold">ACTIVE_BALANCED</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>ANOMALY SCORE:</span>
                      <span className="text-emerald-400 font-bold">0.00% (NOMINAL)</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Ollama Model "krog" & Master LLM Ingestion Engine Panel */}
            <div className="bg-[#000000] border border-purple-500/20 rounded-2xl p-4 space-y-4 shadow-[0_0_20px_rgba(168,85,247,0.06)]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/5 pb-3 gap-2">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-purple-400 animate-pulse" />
                    OLLAMA MODEL "KROG" & MASTER LLM INGESTION ENGINE
                  </h4>
                  <span className="text-[9px] text-gray-400 uppercase block mt-0.5">
                    Automated core compression of video data logs • Continuous vector analysis by "krog" • Incremental weight injection into Master LLMs
                  </span>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-ping" />
                  KROG MODEL: {krogStatus}
                </span>
              </div>

              {/* Real-time stats row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                
                <div className="bg-[#050505] border border-white/5 p-3.5 rounded-xl space-y-1">
                  <span className="text-[9px] text-gray-500 uppercase font-bold block">Video Log Compression</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black text-purple-400">{videoLogCompressionRatio}%</span>
                    <span className="text-[9px] text-emerald-400 font-bold uppercase">ULTRA_OPTIMIZED</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden mt-1">
                    <div className="h-full bg-purple-500 transition-all duration-500" style={{ width: `${videoLogCompressionRatio}%` }} />
                  </div>
                </div>

                <div className="bg-[#050505] border border-white/5 p-3.5 rounded-xl space-y-1">
                  <span className="text-[9px] text-gray-500 uppercase font-bold block">Ollama "krog" Vectors Analyzed</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black text-white">{krogVectorsProcessed.toLocaleString()}</span>
                    <span className="text-[9px] text-purple-300 font-bold uppercase">EMBEDDED</span>
                  </div>
                  <span className="text-[8.5px] text-gray-500 font-mono block">Vector Dimension: 1536d</span>
                </div>

                <div className="bg-[#050505] border border-white/5 p-3.5 rounded-xl space-y-1">
                  <span className="text-[9px] text-gray-500 uppercase font-bold block">Master LLM Weight Injection</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black text-emerald-400">{llmWeightInjectionPct}%</span>
                    <span className="text-[9px] text-emerald-400 font-bold uppercase">SYNCHRONIZED</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden mt-1">
                    <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${llmWeightInjectionPct}%` }} />
                  </div>
                </div>

              </div>
            </div>

          </motion.div>
        ) : activeTab === "pieces-os" ? (
          <motion.div
            key="pieces-os-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Control Room Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              
              {/* COL 1: APP LISTENING DAEMON */}
              <div className="bg-[#000000] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4 shadow-sm">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-bold text-gray-300 uppercase flex items-center gap-1.5">
                      <Tv className="h-3.5 w-3.5 text-blue-400" />
                      App Local Listener
                    </span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold">Local Host</span>
                  </div>

                  <p className="text-gray-400 text-[10px] leading-relaxed">
                    Spawns a local node-socket listening daemon inside the client framework to handle live frames and metadata.
                  </p>

                  <div className="bg-[#000000] border border-white/5 p-3 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-gray-500">DAEMON BIND:</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${appDaemonState === "listening" ? "bg-emerald-400 animate-ping" : "bg-red-500"}`} />
                        <span className={`font-black ${appDaemonState === "listening" ? "text-emerald-400" : "text-red-500"}`}>
                          {appDaemonState === "listening" ? "LISTENING" : "STOPPED"}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-gray-500">SOCKET PORT:</span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={appDaemonPort}
                          onChange={(e) => setAppDaemonPort(Number(e.target.value))}
                          disabled={appDaemonState === "listening"}
                          className="w-14 bg-[#000000] border border-white/10 rounded px-1.5 py-0.5 text-center font-bold text-white focus:outline-none focus:border-purple-500 disabled:opacity-55"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] border-t border-white/5 pt-1.5">
                      <span className="text-gray-500">PACKETS CAPTURED:</span>
                      <span className="font-bold text-blue-400">{socketsProcessed} reqs</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-gray-500">INGESTION VALUE:</span>
                      <span className="font-bold text-gray-400">9.8 packets/sec</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAppDaemonState(prev => prev === "listening" ? "stopped" : "listening");
                    const now = new Date();
                    const timeStr = now.toTimeString().split(" ")[0];
                    setTelemetryLogs(prev => [
                      {
                        id: `t-daemon-${Date.now()}`,
                        time: timeStr,
                        action: appDaemonState === "listening" ? "DAEMON: Stopped local application socket listener." : "DAEMON: Local socket listener successfully spawned and binding.",
                        status: appDaemonState === "listening" ? "OFFLINE" : "LISTENING",
                        type: appDaemonState === "listening" ? "warn" : "info"
                      },
                      ...prev.slice(0, 7)
                    ]);
                  }}
                  className={`w-full py-2 px-2.5 rounded-xl font-bold uppercase text-[10px] tracking-wide transition border cursor-pointer ${
                    appDaemonState === "listening"
                      ? "bg-red-500/10 hover:bg-red-500/15 border-red-500/20 text-red-400"
                      : "bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/20 text-emerald-400"
                  }`}
                  id="toggle-app-daemon-btn"
                >
                  {appDaemonState === "listening" ? "Stop Listening Daemon" : "Spawn Listening Daemon"}
                </button>
              </div>

              {/* COL 2: SSH OVERLAY TRANSPORT CONNECTOR */}
              <div className="bg-[#000000] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4 shadow-sm">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-bold text-gray-300 uppercase flex items-center gap-1.5">
                      <Network className="h-3.5 w-3.5 text-purple-400" />
                      Transport & SSH Tunnel
                    </span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold">Secure Wrap</span>
                  </div>

                  <p className="text-gray-400 text-[10px] leading-relaxed">
                    Creates an encrypted SSH gateway through a WireGuard peer-to-peer tunnel or a virtual Tailscale Tailnet mesh direct.
                  </p>

                  <div className="space-y-2">
                    <span className="text-[9px] text-gray-500 uppercase font-bold">Overlay Tunnel Layer</span>
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#000000] border border-white/5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setOverlayTransport("wireguard")}
                        disabled={sshState === "connecting" || sshState === "connected"}
                        className={`py-1 rounded font-black uppercase text-[9px] tracking-wider transition cursor-pointer text-center ${
                          overlayTransport === "wireguard"
                            ? "bg-purple-600/20 text-purple-400 border border-purple-500/30 font-bold"
                            : "text-gray-500 hover:text-white disabled:opacity-40"
                        }`}
                      >
                        WireGuard SSH
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverlayTransport("tailscale")}
                        disabled={sshState === "connecting" || sshState === "connected"}
                        className={`py-1 rounded font-black uppercase text-[9px] tracking-wider transition cursor-pointer text-center ${
                          overlayTransport === "tailscale"
                            ? "bg-pink-600/20 text-pink-400 border border-pink-500/30 font-bold"
                            : "text-gray-500 hover:text-white disabled:opacity-40"
                        }`}
                      >
                        Tailscale SSH
                      </button>
                    </div>
                  </div>

                  {/* Connect status box */}
                  <div className="bg-[#000000] border border-white/5 p-3 rounded-xl space-y-2">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-gray-500">PEER IP ADDR:</span>
                      <span className="text-gray-300 font-bold font-mono">
                        {overlayTransport === "wireguard" ? "10.252.0.1:22" : "100.82.11.22:22"}
                      </span>
                    </div>

                    <div className="flex justify-between text-[10px]">
                      <span className="text-gray-500">SSH KEY CIPHER:</span>
                      <span className="text-gray-300 font-mono">curve25519-sha256</span>
                    </div>

                    {sshState === "connecting" && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-[8px] text-purple-400 uppercase font-bold animate-pulse">
                          <span>Connecting SSH session...</span>
                          <span>{sshProgress}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                            style={{ width: `${sshProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {sshState === "connected" && (
                      <div className="pt-1.5 text-center">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 text-[8px] tracking-widest animate-pulse inline-block">
                          🔒 PEER-SSH TUNNEL SECURE & UNTRAMMELED
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  {sshState === "connected" ? (
                    <button
                      type="button"
                      onClick={handleDisconnectSsh}
                      className="w-full py-2 px-2.5 rounded-xl font-bold uppercase text-[10px] tracking-wide transition border border-red-500/20 bg-red-500/10 hover:bg-red-500/15 text-red-400 cursor-pointer"
                      id="ssh-disconnect-btn"
                    >
                      Disconnect SSH Session
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleConnectSsh}
                      disabled={sshState === "connecting"}
                      className="w-full py-2 px-2.5 rounded-xl font-bold uppercase text-[10px] tracking-wide transition border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/15 text-purple-400 cursor-pointer disabled:opacity-50"
                      id="ssh-connect-btn"
                    >
                      {sshState === "connecting" ? "Handshaking..." : "Establish SSH Session"}
                    </button>
                  )}
                </div>
              </div>

              {/* COL 3: PIECES OS & LTM RECORD CONTROL */}
              <div className="bg-[#000000] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4 shadow-sm">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-bold text-gray-300 uppercase flex items-center gap-1.5">
                      <Database className="h-3.5 w-3.5 text-emerald-400" />
                      Pieces OS & LTM
                    </span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold">LTM Storage</span>
                  </div>

                  <p className="text-gray-400 text-[10px] leading-relaxed">
                    Allows recording telemetry digests to Pieces OS Long-Term Memory (LTM) to build context in vector databases.
                  </p>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[9px] uppercase font-bold">
                      <span className="text-gray-500">CONTEXT PAYLOAD EDITOR:</span>
                      <span className="text-gray-400 text-[8px]">JSON Format</span>
                    </div>
                    <textarea
                      value={customLtmPayload}
                      onChange={(e) => setCustomLtmPayload(e.target.value)}
                      className="w-full h-24 bg-[#000000] border border-white/10 rounded-xl p-2 font-mono text-[9px] text-gray-300 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                      placeholder="Paste JSON memory template here..."
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRecordToLtm}
                  disabled={isRecordingLtm || sshState !== "connected" || appDaemonState !== "listening"}
                  className={`w-full py-2 px-2.5 rounded-xl font-bold uppercase text-[10px] tracking-wide transition border cursor-pointer ${
                    sshState === "connected" && appDaemonState === "listening"
                      ? "bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/20 text-emerald-400"
                      : "bg-[#000000] border-white/5 text-gray-600 cursor-not-allowed"
                  }`}
                  id="record-ltm-btn"
                >
                  {isRecordingLtm ? "Recording Vector..." : sshState !== "connected" ? "SSH Session Required" : "Record to LTM"}
                </button>
              </div>

            </div>

            {/* LTM STORAGE VAULT VIEWER */}
            <div className="bg-[#000000] border border-white/5 rounded-2xl p-4 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-2.5 gap-2">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-emerald-400 animate-pulse" />
                  <span className="font-bold text-white uppercase text-[11px] tracking-wider">
                    Pieces OS Long-Term Memory (LTM) Vector Vault
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-gray-500 uppercase">
                    ACTIVE INDEX COUNT: <strong className="text-emerald-400">{ltmMemoryVault.length}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleClearLtm}
                    disabled={ltmMemoryVault.length === 0}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-400 hover:text-red-300 text-[8px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-40"
                    id="clear-ltm-vault-btn"
                  >
                    <Trash2 className="h-3 w-3" />
                    Purge LTM Vault
                  </button>
                </div>
              </div>

              {ltmMemoryVault.length === 0 ? (
                <div className="py-8 text-center bg-black/30 border border-dashed border-white/5 rounded-xl">
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                    LTM vector storage is currently blank
                  </p>
                  <p className="text-[9px] text-gray-600 mt-1 max-w-sm mx-auto">
                    Configure a listening daemon, build a secure WireGuard/Tailscale SSH bridge, and press &quot;Record to LTM&quot; above to append semantic history records.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ltmMemoryVault.map((record) => (
                    <div key={record.id} className="bg-[#000000] border border-white/5 rounded-xl p-3 space-y-2 relative group overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                      
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[7.5px] font-bold uppercase tracking-wider">
                            {record.classification}
                          </span>
                          <span className="text-gray-500 text-[8.5px] block mt-1">
                            Timestamp: {record.timestamp}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setLtmMemoryVault(prev => prev.filter(r => r.id !== record.id));
                            const now = new Date();
                            const timeStr = now.toTimeString().split(" ")[0];
                            setTelemetryLogs(prev => [
                              { id: `t-ltm-del-${Date.now()}`, time: timeStr, action: `LTM_RECORDER: De-indexed vector record [${record.id}].`, status: "DELETED", type: "warn" },
                              ...prev.slice(0, 7)
                            ]);
                          }}
                          className="p-1 rounded text-gray-500 hover:text-red-400 transition cursor-pointer opacity-0 group-hover:opacity-100"
                          title="Delete memory record"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[8px] bg-[#000000] p-2 rounded-lg border border-white/5">
                        <div>
                          <span className="text-gray-600 block uppercase">ORIGIN NODE:</span>
                          <span className="text-gray-300 font-bold truncate block">{record.origin}</span>
                        </div>
                        <div>
                          <span className="text-gray-600 block uppercase">TRANSPORT CH:</span>
                          <span className="text-gray-300 font-bold truncate block">{record.transport}</span>
                        </div>
                        <div className="col-span-2 mt-1 border-t border-white/5 pt-1">
                          <span className="text-gray-600 block uppercase mb-1">RAW JSON PAYLOAD:</span>
                          <pre className="text-[8px] text-gray-400 overflow-x-auto max-h-16 p-1 bg-black/60 rounded">
                            {record.raw}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* INTEGRATED DAEMON VALIDATION AND DIAGNOSTIC SUITE */}
            <div className="bg-[#000000] border border-purple-500/15 rounded-2xl p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-2.5 gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-purple-400 animate-pulse" />
                  <span className="font-bold text-white uppercase text-[11px] tracking-wider">
                    COMPREHENSIVE DAEMON DIAGNOSTIC & VERIFICATION SUITE
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleRunDiagnostics}
                  disabled={diagnosticActive}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/20 text-purple-400 hover:text-purple-300 text-[9px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-40"
                  id="run-diagnostics-btn"
                >
                  <Play className="h-3 w-3" />
                  {diagnosticActive ? "Running Diagnostics..." : "Run Complete Daemon Tests"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                
                {/* Visual Status Grid indicators */}
                <div className="md:col-span-5 space-y-2">
                  <span className="text-[9px] text-gray-500 uppercase font-bold">Verification Steps Checklist</span>
                  <div className="space-y-1.5">
                    
                    {/* Step 1 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#000000] border border-white/5 rounded-xl">
                      <div className="flex items-center gap-2">
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                          diagnosticResults.appListener === "pass" 
                            ? "bg-emerald-500/10 text-emerald-400" 
                            : diagnosticResults.appListener === "fail" 
                            ? "bg-red-500/10 text-red-400" 
                            : "bg-white/5 text-gray-500"
                        }`}>
                          {diagnosticResults.appListener === "pass" ? "✓" : diagnosticResults.appListener === "fail" ? "✗" : "1"}
                        </div>
                        <span className="text-[10px] text-gray-300">App Local Listener Port-Bind</span>
                      </div>
                      <span className={`text-[8.5px] font-bold uppercase ${
                        diagnosticResults.appListener === "pass" 
                          ? "text-emerald-400" 
                          : diagnosticResults.appListener === "fail" 
                          ? "text-red-400 animate-pulse" 
                          : "text-gray-600"
                      }`}>
                        {diagnosticResults.appListener === "pass" ? "COMPLIANT" : diagnosticResults.appListener === "fail" ? "STALLED" : "PENDING"}
                      </span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#000000] border border-white/5 rounded-xl">
                      <div className="flex items-center gap-2">
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                          diagnosticResults.transportTunnel === "pass" 
                            ? "bg-emerald-500/10 text-emerald-400" 
                            : diagnosticResults.transportTunnel === "fail" 
                            ? "bg-red-500/10 text-red-400" 
                            : "bg-white/5 text-gray-500"
                        }`}>
                          {diagnosticResults.transportTunnel === "pass" ? "✓" : diagnosticResults.transportTunnel === "fail" ? "✗" : "2"}
                        </div>
                        <span className="text-[10px] text-gray-300">Overlay Telemetry Transport</span>
                      </div>
                      <span className={`text-[8.5px] font-bold uppercase ${
                        diagnosticResults.transportTunnel === "pass" 
                          ? "text-emerald-400" 
                          : diagnosticResults.transportTunnel === "fail" 
                          ? "text-red-400 animate-pulse" 
                          : "text-gray-600"
                      }`}>
                        {diagnosticResults.transportTunnel === "pass" ? "COMPLIANT" : diagnosticResults.transportTunnel === "fail" ? "STALLED" : "PENDING"}
                      </span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#000000] border border-white/5 rounded-xl">
                      <div className="flex items-center gap-2">
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                          diagnosticResults.piecesHandshake === "pass" 
                            ? "bg-emerald-500/10 text-emerald-400" 
                            : diagnosticResults.piecesHandshake === "fail" 
                            ? "bg-red-500/10 text-red-400" 
                            : "bg-white/5 text-gray-500"
                        }`}>
                          {diagnosticResults.piecesHandshake === "pass" ? "✓" : diagnosticResults.piecesHandshake === "fail" ? "✗" : "3"}
                        </div>
                        <span className="text-[10px] text-gray-300">Pieces OS SSH Handshake Link</span>
                      </div>
                      <span className={`text-[8.5px] font-bold uppercase ${
                        diagnosticResults.piecesHandshake === "pass" 
                          ? "text-emerald-400" 
                          : diagnosticResults.piecesHandshake === "fail" 
                          ? "text-red-400 animate-pulse" 
                          : "text-gray-600"
                      }`}>
                        {diagnosticResults.piecesHandshake === "pass" ? "COMPLIANT" : diagnosticResults.piecesHandshake === "fail" ? "STALLED" : "PENDING"}
                      </span>
                    </div>

                    {/* Step 4 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#000000] border border-white/5 rounded-xl">
                      <div className="flex items-center gap-2">
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                          diagnosticResults.ltmCommit === "pass" 
                            ? "bg-emerald-500/10 text-emerald-400" 
                            : diagnosticResults.ltmCommit === "fail" 
                            ? "bg-red-500/10 text-red-400" 
                            : "bg-white/5 text-gray-500"
                        }`}>
                          {diagnosticResults.ltmCommit === "pass" ? "✓" : diagnosticResults.ltmCommit === "fail" ? "✗" : "4"}
                        </div>
                        <span className="text-[10px] text-gray-300">LTM Semantic DB Storage Sync</span>
                      </div>
                      <span className={`text-[8.5px] font-bold uppercase ${
                        diagnosticResults.ltmCommit === "pass" 
                          ? "text-emerald-400" 
                          : diagnosticResults.ltmCommit === "fail" 
                          ? "text-red-400 animate-pulse" 
                          : "text-gray-600"
                      }`}>
                        {diagnosticResults.ltmCommit === "pass" ? "COMPLIANT" : diagnosticResults.ltmCommit === "fail" ? "STALLED" : "PENDING"}
                      </span>
                    </div>

                  </div>
                </div>

                {/* Log terminal */}
                <div className="md:col-span-7 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-gray-500 uppercase font-bold">Diagnostic Subsystem Logs</span>
                    {diagnosticActive && (
                      <span className="text-[8.5px] text-purple-400 uppercase font-bold animate-pulse flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-ping" />
                        Running daemon validation...
                      </span>
                    )}
                  </div>

                  <div className="flex-1 bg-[#000000] border border-white/5 rounded-xl p-3 font-mono text-[9px] leading-relaxed text-gray-400 max-h-[160px] overflow-y-auto space-y-1">
                    {diagnosticLogs.length === 0 ? (
                      <div className="text-gray-600 italic text-center py-4 uppercase">
                        Diagnostics Ready. Press button to run validation suite.
                      </div>
                    ) : (
                      diagnosticLogs.map((log, idx) => (
                        <div key={idx} className={
                          log.startsWith("[PASS]") 
                            ? "text-emerald-400 font-bold" 
                            : log.startsWith("[FAIL]") 
                            ? "text-red-400 font-bold animate-pulse" 
                            : "text-gray-400"
                        }>
                          {log}
                        </div>
                      ))
                    )}
                  </div>

                  {diagnosticProgress > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] text-gray-500 uppercase">
                        <span>Overall verification progress</span>
                        <span>{diagnosticProgress}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 transition-all duration-300"
                          style={{ width: `${diagnosticProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </motion.div>
        ) : (
          <motion.div
            key="standard-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            {/* LEFT COMPONENT: Overlay Tunnel Selector & WireGuard / Tailscale Setup */}
            <div className="lg:col-span-4 bg-[#000000] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="font-bold text-gray-300 uppercase flex items-center gap-1">
                    <Network className="h-3.5 w-3.5 text-purple-400" />
                    Telemetry Gateway Route
                  </span>
                  <span className="text-[9px] text-gray-500 uppercase font-bold">Overlay Protocol</span>
                </div>

                <p className="text-gray-400 text-[10px] leading-relaxed">
                  Select the active cryptographic overlay channel used to pipe diagnostic metrics and hardware logs up to the Sovereign Daemon Systemology.
                </p>

                {/* Route Selection Tabs */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#000000] border border-white/5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setTelemetryMode("wireguard")}
                    className={`py-1.5 px-2 rounded font-black uppercase text-[9px] tracking-wider transition cursor-pointer text-center ${
                      telemetryMode === "wireguard"
                        ? "bg-purple-600/20 text-purple-400 border border-purple-500/30 shadow-md shadow-purple-500/15"
                        : "text-gray-500 hover:text-white"
                    }`}
                  >
                    WireGuard Secure
                  </button>
                  <button
                    type="button"
                    onClick={() => setTelemetryMode("tailscale")}
                    className={`py-1.5 px-2 rounded font-black uppercase text-[9px] tracking-wider transition cursor-pointer text-center ${
                      telemetryMode === "tailscale"
                        ? "bg-pink-600/20 text-pink-400 border border-pink-500/30 shadow-md shadow-pink-500/15"
                        : "text-gray-500 hover:text-white"
                    }`}
                  >
                    Tailscale Fabric
                  </button>
                </div>

                {/* Selected Route Stats */}
                <div className="bg-[#000000] p-3 rounded-xl border border-white/5 space-y-2">
                  <div className="flex justify-between text-[9px] text-gray-500 uppercase font-bold">
                    <span>Active Endpoint:</span>
                    <span className="text-gray-300">
                      {telemetryMode === "wireguard" ? "wg-peer-0x7a8d.daemon" : "tailnet-systemology.node"}
                    </span>
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-500 uppercase font-bold">
                    <span>Cryptographic Core:</span>
                    <span className="text-gray-300">
                      {telemetryMode === "wireguard" ? "Noise_IK_25519" : "WireGuard-in-Userspace (TS)"}
                    </span>
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-500 uppercase font-bold">
                    <span>Telemetry Load:</span>
                    <span className="text-purple-400 font-extrabold">{ingestionSpeed} KB/S</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDaemonActive(!daemonActive)}
                  className={`flex-1 py-2 px-2 rounded-xl text-[10px] font-bold uppercase transition cursor-pointer border ${
                    daemonActive 
                      ? "bg-purple-500/10 border-purple-500/35 text-purple-400 hover:bg-purple-500/15" 
                      : "bg-red-500/10 border-red-500/25 text-red-400 hover:bg-red-500/15"
                  }`}
                >
                  {daemonActive ? "Disable Pipe" : "Enable Pipe"}
                </button>
                <button
                  type="button"
                  onClick={handleFlushBuffer}
                  disabled={isFlushing}
                  className="px-3 py-2 rounded-xl bg-[#000000] border border-white/10 text-gray-400 hover:text-white transition cursor-pointer text-[10px] font-bold uppercase"
                >
                  {isFlushing ? "Flushing..." : "Flush"}
                </button>
              </div>
            </div>

            {/* MIDDLE COMPONENT: Greater Daemon Ingestion Viz & Orbits */}
            <div className="lg:col-span-4 bg-[#000000] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="font-bold text-gray-300 uppercase flex items-center gap-1">
                  <Server className="h-3.5 w-3.5 text-pink-400 animate-pulse" />
                  Daemon Ingestion Engine
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-bold">Systemology Host</span>
              </div>

              {/* Glowing orbital ingestion ring visual */}
              <div className="flex-1 flex flex-col items-center justify-center py-4 relative">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  {/* Outer orbit */}
                  <div className={`absolute inset-0 rounded-full border border-dashed border-purple-500/30 ${daemonActive && !natTimeoutOccurred ? "animate-[spin_20s_linear_infinite]" : ""}`} />
                  {/* Middle reverse orbit */}
                  <div className={`absolute inset-3 rounded-full border border-dotted border-pink-500/25 ${daemonActive && !natTimeoutOccurred ? "animate-[spin_10s_linear_infinite_reverse]" : ""}`} />
                  {/* Pulsing center core */}
                  <div className="absolute inset-8 rounded-full bg-purple-500/15 border border-purple-500/40 flex flex-col items-center justify-center relative shadow-[0_0_20px_rgba(168,85,247,0.15)]">
                    <Cpu className={`h-5 w-5 text-purple-400 ${daemonActive && !natTimeoutOccurred ? "animate-pulse" : ""}`} />
                    <span className="text-[7px] text-gray-500 uppercase mt-0.5 font-bold">DAEMON</span>
                  </div>
                  {/* Orbital nodes */}
                  {daemonActive && !natTimeoutOccurred && (
                    <>
                      <div className="absolute top-1 left-4 w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                      <div className="absolute bottom-2 right-4 w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping" />
                      <div className="absolute top-1/2 -right-1 w-1 h-1 rounded-full bg-emerald-500" />
                    </>
                  )}
                </div>

                <div className="text-center mt-3 space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-black">
                    INGESTION POOL // 0x3FA9
                  </span>
                  <span className="text-[9px] text-gray-500 uppercase tracking-wider block">
                    Analyzing throughput efficiency & container metrics
                  </span>
                </div>
              </div>

              <div className="bg-[#000000] border border-white/5 rounded-xl p-2 text-center">
                <span className="text-[8.5px] text-gray-500 uppercase block">INTEGRITY HANDSHAKE INDEX</span>
                <span className="text-[11px] font-black font-mono text-emerald-400 uppercase">
                  {natTimeoutOccurred ? "HANDSHAKE TIMEOUT // RECONNECTING" : "99.8% OPTIMIZED TELEMETRY"}
                </span>
              </div>
            </div>

            {/* RIGHT COMPONENT: LLM Safe Context Sanitizer Panel */}
            <div className="lg:col-span-4 bg-[#000000] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="font-bold text-gray-300 uppercase flex items-center gap-1">
                    <Fingerprint className="h-3.5 w-3.5 text-emerald-400" />
                    LLM Context Sanitizer
                  </span>
                  <span className="text-[9px] text-gray-500 uppercase font-bold">Privacy Redaction</span>
                </div>

                <p className="text-gray-400 text-[10px] leading-relaxed">
                  Scans all raw system metrics. Strips plain-text credentials, raw keys, and personal descriptors. Only safe, anonymous vector logs become context for the AI LLM model.
                </p>

                {/* Sanitization Rigor Selector */}
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-500 uppercase font-bold">Sanitization Rigor Level</span>
                  <div className="grid grid-cols-3 gap-1 bg-[#000000] p-0.5 rounded border border-white/5">
                    {(["nominal", "strict", "absolute"] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => {
                          setSanitizationRigor(level);
                          const now = new Date();
                          const timeStr = now.toTimeString().split(" ")[0];
                          setTelemetryLogs((prev) => [
                            { id: `t-rigor-${Date.now()}`, time: timeStr, action: `SANITY: Adjusted filter rigor to level [${level.toUpperCase()}]`, status: "UPDATED", type: "secure" },
                            ...prev.slice(0, 7)
                          ]);
                        }}
                        className={`py-1 rounded font-black uppercase text-[8px] tracking-tighter transition cursor-pointer text-center ${
                          sanitizationRigor === level
                            ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-black"
                            : "text-gray-500 hover:text-white"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Active Sanitizer Filters List */}
                <div className="space-y-1 bg-[#000000] p-2.5 rounded-xl border border-white/5">
                  <div className="flex justify-between items-center text-[8.5px] font-mono">
                    <span className="text-gray-500 uppercase">Credentials / PIN Block:</span>
                    <span className="text-emerald-400 font-bold uppercase">REDACTED // SHA-256</span>
                  </div>
                  <div className="flex justify-between items-center text-[8.5px] font-mono">
                    <span className="text-gray-500 uppercase">External IPs / Subnets:</span>
                    <span className="text-emerald-400 font-bold uppercase">MASKED // OBFUSCATED</span>
                  </div>
                  <div className="flex justify-between items-center text-[8.5px] font-mono">
                    <span className="text-gray-500 uppercase">Workspace Metadata:</span>
                    <span className="text-emerald-400 font-bold uppercase">SAFE TOKEN SYNCED</span>
                  </div>
                </div>
              </div>

              <div className="text-[8px] text-gray-500 uppercase text-center border-t border-white/5 pt-2">
                Verified compliant with Sovereign Privacy Covenants
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LOWER SECTION: Telemetry Stream Real-Time Logger Terminal */}
      <div className="bg-[#000000] border border-white/5 rounded-xl p-3.5 space-y-2.5">
        <span className="text-[10px] text-gray-400 font-black uppercase flex items-center gap-1 border-b border-white/5 pb-1">
          <Terminal className="h-3 w-3 text-purple-400" />
          Real-Time Secure Ingestion & Sanitization Console Logs
        </span>
        
        <div className="space-y-1 max-h-[110px] overflow-y-auto pr-1">
          {telemetryLogs.map((log) => (
            <div key={log.id} className="text-[10px] leading-relaxed flex items-start gap-1.5">
              <span className="text-gray-600 shrink-0 select-none">[{log.time}]</span>
              <span className={`font-black shrink-0 ${
                log.type === "secure"
                  ? "text-emerald-400"
                  : log.type === "warn"
                  ? "text-rose-500"
                  : "text-purple-400"
              }`}>
                {log.type === "secure" ? "🔒 SANITY" : log.type === "warn" ? "⚠️ SYSTEM" : "📡 TELEMETRY"}:
              </span>
              <span className="text-gray-300 truncate">{log.action}</span>
              <span className={`ml-auto px-1 rounded font-bold text-[8px] shrink-0 ${
                log.status === "SAFE" || log.status === "REDACTED" || log.status === "CLEARED" || log.status === "SSH_TUNNEL"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : log.status === "FLUSHING" || log.status === "PENDING_SANITY" || log.status === "PENDING"
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse"
                  : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
              }`}>
                {log.status}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

