"use strict";

/* =========================================================
   CONFIG: edit these values
   ========================================================= */
const CONFIG = {
  name: "Ibnul",
  fullName: "Md. Ibnul Bin Kader Arnub",
  host: "sec-lab",
  email: "ibnul.ec@gmail.com",
  linkedin: "https://linkedin.com/in/rnb2kool",
  github: "https://github.com/rnb2kool",   // <-- change
  cvFile: "cv.pdf",                             // upload your CV to the repo with this name
  // Contact form delivery. Create a free form at https://formspree.io and paste its endpoint,
  // e.g. "https://formspree.io/f/abcdwxyz". Leave empty to fall back to the visitor's email app.
  formspreeEndpoint: "",
  // Optional: URL of your own serverless AI proxy (see worker.js). Leave empty to use the
  // built-in offline assistant, which answers from the knowledge base below.
  aiEndpoint: ""
};

/* =========================================================
   DOM + helpers
   ========================================================= */
const $out = document.getElementById("output");
const $in = document.getElementById("cmd");
const $prompt = document.getElementById("prompt");
const $term = document.getElementById("terminal");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scrollDown = () => { $term.scrollTop = $term.scrollHeight; };

function print(html = "", cls = "") {
  const div = document.createElement("div");
  div.className = ("line " + cls).trim();
  div.innerHTML = html;
  $out.appendChild(div);
  scrollDown();
  return div;
}

let mode = "shell";        // shell | ai | contact
let busy = false;
let skipBoot = false;
const history = [];
let hIndex = 0;
const contact = { step: 0, data: {} };
const aiHistory = [];

async function typeOut(text, cls = "ai") {
  const div = print("", cls);
  busy = true;
  for (let i = 0; i < text.length; i++) {
    div.textContent += text[i];
    if (i % 3 === 0) { scrollDown(); await sleep(6); }
  }
  scrollDown();
  busy = false;
  return div;
}

function setPrompt() {
  const contactLabels = ["name", "email", "message", "send? (y/n)"];
  $prompt.innerHTML = {
    shell: `<span class="p-user">guest</span>@<span class="p-host">${CONFIG.host}</span>:<span class="p-path">~</span>$`,
    ai: `<span class="p-ai">ai@ibnul</span> &gt;`,
    contact: `<span class="p-warn">${contactLabels[contact.step]}</span> &gt;`
  }[mode];
}

function echoLine(raw) {
  print(`${$prompt.innerHTML} ${esc(raw)}`);
}

const link = (url, label) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label || url)}</a>`;
const cmdLink = (name) => `<a class="cmd-name" data-cmd="${name}">${name}</a>`;

/* =========================================================
   Content
   ========================================================= */
const BANNER = String.raw`
 ___ ____  _   _ _   _ _
|_ _| __ )| \ | | | | | |
 | ||  _ \|  \| | | | | |
 | || |_) | |\  | |_| | |___
|___|____/|_| \_|\___/|_____|
`;

function showBanner() {
  print(esc(BANNER), "banner");
  print("[ IBNUL :: SEC-LAB ]", "banner-sm");
  print(`<span class="h">${CONFIG.name}</span>
<span class="dim">PhD Researcher in Cybersecurity</span>

Welcome, guest. Type ${cmdLink("help")} to see available commands, or ${cmdLink("ask")} to talk to my AI assistant.
`);
}

const FILES = {
  "about.txt": "whoami",
  "experience.log": "experience",
  "education.md": "education",
  "skills.json": "skills",
  "certs.txt": "certs",
  "research.md": "research",
  "publications.bib": "publications",
  "achievements.txt": "achievements",
  "liverpool.txt": "liverpool",
  "contact.sh": "contact",
  "cv.pdf": "cv"
};

/* =========================================================
   Commands
   ========================================================= */
const COMMANDS = {
  help: {
    desc: "List available commands",
    run() {
      const rows = Object.entries(COMMANDS)
        .filter(([, c]) => !c.hidden)
        .map(([n, c]) => `  <a class="cmd-name" data-cmd="${n}">${n.padEnd(13)}</a><span class="dim">${c.desc}</span>`)
        .join("\n");
      print(`<span class="h">Available commands</span>
${rows}

<span class="dim">Tips: ↑/↓ history · Tab autocomplete · Ctrl+L clear · Ctrl+C cancel · click any command</span>`);
    }
  },

  whoami: {
    desc: "Who is behind this terminal",
    run() {
      print(`<span class="dim">you are guest. This machine belongs to:</span>

<span class="h">${CONFIG.name}</span>  <span class="dim">${CONFIG.fullName}</span>
  role      PhD Researcher, Computer Science @ Victoria University of Wellington
  focus     Adversarial ML · CAN bus intrusion detection · Detection engineering
  previous  7+ years in IT and banking cybersecurity (SOC, CTI, VAPT, SIEM, risk, audit)
  location  Wellington, New Zealand
  status    <span class="ok">● open to any cybersecurity role in NZ</span>`);
    }
  },

  experience: {
    desc: "Professional experience",
    run() {
      print(`<span class="h">── Experience ──────────────────────────────</span>

<span class="accent">BRAC Bank PLC</span>  <span class="dim">Feb 2025 – Aug 2025</span>
Associate Manager, Cyber Threat Intelligence & SOC
  › 24x7 Level 2 SOC monitoring, incident investigation and root cause analysis
    across SIEM, SOAR, XDR and honeypot platforms
  › Wrote new detection use cases and fixed noisy correlation rules
  › Threat hunting, vulnerability analysis, ISO/IEC 27001 audit evidence

<span class="accent">Islami Bank Bangladesh PLC</span>  <span class="dim">Dec 2019 – Feb 2025</span>
Officer, Information & Risk Management Division
  › Enterprise IT risk assessments across 141+ applications, systems and servers
  › Supported ISO/IEC 27001, PCI DSS, third-party, PwC and Bangladesh Bank audits
  › VAPT of web apps, mobile apps and network infrastructure
  › Implemented IBM QRadar SIEM; led ISO 27001 policy alignment & PCI DSS initiatives
  › Dark Web exposure and threat intelligence monitoring

<span class="accent">Suprov Spinning Limited</span>  <span class="dim">Jun 2017 – Mar 2019</span>
Assistant Engineer & IT Officer
  › IT support across hardware, software and networks; inventory & usage reporting`);
    }
  },

  education: {
    desc: "Academic background",
    run() {
      print(`<span class="h">── Education ───────────────────────────────</span>
  PhD, Computer Science          Victoria University of Wellington   2025 – present
  MBA, Finance                   Bangladesh University of Professionals   CGPA 3.84
  M.Sc. Engg., EEE               American International University-Bangladesh   CGPA 3.81
  B.Sc., EEE                     American International University-Bangladesh   CGPA 3.65`);
    }
  },

  skills: {
    desc: "Technical skills & tooling",
    run() {
      print(`<span class="h">── Skills ──────────────────────────────────</span>
<span class="accent">SIEM / SOAR</span>     IBM QRadar · Splunk · LogRhythm · Wazuh/ELK · Swimlane SOAR
<span class="accent">EDR / XDR</span>       CrowdStrike · Trellix
<span class="accent">Network</span>         Palo Alto NGFW · Fortinet · Zscaler · Forcepoint DLP
<span class="accent">VAPT</span>            Burp Suite · OWASP ZAP · Nessus · Qualys · OpenVAS · Acunetix · HCL AppScan · MobSF
<span class="accent">Threat Intel</span>    Mandiant · Cyble · honeypots · Dark Web monitoring
<span class="accent">Cloud</span>           AWS · Azure
<span class="accent">GRC</span>             ISO/IEC 27001 · PCI DSS · IT risk assessment · audit support
<span class="accent">Code / Research</span> Python · C/C++ · machine learning · CARLA simulator · VMware ESXi`);
    }
  },

  certs: {
    desc: "Certifications",
    run() {
      const list = [
        "Microsoft Cybersecurity Architect Expert (SC-100)",
        "Microsoft Security Operations Analyst (SC-200)",
        "AWS Certified Solutions Architect, Associate",
        "ISO/IEC 27001 Lead Auditor, PECB",
        "ISO/IEC 27001:2022 Lead Implementer",
        "CEH (Master), EC-Council",
        "Certified SOC Analyst, EC-Council",
        "C)PTE, Mile2",
        "RHCSA, Red Hat",
        "CRPO, EU Cyber Academy",
        "CNSP, The SecOps Group",
        "APIsec Certified Practitioner",
        "Oracle Cloud Infrastructure Foundations",
        "ISO/IEC 20000 ITSM Associate"
      ];
      print(`<span class="h">── Certifications ──────────────────────────</span>\n` +
        list.map((c) => `  <span class="ok">[✔]</span> ${c}`).join("\n"));
    }
  },

  research: {
    desc: "Current PhD research",
    run() {
      print(`<span class="h">── Research ────────────────────────────────</span>
<span class="accent">Adversarial robustness of intrusion detection for autonomous vehicles</span>

The computers in a car talk over the CAN bus, and nothing on the bus checks who
sent a message. Intrusion detection systems try to catch the fake ones. I test
whether an attacker who knows about the detector can get past it, and what it
would take to stop them.

My first paper was on GPS spoofing, tested in the CARLA simulator: ${cmdLink("publications")}
To get in touch, run ${cmdLink("contact")}.`);
    }
  },

  publications: {
    desc: "Published papers",
    run() {
      print(`<span class="h">── Publications ────────────────────────────</span>
<span class="dim">[1] 2026 · Conference paper · IEEE ITNAC</span>
<span class="accent">Evaluation of GPS Spoofing Attacks on Autonomous Vehicles</span>
<span class="ok">M. I. B. K. Arnub</span>, M. Khouzani and I. Welch
2026 IEEE 36th International Telecommunication Networks and Applications
Conference (ITNAC), Melbourne, Australia, 2026, pp. 1–8.
DOI: ${link("https://doi.org/10.1109/ITNAC71859.2026.11846611", "10.1109/ITNAC71859.2026.11846611")}`);
    }
  },

  achievements: {
    desc: "Awards & scholarships",
    run() {
      print(`<span class="h">── Achievements ────────────────────────────</span>
  * Wellington Doctoral Scholarship
  * ISACA Digital Trust Scholarship
  * Cum Laude Award
  * Dean's Award
  * 4th place out of 165 groups, Smart EV Project

<span class="h">── Affiliations ────────────────────────────</span>
  IEEE NZ Central Section · IEEE VTS & ITSS Member · IEEE Young Professionals`);
    }
  },

  liverpool: {
    desc: "Off duty: Liverpool FC",
    run() {
      print(`<span class="lfc">── Liverpool FC ────────────────────────────</span>
  Supporter since 2005. <span class="lfc">YNWA</span>
  Diogo Jota, forever our No. 20.

<span class="dim">Want the terminal in red? Run</span> ${cmdLink("theme red")}`);
    }
  },

  ask: {
    desc: "Chat with IBNUL-AI (e.g. ask what is your research?)",
    async run(args) {
      if (args.length) await answer(args.join(" "));
      else startAI();
    }
  },

  contact: {
    desc: "Send me a message (interactive)",
    run() { startContact(); }
  },

  socials: {
    desc: "Email, LinkedIn, GitHub",
    run() {
      print(`  email     ${link("mailto:" + CONFIG.email, CONFIG.email)}
  linkedin  ${link(CONFIG.linkedin)}
  github    ${link(CONFIG.github)}`);
    }
  },

  cv: {
    desc: "Open my CV (PDF)",
    run() {
      print(`Opening ${link(CONFIG.cvFile, CONFIG.cvFile)} ...`, "dim");
      window.open(CONFIG.cvFile, "_blank", "noopener");
    }
  },

  ls: {
    desc: "List files",
    run() {
      print(Object.keys(FILES).map((f) => `<span class="accent">${f}</span>`).join("   "));
    }
  },

  cat: {
    desc: "Read a file (e.g. cat about.txt)",
    run(args) {
      const f = args[0];
      if (!f) return print("usage: cat &lt;file&gt;, try " + cmdLink("ls"), "warn");
      const target = FILES[f];
      if (!target) return print(`cat: ${esc(f)}: No such file or directory`, "err");
      COMMANDS[target].run([]);
    }
  },

  theme: {
    desc: "Switch colour: green | blue | cyan | red",
    run(args) {
      const t = (args[0] || "").toLowerCase();
      const themes = ["green", "blue", "cyan", "red"];
      if (!themes.includes(t)) return print(`usage: theme &lt;${themes.join(" | ")}&gt;`, "warn");
      document.getElementById("window").dataset.theme = t;
      print(`Theme set to ${t}.`, "ok");
    }
  },

  history: {
    desc: "Show command history",
    run() {
      print(history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n") || "(empty)", "dim");
    }
  },

  banner: { desc: "Show the banner", run: showBanner },

  date: { desc: "Current date & time", run() { print(new Date().toString()); } },

  echo: { desc: "Print text", run(args) { print(esc(args.join(" "))); } },

  clear: { desc: "Clear the screen", run() { $out.innerHTML = ""; } },

  /* ---- hidden aliases ---- */
  papers: { hidden: true, run() { COMMANDS.publications.run(); } },
  lfc: { hidden: true, run() { COMMANDS.liverpool.run(); } },
  ynwa: { hidden: true, run() { COMMANDS.liverpool.run(); } },

  /* ---- hidden easter eggs ---- */
  sudo: {
    hidden: true,
    run(args) {
      if (args.join(" ").toLowerCase() === "hire-me" || args.join(" ").toLowerCase() === "hire ibnul") {
        print(`<span class="ok">[sudo] access granted.</span>
Good call. Opening ${cmdLink("contact")}...`);
        setTimeout(startContact, 600);
      } else {
        print("guest is not in the sudoers file. This incident will be reported. 👀", "err");
      }
    }
  },
  rm: { hidden: true, run() { print("Nice try. Integrity monitoring blocked that. 🛡️", "err"); } },
  exit: { hidden: true, run() { print("There is no escape. Try " + cmdLink("contact") + " instead 😉", "dim"); } },
  pwd: { hidden: true, run() { print("/home/guest"); } },
  hack: {
    hidden: true,
    async run() {
      busy = true;
      for (const s of ["Scanning ports...", "Bypassing firewall...", "Escalating privileges...", "Access denied. Just kidding, ethical hackers only here. 🙂"]) {
        print(s, s.startsWith("Access") ? "warn" : "dim");
        await sleep(450);
      }
      busy = false;
    }
  }
};

function notFound(name) {
  const guess = Object.keys(COMMANDS).find((c) => !COMMANDS[c].hidden && (c.startsWith(name) || name.startsWith(c)));
  print(`command not found: ${esc(name)}` + (guess ? `. Did you mean ${cmdLink(guess)}?` : `. Type ${cmdLink("help")}.`), "err");
}

/* =========================================================
   AI assistant
   ========================================================= */
const KB = [
  {
    keys: ["hello", "hi", "hey", "kia ora", "greetings", "yo"],
    answer: "Kia ora! What would you like to know?"
  },
  {
    keys: ["paper", "papers", "publication", "publish", "published", "itnac", "gps", "spoofing", "doi"],
    answer: "One paper so far, \"Evaluation of GPS Spoofing Attacks on Autonomous Vehicles\", with M. Khouzani and Ian Welch. It was at IEEE ITNAC 2026 in Melbourne and there's a link in the Research section."
  },
  {
    keys: ["liverpool", "lfc", "football", "soccer", "ynwa", "anfield", "club", "team", "hobby", "hobbies"],
    answer: "Liverpool, since 2005. YNWA!"
  },
  {
    keys: ["research", "phd", "thesis", "can bus", "bus", "ids", "adversarial", "vehicle", "automotive", "autonomous", "car", "carla", "machine", "ml"],
    answer: "I test attacks on the intrusion detection systems used in cars. The computers in a car send messages over the CAN bus and nothing checks who sent them, so a detector has to spot the fakes. I look at whether an attacker who knows about the detector can still get past it."
  },
  {
    keys: ["experience", "banking", "penetration", "pentest", "vapt", "audit", "risk", "incident", "hunting", "work", "worked", "bank", "brac", "islami", "soc", "career", "previous", "background"],
    answer: "I was at Islami Bank for about five years doing risk assessments, penetration testing, ISO 27001 and PCI DSS audits, dark web monitoring and the QRadar SIEM. Then I moved to BRAC Bank as an Associate Manager in the SOC and threat intelligence team, where I did Level 2 monitoring, investigations, detection rules and threat hunting. My first job was IT support."
  },
  {
    keys: ["skill", "skills", "tool", "tools", "siem", "splunk", "qradar", "stack", "technology", "tech", "python", "cloud", "aws", "azure"],
    answer: "I implemented QRadar at Islami Bank, and I've worked with Splunk, LogRhythm, Wazuh, CrowdStrike and Trellix too. For testing I use Burp Suite, ZAP, Nessus and Qualys. There's a longer list in the Skills section. These days it's mostly Python and the CARLA simulator for my PhD."
  },
  {
    keys: ["cert", "certification", "certified", "microsoft", "sc-100", "sc-200", "sc100", "sc200", "sc", "ceh", "iso", "27001", "rhcsa", "qualification"],
    answer: "I have 14. For SOC work the relevant ones are SC-200 and Certified SOC Analyst, and I also have SC-100, CEH (Master), RHCSA, AWS Solutions Architect Associate and both ISO 27001 Lead Auditor and Lead Implementer. The rest are in the Certifications section."
  },
  {
    keys: ["education", "degree", "study", "studied", "university", "mba", "msc", "bsc", "gpa"],
    answer: "I'm doing a PhD in Computer Science at Victoria University of Wellington, which I started in 2025. Before that I did an MBA in Finance, and a master's and bachelor's in Electrical and Electronic Engineering."
  },
  {
    keys: ["open to work", "looking for work", "hire", "hiring", "available", "availability", "role", "roles", "job", "looking", "open", "opportunity", "opportunities", "position", "want", "intern", "internship", "graduate"],
    answer: "Yes, I'm looking now. Any security role in New Zealand is fine, whether it's SOC, pentesting, threat intel, cloud, GRC or research. My email is ibnul.ec@gmail.com."
  },
  {
    keys: ["contact", "email", "reach", "linkedin", "message", "connect", "talk"],
    answer: "Email me at ibnul.ec@gmail.com, or find me on LinkedIn at linkedin.com/in/rnb2kool."
  },
  {
    keys: ["where", "location", "based", "wellington", "zealand", "nz", "live"],
    answer: "Wellington, New Zealand."
  },
  {
    keys: ["award", "awards", "scholarship", "achievement", "achievements", "prize"],
    answer: "The Wellington Doctoral Scholarship, the ISACA Digital Trust Scholarship, a Cum Laude Award, a Dean's Award, and 4th place out of 165 groups for a Smart EV project."
  },
  {
    keys: ["language", "languages", "speak", "english", "bangla"],
    answer: "Bangla is my first language, and I work in English."
  },
  {
    keys: ["cv", "resume"],
    answer: "There's a 'Read my CV' button near the top of the page."
  },
  // Keep this last: specific topics above win a tie
  {
    keys: ["who", "about", "yourself", "introduce", "summary"],
    answer: "I'm Ibnul. I'm doing a PhD on car security in Wellington, and before this I worked in security at two banks in Bangladesh."
  }
];

function localAnswer(q) {
  const lower = q.toLowerCase();
  const tokens = lower.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  let best = null, bestScore = 0;
  for (const entry of KB) {
    let score = 0;
    for (const k of entry.keys) {
      if (k.includes(" ")) { if (lower.includes(k)) score += 2; }
      else if (tokens.some((t) => t === k || (k.length > 3 && t.startsWith(k)))) score += 1;
    }
    if (score > bestScore) { bestScore = score; best = entry; }
  }
  return best
    ? best.answer
    : "I don't have an answer for that one. Try asking about my research, work, tools or certifications, or email me at ibnul.ec@gmail.com.";
}

function startAI() {
  mode = "ai";
  print(`<span class="h">IBNUL-AI </span>
Ask about my research, work, tools, certifications or the jobs I'm after.
Type <span class="accent">exit</span> to return to the shell, or <span class="accent">contact</span> to message him.`);
  setPrompt();
}

async function aiStep(line) {
  if (!line) return;
  const l = line.toLowerCase();
  if (["exit", "quit", "bye", "q"].includes(l)) {
    mode = "shell"; print("AI session closed.", "dim"); return setPrompt();
  }
  if (l === "clear") return COMMANDS.clear.run();
  if (l === "contact") { mode = "shell"; return startContact(); }
  await answer(line);
}

async function getReply(q) {
  let reply = null;
  if (CONFIG.aiEndpoint) {
    try {
      const res = await fetch(CONFIG.aiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history: aiHistory.slice(-6) })
      });
      if (res.ok) reply = (await res.json()).reply || null;
    } catch (_) { /* fall through to offline assistant */ }
  }
  if (!reply) { await sleep(400); reply = localAnswer(q); }
  aiHistory.push({ role: "user", content: q }, { role: "assistant", content: reply });
  return reply;
}

async function answer(q) {
  busy = true;
  const thinking = print("analysing query", "dim thinking");
  const reply = await getReply(q);
  thinking.remove();
  await typeOut(reply);
}

// "Ask my AI assistant" section on the page
const $askInput = document.getElementById("ask-input");
const $askA = document.getElementById("ask-a");
let askId = 0;
async function askOnPage(q) {
  if (!q) return $askInput.focus();
  const id = ++askId;
  document.getElementById("ask-q").textContent = q;
  $askA.textContent = "Thinking...";
  const reply = await getReply(q);
  if (id === askId) $askA.textContent = reply;
}
document.getElementById("ask-form").addEventListener("submit", (e) => {
  e.preventDefault();
  askOnPage($askInput.value.trim());
  $askInput.value = "";
});
document.getElementById("chips").addEventListener("click", (e) => {
  const chip = e.target.closest("button");
  if (chip) askOnPage(chip.textContent);
});

/* =========================================================
   Interactive contact form
   ========================================================= */
function startContact() {
  mode = "contact";
  contact.step = 0;
  contact.data = {};
  print(`<span class="h">Send me a message</span>
Answer the prompts below. Type <span class="accent">cancel</span> at any time to abort.`);
  setPrompt();
}

function endContact(msg, cls = "dim") {
  mode = "shell";
  print(msg, cls);
  setPrompt();
}

async function contactStep(line) {
  if (line.toLowerCase() === "cancel") return endContact("Transmission aborted.");
  switch (contact.step) {
    case 0:
      if (!line) return print("Name can't be empty.", "err");
      contact.data.name = line.slice(0, 100);
      contact.step = 1;
      break;
    case 1:
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(line)) return print("That doesn't look like a valid email address.", "err");
      contact.data.email = line.slice(0, 200);
      contact.step = 2;
      break;
    case 2:
      if (line.length < 5) return print("That's a bit short. Can you add some detail?", "err");
      contact.data.message = line.slice(0, 5000);
      contact.step = 3;
      print(`<span class="dim">── preview ──</span>
  from     ${esc(contact.data.name)} &lt;${esc(contact.data.email)}&gt;
  message  ${esc(contact.data.message)}`);
      break;
    case 3:
      if (/^y(es)?$/i.test(line)) return sendMessage();
      return endContact("Message discarded.");
  }
  setPrompt();
}

async function sendMessage() {
  const { name, email, message } = contact.data;
  if (CONFIG.formspreeEndpoint) {
    busy = true;
    print("Sending", "dim thinking");
    try {
      const res = await fetch(CONFIG.formspreeEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message, _subject: `Portfolio contact from ${name}` })
      });
      busy = false;
      if (res.ok) return endContact("✔ Message delivered. Ibnul will get back to you soon.", "ok");
      throw new Error(String(res.status));
    } catch (_) {
      busy = false;
      print("That didn't send. Opening your email app instead.", "warn");
    }
  }
  const subject = encodeURIComponent(`Portfolio contact from ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name} (${email})`);
  window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
  endContact("Opening your email client with the message pre-filled...", "ok");
}

/* =========================================================
   Input handling
   ========================================================= */
async function runLine(raw) {
  const line = raw.trim();
  echoLine(mode === "contact" && contact.step === 1 ? line : raw);
  if (mode === "contact") return contactStep(line);
  if (mode === "ai") return aiStep(line);
  if (!line) return;
  history.push(line);
  hIndex = history.length;
  const [name, ...args] = line.split(/\s+/);
  const cmd = COMMANDS[name.toLowerCase()];
  if (cmd) await cmd.run(args, line);
  else notFound(name);
}

function autocomplete() {
  if (mode !== "shell") return;
  const v = $in.value.trim();
  if (!v) return;
  const parts = v.split(/\s+/);
  if (parts.length === 2 && parts[0] === "cat") {
    const m = Object.keys(FILES).filter((f) => f.startsWith(parts[1]));
    if (m.length === 1) $in.value = `cat ${m[0]}`;
    else if (m.length > 1) { echoLine(v); print(m.join("   "), "dim"); }
    return;
  }
  const matches = Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden && c.startsWith(v.toLowerCase()));
  if (matches.length === 1) $in.value = matches[0] + " ";
  else if (matches.length > 1) { echoLine(v); print(matches.join("   "), "dim"); }
}

$in.addEventListener("keydown", async (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    if (busy) return;
    const v = $in.value;
    $in.value = "";
    await runLine(v);
  } else if (e.key === "ArrowUp") {
    if (mode !== "shell" || !history.length) return;
    e.preventDefault();
    hIndex = Math.max(0, hIndex - 1);
    $in.value = history[hIndex];
  } else if (e.key === "ArrowDown") {
    if (mode !== "shell" || !history.length) return;
    e.preventDefault();
    hIndex = Math.min(history.length, hIndex + 1);
    $in.value = history[hIndex] || "";
  } else if (e.key === "Tab") {
    e.preventDefault();
    autocomplete();
  } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
    e.preventDefault();
    $out.innerHTML = "";
  } else if (e.ctrlKey && e.key.toLowerCase() === "c" && !window.getSelection().toString()) {
    e.preventDefault();
    echoLine($in.value + "^C");
    $in.value = "";
    if (mode !== "shell") { mode = "shell"; print("Cancelled.", "dim"); setPrompt(); }
  }
});

// Click a command link (in output or quick bar) to run it
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-cmd]");
  if (el) {
    e.preventDefault();
    skipBoot = true;
    if (busy) return;
    if (mode !== "shell") { mode = "shell"; setPrompt(); }
    await runLine(el.dataset.cmd);
    $in.focus({ preventScroll: true });
    return;
  }
  // Focus the input when clicking the terminal (unless selecting text or clicking a link)
  if (e.target.closest("#terminal") && !e.target.closest("a") && !window.getSelection().toString()) {
    $in.focus({ preventScroll: true });
  }
});
$in.addEventListener("keydown", () => { skipBoot = true; }, { once: true });

/* =========================================================
   Boot sequence
   ========================================================= */
async function boot() {
  busy = true;
  setPrompt();
  const lines = [
    "Initialising secure kernel",
    "Loading threat intelligence feeds",
    "Mounting /home/ibnul/research",
    "Starting CAN bus intrusion detection service",
    "Applying firewall rules",
    "Session ready"
  ];
  for (const l of lines) {
    print(`<span class="ok">[  OK  ]</span> ${l}`, "dim");
    if (!skipBoot) await sleep(170);
  }
  print("");
  showBanner();
  busy = false;
}

// Start the terminal when it scrolls into view
new IntersectionObserver((entries, observer) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  observer.disconnect();
  boot();
}).observe(document.getElementById("window"));
