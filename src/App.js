import { useState, useCallback, useRef } from "react";

// ─── Google OAuth Client ID (hardcoded — no setup needed for users) ────────────
const GOOGLE_CLIENT_ID = "608436673761-l79e6chbc4mcmdpd5ft0tgec2do6r0lv.apps.googleusercontent.com";

// ─── Constants ────────────────────────────────────────────────
const GOALS = [
  { id: "job", label: "Job Opportunity" },
  { id: "sales", label: "Sales / Lead" },
  { id: "networking", label: "Networking" },
  { id: "meeting", label: "Request Meeting" },
  { id: "partnership", label: "Partnership" },
  { id: "mentorship", label: "Advice / Mentorship" },
  { id: "investor", label: "Investor Outreach" },
  { id: "hiring", label: "Hiring Outreach" },
];

const PLATFORMS = [
  { id: "linkedin", label: "LinkedIn DM" },
  { id: "twitter", label: "X (Twitter) DM" },
  { id: "email", label: "Cold Email" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram DM" },
  { id: "coldcall", label: "Cold Call Script" },
];

const TONES = [
  { id: "professional", label: "Professional" },
  { id: "friendly", label: "Friendly" },
  { id: "direct", label: "Direct" },
  { id: "casual", label: "Casual" },
  { id: "persuasive", label: "Persuasive" },
  { id: "respectful", label: "Respectful" },
];

const GMAIL_SCOPE = "https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email";

// ─── Styles ───────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #080C14;
    --surface: #0E1420;
    --surface2: #131929;
    --border: #1E2A3D;
    --accent: #2DD4BF;
    --accent2: #6366F1;
    --accent-glow: rgba(45,212,191,0.15);
    --text: #E2EAF4;
    --text-muted: #5A7090;
    --text-mid: #8BA3BE;
    --danger: #F87171;
    --success: #34D399;
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --radius: 10px;
    --radius-lg: 16px;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  /* NAV */
  .nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 1.5rem; height: 64px; border-bottom: 1px solid var(--border);
    background: rgba(8,12,20,0.95); backdrop-filter: blur(12px);
    position: sticky; top: 0; z-index: 1000; gap: 1rem;
  }
  .nav-logo {
    font-family: var(--font-head); font-weight: 800; font-size: 1.1rem;
    color: var(--text); letter-spacing: -0.02em; display: flex; align-items: center; gap: 6px; cursor: pointer;
    flex-shrink: 0; position: relative; z-index: 1001;
  }
  .nav-logo span { color: var(--accent); }
  
  .menu-toggle {
    display: none; background: none; border: none; color: var(--text);
    font-size: 1.5rem; cursor: pointer; z-index: 1001; padding: 4px;
  }

  .nav-right { display: flex; gap: 12px; align-items: center; }
  .nav-links { display: flex; gap: 4px; }
  .nav-link {
    background: none; border: none; color: var(--text-mid); font-family: var(--font-body);
    font-size: 0.82rem; padding: 6px 10px; border-radius: 6px; cursor: pointer;
    transition: all 0.2s; font-weight: 400; white-space: nowrap;
  }
  .nav-link:hover { color: var(--text); background: var(--surface2); }
  .nav-link.active { color: var(--accent); background: var(--accent-glow); }

  @media (max-width: 768px) {
    .menu-toggle { display: block; }
    .nav-right {
      position: fixed; top: 0; left: 0; width: 100%; height: 100vh;
      background: var(--bg); display: flex; flex-direction: column;
      justify-content: center; align-items: center; gap: 2rem;
      transform: translateY(-100%); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 1000; padding: 2rem;
    }
    .nav-right.open { transform: translateY(0); }
    .nav-links { flex-direction: column; gap: 1rem; width: 100%; align-items: center; }
    .nav-link { font-size: 1.25rem; padding: 12px 24px; width: 100%; text-align: center; }
    .gmail-badge { font-size: 1rem; padding: 10px 20px; }
  }


  /* HOME */
  .home { flex: 1; display: flex; flex-direction: column; }
  .hero {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 4rem 2rem 3rem; position: relative; overflow: hidden; text-align: center;
  }
  .hero::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(circle at 50% 10%, rgba(45,212,191,0.06), transparent 50%);
    pointer-events: none;
  }
  .hero-title {
    font-family: var(--font-head); font-size: clamp(2rem, 8vw, 4rem);
    font-weight: 800; line-height: 1.1; letter-spacing: -0.04em;
    max-width: 800px; margin-bottom: 1.5rem; text-align: center;
  }
  .hero-title em { font-style: normal; color: var(--accent); }
  .hero-title br { display: none; }
  @media (min-width: 768px) { .hero-title br { display: block; } }

  .hero-desc {
    color: var(--text-mid); font-size: 1.1rem; max-width: 540px; line-height: 1.6;
    margin-bottom: 2.5rem; font-weight: 300; text-align: center;
    transform: translateX(15px);
  }
  .hero-actions { 
    display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;
    transform: translateX(-15px); width: 100%;
  }
  @media (max-width: 768px) {
    .hero { padding: 4rem 1.5rem 3rem; }
    .hero-title { font-size: 2.2rem; }
    .hero-desc { transform: none; font-size: 1rem; margin-bottom: 2rem; padding: 0 10px; }
    .hero-actions { transform: none; flex-direction: column; align-items: stretch; max-width: 320px; margin: 0 auto; }
    .btn { width: 100%; justify-content: center; }
  }

  .btn {
    display: inline-flex; align-items: center; gap: 8px;
    border-radius: var(--radius); font-family: var(--font-body); font-weight: 500;
    font-size: 0.875rem; cursor: pointer; transition: all 0.2s; border: none; padding: 12px 24px;
    white-space: nowrap;
  }

  .btn-primary {
    background: var(--accent); color: #08111A; box-shadow: 0 0 24px var(--accent-glow);
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 0 36px rgba(45,212,191,0.3); }
  .btn-secondary {
    background: var(--surface2); color: var(--text); border: 1px solid var(--border);
  }
  .btn-secondary:hover { border-color: var(--accent); color: var(--accent); }
  .btn-ghost { background: none; color: var(--text-mid); border: 1px solid var(--border); }
  .btn-ghost:hover { color: var(--text); border-color: var(--text-mid); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }

  /* Misaligned Minimal blocks */
  .minimal-section {
    padding: 3rem 4rem 8rem; max-width: 1200px; margin: 0 auto; width: 100%;
    display: flex; flex-direction: row; justify-content: space-between; gap: 3rem; flex-wrap: wrap;
  }
  .minimal-block {
    display: flex; flex-direction: column; gap: 0.8rem;
    flex: 1; min-width: 280px; position: relative;
    /* Default: aligned strictly normally */
  }
  .minimal-block::before {
    content: ''; position: absolute; left: -20px; top: 12px; width: 2px; height: 30px;
    background: var(--accent); opacity: 0.5;
  }
  /* Aligned horizontally without vertical flex misalignments */
  .minimal-block.left {
    transform: none;
  }
  .minimal-block.right {
    transform: none;
  }
  .minimal-block.center-offset {
    transform: none;
  }
  @media (max-width: 900px) {
    .minimal-section { flex-direction: column; align-items: center; gap: 5rem; padding: 3rem 2rem 5rem;}
    .minimal-block { transform: none !important; width: 100%; max-width: 400px; margin-left: 20px;}
  }
  .minimal-title {
    font-family: var(--font-head); font-weight: 600; font-size: 1.25rem; letter-spacing: -0.01em;
    color: var(--text); line-height: 1.2;
  }
  .minimal-desc {
    color: var(--text-muted); font-size: 0.95rem; line-height: 1.7; font-weight: 300;
  }

  /* GENERATOR PAGE */
  .page { flex: 1; padding: 2rem 1.5rem; max-width: 1000px; margin: 0 auto; width: 100%; }
  .page-header { margin-bottom: 2rem; }
  .page-title { font-family: var(--font-head); font-size: 1.6rem; font-weight: 700; letter-spacing: -0.02em; }
  .page-sub { color: var(--text-muted); font-size: 0.9rem; margin-top: 4px; line-height: 1.5; }

  .gen-layout { display: grid; grid-template-columns: 380px 1fr; gap: 1.5rem; align-items: start; }
  @media (max-width: 900px) { .gen-layout { grid-template-columns: 1fr; } }

  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1.5rem;
  }
  @media (max-width: 600px) { .card { padding: 1.25rem; } }
  
  .card-title {
    font-family: var(--font-head); font-weight: 600; font-size: 0.75rem; margin-bottom: 1.2rem;
    color: var(--text-mid); letter-spacing: 0.05em; text-transform: uppercase;
  }

  .section-label {
    font-size: 0.8rem; font-weight: 500; color: var(--text-mid); margin-bottom: 8px; text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .form-section { margin-bottom: 1.4rem; }

  .chip-grid { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border);
    background: var(--surface2); color: var(--text-mid); font-size: 0.8rem;
    cursor: pointer; transition: all 0.15s; font-family: var(--font-body);
    display: flex; align-items: center; gap: 5px;
  }
  .chip:hover { border-color: var(--accent); color: var(--text); }
  .chip.selected { border-color: var(--accent); background: var(--accent-glow); color: var(--accent); }

  .input, .textarea, .select {
    width: 100%; background: var(--surface2); border: 1px solid var(--border);
    color: var(--text); border-radius: var(--radius); font-family: var(--font-body);
    font-size: 0.9rem; padding: 11px 14px; outline: none;
    transition: border-color 0.15s;
  }
  .input:focus, .textarea:focus, .select:focus { border-color: var(--accent); }
  .textarea { resize: vertical; min-height: 80px; line-height: 1.6; }
  
  .input-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 600px) { .input-row { grid-template-columns: 1fr; } }
  
  .input-group { display: flex; flex-direction: column; gap: 6px; }
  .input-group label { font-size: 0.78rem; color: var(--text-muted); }

  /* OUTPUT AREA */
  .output-area { display: flex; flex-direction: column; gap: 1rem; }
  .output-placeholder {
    border: 1px dashed var(--border); border-radius: var(--radius-lg);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 320px; color: var(--text-muted); gap: 12px; text-align: center; padding: 2rem;
  }
  .placeholder-icon { font-size: 2.5rem; opacity: 0.4; }
  .placeholder-text { font-size: 0.9rem; max-width: 240px; line-height: 1.5; }

  .variation-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
    overflow: hidden; transition: border-color 0.2s;
  }
  .variation-card:hover { border-color: rgba(45,212,191,0.3); }
  .variation-header {
    padding: 12px 16px; border-bottom: 1px solid var(--border);
    background: var(--surface2); display: flex; align-items: center; justify-content: space-between;
    gap: 10px; flex-wrap: wrap;
  }
  .variation-tag {
    font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em;
    color: var(--accent); background: var(--accent-glow); padding: 3px 8px; border-radius: 4px;
  }
  .variation-actions { display: flex; gap: 6px; flex-wrap: wrap; }
  .icon-btn {
    background: none; border: 1px solid var(--border); color: var(--text-mid);
    padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.78rem;
    transition: all 0.15s; font-family: var(--font-body); display: flex; align-items: center; gap: 6px;
  }
  .icon-btn:hover { border-color: var(--accent); color: var(--accent); }
  .icon-btn.copied { border-color: var(--success); color: var(--success); }
  .variation-body { padding: 16px; white-space: pre-wrap; font-size: 0.875rem; line-height: 1.7; color: var(--text); }

  /* SPINNER */
  .spinner-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; min-height: 320px; }
  .spinner {
    width: 36px; height: 36px; border: 2px solid var(--border);
    border-top-color: var(--accent); border-radius: 50%; animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner-text { color: var(--text-muted); font-size: 0.875rem; text-align: center; }

  /* IMPROVE PAGE */
  .improve-layout { display: flex; flex-direction: column; gap: 1.5rem; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
  @media (max-width: 850px) { .two-col { grid-template-columns: 1fr; } }

  /* TEMPLATES PAGE */
  .templates-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
  @media (max-width: 600px) { .templates-grid { grid-template-columns: 1fr; } }
  .template-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
    padding: 1.2rem; display: flex; flex-direction: column; gap: 10px; transition: border-color 0.2s;
  }
  .template-card:hover { border-color: rgba(45,212,191,0.3); }
  .template-meta { display: flex; gap: 6px; flex-wrap: wrap; }
  .meta-tag {
    font-size: 0.7rem; padding: 2px 8px; border-radius: 4px; border: 1px solid var(--border);
    color: var(--text-muted); background: var(--surface2);
  }
  .template-preview { font-size: 0.82rem; color: var(--text-mid); line-height: 1.6; flex: 1; }
  .template-footer { display: flex; gap: 6px; padding-top: 8px; border-top: 1px solid var(--border); }
  .empty-state {
    grid-column: 1/-1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 5rem 2rem; gap: 12px; color: var(--text-muted); text-align: center;
  }
  .empty-icon { font-size: 3rem; opacity: 0.3; }

  /* Notification */
  .toast {
    position: fixed; bottom: 2rem; right: 2rem; background: var(--surface);
    border: 1px solid var(--accent); border-radius: var(--radius); padding: 12px 18px;
    font-size: 0.875rem; color: var(--accent); box-shadow: 0 4px 24px rgba(0,0,0,0.4);
    animation: slideUp 0.25s ease; z-index: 999;
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

  select option { background: var(--surface2); }

  /* Gmail & Modal */
  .gmail-badge { display: flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 100px; font-size: 0.75rem; font-weight: 500; cursor: pointer; border: 1px solid; transition: all 0.2s; white-space: nowrap; }
  .gmail-badge.on { border-color: rgba(52,211,153,0.4); background: rgba(52,211,153,0.08); color: var(--success); }
  .gmail-badge.off { border-color: var(--border); background: var(--surface2); color: var(--text-muted); }
  .badge-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .gmail-badge.on .badge-dot { background: var(--success); box-shadow: 0 0 6px var(--success); }
  .gmail-badge.off .badge-dot { background: var(--text-muted); }

  .btn-gmail { background: rgba(234,67,53,0.1); color: #FF6B5B; border: 1px solid rgba(234,67,53,0.3); }
  .btn-gmail:hover { background: rgba(234,67,53,0.18); transform: translateY(-1px); }
  
  .icon-btn.gmail-btn { border-color: rgba(234,67,53,0.3); color: #FF6B5B; }
  .icon-btn.gmail-btn:hover { border-color: rgba(234,67,53,0.6); background: rgba(234,67,53,0.08); }
  
  .subj-row { padding: 7px 14px; background: rgba(45,212,191,0.04); border-bottom: 1px solid var(--border); font-size: 0.76rem; color: var(--text-muted); }
  .subj-row strong { color: var(--text-mid); }
  
  /* Gmail connected bar */
  .gmail-bar { background: rgba(52,211,153,0.05); border: 1px solid rgba(52,211,153,0.18); border-radius: var(--radius); padding: 9px 14px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; flex-wrap: wrap; gap: 8px; }
  .gmail-bar-info { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: var(--success); }
  .gmail-disc { background: none; border: 1px solid rgba(248,113,113,0.3); color: var(--danger); font-family: var(--font-body); font-size: 0.72rem; padding: 3px 9px; border-radius: 6px; cursor: pointer; transition: all 0.15s; }
  .gmail-disc:hover { background: rgba(248,113,113,0.08); }

  /* Gmail Setup Page */
  .gmail-page { max-width: 640px; margin: 0 auto; padding: 2.5rem 1.5rem; }
  .gmail-page-hero { text-align: center; padding: 1rem 0 2rem; }
  .gmail-logo-big { font-size: 3rem; margin-bottom: 1rem; }
  .steps { display: flex; flex-direction: column; gap: 12px; margin-bottom: 1.75rem; }
  .step { display: flex; gap: 14px; align-items: flex-start; padding: 16px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); }
  @media (max-width: 500px) {
    .step { flex-direction: column; gap: 10px; }
    .step-num { margin-top: 0; }
  }
  .step-num { width: 28px; height: 28px; border-radius: 50%; background: var(--accent-glow); border: 1px solid var(--accent); color: var(--accent); font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; }
  .step-title { font-family: var(--font-head); font-weight: 600; font-size: 1rem; margin-bottom: 4px; }
  .step-desc { font-size: 0.875rem; color: var(--text-muted); line-height: 1.6; }
  .step-desc a { color: var(--accent); text-decoration: none; }
  .step-desc a:hover { text-decoration: underline; }
  .code-box { font-family: monospace; background: var(--surface2); border: 1px solid var(--border); border-radius: 6px; padding: 10px 14px; font-size: 0.8rem; color: var(--text-mid); margin-top: 10px; word-break: break-all; user-select: all; line-height: 1.4; }
  .connected-card { text-align: center; padding: 3rem 2rem; }

  /* Send Modal */
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.72); backdrop-filter: blur(4px); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 1.5rem; animation: fadeIn 0.18s ease; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); width: 100%; max-width: 560px; overflow: hidden; animation: slideUp2 0.22s ease; }
  @keyframes slideUp2 { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid var(--border); background: var(--surface2); }
  .modal-title { font-family: var(--font-head); font-weight: 700; font-size: 1rem; display: flex; align-items: center; gap: 8px; }
  .modal-x { background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.2rem; padding: 4px; line-height: 1; transition: color 0.15s; }
  .modal-x:hover { color: var(--text); }
  .modal-body { padding: 18px; display: flex; flex-direction: column; gap: 12px; }
  .modal-foot { padding: 14px 18px; border-top: 1px solid var(--border); display: flex; gap: 8px; justify-content: flex-end; background: var(--surface2); }
  .sender-row { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: rgba(52,211,153,0.05); border: 1px solid rgba(52,211,153,0.18); border-radius: var(--radius); font-size: 0.85rem; color: var(--text-mid); }
  .s-avatar { width: 28px; height: 28px; border-radius: 50%; background: rgba(52,211,153,0.14); border: 1px solid rgba(52,211,153,0.28); display: flex; align-items: center; justify-content: center; font-size: 0.8rem; color: var(--success); font-weight: 700; flex-shrink: 0; }
  .send-status { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: var(--radius); font-size: 0.85rem; }
  .send-status.ok { background: rgba(52,211,153,0.07); border: 1px solid rgba(52,211,153,0.2); color: var(--success); }
  .send-status.err { background: rgba(248,113,113,0.07); border: 1px solid rgba(248,113,113,0.2); color: var(--danger); }
  
  select option { background: var(--surface2); }
  
  /* Attachments */
  .attachment-zone { margin-top: 10px; border: 1px dashed var(--border); border-radius: var(--radius); padding: 12px; transition: border-color 0.15s; }
  .attachment-zone:hover { border-color: var(--accent); }
  .file-list { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }
  .file-item { display: flex; align-items: center; justify-content: space-between; background: var(--surface2); padding: 6px 10px; border-radius: 6px; font-size: 0.8rem; }
  .file-info { display: flex; align-items: center; gap: 8px; color: var(--text-mid); }
  .file-name { color: var(--text); font-weight: 500; }
  .file-size { color: var(--text-muted); font-size: 0.72rem; }
  .btn-remove { background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 2px 6px; font-size: 1rem; }
  .btn-remove:hover { color: var(--danger); }
  .attachment-label { display: flex; align-items: center; gap: 6px; color: var(--accent); cursor: pointer; font-size: 0.82rem; font-weight: 500; }
  .attachment-label:hover { text-decoration: underline; }
`;

// ─── API Call ────────────────────────────────────────────────
async function callGroq(prompt, systemPrompt = "") {
  const apiKey = process.env.REACT_APP_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing Groq API key. Set `REACT_APP_GROQ_API_KEY` in a `.env` file at the app root."
    );
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: systemPrompt || "You are an expert cold outreach copywriter who crafts highly personalized, concise, and effective messages that get replies."
        },
        { role: "user", content: prompt }
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Groq API error: ${response.status} ${response.statusText}${text ? ` - ${text}` : ""}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

// ─── Gmail Helpers ────────────────────────────────────────────
function buildOAuthUrl() {
  const redirectUri = window.location.hostname === "localhost"
    ? window.location.origin + "/"
    : window.location.origin + "/";
  return "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID, redirect_uri: redirectUri,
    response_type: "token", scope: GMAIL_SCOPE, prompt: "consent",
  });
}

async function getGmailUser(token) {
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", { headers: { Authorization: `Bearer ${token}` } });
  return res.json();
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Data URL looks like "data:image/png;base64,iVBOR..."
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}

async function sendEmail({ token, to, subject, body, from, attachments = [] }) {
  let message = "";
  
  if (!attachments || attachments.length === 0) {
    message = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      '',
      body
    ].join('\n');
  } else {
    const boundary = "------=_NextPart_" + Math.random().toString(36).substring(2);
    const header = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=UTF-8',
      '',
      body,
      ''
    ];
    
    const attachmentParts = attachments.map(file => [
      `--${boundary}`,
      `Content-Type: ${file.type}; name="${file.name}"`,
      `Content-Description: ${file.name}`,
      `Content-Disposition: attachment; filename="${file.name}"; size=${file.size};`,
      'Content-Transfer-Encoding: base64',
      '',
      file.base64,
      ''
    ].join('\n'));
    
    message = header.join('\n') + attachmentParts.join('') + `--${boundary}--`;
  }

  const raw = btoa(unescape(encodeURIComponent(message)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw }),
  });
  
  if (!res.ok) {
    const e = await res.json();
    throw new Error(e.error?.message || "Send failed");
  }
  return res.json();
}

// ─── Small Components ──────────────────────────────────────────
function GmailBar({ user, onDisconnect }) {
  if (!user) return null;
  return (
    <div className="gmail-bar">
      <div className="gmail-bar-info"><span>✉</span><strong>Gmail:</strong> {user.email} <span style={{ color: "var(--text-muted)" }}>— Send emails directly</span></div>
      <button className="gmail-disc" onClick={onDisconnect}>Disconnect</button>
    </div>
  );
}

function SendModal({ msg, subj, gmailUser, token, onClose }) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState(subj || "");
  const [body, setBody] = useState(msg || "");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [files, setFiles] = useState([]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const totalSize = [...files, ...selectedFiles].reduce((acc, f) => acc + f.size, 0);
    
    if (totalSize > 20 * 1024 * 1024) {
      setStatus({ t: "err", m: "Total attachment size cannot exceed 20MB." });
      return;
    }
    
    setFiles(prev => [...prev, ...selectedFiles]);
    e.target.value = ""; // Reset input
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const send = async () => {
    if (!to.trim() || !subject.trim() || !body.trim()) { setStatus({ t: "err", m: "Please fill To, Subject, and Message." }); return; }
    setLoading(true); setStatus(null);
    try {
      const processedAttachments = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          type: file.type,
          size: file.size,
          base64: await fileToBase64(file)
        }))
      );
      
      await sendEmail({ 
        token, 
        to, 
        subject, 
        body, 
        from: gmailUser.email,
        attachments: processedAttachments
      });
      
      setStatus({ t: "ok", m: `Sent to ${to} ✓` });
      setFiles([]);
    } catch (e) {
      setStatus({ t: "err", m: e.message });
    }
    setLoading(false);
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <div className="modal-title">✉ Send via Gmail</div>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="sender-row">
            <div className="s-avatar">{gmailUser.email[0].toUpperCase()}</div>
            <span><strong>From:</strong> {gmailUser.email}</span>
          </div>
          <div className="input-group"><label>To *</label><input className="input" placeholder="recipient@company.com" value={to} onChange={e => setTo(e.target.value)} /></div>
          <div className="input-group"><label>Subject *</label><input className="input" placeholder="Quick intro" value={subject} onChange={e => setSubject(e.target.value)} /></div>
          <div className="input-group"><label>Message *</label><textarea className="textarea" style={{ minHeight: 140 }} value={body} onChange={e => setBody(e.target.value)} /></div>
          
          <div className="attachment-zone">
            <input type="file" id="file-upload" multiple style={{ display: "none" }} onChange={handleFileChange} />
            <label htmlFor="file-upload" className="attachment-label">
              <span>📎</span> Add Attachments (Max 20MB)
            </label>
            
            {files.length > 0 && (
              <div className="file-list">
                {files.map((f, i) => (
                  <div key={i} className="file-item">
                    <div className="file-info">
                      <span>📄</span>
                      <span className="file-name">{f.name}</span>
                      <span className="file-size">({formatSize(f.size)})</span>
                    </div>
                    <button className="btn-remove" onClick={() => removeFile(i)}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {status && <div className={`send-status ${status.t}`}>{status.m}</div>}
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" style={{ fontSize: "0.82rem" }} onClick={onClose}>Cancel</button>
          <button className="btn btn-gmail" style={{ fontSize: "0.82rem" }} onClick={send} disabled={loading}>{loading ? "Sending…" : "✉ Send Email"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Gmail Setup Page ─────────────────────────────────────────
function GmailPage({ gmailUser, onConnect, onDisconnect }) {
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const popRef = useRef(null);

  const connect = () => {
    setError(""); setConnecting(true);
    const url = buildOAuthUrl();
    popRef.current = window.open(url, "gmailOAuth", "width=500,height=640,scrollbars=yes");
    const poll = setInterval(() => {
      try {
        if (popRef.current?.closed) { clearInterval(poll); setConnecting(false); return; }
        const hash = popRef.current?.location?.hash;
        if (hash?.includes("access_token")) {
          const token = new URLSearchParams(hash.replace("#", "")).get("access_token");
          if (token) {
            clearInterval(poll); popRef.current.close();
            getGmailUser(token).then(info => { onConnect({ token, user: info }); setConnecting(false); })
              .catch(() => { setError("Could not fetch Gmail info. Please try again."); setConnecting(false); });
          }
        }
      } catch {}
    }, 600);
    setTimeout(() => { clearInterval(poll); setConnecting(false); }, 120000);
  };

  return (
    <div className="page gmail-page">
      <div className="gmail-page-hero">
        <div className="gmail-logo-big">✉</div>
        <div className="page-title" style={{ marginBottom: 8 }}>Connect Gmail</div>
        <div className="page-sub" style={{ maxWidth: 400, margin: "0 auto" }}>
          Send cold emails directly from the app using your Gmail account. Secure OAuth 2.0 — no passwords stored.
        </div>
      </div>

      {gmailUser ? (
        <div className="card connected-card">
          <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>✓</div>
          <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "1.1rem", color: "var(--success)", marginBottom: 8 }}>Gmail Connected!</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: "1.5rem" }}>
            <div className="s-avatar" style={{ width: 36, height: 36, fontSize: "0.9rem" }}>{gmailUser.email[0].toUpperCase()}</div>
            <span style={{ color: "var(--text-mid)", fontSize: "0.9rem" }}>{gmailUser.email}</span>
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: "1.75rem", lineHeight: 1.6 }}>
            Go to <strong style={{ color: "var(--text)" }}>Generator</strong> → select <strong style={{ color: "var(--text)" }}>Cold Email</strong> → generate messages → click <strong style={{ color: "#FF6B5B" }}>✉ Send via Gmail</strong>
          </div>
          <button className="btn" style={{ background: "rgba(248,113,113,0.08)", color: "var(--danger)", border: "1px solid rgba(248,113,113,0.3)" }} onClick={onDisconnect}>
            Disconnect Gmail
          </button>
        </div>
      ) : (
        <div className="card" style={{ maxWidth: 420, margin: "0 auto", textAlign: "center", padding: "2.5rem 2rem" }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.7 }}>
              Click below to sign in with your Google account. We only request permission to <strong style={{ color: "var(--text)" }}>send emails</strong> on your behalf.
            </div>
          </div>

          {/* Google Sign-in Button */}
          <button
            onClick={connect}
            disabled={connecting}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
              gap: 12, padding: "12px 20px", borderRadius: "var(--radius)",
              background: "#fff", border: "1px solid #dadce0", cursor: connecting ? "not-allowed" : "pointer",
              opacity: connecting ? 0.7 : 1, transition: "all 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", fontWeight: 500, color: "#3c4043",
            }}
            onMouseEnter={e => { if (!connecting) e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.2)"; }}
          >
            {/* Google Logo SVG */}
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            {connecting ? "Connecting…" : "Sign in with Google"}
          </button>

          {error && <div style={{ marginTop: 12, color: "var(--danger)", fontSize: "0.8rem", padding: "9px 12px", background: "rgba(248,113,113,0.07)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: "var(--radius)" }}>{error}</div>}

          <div style={{ marginTop: "1.25rem", fontSize: "0.72rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
            🔒 Secured by Google OAuth 2.0 · No passwords stored · Only gmail.send permission requested
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────
function HomePage({ onNavigate }) {
  return (
    <div className="home">
      <div className="hero">
        <h1 className="hero-title">
          Cold messages that
          <br />
          <em>get replies.</em>
        </h1>
        <p className="hero-desc">
          Craft personalized, highly-optimized outreach for any goal — jobs, leads, and
          partnerships. No noise, just the signal.
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => onNavigate("generator")}>
            Generate Message
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate("improve")}>
            Improve Existing
          </button>
          <button className="btn btn-gmail" onClick={() => onNavigate("gmail")}>
            ✉ Connect Gmail
          </button>
        </div>
      </div>
      
      <div className="minimal-section">
        <div className="minimal-block left">
          <div className="minimal-title">Goal-Based Context</div>
          <div className="minimal-desc">From job hunting to investor pitches, each approach is deliberately tailored to maximize conversion efficiently.</div>
        </div>
        
        <div className="minimal-block right">
          <div className="minimal-title">Platform Optimized</div>
          <div className="minimal-desc">LinkedIn, email, or cold call scripts — length, rhythm, and tone accurately shaped for every chosen platform.</div>
        </div>
        
        <div className="minimal-block center-offset">
          <div className="minimal-title">Iterative Variations</div>
          <div className="minimal-desc">Generate distinct variations dynamically to split-test language and find exactly what continuously resonates best.</div>
        </div>
      </div>
    </div>
  );
}

// ─── Generator Page ───────────────────────────────────────────
function GeneratorPage({ onSaveTemplate, gmailUser, token }) {
  const [goal, setGoal] = useState("");
  const [platform, setPlatform] = useState("");
  const [tone, setTone] = useState("professional");
  const [form, setForm] = useState({
    yourName: "",
    yourRole: "",
    recipientName: "",
    recipientRole: "",
    reason: "",
    context: "",
  });
  const [loading, setLoading] = useState(false);
  const [variations, setVariations] = useState([]);
  const [copied, setCopied] = useState(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);

  const getSubj = (t) => { const m = t.match(/^Subject:\s*(.+)/im); return m ? m[1].trim() : "Quick introduction"; };
  const getBody = (t) => t.replace(/^Subject:.*\n?/im, "").trim();

  const handleInput = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const generate = async () => {
    if (!goal || !platform || !form.yourName || !form.recipientName || !form.reason) {
      setError("Please fill in goal, platform, your name, recipient name, and reason.");
      return;
    }
    setError("");
    setLoading(true);
    setVariations([]);

    const isColdCall = platform === "coldcall";
    const platformLabel = PLATFORMS.find((p) => p.id === platform)?.label;
    const goalLabel = GOALS.find((g) => g.id === goal)?.label;

    const prompt = isColdCall
      ? `Generate a cold call script for the following:
Caller: ${form.yourName}, ${form.yourRole}
Prospect: ${form.recipientName}, ${form.recipientRole}
Goal: ${goalLabel}
Reason: ${form.reason}
Context: ${form.context || "None"}
Tone: ${tone}

Structure: Opening line, Value statement, Question, Call to action.
Return ONLY 3 variations separated by "---VARIATION---". Each variation should have sections labeled: OPENING:, VALUE:, QUESTION:, CTA:`
      : `Generate 3 cold outreach message variations for ${platformLabel} with the following details:
From: ${form.yourName}${form.yourRole ? `, ${form.yourRole}` : ""}
To: ${form.recipientName}${form.recipientRole ? `, ${form.recipientRole}` : ""}
Goal: ${goalLabel}
Tone: ${tone}
Reason for outreach: ${form.reason}
${form.context ? `Common context / mutual connection: ${form.context}` : ""}

Platform: ${platformLabel} — adapt length and format accordingly. LinkedIn/Twitter DMs should be concise (under 200 words). Emails can be longer with a subject line. WhatsApp should be very casual and brief.

Return ONLY the 3 message variations separated by "---VARIATION---". No preamble, no numbering, just the messages. For email, start each with "Subject: [subject line]" on the first line.`;

    try {
      const result = await callGroq(prompt);
      const parts = result
        .split("---VARIATION---")
        .map((s) => s.trim())
        .filter(Boolean);
      setVariations(parts.slice(0, 3));
    } catch (e) {
      setError(e?.message || "Failed to generate messages. Please try again.");
    }
    setLoading(false);
  };

  const copy = async (text, idx) => {
    await navigator.clipboard.writeText(text);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  const saveTemplate = (text, idx) => {
    const goalLabel = GOALS.find((g) => g.id === goal)?.label;
    const platformLabel = PLATFORMS.find((p) => p.id === platform)?.label;
    onSaveTemplate({
      id: Date.now() + idx,
      text,
      goal: goalLabel,
      platform: platformLabel,
      tone,
      recipientRole: form.recipientRole,
      savedAt: new Date().toLocaleDateString(),
    });
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Message Generator</div>
        <div className="page-sub">Fill in the details and get 3 optimized outreach variations</div>
      </div>

      <GmailBar user={gmailUser} onDisconnect={() => {}} />

      <div className="gen-layout">
        {/* LEFT: Inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="card">
            <div className="card-title">Outreach Goal</div>
            <div className="chip-grid">
              {GOALS.map((g) => (
                <button key={g.id} className={`chip ${goal === g.id ? "selected" : ""}`} onClick={() => setGoal(g.id)}>
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Platform</div>
            <div className="chip-grid">
              {PLATFORMS.map((p) => (
                <button key={p.id} className={`chip ${platform === p.id ? "selected" : ""}`} onClick={() => setPlatform(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Tone</div>
            <div className="chip-grid">
              {TONES.map((t) => (
                <button key={t.id} className={`chip ${tone === t.id ? "selected" : ""}`} onClick={() => setTone(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Personalization</div>

            <div className="input-row" style={{ marginBottom: 8 }}>
              <div className="input-group">
                <label>Your Name *</label>
                <input className="input" placeholder="Alex Carter" value={form.yourName} onChange={handleInput("yourName")} />
              </div>

              <div className="input-group">
                <label>Your Role / Company</label>
                <input className="input" placeholder="PM @ Stripe" value={form.yourRole} onChange={handleInput("yourRole")} />
              </div>
            </div>

            <div className="input-row" style={{ marginBottom: 8 }}>
              <div className="input-group">
                <label>Recipient Name *</label>
                <input className="input" placeholder="Sarah Kim" value={form.recipientName} onChange={handleInput("recipientName")} />
              </div>

              <div className="input-group">
                <label>Recipient Role / Company</label>
                <input className="input" placeholder="CTO @ Notion" value={form.recipientRole} onChange={handleInput("recipientRole")} />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 8 }}>
              <label>Reason for Outreach *</label>
              <textarea
                className="textarea"
                style={{ minHeight: 64 }}
                placeholder="I want to discuss a potential integration between our products..."
                value={form.reason}
                onChange={handleInput("reason")}
              />
            </div>

            <div className="input-group">
              <label>Common Context (mutual connection, event, interest)</label>
              <input className="input" placeholder="We both attended SaaStr 2024" value={form.context} onChange={handleInput("context")} />
            </div>
          </div>

          {error && (
            <div
              style={{
                color: "var(--danger)",
                fontSize: "0.82rem",
                padding: "10px 14px",
                background: "rgba(248,113,113,0.08)",
                border: "1px solid rgba(248,113,113,0.2)",
                borderRadius: "var(--radius)",
              }}
            >
              {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: "100%", justifyContent: "center", padding: "13px" }}
            onClick={generate}
            disabled={loading}
          >
            {loading ? "Generating..." : "✦ Generate Messages"}
          </button>
        </div>

        {/* RIGHT: Output */}
        <div className="output-area">
          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <div className="spinner-text">Crafting your personalized messages…</div>
            </div>
          ) : variations.length === 0 ? (
            <div className="output-placeholder">
              <div className="placeholder-icon">✦</div>
              <div className="placeholder-text">Your generated message variations will appear here</div>
            </div>
          ) : (
            variations.map((v, i) => {
              const isEmail = platform === "email";
              const subj = isEmail ? getSubj(v) : "";
              const body = isEmail ? getBody(v) : v;

              return (
                <div key={i} className="variation-card">
                  <div className="variation-header">
                    <span className="variation-tag">Variation {i + 1}</span>
                    <div className="variation-actions">
                      <button className={`icon-btn ${copied === i ? "copied" : ""}`} onClick={() => copy(v, i)}>
                        {copied === i ? "✓ Copied" : "⎘ Copy"}
                      </button>
                      <button className="icon-btn" onClick={() => saveTemplate(v, i)}>
                        ☆ Save
                      </button>
                      {isEmail && gmailUser && <button className="icon-btn gmail-btn" onClick={() => setModal({ msg: body, subj })}>✉ Send via Gmail</button>}
                      {isEmail && !gmailUser && <button className="icon-btn" style={{opacity:0.5,cursor:"default",borderStyle:"dashed"}} title="Connect Gmail first">✉ Connect Gmail</button>}
                    </div>
                  </div>
                  {isEmail && subj && <div className="subj-row"><strong>Subject:</strong> {subj}</div>}
                  <div className="variation-body">{body}</div>
                </div>
              );
            })
          )}
        </div>
      </div>
      {modal && gmailUser && <SendModal msg={modal.msg} subj={modal.subj} gmailUser={gmailUser} token={token} onClose={() => setModal(null)} />}
    </div>
  );
}

// ─── Improve Page ─────────────────────────────────────────────
function ImprovePage({ onSaveTemplate, gmailUser, token }) {
  const [original, setOriginal] = useState("");
  const [improved, setImproved] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState("linkedin");
  const [goal, setGoal] = useState("networking");
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);

  const improve = async () => {
    if (!original.trim()) {
      setError("Please paste a message to improve.");
      return;
    }
    setError("");
    setLoading(true);
    setImproved("");

    const goalLabel = GOALS.find((g) => g.id === goal)?.label;
    const platformLabel = PLATFORMS.find((p) => p.id === platform)?.label;
    const prompt = `Improve this cold outreach message to increase response rates. 
Platform: ${platformLabel}
Goal: ${goalLabel}
Original message:
---
${original}
---
Improve it for:
1. Clarity and conciseness
2. Better hook / opening
3. Clear value proposition
4. Compelling call to action
5. Platform-appropriate length and tone

Return ONLY the improved message, no commentary or explanation.`;

    try {
      const result = await callGroq(prompt);
      setImproved(result.trim());
    } catch (e) {
      setError(e?.message || "Failed to improve message. Please try again.");
    }
    setLoading(false);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(improved);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Improve Message</div>
        <div className="page-sub">Paste your existing draft and get an AI-optimized version</div>
      </div>

      <GmailBar user={gmailUser} onDisconnect={() => {}} />

      <div className="card" style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <div className="input-group" style={{ flex: 1 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Platform</label>
            <select className="select" value={platform} onChange={(e) => setPlatform(e.target.value)}>
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group" style={{ flex: 1 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Goal</label>
            <select className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>
              {GOALS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="card-title">Original Message</div>
          <textarea
            className="textarea"
            style={{ minHeight: 280, flex: 1 }}
            placeholder="Paste your existing cold outreach message here..."
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
          />
          {error && <div style={{ color: "var(--danger)", fontSize: "0.82rem" }}>{error}</div>}
          <button
            className="btn btn-primary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={improve}
            disabled={loading || !original.trim()}
          >
            {loading ? "Improving..." : "↑ Improve Message"}
          </button>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="card-title">Improved Version</div>
            {improved && (
              <div style={{ display: "flex", gap: 6 }}>
                <button className={`icon-btn ${copied ? "copied" : ""}`} onClick={copy}>
                  {copied ? "✓ Copied" : "⎘ Copy"}
                </button>
                <button
                  className="icon-btn"
                  onClick={() =>
                    onSaveTemplate({
                      id: Date.now(),
                      text: improved,
                      goal: GOALS.find((g) => g.id === goal)?.label,
                      platform: PLATFORMS.find((p) => p.id === platform)?.label,
                      tone: "improved",
                      savedAt: new Date().toLocaleDateString(),
                    })
                  }
                >
                  ☆ Save
                </button>
                {platform === "email" && gmailUser && <button className="icon-btn gmail-btn" onClick={() => setModal(true)}>✉ Send</button>}
              </div>
            )}
          </div>

          {loading ? (
            <div className="spinner-wrap" style={{ flex: 1 }}>
              <div className="spinner" />
              <div className="spinner-text">Rewriting for maximum impact…</div>
            </div>
          ) : improved ? (
            <div style={{ whiteSpace: "pre-wrap", fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text)", flex: 1 }}>
              {improved}
            </div>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.875rem" }}>
              Improved message will appear here
            </div>
          )}
        </div>
      </div>
      {modal && gmailUser && improved && <SendModal msg={improved} subj="Following up" gmailUser={gmailUser} token={token} onClose={() => setModal(false)} />}
    </div>
  );
}

// ─── Templates Page ───────────────────────────────────────────
function TemplatesPage({ templates, onDelete, onNavigate, gmailUser, token }) {
  const [copied, setCopied] = useState(null);
  const [modal, setModal] = useState(null);

  const copy = async (text, id) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="page">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div className="page-title">Saved Templates</div>
          <div className="page-sub">
            {templates.length} saved message{templates.length !== 1 ? "s" : ""}
          </div>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate("generator")}>
          + Generate New
        </button>
      </div>

      <div className="templates-grid">
        {templates.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">☆</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: "1rem", fontWeight: 600 }}>No saved templates yet</div>
            <div style={{ fontSize: "0.85rem", maxWidth: 280, lineHeight: 1.6 }}>
              Generate messages and click "Save" to store your favorites here.
            </div>
            <button className="btn btn-primary" onClick={() => onNavigate("generator")} style={{ marginTop: 8 }}>
              Generate Messages
            </button>
          </div>
        ) : (
          templates.map((t) => (
            <div key={t.id} className="template-card">
              <div className="template-meta">
                {t.goal && <span className="meta-tag">{t.goal}</span>}
                {t.platform && <span className="meta-tag">{t.platform}</span>}
                {t.tone && <span className="meta-tag">{t.tone}</span>}
              </div>
              <div className="template-preview">
                {t.text.slice(0, 160)}
                {t.text.length > 160 ? "…" : ""}
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Saved {t.savedAt}</div>
              <div className="template-footer">
                <button
                  className={`icon-btn ${copied === t.id ? "copied" : ""}`}
                  onClick={() => copy(t.text, t.id)}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  {copied === t.id ? "✓ Copied" : "⎘ Copy"}
                </button>
                {t.platform === "Cold Email" && gmailUser && (
                  <button className="icon-btn gmail-btn" onClick={() => setModal({ msg: t.text, subj: "Quick intro" })}>
                    ✉
                  </button>
                )}
                <button
                  className="icon-btn"
                  onClick={() => onDelete(t.id)}
                  style={{ color: "var(--danger)", borderColor: "rgba(248,113,113,0.3)" }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {modal && gmailUser && <SendModal msg={modal.msg} subj={modal.subj} gmailUser={gmailUser} token={token} onClose={() => setModal(null)} />}
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [toast, setToast] = useState("");
  const [gmail, setGmail] = useState(() => { try { const s = localStorage.getItem("gmail_s"); return s ? JSON.parse(s) : { user: null, token: null }; } catch { return { user: null, token: null }; } });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const saveTemplate = useCallback((t) => {
    setTemplates((prev) => [t, ...prev]);
    showToast("Template saved!");
  }, []);

  const deleteTemplate = useCallback((id) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const connectGmail = useCallback(({ token, user }) => {
    const s = { user, token };
    setGmail(s); try { localStorage.setItem("gmail_s", JSON.stringify(s)); } catch {}
    showToast(`Gmail connected: ${user.email}`);
  }, []);

  const disconnectGmail = useCallback(() => {
    setGmail({ user: null, token: null }); try { localStorage.removeItem("gmail_s"); } catch {}
    showToast("Gmail disconnected");
  }, []);

  const gmailProps = { gmailUser: gmail.user, token: gmail.token };

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <nav className="nav">
          <div className="nav-logo" onClick={() => { setPage("home"); setMenuOpen(false); }}>
            <span>✦</span> Cold<span>Outreach</span>
          </div>

          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? "✕" : "☰"}
          </button>

          <div className={`nav-right ${menuOpen ? "open" : ""}`}>
            <div className="nav-links">
              {[
                ["home", "Home"],
                ["generator", "Generator"],
                ["improve", "Improve"],
                ["templates", "Templates"],
                ["gmail", "Gmail"]
              ].map(([id, label]) => (
                <button 
                  key={id} 
                  className={`nav-link ${page === id ? "active" : ""}`} 
                  onClick={() => { setPage(id); setMenuOpen(false); }}
                >
                  {label}
                </button>
              ))}
            </div>
            
            <div className={`gmail-badge ${gmail.user?"on":"off"}`} onClick={() => { setPage("gmail"); setMenuOpen(false); }}>
              <div className="badge-dot"/>
              {gmail.user ? gmail.user.email.split("@")[0] : "Connect Gmail"}
            </div>
          </div>
        </nav>

        {page === "home" && <HomePage onNavigate={setPage} />}
        {page === "generator" && <GeneratorPage onSaveTemplate={saveTemplate} {...gmailProps} />}
        {page === "improve" && <ImprovePage onSaveTemplate={saveTemplate} {...gmailProps} />}
        {page === "templates" && (
          <TemplatesPage templates={templates} onDelete={deleteTemplate} onNavigate={setPage} {...gmailProps} />
        )}
        {page === "gmail" && <GmailPage gmailUser={gmail.user} onConnect={connectGmail} onDisconnect={disconnectGmail} />}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
