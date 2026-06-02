 # smart-cors ⚡

### *CORS that explains itself.*

<p align="center">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" width="100%" height="100%">
  <defs>
    <!-- Import Modern Inter and JetBrains Mono fonts -->
    <style type="text/css"><![CDATA[
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
      
      text {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .mono {
        font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
      }

      /* ───────────────────────────────────────────────────────────────────────
         1. Core Keyframe Timings (14s Timeline Loop)
         - 0.0s - 6.0s: Allowed Request (Scenario A)
         - 6.0s - 12.0s: Blocked Request (Scenario B)
         - 12.0s - 14.0s: Brief reset/rest
         ─────────────────────────────────────────────────────────────────────── */

      /* Scenario A: Allowed Request Packet sliding from Client (x: 90) to Gateway (x: 245) */
      @keyframes allowed-p1 {
        0%, 3.5% { opacity: 0; transform: translate(0px, 0px); }
        5% { opacity: 1; }
        13.5% { opacity: 1; transform: translate(155px, 0px); }
        14.2% { opacity: 0; transform: translate(155px, 0px); }
        100% { opacity: 0; transform: translate(0px, 0px); }
      }

      /* Scenario A: Success Packet from Gateway (x: 280) to Server (x: 410) */
      @keyframes allowed-p2 {
        0%, 14.2% { opacity: 0; transform: translate(0px, 0px); }
        16.5% { opacity: 1; }
        24% { opacity: 1; transform: translate(130px, 0px); }
        25% { opacity: 0; transform: translate(130px, 0px); }
        100% { opacity: 0; }
      }

      /* Scenario A: Status Badge (200 OK / CORS PASSED) */
      @keyframes badge-a {
        0%, 15% { opacity: 0; transform: translateY(5px); }
        18%, 28% { opacity: 1; transform: translateY(0); }
        31%, 100% { opacity: 0; transform: translateY(-5px); }
      }

      /* Scenario A: Floating Headers Injection Visual */
      @keyframes headers-float {
        0%, 15% { opacity: 0; transform: translateY(10px); }
        18%, 28% { opacity: 1; transform: translateY(0); }
        31%, 100% { opacity: 0; transform: translateY(-10px); }
      }

      /* Scenario B: Blocked Request Packet sliding from Client to Gateway */
      @keyframes blocked-p1 {
        0%, 46.4% { opacity: 0; transform: translate(0px, 0px); }
        48% { opacity: 1; }
        56.4% { opacity: 1; transform: translate(155px, 0px); }
        57.5% { opacity: 0; transform: translate(155px, 0px); }
        100% { opacity: 0; transform: translate(0px, 0px); }
      }

      /* Scenario B: Gateway Red Block Warning Badge */
      @keyframes badge-b {
        0%, 57.1% { opacity: 0; transform: translateY(5px); }
        60%, 72% { opacity: 1; transform: translateY(0); }
        75%, 100% { opacity: 0; transform: translateY(-5px); }
      }

      /* Scenario B: Gateway Red Barrier Arc Flash */
      @keyframes barrier-flash {
        0%, 57.1% { opacity: 0; transform: scaleX(0.2); }
        58%, 73% { opacity: 1; transform: scaleX(1); }
        75%, 100% { opacity: 0; }
      }

      /* ───────────────────────────────────────────────────────────────────────
         2. Gateway Shield Overlay State Changers (Glow / Color Transitions)
         ─────────────────────────────────────────────────────────────────────── */
      @keyframes shield-allow {
        0%, 14.2% { opacity: 0; }
        15%, 28% { opacity: 1; }
        28.1%, 100% { opacity: 0; }
      }

      @keyframes shield-block {
        0%, 57.1% { opacity: 0; }
        57.2%, 75% { opacity: 1; }
        75.1%, 100% { opacity: 0; }
      }

      @keyframes glow-green {
        0%, 14.2% { opacity: 0; transform: scale(1); }
        17% { opacity: 0.7; stroke: #10b981; }
        28% { opacity: 0; transform: scale(1.6); }
        30%, 100% { opacity: 0; }
      }

      @keyframes glow-red {
        0%, 57.1% { opacity: 0; transform: scale(1); }
        60% { opacity: 0.7; stroke: #ef4444; }
        74% { opacity: 0; transform: scale(1.6); }
        76%, 100% { opacity: 0; }
      }

      /* ───────────────────────────────────────────────────────────────────────
         3. Live CLI Terminal Dashboard States (Opacity Toggle)
         - State 1 (Idle): 0.0s - 2.2s (0% - 15.7%), 12.5s - 14.0s (89.3% - 100%)
         - State 2 (Allowed): 2.2s - 8.2s (15.8% - 58.5%)
         - State 3 (Blocked): 8.2s - 12.5s (58.6% - 89.2%)
         ─────────────────────────────────────────────────────────────────────── */
      @keyframes t-state-1 {
        0%, 15.7% { opacity: 1; visibility: visible; }
        15.8%, 89.2% { opacity: 0; visibility: hidden; }
        89.3%, 100% { opacity: 1; visibility: visible; }
      }

      @keyframes t-state-2 {
        0%, 15.7% { opacity: 0; visibility: hidden; }
        15.8%, 58.5% { opacity: 1; visibility: visible; }
        58.6%, 100% { opacity: 0; visibility: hidden; }
      }

      @keyframes t-state-3 {
        0%, 58.5% { opacity: 0; visibility: hidden; }
        58.6%, 89.2% { opacity: 1; visibility: visible; }
        89.3%, 100% { opacity: 0; visibility: hidden; }
      }

      /* System Pulsing & Floating Animations */
      @keyframes system-pulse {
        0%, 100% { filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.4)); opacity: 1; }
        50% { filter: drop-shadow(0 0 12px rgba(16, 185, 129, 0.8)); opacity: 0.8; }
      }

      @keyframes logo-shimmer {
        0%, 100% { filter: drop-shadow(0 0 2px rgba(59, 130, 246, 0.3)); }
        50% { filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.7)); }
      }

      /* ───────────────────────────────────────────────────────────────────────
         4. Element Classes
         ─────────────────────────────────────────────────────────────────────── */
      .allowed-pkt-1 { animation: allowed-p1 14s infinite ease-in-out; }
      .allowed-pkt-2 { animation: allowed-p2 14s infinite ease-in-out; }
      .blocked-pkt-1 { animation: blocked-p1 14s infinite ease-in-out; }

      .api-badge-allow { animation: badge-a 14s infinite ease-out; }
      .floating-headers { animation: headers-float 14s infinite ease-out; }
      .api-badge-block { animation: badge-b 14s infinite ease-out; }
      .blocked-barrier { animation: barrier-flash 14s infinite ease-out; transform-origin: 300px 230px; }

      .shield-allow-state { animation: shield-allow 14s infinite; }
      .shield-block-state { animation: shield-block 14s infinite; }
      .glow-allow-ring { animation: glow-green 14s infinite ease-out; transform-origin: 275px 230px; }
      .glow-block-ring { animation: glow-red 14s infinite ease-out; transform-origin: 275px 230px; }

      .term-state-1 { animation: t-state-1 14s infinite; }
      .term-state-2 { animation: t-state-2 14s infinite; }
      .term-state-3 { animation: t-state-3 14s infinite; }

      .system-live-pulse { animation: system-pulse 2s infinite; }
      .shield-logo-pulse { animation: logo-shimmer 3s infinite ease-in-out; }

      .code-key { fill: #ef4444; font-weight: bold; }
      .code-str { fill: #06b6d4; }
      .code-com { fill: #6b7280; font-style: italic; }
      .code-bracket { fill: #ffffff; }
    ]]></style>

    <!-- UI Gradients -->
    <radialGradient id="bg-grad" cx="50%" cy="10%" r="90%">
      <stop offset="0%" stop-color="#111827" />
      <stop offset="60%" stop-color="#070a13" />
      <stop offset="100%" stop-color="#030408" />
    </radialGradient>

    <!-- Node & Shield Gradients -->
    <linearGradient id="shield-blue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="shield-green" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <linearGradient id="shield-red" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ef4444" />
      <stop offset="100%" stop-color="#991b1b" />
    </linearGradient>

    <!-- Grid Pattern Overlay -->
    <pattern id="card-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff" stroke-width="1" stroke-opacity="0.03" />
    </pattern>

    <!-- Glassmorphic Drop Shadow Filters -->
    <filter id="glow-shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#3b82f6" flood-opacity="0.5"/>
    </filter>
    <filter id="glow-green-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- 1. Background -->
  <rect width="1000" height="520" rx="16" fill="url(#bg-grad)" stroke="#1e293b" stroke-width="1.5" />
  <rect width="1000" height="520" rx="16" fill="url(#card-grid)" />

  <!-- 2. Header Area -->
  <g transform="translate(40, 25)">
    <!-- Pulse Shield Logo -->
    <g class="shield-logo-pulse" transform="translate(0, 4)">
      <path d="M 0 0 C 10 3 20 6 30 0 L 30 18 C 30 28 15 36 15 36 C 15 36 0 28 0 18 Z" fill="none" stroke="#3b82f6" stroke-width="2.5" />
      <path d="M 6 5 C 12 7 18 7 24 5 L 24 16 C 24 24 15 30 15 30 C 15 30 6 24 6 16 Z" fill="url(#shield-blue)" />
      <!-- Small Lock Core -->
      <rect x="11" y="14" width="8" height="6" rx="1" fill="#ffffff" />
      <path d="M 12 14 L 12 11 C 12 9.5 18 9.5 18 11 L 18 14" fill="none" stroke="#ffffff" stroke-width="1" />
    </g>
    <!-- Package Details -->
    <text x="45" y="20" font-size="22" font-weight="700" fill="#ffffff" letter-spacing="-0.5">smart-cors <tspan font-weight="400" fill="#64748b" font-size="16">⚡ core telemetry</tspan></text>
    <text x="45" y="38" font-size="12" font-weight="400" fill="#94a3b8">Intelligent, self-debugging CORS middleware with real-time terminal dashboard diagnostics</text>
    
    <!-- Active Status Pulse -->
    <g transform="translate(890, 14)">
      <circle class="system-live-pulse" cx="0" cy="0" r="5" fill="#10b981" />
      <text x="12" y="4" font-size="10" font-weight="700" fill="#10b981" letter-spacing="1">LIVE TELEMETRY</text>
    </g>
  </g>

  <!-- 3. Left Panel: CORS Security Engine (Gateway Layout) -->
  <g transform="translate(40, 95)">
    <!-- Panel Glassmorphic Base -->
    <rect width="440" height="385" rx="12" fill="#0d1425" fill-opacity="0.8" stroke="#1f293d" stroke-width="1.5" />
    <rect width="440" height="385" rx="12" fill="url(#card-grid)" />
    
    <!-- Panel Header -->
    <rect width="440" height="40" rx="12" fill="#151f32" />
    <rect x="0" y="38" width="440" height="2" fill="#1e293b" />
    <text x="16" y="24" font-size="12" font-weight="700" fill="#e2e8f0" letter-spacing="0.5">CORS SECURITY GATEWAY</text>
    <!-- Status Badge -->
    <g transform="translate(345, 10)">
      <rect width="78" height="20" rx="10" fill="#064e3b" />
      <circle cx="10" cy="10" r="3.5" fill="#10b981" />
      <text x="20" y="13.5" font-size="9" font-weight="700" fill="#34d399">ENFORCING</text>
    </g>

    <!-- Network Pipeline Lines -->
    <!-- Client to Gateway -->
    <path d="M 110 230 L 250 230" stroke="#1f293d" stroke-width="4" stroke-linecap="round" />
    <path d="M 110 230 L 250 230" stroke="#3b82f6" stroke-width="2" stroke-dasharray="5 5" stroke-opacity="0.3" />
    <!-- Gateway to Server -->
    <path d="M 300 230 L 390 230" stroke="#1f293d" stroke-width="4" stroke-linecap="round" />
    <path d="M 300 230 L 390 230" stroke="#10b981" stroke-width="2" stroke-dasharray="5 5" stroke-opacity="0.3" />

    <!-- A. Network Node: Client Computer -->
    <g transform="translate(45, 190)">
      <rect x="10" y="10" width="44" height="28" rx="3" fill="#1e293b" stroke="#475569" stroke-width="2" />
      <rect x="14" y="14" width="36" height="20" rx="1" fill="#030712" />
      <!-- Browser Top Bar Mock -->
      <rect x="14" y="14" width="36" height="3" fill="#1f2937" />
      <circle cx="17" cy="15.5" r="0.7" fill="#ef4444" />
      <circle cx="19" cy="15.5" r="0.7" fill="#fbbf24" />
      <circle cx="21" cy="15.5" r="0.7" fill="#10b981" />
      <!-- Laptop Stand -->
      <path d="M 26 38 L 38 38 L 42 45 L 22 45 Z" fill="#475569" />
      <rect x="16" y="45" width="32" height="2" fill="#334155" />
      <text x="32" y="60" font-size="10" font-weight="600" fill="#94a3b8" text-anchor="middle">CLIENT</text>
    </g>

    <!-- B. Network Node: Gateway Middleware (CORS GATEWAY) -->
    <!-- Pulsing Rings (Animated on Event triggers) -->
    <circle class="glow-allow-ring" cx="275" cy="230" r="26" fill="none" stroke="#10b981" stroke-width="2" opacity="0" />
    <circle class="glow-block-ring" cx="275" cy="230" r="26" fill="none" stroke="#ef4444" stroke-width="2" opacity="0" />

    <g transform="translate(255, 205)">
      <!-- Default Shield (Blue) -->
      <path class="shield-base" d="M 20 0 L 38 6 L 38 24 C 38 36 20 44 20 44 C 20 44 2 36 2 24 L 2 6 Z" fill="url(#shield-blue)" stroke="#3b82f6" stroke-width="2" />
      <!-- Allowed Shield Overlay (Green) -->
      <path class="shield-allow-state" d="M 20 0 L 38 6 L 38 24 C 38 36 20 44 20 44 C 20 44 2 36 2 24 L 2 6 Z" fill="url(#shield-green)" stroke="#10b981" stroke-width="2" opacity="0" />
      <!-- Blocked Shield Overlay (Red) -->
      <path class="shield-block-state" d="M 20 0 L 38 6 L 38 24 C 38 36 20 44 20 44 C 20 44 2 36 2 24 L 2 6 Z" fill="url(#shield-red)" stroke="#ef4444" stroke-width="2" opacity="0" />
      
      <!-- Lock Core -->
      <g transform="translate(11, 10)">
        <rect x="3" y="10" width="12" height="9" rx="1.5" fill="#ffffff" />
        <path d="M 5 10 L 5 6 C 5 4.5 13 4.5 13 6 L 13 10" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="9" cy="14" r="1.2" fill="#1e293b" />
      </g>
      <text x="20" y="60" font-size="10" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="0.5">GATEWAY</text>
    </g>

    <!-- C. Network Node: Server API (Database/Server) -->
    <g transform="translate(385, 190)">
      <!-- Server Rack Tower -->
      <rect x="10" y="5" width="44" height="38" rx="4" fill="#1e293b" stroke="#475569" stroke-width="2" />
      <!-- Blades -->
      <rect x="14" y="9" width="36" height="6" rx="1" fill="#0b0f19" />
      <circle cx="18" cy="12" r="1.5" fill="#10b981" />
      <line x1="24" y1="12" x2="44" y2="12" stroke="#334155" stroke-width="1.5" />
      
      <rect x="14" y="19" width="36" height="6" rx="1" fill="#0b0f19" />
      <circle cx="18" cy="22" r="1.5" fill="#10b981" />
      <line x1="24" y1="22" x2="44" y2="22" stroke="#334155" stroke-width="1.5" />
      
      <rect x="14" y="29" width="36" height="6" rx="1" fill="#0b0f19" />
      <circle cx="18" cy="32" r="1.5" fill="#10b981" />
      <line x1="24" y1="32" x2="44" y2="32" stroke="#334155" stroke-width="1.5" />
      
      <text x="32" y="60" font-size="10" font-weight="600" fill="#94a3b8" text-anchor="middle">EXPRESS API</text>
    </g>

    <!-- ───────────────────────────────────────────────────────────────────
         SCENARIO A (ALLOWED ACTION ELEMENTS)
         ─────────────────────────────────────────────────────────────────── -->
    <!-- Allowed Request Packet (app.dev.example.com GET) -->
    <g class="allowed-pkt-1" transform="translate(0, 0)">
      <rect x="40" y="145" width="135" height="22" rx="11" fill="#10b981" fill-opacity="0.15" stroke="#10b981" stroke-width="1.5" />
      <text x="107" y="159" font-size="9" font-weight="700" fill="#34d399" text-anchor="middle" class="mono">app.dev.example.com</text>
    </g>

    <!-- Allowed Handled Forward Packet (200 OK) -->
    <g class="allowed-pkt-2" transform="translate(0,0)">
      <circle cx="280" cy="230" r="8" fill="#10b981" />
      <path d="M 277 230 L 279 232 L 283 228" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
    </g>

    <!-- Floating CORS Headers Added visualization -->
    <g class="floating-headers" transform="translate(300, 125)" opacity="0">
      <rect width="112" height="34" rx="4" fill="#064e3b" fill-opacity="0.9" stroke="#10b981" stroke-width="1" />
      <text x="8" y="14" font-size="7.5" font-weight="700" fill="#34d399" class="mono">Access-Control-Allow-Origin:</text>
      <text x="8" y="24" font-size="7.5" font-weight="600" fill="#ffffff" class="mono">https://app.dev.example.com</text>
    </g>

    <!-- Status Code Result Badge -->
    <g class="api-badge-allow" transform="translate(385, 140)" opacity="0">
      <rect x="0" y="0" width="64" height="20" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />
      <text x="32" y="13" font-size="9" font-weight="800" fill="#34d399" text-anchor="middle" class="mono">200 ALLOW</text>
    </g>

    <!-- ───────────────────────────────────────────────────────────────────
         SCENARIO B (BLOCKED ACTION ELEMENTS)
         ─────────────────────────────────────────────────────────────────── -->
    <!-- Blocked Request Packet (malicious-site.com POST) -->
    <g class="blocked-pkt-1" transform="translate(0, 0)">
      <rect x="40" y="145" width="135" height="22" rx="11" fill="#ef4444" fill-opacity="0.15" stroke="#ef4444" stroke-width="1.5" />
      <text x="107" y="159" font-size="9" font-weight="700" fill="#f87171" text-anchor="middle" class="mono">malicious-site.com</text>
    </g>

    <!-- Shield Wall Barrier Glow (Flashes on Gateway Block) -->
    <path class="blocked-barrier" d="M 302 205 A 35 35 0 0 1 302 255" fill="none" stroke="#ef4444" stroke-width="4.5" stroke-linecap="round" opacity="0" filter="url(#glow-green-shadow)" />

    <!-- CORS Forbidden Result Badge -->
    <g class="api-badge-block" transform="translate(243, 140)" opacity="0">
      <rect x="0" y="0" width="64" height="20" rx="10" fill="#991b1b" stroke="#f87171" stroke-width="1.5" />
      <text x="32" y="13" font-size="9" font-weight="800" fill="#f87171" text-anchor="middle" class="mono">403 BLOCK</text>
    </g>

    <!-- Feature Quick-list -->
    <g transform="translate(20, 312)" fill="#94a3b8" font-size="11">
      <!-- Item 1 -->
      <circle cx="10" cy="10" r="3" fill="#3b82f6" />
      <text x="22" y="14" font-weight="600" fill="#ffffff">Automated Subdomain Wildcards</text>
      <text x="22" y="27" font-size="9.5">Converts `*.domain.com` into strict regex checks</text>

      <!-- Item 2 -->
      <circle cx="10" cy="50" r="3" fill="#10b981" />
      <text x="22" y="54" font-weight="600" fill="#ffffff">Resilient Error CORS Injections</text>
      <text x="22" y="67" font-size="9.5">Attaches headers pre-entry to prevent stripped err-response</text>
    </g>
  </g>

  <!-- 4. Right Panel: Live CLI Monitor Terminal Mock -->
  <g transform="translate(520, 95)">
    <!-- Terminal Shell Base -->
    <rect width="440" height="385" rx="12" fill="#04060a" stroke="#1f293d" stroke-width="1.5" />
    <rect width="440" height="385" rx="12" fill="url(#card-grid)" />
    
    <!-- Window Header (Mac OS Window Controls Style) -->
    <rect width="440" height="30" rx="12" fill="#111827" />
    <!-- Round window dots -->
    <circle cx="20" cy="15" r="5" fill="#ef4444" />
    <circle cx="35" cy="15" r="5" fill="#fbbf24" />
    <circle cx="50" cy="15" r="5" fill="#10b981" />
    <!-- Console Title -->
    <text x="220" y="19" font-size="11" font-weight="700" fill="#64748b" text-anchor="middle" class="mono">smart-cors-cli-monitor</text>

    <!-- Terminal Window Interior -->
    <!-- Shell command -->
    <text x="20" y="55" font-size="12" font-weight="600" fill="#9ca3af" class="mono">~ $ <tspan fill="#ffffff">npx smart-cors monitor</tspan></text>

    <!-- ───────────────────────────────────────────────────────────────────
         TERMINAL STATE 1: IDLE / SYSTEM RUNNING
         ─────────────────────────────────────────────────────────────────── -->
    <g class="term-state-1">
      <!-- Title Dashboard Header -->
      <text x="20" y="80" font-size="11" font-weight="700" fill="#38bdf8" class="mono">smart-cors MONITOR<tspan fill="#64748b"> | </tspan>Env: <tspan fill="#06b6d4" font-weight="700">DEVELOPMENT</tspan><tspan fill="#64748b"> | </tspan>Update: <tspan fill="#94a3b8">15:25:58</tspan></text>
      <!-- Separator line -->
      <line x1="20" y1="90" x2="420" y2="90" stroke="#1f2937" stroke-width="1" />
      
      <!-- Stats Row -->
      <!-- Total -->
      <text x="20" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">TOTAL: <tspan fill="#ffffff">141</tspan></text>
      <!-- Allowed -->
      <text x="110" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">ALLOWED: <tspan fill="#10b981">120</tspan></text>
      <!-- Blocked -->
      <text x="220" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">BLOCKED: <tspan fill="#ef4444">21</tspan></text>
      <!-- Rate -->
      <text x="320" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">RATE: <tspan fill="#10b981">85.1%</tspan></text>

      <line x1="20" y1="122" x2="420" y2="122" stroke="#1f2937" stroke-width="1" />
      
      <!-- Top Client Origins Section -->
      <text x="20" y="142" font-size="11" font-weight="700" fill="#d946ef" class="mono">Top Client Origins:</text>
      <!-- Row 1 -->
      <text x="25" y="162" font-size="10.5" font-weight="500" fill="#ffffff" class="mono">*.example.com<tspan x="160" fill="#94a3b8">120 hits</tspan> <tspan x="220" fill="#38bdf8">[███████████░] 85%</tspan></text>
      <!-- Row 2 -->
      <text x="25" y="180" font-size="10.5" font-weight="500" fill="#ffffff" class="mono">localhost:*<tspan x="160" fill="#94a3b8">16 hits</tspan> <tspan x="220" fill="#94a3b8">[██░░░░░░░░░░] 11%</tspan></text>

      <line x1="20" y1="194" x2="420" y2="194" stroke="#1f2937" stroke-width="1" />

      <!-- Live Logs (History) -->
      <text x="20" y="214" font-size="11" font-weight="700" fill="#ffffff" class="mono">Live Request Log (Last 2):</text>
      <!-- Log 1 (Health) -->
      <text x="25" y="235" font-size="10" font-weight="500" fill="#64748b" class="mono">15:25:58 | GET  | <tspan fill="#10b981">ALLOWED</tspan> | <tspan fill="#ffffff">localhost:3000</tspan> <tspan fill="#4b5563">➔ /api/health</tspan></text>
      <!-- Log 2 (Config) -->
      <text x="25" y="254" font-size="10" font-weight="500" fill="#64748b" class="mono">15:25:52 | GET  | <tspan fill="#10b981">ALLOWED</tspan> | <tspan fill="#ffffff">*.example.com</tspan> <tspan fill="#4b5563">➔ /api/config</tspan></text>

      <line x1="20" y1="268" x2="420" y2="268" stroke="#1f2937" stroke-width="1" />

      <!-- Idle/Safe Diagnostic engine status -->
      <text x="20" y="288" font-size="11" font-weight="700" fill="#eab308" class="mono">⚡ Diagnostic Suggestion Engine:</text>
      <!-- Success / Safe check graphic -->
      <g transform="translate(25, 305)">
        <rect width="390" height="48" rx="6" fill="#064e3b" fill-opacity="0.15" stroke="#10b981" stroke-width="1" stroke-dasharray="3 3" />
        <circle cx="20" cy="24" r="7" fill="#064e3b" stroke="#10b981" stroke-width="1" />
        <path d="M 17 24 L 19 26 L 23 22" fill="none" stroke="#10b981" stroke-width="1.8" stroke-linecap="round" />
        <text x="38" y="28" font-size="10.5" font-weight="600" fill="#34d399">✔ No CORS violations detected. All traffic is passing.</text>
      </g>
    </g>

    <!-- ───────────────────────────────────────────────────────────────────
         TERMINAL STATE 2: GET ALLOWED SCENARIO
         ─────────────────────────────────────────────────────────────────── -->
    <g class="term-state-2" opacity="0">
      <!-- Title Dashboard Header -->
      <text x="20" y="80" font-size="11" font-weight="700" fill="#38bdf8" class="mono">smart-cors MONITOR<tspan fill="#64748b"> | </tspan>Env: <tspan fill="#06b6d4" font-weight="700">DEVELOPMENT</tspan><tspan fill="#64748b"> | </tspan>Update: <tspan fill="#ffffff">15:26:00</tspan></text>
      <!-- Separator line -->
      <line x1="20" y1="90" x2="420" y2="90" stroke="#1f2937" stroke-width="1" />
      
      <!-- Stats Row -->
      <!-- Total (Incremented to 142) -->
      <text x="20" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">TOTAL: <tspan fill="#ffffff">142</tspan></text>
      <!-- Allowed (Incremented to 121) -->
      <text x="110" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">ALLOWED: <tspan fill="#10b981">121</tspan></text>
      <!-- Blocked -->
      <text x="220" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">BLOCKED: <tspan fill="#ef4444">21</tspan></text>
      <!-- Rate (Increased to 85.2%) -->
      <text x="320" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">RATE: <tspan fill="#10b981">85.2%</tspan></text>

      <line x1="20" y1="122" x2="420" y2="122" stroke="#1f2937" stroke-width="1" />
      
      <!-- Top Client Origins Section -->
      <text x="20" y="142" font-size="11" font-weight="700" fill="#d946ef" class="mono">Top Client Origins:</text>
      <!-- Row 1 (Hits incremented to 121) -->
      <text x="25" y="162" font-size="10.5" font-weight="500" fill="#ffffff" class="mono">*.example.com<tspan x="160" fill="#94a3b8">121 hits</tspan> <tspan x="220" fill="#38bdf8">[███████████░] 85%</tspan></text>
      <!-- Row 2 -->
      <text x="25" y="180" font-size="10.5" font-weight="500" fill="#ffffff" class="mono">localhost:*<tspan x="160" fill="#94a3b8">16 hits</tspan> <tspan x="220" fill="#94a3b8">[██░░░░░░░░░░] 11%</tspan></text>

      <line x1="20" y1="194" x2="420" y2="194" stroke="#1f2937" stroke-width="1" />

      <!-- Live Logs (New Allowed Request prints at the top!) -->
      <text x="20" y="214" font-size="11" font-weight="700" fill="#ffffff" class="mono">Live Request Log (Last 2):</text>
      <!-- Log 1 (Newly Inbound app.dev.example.com - highlighted green glow) -->
      <text x="25" y="235" font-size="10" font-weight="700" fill="#ffffff" class="mono">15:26:00 | GET  | <tspan fill="#10b981" filter="url(#glow-green-shadow)">ALLOWED</tspan> | <tspan fill="#10b981">app.dev.example.com</tspan> <tspan fill="#34d399">➔ /api/users</tspan></text>
      <!-- Log 2 (Shifted down) -->
      <text x="25" y="254" font-size="10" font-weight="500" fill="#64748b" class="mono">15:25:58 | GET  | <tspan fill="#10b981">ALLOWED</tspan> | <tspan fill="#ffffff">localhost:3000</tspan> <tspan fill="#4b5563">➔ /api/health</tspan></text>

      <line x1="20" y1="268" x2="420" y2="268" stroke="#1f2937" stroke-width="1" />

      <!-- Suggestion engine status (Still safe) -->
      <text x="20" y="288" font-size="11" font-weight="700" fill="#eab308" class="mono">⚡ Diagnostic Suggestion Engine:</text>
      <g transform="translate(25, 305)">
        <rect width="390" height="48" rx="6" fill="#064e3b" fill-opacity="0.15" stroke="#10b981" stroke-width="1" stroke-dasharray="3 3" />
        <circle cx="20" cy="24" r="7" fill="#064e3b" stroke="#10b981" stroke-width="1" />
        <path d="M 17 24 L 19 26 L 23 22" fill="none" stroke="#10b981" stroke-width="1.8" stroke-linecap="round" />
        <text x="38" y="28" font-size="10.5" font-weight="600" fill="#34d399">✔ No CORS violations detected. All traffic is passing.</text>
      </g>
    </g>

    <!-- ───────────────────────────────────────────────────────────────────
         TERMINAL STATE 3: POST BLOCKED SCENARIO + SUGGESTION ENGINE POPUP
         ─────────────────────────────────────────────────────────────────── -->
    <g class="term-state-3" opacity="0">
      <!-- Title Dashboard Header -->
      <text x="20" y="80" font-size="11" font-weight="700" fill="#38bdf8" class="mono">smart-cors MONITOR<tspan fill="#64748b"> | </tspan>Env: <tspan fill="#06b6d4" font-weight="700">DEVELOPMENT</tspan><tspan fill="#64748b"> | </tspan>Update: <tspan fill="#ffffff">15:26:03</tspan></text>
      <!-- Separator line -->
      <line x1="20" y1="90" x2="420" y2="90" stroke="#1f2937" stroke-width="1" />
      
      <!-- Stats Row -->
      <!-- Total (Incremented to 143) -->
      <text x="20" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">TOTAL: <tspan fill="#ffffff">143</tspan></text>
      <!-- Allowed -->
      <text x="110" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">ALLOWED: <tspan fill="#10b981">121</tspan></text>
      <!-- Blocked (Incremented to 22) -->
      <text x="220" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">BLOCKED: <tspan fill="#ef4444" filter="url(#glow-green-shadow)">22</tspan></text>
      <!-- Rate (Decreased to 84.6%) -->
      <text x="320" y="110" font-size="11" font-weight="700" fill="#94a3b8" class="mono">RATE: <tspan fill="#ef4444">84.6%</tspan></text>

      <line x1="20" y1="122" x2="420" y2="122" stroke="#1f2937" stroke-width="1" />
      
      <!-- Top Client Origins Section -->
      <text x="20" y="142" font-size="11" font-weight="700" fill="#d946ef" class="mono">Top Client Origins:</text>
      <text x="25" y="162" font-size="10.5" font-weight="500" fill="#ffffff" class="mono">*.example.com<tspan x="160" fill="#94a3b8">121 hits</tspan> <tspan x="220" fill="#38bdf8">[███████████░] 85%</tspan></text>
      <text x="25" y="180" font-size="10.5" font-weight="500" fill="#ffffff" class="mono">localhost:*<tspan x="160" fill="#94a3b8">16 hits</tspan> <tspan x="220" fill="#94a3b8">[██░░░░░░░░░░] 11%</tspan></text>

      <line x1="20" y1="194" x2="420" y2="194" stroke="#1f2937" stroke-width="1" />

      <!-- Live Logs (New Blocked Request triggers, with sub-line reasons!) -->
      <text x="20" y="214" font-size="11" font-weight="700" fill="#ffffff" class="mono">Live Request Log (Last 2):</text>
      <!-- Log 1 (Blocked malicious-site.com - highlighted red glow) -->
      <text x="25" y="231" font-size="9.5" font-weight="700" fill="#ffffff" class="mono">15:26:03 | POST | <tspan fill="#ef4444" filter="url(#glow-green-shadow)">BLOCKED</tspan> | <tspan fill="#ef4444">malicious-site.com</tspan> <tspan fill="#f87171">➔ /api/payment</tspan></text>
      <!-- Reason Sub-line -->
      <text x="35" y="243" font-size="8.5" font-weight="600" fill="#eab308" class="mono">↳ Block Reason: Origin not matching configuration schema</text>
      <!-- Log 2 (Shifted down) -->
      <text x="25" y="255" font-size="9.5" font-weight="500" fill="#64748b" class="mono">15:26:00 | GET  | <tspan fill="#10b981">ALLOWED</tspan> | <tspan fill="#94a3b8">app.dev.example.com</tspan> <tspan fill="#4b5563">➔ /api/users</tspan></text>

      <line x1="20" y1="268" x2="420" y2="268" stroke="#1f2937" stroke-width="1" />

      <!-- DYNAMIC CONTEXTUAL SUGGESTION ENGINE BOX -->
      <text x="20" y="288" font-size="11" font-weight="700" fill="#eab308" class="mono">⚡ Diagnostic Suggestion Engine:</text>
      <g transform="translate(25, 296)">
        <!-- Highlight Box -->
        <rect width="390" height="74" rx="6" fill="#1e1b4b" fill-opacity="0.5" stroke="#ef4444" stroke-width="1.5" />
        
        <!-- Explanation code lines -->
        <text x="12" y="16" font-size="9" font-weight="700" fill="#fbbf24" class="mono">Warning: Origin is not in the allowed CORS list.</text>
        <text x="12" y="28" font-size="8" font-weight="400" fill="#9ca3af" class="mono">If this is a trusted client domain, apply this configuration fix:</text>
        
        <!-- Code block panel -->
        <g transform="translate(12, 35)">
          <rect width="366" height="32" rx="4" fill="#070a13" stroke="#1f293d" stroke-width="1" />
          <text x="10" y="13" font-size="8" font-weight="600" class="mono">
            <tspan class="code-key">smartCors</tspan><tspan class="code-bracket">({</tspan>
            <tspan class="code-key">origins</tspan><tspan class="code-bracket">:</tspan>
            <tspan class="code-bracket">[</tspan><tspan class="code-str">'https://malicious-site.com'</tspan><tspan class="code-bracket">]</tspan>
            <tspan class="code-bracket">})</tspan>
          </text>
          <text x="10" y="23" font-size="7.5" font-weight="500" class="mono" fill="#6b7280">// or block non-browser requests (HTTP 403 Forbidden achieved)</text>
        </g>
      </g>
    </g>

    <!-- Scanning grid styling layer -->
    <rect x="15" y="45" width="410" height="325" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.04" />
  </g>
</svg>
</p>

`smart-cors` is an intelligent, self-debugging CORS middleware for Node.js. It goes beyond simple rule enforcement by validating your configurations on server startup, supporting wildcard subdomain matching, ensuring headers remain attached to error responses, and diagnosing blocked requests with copy-pasteable terminal solutions. It also features a real-time terminal monitor dashboard.

---

## ✨ Features

- **💡 Startup Config Validator**: Catches incompatible options (like combining `credentials: true` with `origins: '*'`) and throws high-context errors before your server starts listening.
- **🛡️ Deep Security Auditor**: Scans and warns against dangerous configurations (like using broad wildcard roots, direct IP listings, or unencrypted HTTP links in production).
- **🌐 Dynamic Subdomain Wildcards**: Supports wildcard patterns (e.g. `*.yourdomain.com`) natively. It converts patterns into strict regular expressions (`[a-zA-Z0-9-]+`), ensuring phishing domains (like `evil.yourdomain.com.attacker.com`) are blocked.
- **⚡ Auto-Localhost in Development**: Automatically detects `NODE_ENV` and allows any local port (e.g., `:3000`, `:5173`, `:8080`) for `localhost`, `127.0.0.1`, and `[::1]`. No more manual listings for frontend ports.
- **❌ Error-Response Resilience**: Inject CORS headers immediately on entry. This prevents browsers from turning a standard `401 Unauthorized` or `500 Server Error` response into a confusing "CORS blocked" error.
- **🎯 Intelligent Suggestion Engine**: Prints clear, beautiful terminal boxes explaining why a request was blocked (e.g., Vercel previews, Netlify previews, localhost port mismatches) alongside the exact config patch to fix it.
- **📊 Live CLI Dashboard Monitor**: Run `npx smart-cors monitor` to view an active, auto-refreshing dashboard showing total counts, allowance rates, top client origins, and real-time request logs.

---

## 🚀 Quick Start

### Installation

```bash
npm install smart-cors
```

### Usage with Express

```javascript
const express = require('express');
const smartCors = require('smart-cors');

const app = express();

// Zero-Config Setup
// - Auto-detects NODE_ENV (development / production)
// - Bypasses all localhost ports in development
// - Hardens to strict matching in production
app.use(smartCors({
  analytics: true // Enables the Live CLI Monitor dashboard!
}));

app.get('/api/data', (req, res) => {
  res.json({ message: "CORS successfully negotiated!" });
});

app.listen(3000, () => {
  console.log("Server listening on port 3000");
});
```

---

## ⚙️ Configuration Schema

Below is the complete set of configuration parameters supported by `smart-cors`:

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `environment` | `string` | `'auto'` | `'auto'` (checks `NODE_ENV`), `'development'`, or `'production'`. |
| `origins` | `string[]` | `[]` | Allowed origins. Supports subdomain wildcards (e.g. `*.example.com`). |
| `devOrigins` | `string[]` | `[]` | Origins allowed exclusively in the development environment. |
| `productionOrigins` | `string[]` | `[]` | Origins allowed exclusively in the production environment. |
| `credentials` | `boolean` | `false` | Set to `true` to allow cookies and auth headers. |
| `methods` | `string[]` | `['GET', ...]` | Array of allowed HTTP request methods. |
| `headers` | `string[]` | `[]` | Allowed headers. Empty array reflections request headers. |
| `exposedHeaders` | `string[]` | `[]` | Headers exposed to client browsers. |
| `maxAge` | `number` | `86400` | Preflight OPTIONS cache duration in seconds. |
| `autoPreflight` | `boolean` | `true` | Intercept and handle preflight `OPTIONS` requests automatically. |
| `allowAllInDev` | `boolean` | `true` | Bypass all localhost and local IP ports in development. |
| `debug` | `boolean` | `false` | Set to `true` to print pretty diagnostic boxes for every request in server logs. |
| `suggestFixes` | `boolean` | `true` | Offer suggestion codes for blocked requests. |
| `securityChecks` | `boolean` | `true` | Conduct static audits at startup to flag configuration risks. |
| `analytics` | `boolean` | `false` | Enable live metric collection. |
| `analyticsFile` | `string` | `null` | Custom path to write the telemetry IPC file (defaults to `.smart-cors-analytics.json`). |

---

## 📊 Live CLI Monitor

To view live request analytics, start your server with `analytics: true` and run the monitor in your terminal:

```bash
npx smart-cors monitor
```

### What it displays:
- **Environment Status Indicator**: Clear tag indicating if your middleware is evaluating rules under development or strict production limits.
- **Request Counters**: Live tally of total, allowed, and blocked requests alongside your active **Allow Rate (%)**.
- **Top Origin Hits**: Visual horizontal ASCII bar chart displaying the frequency of inbound client origins.
- **Live Logs**: Rolling feed of the last 6 request events displaying timestamp, method, allowance status, and client URL path.
- **Contextual Suggester**: Automatically pops up the exact block explanation and copy-pasteable configuration fix code based on the most recent blocked origin.

---

## 🔍 How `smart-cors` Solves Common Pain Points

### 1. The Preflight (OPTIONS) Intercept
Simple requests (GET/POST with form encoding) do not require preflights. However, standard AJAX requests (POST with `application/json` or custom headers) trigger a preflight `OPTIONS` call before sending actual data. `smart-cors` intercepts `OPTIONS` requests and immediately responds with a `204 No Content` along with correct authorization, bypassing downstream middlewares and routers completely.

### 2. Standardizing Error Responses
Standard CORS libraries only apply headers on successful route responses. If downstream middlewares (like an JWT authorizer or database driver) throw a `401 Unauthorized` or `500 Server Error`, the CORS headers are stripped, triggering a browser CORS block error instead. 
`smart-cors` mounts headers on Express's response object immediately on entry, guaranteeing headers are returned regardless of the final status code.

### 3. Dynamic Credentials with Wildcard Subdomains
Browsers forbid reflecting a global wildcard (`*`) when `credentials: true` is set.
If you require credentials and wildcard subdomains (e.g. `*.client.com`), `smart-cors` dynamically computes matching checks and mirrors only the matched origin inside the `Access-Control-Allow-Origin` header, conforming to secure browser policies.

---

## 📦 Repository

🔗 [https://github.com/Coderkube-App/smart-cors.git](https://github.com/Coderkube-App/smart-cors.git)

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
