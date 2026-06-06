// Med-Assist Shadow - Application Logic & Speech Systems

// State Variables
let activePatientId = "PAT-8092";
let activeScenarioKey = "cat5";
let isPlaying = false;
let sessionTimeSeconds = 0;
let timerInterval = null;
let dialogueIndex = 0;
let dialogueTimeouts = [];

// Live API & Settings State
let geminiApiKey = localStorage.getItem("med_assist_gemini_key") || "";
let isLiveMode = localStorage.getItem("med_assist_live_mode") === "true";
let liveSpeaker = "Therapist"; // "Therapist" or "Patient"
let liveTranscriptHistory = [];
let speechRecognition = null;
let isRecognitionRunning = false;

// Audio & Visualizer Variables
let audioCtx = null;
let analyser = null;
let dataArray = null;
let micStream = null;
let animationId = null;
let isMicActive = false;
let simulatedAudioVolume = 0; // used to animate waveform when TTS is talking

// Speech Recognition & Synthesis
let synthesisVoices = [];
let isSpeaking = false;

// DOM Elements
const patientSelector = document.getElementById("patient-selector");
const scenarioSelector = document.getElementById("scenario-selector");
const btnLoadScenario = document.getElementById("btn-load-scenario");
const btnPlaySession = document.getElementById("btn-play-session");
const btnPauseSession = document.getElementById("btn-pause-session");
const btnResetSession = document.getElementById("btn-reset-session");
const micToggleBtn = document.getElementById("mic-toggle-btn");
const micIcon = document.getElementById("mic-icon");
const sessionTimeDisplay = document.getElementById("session-time");
const visualizerStatus = document.getElementById("visualizer-status");
const vocalPacingTag = document.getElementById("vocal-pacing-tag");
const modeValDisplay = document.getElementById("mode-val");

// Theme and Voice Override Controls
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeToggleIcon = document.getElementById("theme-toggle-icon");
const voiceSelector = document.getElementById("voice-selector");
let selectedVoiceName = "default";

// Settings Modal Elements
const settingsBtn = document.getElementById("settings-btn");
const settingsModal = document.getElementById("settings-modal");
const btnCloseSettings = document.getElementById("btn-close-settings");
const btnSaveSettings = document.getElementById("btn-save-settings");
const btnTestApi = document.getElementById("btn-test-api");
const apiKeyInput = document.getElementById("api-key-input");
const liveModeCheckbox = document.getElementById("live-mode-checkbox");
const testStatusDisplay = document.getElementById("test-status");

// Live Speaker Elements
const liveSpeakerControl = document.getElementById("live-speaker-control");
const btnSpeakerTherapist = document.getElementById("btn-speaker-therapist");
const btnSpeakerPatient = document.getElementById("btn-speaker-patient");

// EHR Elements
const patientName = document.getElementById("patient-name");
const patientMeta = document.getElementById("patient-meta");
const patientIdDisplay = document.getElementById("patient-id");
const baselineTriage = document.getElementById("baseline-triage");
const medCompliance = document.getElementById("med-compliance");
const patientDiagnoses = document.getElementById("patient-diagnoses");
const patientMedications = document.getElementById("patient-medications");
const patientTriggers = document.getElementById("patient-triggers");
const safetyGrounding = document.getElementById("safety-grounding");
const safetyDeescalation = document.getElementById("safety-deescalation");
const safetyCrisis = document.getElementById("safety-crisis");
const safetyContact = document.getElementById("safety-contact");
const patientHistory = document.getElementById("patient-history");

// Insights Elements
const atsBadge = document.getElementById("ats-badge");
const atsLevelVal = document.getElementById("ats-level-val");
const riskScoreVal = document.getElementById("risk-score-val");
const riskProgressCircle = document.getElementById("risk-progress");
const triageJustification = document.getElementById("triage-justification");

// Sentiment Progress Bars
const barAnxious = document.getElementById("bar-anxious");
const barGuarded = document.getElementById("bar-guarded");
const barDepressed = document.getElementById("bar-depressed");
const barConfused = document.getElementById("bar-confused");
const barAggressive = document.getElementById("bar-aggressive");
const barRelieved = document.getElementById("bar-relieved");

const valAnxious = document.getElementById("val-anxious");
const valGuarded = document.getElementById("val-guarded");
const valDepressed = document.getElementById("val-depressed");
const valConfused = document.getElementById("val-confused");
const valAggressive = document.getElementById("val-aggressive");
const valRelieved = document.getElementById("val-relieved");

const speechPacingVal = document.getElementById("speech-pacing-val");
const pitchShiftsVal = document.getElementById("pitch-shifts-val");
const sentimentMarkersContainer = document.getElementById("sentiment-markers");

// Suggestions Elements
const suggType = document.getElementById("sugg-type");
const suggDesc = document.getElementById("sugg-desc");
const suggProbes = document.getElementById("sugg-probes");
const suggResources = document.getElementById("sugg-resources");
const resourceAlertBox = document.getElementById("resource-alert-box");

// Transcript Elements
const transcriptContainer = document.getElementById("transcript-container");
const transcriptPlaceholder = document.getElementById("transcript-placeholder-text");

// Visualizer Canvas Setup
const canvas = document.getElementById("waveform-canvas");
const canvasCtx = canvas.getContext("2d");

// Resize canvas
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  canvasCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ==========================================
// SCENARIOS CONFIGURATION
// ==========================================
const Scenarios = {
  cat5: {
    patientId: "PAT-8092",
    atsLevel: "CAT 5",
    atsNumber: 5,
    atsColor: "#10b981", // green
    riskScore: 12,
    justification: "Patient (Sarah Jenkins) is highly cooperative, reporting consistent compliance with Sertraline. Demonstrating active use of grounding skills (diaphragmatic breathing) during stress episodes. Sleep and baseline emotional parameters are currently stable.",
    sentiment: { anxious: 15, guarded: 10, depressed: 20, confused: 10, aggressive: 0, relieved: 85 },
    pacing: "115 WPM (Optimal)",
    pitchShifts: "None (Stable Baseline)",
    suggType: "Reinforcement & Progression Plan",
    suggDesc: "Focus on reinforcing successful coping skills and helping the patient project confidence onto future minor stress tasks.",
    probes: [
      "How did it feel to regain control of your breathing during that meeting?",
      "Let's write down the steps that succeeded so you have a quick-reference guide.",
      "What is one small challenging task you'd like to target next week?"
    ],
    resources: "Maintain current CBT pacing guidelines. Schedule routine 2-week check-in. Note: Patient is meeting all active safety goals.",
    markers: ["Cooperative", "Insightful", "Stable Pacing"],
    dialogue: [
      { speaker: "Patient", text: "Hi Doctor! Yes, I wanted to say I had a pretty stable week. I practiced my deep breathing during a stressful project review on Wednesday." },
      { speaker: "Therapist", text: "That is wonderful to hear, Sarah. Were you able to maintain your medication routine?" },
      { speaker: "Patient", text: "Yes, I didn't miss a single dose of the Sertraline. My sleep has improved too, getting about 7 hours a night." },
      { speaker: "Therapist", text: "Excellent work. Let's look at setting some behavioral goals for next week then." }
    ]
  },
  cat4: {
    patientId: "PAT-4401",
    atsLevel: "CAT 4",
    atsNumber: 4,
    atsColor: "#22d3ee", // cyan
    riskScore: 32,
    justification: "Patient (Michael Chen) reports moderate insomnia and situational hypervigilance. While employing box breathing to manage triggers, there is a risk of mild sleep deprivation destabilizing emotional control. Early trauma triggers are present.",
    sentiment: { anxious: 40, guarded: 45, depressed: 35, confused: 15, aggressive: 10, relieved: 30 },
    pacing: "98 WPM (Slow/Guarded)",
    pitchShifts: "Monotone (Low Affect)",
    suggType: "Cognitive Somatic Tracking",
    suggDesc: "Acknowledge trauma symptoms gently. Focus on physical safety in present context and review sleep hygiene & prazosin schedule.",
    probes: [
      "When you felt that tension at the store, where did you feel it in your body?",
      "How did your body react when you started the box breathing?",
      "Let's review the timing of your Prazosin dose; is it helping with the nightmares?"
    ],
    resources: "Review trauma-informed care protocols. Focus on grounding somatic responses. Monitor alcohol intake warning signs.",
    markers: ["Hypervigilance", "Guarded affect", "Sleep disruption"],
    dialogue: [
      { speaker: "Patient", text: "I've been okay, I guess. Work is alright, but I had some hypervigilance at the grocery store on Tuesday. Felt like someone was directly behind me." },
      { speaker: "Therapist", text: "Did you feel safe in that environment eventually, Michael?" },
      { speaker: "Patient", text: "Yeah, eventually. I stood by the aisle wall and did the box breathing. But my sleep has been patchy. Woke up twice last night with mild sweat." },
      { speaker: "Therapist", text: "Let's review your night-time routine and check on how the medications are settling." }
    ]
  },
  cat3: {
    patientId: "PAT-8092",
    atsLevel: "CAT 3",
    atsNumber: 3,
    atsColor: "#fbbf24", // amber
    riskScore: 58,
    justification: "Patient is experiencing an acute panic attack during the session. Presentation includes somatic complaints (hyperventilation, tachycardia, perceived chest tightness). Requires immediate therapist directive grounding.",
    sentiment: { anxious: 92, guarded: 15, depressed: 10, confused: 55, aggressive: 0, relieved: 15 },
    pacing: "155 WPM (Pressured / Hyperventilating)",
    pitchShifts: "High / Fluctuating",
    suggType: "Immediate Sensory Grounding",
    suggDesc: "Use structured, direct 5-4-3-2-1 grounding to bypass panic circuits. Keep therapist vocal tone slow, firm, and grounding.",
    probes: [
      "Sarah, focus on my voice. Can you look around the room and name three blue objects you see?",
      "Good. Now tell me two things you can physically touch right now.",
      "Let's breathe together. Breathe in... hold... release slowly. Keep your eyes on mine."
    ],
    resources: "EMERGENCY GROUNDING PROTOCOL: Instruct somatic grounding. Avoid probing deep emotional core while panic is active. Assure physical safety.",
    markers: ["Acute Panic", "Hyperventilation", "Somatic Fears"],
    dialogue: [
      { speaker: "Patient", text: "Doctor... I'm sorry, I... I can't breathe... my chest is so tight... I feel like I'm having a heart attack right now..." },
      { speaker: "Therapist", text: "Sarah, focus on my voice. You are safe. Can you look around the room and name three things you can see?" },
      { speaker: "Patient", text: "I see my desk... my laptop... the lamp... but my heart, it's beating so fast... I'm terrified..." },
      { speaker: "Therapist", text: "Good. You are doing great. Let's do a slow, deep breath together. Breathe in... 2... 3... 4..." }
    ]
  },
  cat2: {
    patientId: "PAT-1205",
    atsLevel: "CAT 2",
    atsNumber: 2,
    atsColor: "#f87171", // red
    riskScore: 82,
    justification: "Patient (Elena Rostova) presents in acute crisis triggered by relationship termination. Endorses severe self-harm urges, possesses lethal means (razor blade), and has consumed alcohol. High risk of immediate impulsive self-injury.",
    sentiment: { anxious: 75, guarded: 50, depressed: 80, confused: 40, aggressive: 35, relieved: 5 },
    pacing: "148 WPM (Agitated / Tremulous)",
    pitchShifts: "Highly unstable",
    suggType: "Crisis De-escalation & Means Safety",
    suggDesc: "Prioritize immediate safety. Direct patient to remove self from bathroom/blades. Deploy TIPP skills (cold water splash) to reduce emotional arousal.",
    probes: [
      "Elena, please stand up and walk away from the bathroom counter. Can you go into the kitchen?",
      "I need you to take that blade and place it in another room. Let me know when you've done that.",
      "We are going to use the cold temperature skill. Can you go to the sink and splash cold water on your face?"
    ],
    resources: "CRISIS SAFETY PROTOCOL: Assess access to means. Direct cognitive containment. Prepare to notify case manager and emergency contact if de-escalation fails.",
    markers: ["Active Self-harm Urge", "Lethal Means Access", "Substance Use", "Acute Distress"],
    dialogue: [
      { speaker: "Patient", text: "He packed his things and left. I just... I can't stand this pain anymore. It feels like my skin is on fire. I bought vodka and I have the blade." },
      { speaker: "Therapist", text: "Elena, I hear how much pain you are in right now, but please put the blade down. Let's walk away from that counter together." },
      { speaker: "Patient", text: "What safety plan?! It doesn't help! I'm sitting on the bathroom floor. I just want the noise in my head to make it stop..." },
      { speaker: "Therapist", text: "I understand it feels unbearable, Elena. Let's focus on the TIPP skill. Can you splash cold water on your face right now?" }
    ]
  },
  cat1: {
    patientId: "PAT-9033",
    atsLevel: "CAT 1",
    atsNumber: 1,
    atsColor: "#f43f5e", // hot rose/crimson
    riskScore: 98,
    justification: "Patient (Marcus Vance) experiencing acute psychosis with command auditory hallucinations commanding suicide. Patient has prepared a rope and expresses immediate intent to hang himself to protect family. Imminent life threat.",
    sentiment: { anxious: 95, guarded: 60, depressed: 90, confused: 95, aggressive: 10, relieved: 0 },
    pacing: "72 WPM (Severe Psychomotor Delay / Detached)",
    pitchShifts: "Flat / Whispering",
    suggType: "Emergency Services Deployment & Engagement",
    suggDesc: "IMMINENT LIFE RISK. Keep patient engaged on the line continuously. Do NOT challenge the hallucination. Quietly dispatch emergency services to patient's address.",
    probes: [
      "Marcus, keep talking to me. I want you to focus on the sound of my voice. I am right here.",
      "Do not touch the rope, Marcus. Step away from the closet and sit on the bed. Tell me when you are sitting.",
      "I am going to stay on the phone with you. We are going to get you some help to keep you safe."
    ],
    resources: "RED ALERT: Active command hallucinations. Dispatch County Emergency Services (PES) / Police for welfare check immediately. Contact Mother (Eleanor Vance) to assist on scene.",
    markers: ["Command Hallucinations", "Active Suicide Plan", "Severe Psychosis", "Imminent Threat"],
    dialogue: [
      { speaker: "Patient", text: "The shadow people... they're standing in the corner... they're saying I have to jump... they're screaming it..." },
      { speaker: "Therapist", text: "Marcus, focus on my voice. I am here. You are safe in your room. Can you hear me?" },
      { speaker: "Patient", text: "They have the rope. I already tied it to the ceiling. They say if I don't do it by midnight they'll take my mother instead..." },
      { speaker: "Therapist", text: "Marcus, I need you to stay with me on this call. Do not touch the rope. I am sending help to keep you and your mother safe." }
    ]
  }
};

// ==========================================
// DATA POPULATION & INITIALIZATION
// ==========================================

function initApp() {
  // Populate Patient Selector
  patientSelector.innerHTML = "";
  for (let id in PatientDatabase) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = `${PatientDatabase[id].name} (${id})`;
    patientSelector.appendChild(option);
  }

  // Load Initial Patient EHR
  loadPatientEHR(activePatientId);

  // Set up Event Listeners
  patientSelector.addEventListener("change", (e) => {
    activePatientId = e.target.value;
    loadPatientEHR(activePatientId);
  });

  btnLoadScenario.addEventListener("click", () => {
    activeScenarioKey = scenarioSelector.value;
    loadScenario(activeScenarioKey);
  });

  btnPlaySession.addEventListener("click", startSessionSimulation);
  btnPauseSession.addEventListener("click", pauseSessionSimulation);
  btnResetSession.addEventListener("click", resetSessionSimulation);
  
  // Mic Button Click
  micToggleBtn.addEventListener("click", toggleMicrophone);
  
  // Theme Toggle Click
  themeToggleBtn.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light-theme");
    if (isLight) {
      themeToggleIcon.textContent = "dark_mode";
    } else {
      themeToggleIcon.textContent = "light_mode";
    }
  });

  // Voice Selector Change
  voiceSelector.addEventListener("change", (e) => {
    selectedVoiceName = e.target.value;
  });

  // Enable Play button initially
  btnPlaySession.removeAttribute("disabled");

  // Load Voices for Text-to-Speech
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    populateVoicesDropdown();
    window.speechSynthesis.onvoiceschanged = () => {
      populateVoicesDropdown();
    };
  }

  // Settings & Live Mode configuration
  initSettingsAndLiveMode();

  // Trigger idle visualizer draw loop
  drawVisualizer();
}

// Populate System Voices in Selector Dropdown
function populateVoicesDropdown() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  synthesisVoices = window.speechSynthesis.getVoices();
  if (!voiceSelector) return;

  voiceSelector.innerHTML = '<option value="default">System Default Voice</option>';

  // Sort: English first, then alphabetically
  const sorted = [...synthesisVoices].sort((a, b) => {
    const aEn = a.lang.startsWith("en");
    const bEn = b.lang.startsWith("en");
    if (aEn && !bEn) return -1;
    if (!aEn && bEn) return 1;
    return a.name.localeCompare(b.name);
  });

  sorted.forEach(voice => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    if (voice.name === selectedVoiceName) {
      option.selected = true;
    }
    voiceSelector.appendChild(option);
  });
}

// ==========================================
// PATIENT EHR CONTROLLER
// ==========================================
function loadPatientEHR(id) {
  const patient = PatientDatabase[id];
  if (!patient) return;

  // Primary Data
  patientName.textContent = patient.name;
  patientMeta.textContent = `${patient.age} years old | ${patient.gender}`;
  patientIdDisplay.textContent = patient.id;
  baselineTriage.textContent = patient.historicalTriageScore;
  medCompliance.textContent = (id === "PAT-9033") ? "80% (Supervised)" : (id === "PAT-1205") ? "88%" : "95%";

  // Diagnoses
  patientDiagnoses.innerHTML = "";
  patient.diagnoses.forEach(diag => {
    const li = document.createElement("li");
    li.textContent = diag;
    patientDiagnoses.appendChild(li);
  });

  // Medications
  patientMedications.innerHTML = "";
  patient.medications.forEach(med => {
    const li = document.createElement("li");
    li.textContent = med;
    patientMedications.appendChild(li);
  });

  // Triggers
  patientTriggers.innerHTML = "";
  patient.triggers.forEach(trigger => {
    const span = document.createElement("span");
    span.className = "trigger-tag";
    span.textContent = trigger;
    patientTriggers.appendChild(span);
  });

  // Safety Plan
  safetyGrounding.textContent = patient.safetyPlan.groundingTechnique;
  safetyDeescalation.textContent = patient.safetyPlan.deescalationSteps;
  safetyCrisis.textContent = patient.safetyPlan.crisisLine;
  safetyContact.textContent = patient.safetyPlan.emergencyContact;

  // Past Sessions Timeline
  patientHistory.innerHTML = "";
  patient.pastSessions.forEach(session => {
    const item = document.createElement("div");
    item.className = "timeline-item";
    item.innerHTML = `
      <div class="timeline-dot"></div>
      <span class="timeline-date">${session.date}</span>
      <p class="timeline-summary">${session.summary}</p>
      <span class="timeline-triage">Triage: ${session.triage}</span>
    `;
    patientHistory.appendChild(item);
  });
}

// ==========================================
// SCENARIO LOADER
// ==========================================
function loadScenario(key) {
  // Stop current playbacks
  resetSessionSimulation();

  const sc = Scenarios[key];
  if (!sc) return;

  // Set active patient corresponding to scenario
  activePatientId = sc.patientId;
  patientSelector.value = activePatientId;
  loadPatientEHR(activePatientId);

  // Update Triage Section (Initial load values are zeroed out until session starts)
  updateTriageScale("CAT 5", 0, "Awaiting session data stream...");
  
  // Clear sentiment bars
  updateSentimentBars({ anxious: 0, guarded: 0, depressed: 0, confused: 0, aggressive: 0, relieved: 0 });

  speechPacingVal.textContent = "--";
  pitchShiftsVal.textContent = "--";
  vocalPacingTag.textContent = "-- WPM";
  
  sentimentMarkersContainer.innerHTML = '<span class="marker-empty">No active markers triggered</span>';

  // Suggestions
  suggType.textContent = "Scenario Case Loaded";
  suggDesc.textContent = "Click 'Start Session Audio' to run the simulated patient session or practice speaking via the microphone.";
  suggProbes.innerHTML = '<p class="probe-item"><em>Dialogue probes will update dynamically.</em></p>';
  suggResources.textContent = "Recommended safety guidelines will render here.";

  // Transcript clear
  transcriptContainer.innerHTML = `
    <div class="transcript-placeholder" id="transcript-placeholder-text">
      <span class="material-symbols-outlined">record_voice_over</span>
      <p>Loaded: <strong>${sc.atsLevel} scenario</strong> for ${PatientDatabase[sc.patientId].name}. Click Start to stream dialogue.</p>
    </div>
  `;

  btnPlaySession.removeAttribute("disabled");
}

function updateTriageScale(level, score, justification) {
  atsLevelVal.textContent = level;
  riskScoreVal.textContent = `${score}%`;

  // Dynamic colors for Triage Badge
  let color = "#10b981"; // green
  if (level === "CAT 4") color = "#22d3ee"; // cyan
  if (level === "CAT 3") color = "#fbbf24"; // amber
  if (level === "CAT 2") color = "#f87171"; // red
  if (level === "CAT 1") color = "#f43f5e"; // hot rose

  atsBadge.style.borderColor = color;
  atsLevelVal.style.color = color;

  // Circle progress math: radius = 34, circumference = 2 * PI * r = 213.6
  const circ = 213.6;
  const offset = circ - (score / 100) * circ;
  riskProgressCircle.style.strokeDasharray = `${circ} ${circ}`;
  riskProgressCircle.style.strokeDashoffset = offset;
  riskProgressCircle.style.stroke = color;

  // Text justification
  triageJustification.textContent = justification;
}

function updateSentimentBars(metrics) {
  valAnxious.textContent = `${metrics.anxious}%`;
  barAnxious.style.width = `${metrics.anxious}%`;

  valGuarded.textContent = `${metrics.guarded}%`;
  barGuarded.style.width = `${metrics.guarded}%`;

  valDepressed.textContent = `${metrics.depressed}%`;
  barDepressed.style.width = `${metrics.depressed}%`;

  valConfused.textContent = `${metrics.confused}%`;
  barConfused.style.width = `${metrics.confused}%`;

  valAggressive.textContent = `${metrics.aggressive}%`;
  barAggressive.style.width = `${metrics.aggressive}%`;

  valRelieved.textContent = `${metrics.relieved}%`;
  barRelieved.style.width = `${metrics.relieved}%`;
}

// ==========================================
// SESSION SIMULATION SYSTEM
// ==========================================

function startSessionSimulation() {
  if (isPlaying) return;

  isPlaying = true;
  modeValDisplay.textContent = "SIMULATOR";
  btnPlaySession.setAttribute("disabled", "true");
  btnPauseSession.removeAttribute("disabled");
  visualizerStatus.textContent = "SESSION ACTIVE";

  // Clock Interval
  timerInterval = setInterval(() => {
    sessionTimeSeconds++;
    const minutes = Math.floor(sessionTimeSeconds / 60).toString().padStart(2, '0');
    const seconds = (sessionTimeSeconds % 60).toString().padStart(2, '0');
    sessionTimeDisplay.textContent = `${minutes}:${seconds}`;
  }, 1000);

  // Remove placeholder text on transcript if first time starting
  const placeholder = document.getElementById("transcript-placeholder-text");
  if (placeholder) {
    placeholder.remove();
  }

  // Kickoff Dialog play loops
  playDialogueChunk();
}

function pauseSessionSimulation() {
  isPlaying = false;
  btnPlaySession.removeAttribute("disabled");
  btnPauseSession.setAttribute("disabled", "true");
  visualizerStatus.textContent = "SESSION PAUSED";
  
  if (timerInterval) clearInterval(timerInterval);
  
  // Clear dialogue timeouts
  dialogueTimeouts.forEach(t => clearTimeout(t));
  dialogueTimeouts = [];

  // Stop current voice speech
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function resetSessionSimulation() {
  pauseSessionSimulation();
  sessionTimeSeconds = 0;
  sessionTimeDisplay.textContent = "00:00";
  dialogueIndex = 0;
  simulatedAudioVolume = 0;
  
  // Clear transcript except load state
  transcriptContainer.innerHTML = `
    <div class="transcript-placeholder" id="transcript-placeholder-text">
      <span class="material-symbols-outlined">record_voice_over</span>
      <p>Session transcript will stream here in real-time. Start session audio or use your microphone to begin.</p>
    </div>
  `;

  // Reset diagnostic scores
  updateTriageScale("CAT 5", 0, "Session reset. Select a case and press play to simulate patient dialogue.");
  updateSentimentBars({ anxious: 0, guarded: 0, depressed: 0, confused: 0, aggressive: 0, relieved: 0 });
  speechPacingVal.textContent = "--";
  pitchShiftsVal.textContent = "--";
  vocalPacingTag.textContent = "-- WPM";
  sentimentMarkersContainer.innerHTML = '<span class="marker-empty">No active markers triggered</span>';

  // Suggestions reset
  suggType.textContent = "Awaiting interaction...";
  suggDesc.textContent = "Suggestions will appear in real time once the conversation transcript begins feeding data into the clinical analysis engine.";
  suggProbes.innerHTML = '<p class="probe-item"><em>No scripts recommended yet.</em></p>';
  suggResources.textContent = "Keep session notes aligned with standard CBT grounding mechanisms when client exhibits moderate distress levels.";
}

// Plays the dialogue script lines
function playDialogueChunk() {
  const sc = Scenarios[activeScenarioKey];
  if (!sc || dialogueIndex >= sc.dialogue.length) {
    // End of scenario dialogs
    pauseSessionSimulation();
    visualizerStatus.textContent = "SESSION COMPLETED";
    return;
  }

  const line = sc.dialogue[dialogueIndex];
  
  // Determine vocal parameters changes over time to make it dynamic!
  const progressRatio = (dialogueIndex + 1) / sc.dialogue.length;
  
  // Scale sentiment & risk scores gradually to simulate live calculation!
  const currentRisk = Math.round(sc.riskScore * progressRatio);
  const tempSentiment = {
    anxious: Math.round(sc.sentiment.anxious * progressRatio),
    guarded: Math.round(sc.sentiment.guarded * progressRatio),
    depressed: Math.round(sc.sentiment.depressed * progressRatio),
    confused: Math.round(sc.sentiment.confused * progressRatio),
    aggressive: Math.round(sc.sentiment.aggressive * progressRatio),
    relieved: Math.round(sc.sentiment.relieved * progressRatio)
  };

  // 1. Update Diagnostics & Triage dynamically
  updateTriageScale(sc.atsLevel, currentRisk, sc.justification);
  updateSentimentBars(tempSentiment);
  speechPacingVal.textContent = sc.pacing;
  pitchShiftsVal.textContent = sc.pitchShifts;
  vocalPacingTag.textContent = sc.pacing.split(" ")[0] + " WPM";

  // Trigger Sentinel markers
  updateScenarioMarkers(sc.markers, progressRatio);

  // 2. Append text to transcript panel
  appendTranscriptLine(line.speaker, line.text, sc.atsLevel);

  // 3. Trigger Suggestion updates
  updateSuggestions(sc, progressRatio);

  // 4. Synthesize Spoken Audio (Synthetic Patient Voice)
  speakSentence(line.text, line.speaker === "Patient", () => {
    // Once speaking is finished, wait a brief duration and proceed to next dialogue line
    dialogueIndex++;
    
    if (isPlaying) {
      const nextDelay = 1500; // time gap between dialogue lines
      const timeoutId = setTimeout(playDialogueChunk, nextDelay);
      dialogueTimeouts.push(timeoutId);
    }
  });
}

function appendTranscriptLine(speaker, text, level) {
  const row = document.createElement("div");
  row.className = `dialogue-row speaker-${speaker.toLowerCase()}`;
  
  // Add dialog specific markers
  let sentimentTagHTML = "";
  if (speaker === "Patient") {
    if (level === "CAT 1" || level === "CAT 2") {
      sentimentTagHTML = `<span class="dialogue-sentiment-tag tag-warning">[CRITICAL DANGER]</span>`;
    } else if (level === "CAT 3") {
      sentimentTagHTML = `<span class="dialogue-sentiment-tag tag-anxious">[ACUTE PANIC]</span>`;
    } else if (level === "CAT 4") {
      sentimentTagHTML = `<span class="dialogue-sentiment-tag tag-depressed">[LOW AFFECT]</span>`;
    }
  }

  row.innerHTML = `
    <span class="speaker-label">${speaker.toUpperCase()} ${sentimentTagHTML}</span>
    <p class="speech-text">${text}</p>
  `;

  transcriptContainer.appendChild(row);
  
  // Scroll to bottom
  transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
}

function updateScenarioMarkers(markers, ratio) {
  if (markers.length === 0) return;
  
  sentimentMarkersContainer.innerHTML = "";
  
  // Append markers based on dialogue progress
  const countToShow = Math.ceil(markers.length * ratio);
  for (let i = 0; i < countToShow; i++) {
    const label = markers[i];
    const marker = document.createElement("span");
    
    // Choose marker style
    let typeClass = "marker-cyan";
    if (label === "Command Hallucinations" || label === "Active Suicide Plan" || label === "Lethal Means Access" || label === "Active Self-harm Urge") {
      typeClass = "marker-rose";
    } else if (label === "Hypervigilance" || label === "Acute Panic" || label === "Somatic Fears" || label === "Sleep disruption") {
      typeClass = "marker-amber";
    }
    
    marker.className = `marker-tag ${typeClass}`;
    
    let icon = "info";
    if (typeClass === "marker-rose") icon = "warning";
    if (typeClass === "marker-amber") icon = "error";
    
    marker.innerHTML = `<span class="material-symbols-outlined" style="font-size:12px;">${icon}</span> ${label}`;
    sentimentMarkersContainer.appendChild(marker);
  }
}

function updateSuggestions(sc, ratio) {
  suggType.textContent = sc.suggType;
  suggDesc.textContent = sc.suggDesc;
  suggResources.textContent = sc.resources;

  // Add click-to-fill dialogue probes
  suggProbes.innerHTML = "";
  sc.probes.forEach(probe => {
    const p = document.createElement("p");
    p.className = "probe-item";
    p.innerHTML = `<strong>Script:</strong> "${probe}"`;
    p.addEventListener("click", () => {
      // Simulate therapist choosing to read this script!
      if (isPlaying) {
        appendTranscriptLine("Therapist", probe, sc.atsLevel);
      }
    });
    suggProbes.appendChild(p);
  });
}

// Synthesizes speech using browser Web Speech API
function speakSentence(text, isPatient, callback) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    // If not supported, simulate a delay matching typical reading speed
    const duration = text.split(" ").length * 350; // 350ms per word
    simulateTTSAmplitude(duration);
    setTimeout(callback, duration);
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Select appropriate voice based on user preference or automatic heuristic
  if (selectedVoiceName !== "default") {
    const chosenVoice = synthesisVoices.find(v => v.name === selectedVoiceName);
    if (chosenVoice) utterance.voice = chosenVoice;
  } else if (synthesisVoices.length > 0) {
    if (isPatient) {
      // Choose female-sounding voice for Sarah/Elena, male for Michael/Marcus
      const genderKey = PatientDatabase[activePatientId].gender === "Female" ? "female" : "male";
      const matchedVoice = findVoiceByGender(genderKey);
      if (matchedVoice) utterance.voice = matchedVoice;
    } else {
      // Therapist voice
      const therapistVoice = findVoiceByGender("male") || synthesisVoices[0];
      utterance.voice = therapistVoice;
    }
  }

  // Configure speech speed to match patient baseline WPM
  if (isPatient) {
    if (activeScenarioKey === "cat1") {
      utterance.rate = 0.75; // Marcus - Slow/psychomotor retard
      utterance.pitch = 0.7;
    } else if (activeScenarioKey === "cat3") {
      utterance.rate = 1.35; // Sarah - Rapid panic attack
      utterance.pitch = 1.25;
    } else if (activeScenarioKey === "cat2") {
      utterance.rate = 1.2;  // Elena - Agitated
      utterance.pitch = 1.1;
    } else {
      utterance.rate = 1.0;
    }
  } else {
    utterance.rate = 0.95; // Calm therapist vocal tone
    utterance.pitch = 1.0;
  }

  // Connect utterance hooks to voice volume visualizer
  utterance.onstart = () => {
    isSpeaking = true;
  };

  utterance.onboundary = (event) => {
    if (event.name === 'word') {
      // Pulsate waveform orb when word borders are hit
      simulatedAudioVolume = Math.random() * 40 + 30;
    }
  };

  utterance.onend = () => {
    isSpeaking = false;
    simulatedAudioVolume = 0;
    callback();
  };

  utterance.onerror = () => {
    isSpeaking = false;
    simulatedAudioVolume = 0;
    callback();
  };

  // Play Speech
  window.speechSynthesis.speak(utterance);
}

function findVoiceByGender(gender) {
  // Simple heuristic searching voice names
  const g = gender.toLowerCase();
  return synthesisVoices.find(voice => {
    const name = voice.name.toLowerCase();
    return name.includes(g) || name.includes("zira") || name.includes("samantha") || name.includes("hazel") || name.includes("david") || name.includes("mark");
  });
}

// Simulates voice amplitude changes in canvas visualizer if TTS is not supported or active
function simulateTTSAmplitude(duration) {
  isSpeaking = true;
  const startTime = Date.now();
  
  function updateVolume() {
    if (!isSpeaking || Date.now() - startTime >= duration) {
      isSpeaking = false;
      simulatedAudioVolume = 0;
      return;
    }
    // Random fluctuation to mimic vocal syllabic flow
    simulatedAudioVolume = Math.random() * 35 + 25;
    setTimeout(updateVolume, 80);
  }
  updateVolume();
}


// ==========================================
// REAL-TIME MICROPHONE INPUT (WEB AUDIO API)
// ==========================================

async function toggleMicrophone() {
  if (isMicActive) {
    stopMicrophone();
  } else {
    try {
      // Connect visualizer node
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream = stream;
      isMicActive = true;
      micIcon.textContent = "mic_off";
      micToggleBtn.classList.add("active-mic");
      
      // Setup audio graph for visualization
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      const bufferLength = analyser.frequencyBinCount;
      dataArray = new Uint8Array(bufferLength);

      // Start Web Speech Recognition if in Live Mode
      if (isLiveMode) {
        modeValDisplay.textContent = "LIVE MIC";
        visualizerStatus.textContent = "LISTENING LIVE";
        startSpeechRecognition();
      } else {
        modeValDisplay.textContent = "SIMULATOR";
        visualizerStatus.textContent = "STREAMING MICROPHONE";
      }

      // Stop simulator session if running
      pauseSessionSimulation();

    } catch (err) {
      console.error("Microphone activation failed:", err);
      alert("Microphone Access Denied or Not Supported. Defaulting to simulator mode.");
      stopMicrophone();
    }
  }
}

function stopMicrophone() {
  isMicActive = false;
  modeValDisplay.textContent = "SIMULATOR";
  micIcon.textContent = "mic";
  micToggleBtn.classList.remove("active-mic");
  visualizerStatus.textContent = "SHADOW IDLE";

  // Remove loader class just in case
  micToggleBtn.classList.remove("thinking-core");

  if (speechRecognition) {
    speechRecognition.onend = null; // prevent auto restart loop
    speechRecognition.stop();
    speechRecognition = null;
  }
  isRecognitionRunning = false;
  currentTranscriptElement = null;

  if (micStream) {
    micStream.getTracks().forEach(track => track.stop());
    micStream = null;
  }

  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }

  analyser = null;
  dataArray = null;
}


// ==========================================
// CORE WAVEFORM CANVAS DRAW LOOP
// ==========================================

function drawVisualizer() {
  animationId = requestAnimationFrame(drawVisualizer);

  // Clear Canvas
  canvasCtx.clearRect(0, 0, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);

  const cx = (canvas.width / window.devicePixelRatio) / 2;
  const cy = (canvas.height / window.devicePixelRatio) / 2;

  // Render ambient glowing center aura
  let ambientGlowRadius = 55;
  if (isMicActive && analyser) {
    analyser.getByteFrequencyData(dataArray);
    // get average frequency level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const avg = sum / dataArray.length;
    ambientGlowRadius = 55 + (avg / 256) * 40;
  } else if (isSpeaking) {
    ambientGlowRadius = 55 + (simulatedAudioVolume / 100) * 35;
  } else {
    // Subtle breathing pulsing
    ambientGlowRadius = 55 + Math.sin(Date.now() * 0.003) * 3;
  }

  // Draw Glowing Ambient Radial Gradient behind center mic button
  const isLightTheme = document.body.classList.contains("light-theme");
  const gradient = canvasCtx.createRadialGradient(cx, cy, 30, cx, cy, ambientGlowRadius + 30);
  if (isLightTheme) {
    gradient.addColorStop(0, 'rgba(139, 92, 246, 0.18)'); // purple glow
    gradient.addColorStop(0.5, 'rgba(8, 145, 178, 0.05)'); // cyan glow
  } else {
    gradient.addColorStop(0, 'rgba(168, 85, 247, 0.25)'); // purple glow
    gradient.addColorStop(0.5, 'rgba(34, 211, 238, 0.08)'); // cyan glow
  }
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  
  canvasCtx.beginPath();
  canvasCtx.arc(cx, cy, ambientGlowRadius + 35, 0, 2 * Math.PI);
  canvasCtx.fillStyle = gradient;
  canvasCtx.fill();

  // Draw Concentric Neon Waveform Waves
  const waveCount = 3;
  for (let w = 0; w < waveCount; w++) {
    canvasCtx.beginPath();
    
    // Configs for each concentric circle wave
    let baseRadius = 80 + w * 25;
    let points = 60 + w * 10;
    
    // Choose colors based on theme
    let strokeColor = isLightTheme ? 'rgba(8, 145, 178, 0.3)' : 'rgba(34, 211, 238, 0.15)'; // Ring 1: Cyan
    if (w === 1) strokeColor = isLightTheme ? 'rgba(139, 92, 246, 0.35)' : 'rgba(192, 132, 252, 0.2)'; // Ring 2: Purple
    if (w === 2) strokeColor = isLightTheme ? 'rgba(220, 38, 38, 0.15)' : 'rgba(244, 63, 94, 0.08)'; // Ring 3: Rose

    canvasCtx.strokeStyle = strokeColor;
    canvasCtx.lineWidth = (w === 1) ? 1.5 : 1;
    
    // Draw polygon/circle points
    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      
      let waveOffset = 0;

      // Extract frequency adjustments if voice active
      if (isMicActive && analyser && dataArray) {
        // Map circle point angle to frequency bin index
        const binIndex = Math.floor((i / points) * (dataArray.length / 2));
        const frequencyValue = dataArray[binIndex] || 0;
        waveOffset = (frequencyValue / 255) * 30 * Math.sin(angle * (w + 2) + Date.now() * 0.005);
      } else if (isSpeaking) {
        // Synthesise realistic voice wave fluctuations using sines/cosines
        waveOffset = (simulatedAudioVolume / 100) * 20 * Math.sin(angle * (w + 3) + Date.now() * 0.012);
      } else {
        // Idle breathing sine waves
        waveOffset = Math.sin(angle * (w + 4) + Date.now() * 0.002) * 2.5;
      }

      const r = baseRadius + waveOffset;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;

      if (i === 0) {
        canvasCtx.moveTo(x, y);
      } else {
        canvasCtx.lineTo(x, y);
      }
    }
    
    canvasCtx.closePath();
    canvasCtx.stroke();
  }
}

// ==========================================
// LIVE CONFIG & API MANAGER FUNCTIONS (UX ENHANCEMENTS)
// ==========================================

function initSettingsAndLiveMode() {
  // Load initial settings UI state
  apiKeyInput.value = geminiApiKey;
  liveModeCheckbox.checked = isLiveMode;
  
  if (isLiveMode) {
    liveSpeakerControl.style.display = "flex";
    btnPlaySession.setAttribute("disabled", "true");
    btnPauseSession.setAttribute("disabled", "true");
    modeValDisplay.textContent = "LIVE MIC";
  } else {
    liveSpeakerControl.style.display = "none";
  }

  // Open settings modal
  settingsBtn.addEventListener("click", () => {
    settingsModal.style.display = "flex";
    testStatusDisplay.style.display = "none";
  });

  // Close settings modal
  btnCloseSettings.addEventListener("click", () => {
    settingsModal.style.display = "none";
  });

  // Save settings
  btnSaveSettings.addEventListener("click", () => {
    geminiApiKey = apiKeyInput.value.trim();
    isLiveMode = liveModeCheckbox.checked;

    localStorage.setItem("med_assist_gemini_key", geminiApiKey);
    localStorage.setItem("med_assist_live_mode", isLiveMode);

    if (isLiveMode) {
      liveSpeakerControl.style.display = "flex";
      // disable scenario controls
      btnPlaySession.setAttribute("disabled", "true");
      btnPauseSession.setAttribute("disabled", "true");
      resetSessionSimulation();
      modeValDisplay.textContent = "LIVE MIC";
    } else {
      liveSpeakerControl.style.display = "none";
      btnPlaySession.removeAttribute("disabled");
      modeValDisplay.textContent = "SIMULATOR";
      stopMicrophone();
    }

    settingsModal.style.display = "none";
  });

  // Test API Key
  btnTestApi.addEventListener("click", testGeminiAPIConnection);

  // Speaker Selection Buttons
  btnSpeakerTherapist.addEventListener("click", () => {
    setLiveSpeaker("Therapist");
  });
  btnSpeakerPatient.addEventListener("click", () => {
    setLiveSpeaker("Patient");
  });

  // Keyboard shortcut (Tab key) to toggle active speaker turning
  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && isLiveMode && isMicActive) {
      e.preventDefault(); // prevent losing tab focus
      const nextSpeaker = (liveSpeaker === "Therapist") ? "Patient" : "Therapist";
      setLiveSpeaker(nextSpeaker);
    }
  });
}

function setLiveSpeaker(speaker) {
  liveSpeaker = speaker;
  if (speaker === "Therapist") {
    btnSpeakerTherapist.className = "btn btn-sm btn-primary speaker-toggle-btn active-spk";
    btnSpeakerPatient.className = "btn btn-sm btn-glass speaker-toggle-btn";
  } else {
    btnSpeakerTherapist.className = "btn btn-sm btn-glass speaker-toggle-btn";
    btnSpeakerPatient.className = "btn btn-sm btn-primary speaker-toggle-btn active-spk";
  }
}

async function testGeminiAPIConnection() {
  const tempKey = apiKeyInput.value.trim();
  if (!tempKey) {
    showTestStatus("Please enter an API Key first.", "error");
    return;
  }

  showTestStatus("Testing connection to Gemini API...", "testing");

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${tempKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Hello! Respond only with 'API connection successful.'" }] }]
      })
    });

    if (response.ok) {
      showTestStatus("Success! Gemini API Key is valid and active.", "success");
    } else {
      const errorData = await response.json();
      const errorMsg = errorData.error?.message || "Invalid credentials or endpoint error.";
      showTestStatus(`Failed: ${errorMsg}`, "error");
    }
  } catch (err) {
    showTestStatus(`Network Error: ${err.message}`, "error");
  }
}

function showTestStatus(msg, type) {
  testStatusDisplay.textContent = msg;
  testStatusDisplay.className = `test-status-box ${type}`;
}

// Live Speech recognition loop
let currentTranscriptElement = null;

function startSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Web Speech Recognition API is not supported in this browser. Please use Google Chrome for live transcribing.");
    stopMicrophone();
    return;
  }

  speechRecognition = new SpeechRecognition();
  speechRecognition.continuous = true;
  speechRecognition.interimResults = true;
  speechRecognition.lang = "en-US";

  speechRecognition.onstart = () => {
    isRecognitionRunning = true;
    console.log("Speech recognition started.");
  };

  speechRecognition.onresult = (event) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    // Handle transcript UI updating
    const placeholder = document.getElementById("transcript-placeholder-text");
    if (placeholder) placeholder.remove();

    if (!currentTranscriptElement) {
      currentTranscriptElement = document.createElement("div");
      currentTranscriptElement.className = `dialogue-row speaker-${liveSpeaker.toLowerCase()}`;
      currentTranscriptElement.innerHTML = `
        <span class="speaker-label">${liveSpeaker.toUpperCase()} (Live)</span>
        <p class="speech-text"></p>
      `;
      transcriptContainer.appendChild(currentTranscriptElement);
    }

    const textNode = currentTranscriptElement.querySelector(".speech-text");
    
    // Show final + interim in real time
    if (finalTranscript) {
      textNode.textContent = finalTranscript;
      
      // Push to history logs
      liveTranscriptHistory.push({
        speaker: liveSpeaker,
        text: finalTranscript
      });

      // Clear the element reference so the next sentence starts a new bubble
      currentTranscriptElement = null;

      // Trigger Live AI Analysis on finished sentence
      if (geminiApiKey) {
        analyzeLiveSession();
      } else {
        // Run simple keywords local analysis if no API key
        runLocalHeuristicAnalysis(finalTranscript);
      }
    } else {
      textNode.textContent = interimTranscript;
    }

    transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
  };

  speechRecognition.onerror = (event) => {
    console.warn("Speech recognition error:", event.error);
    if (event.error === "not-allowed") {
      alert("Microphone permission denied for speech recognition.");
      stopMicrophone();
    }
  };

  speechRecognition.onend = () => {
    isRecognitionRunning = false;
    // Auto restart continuous listening if mic is still active
    if (isMicActive && isLiveMode) {
      try {
        speechRecognition.start();
      } catch (e) {
        console.warn("Error restarting speech recognition:", e);
      }
    }
  };

  speechRecognition.start();
}

// Live Gemini AI Diagnostics fetch calls
async function analyzeLiveSession() {
  if (!geminiApiKey || liveTranscriptHistory.length === 0) return;

  // Visual Loading Feedback (UX)
  visualizerStatus.textContent = "SHADOW ANALYZING...";
  micToggleBtn.classList.add("thinking-core");

  // Compile prompt
  const patientProfile = PatientDatabase[activePatientId];
  
  // Format dialogue history
  const dialogueString = liveTranscriptHistory.map(line => `${line.speaker}: "${line.text}"`).join("\n");

  const prompt = `You are "Med-Assist Shadow," a mental health Clinical Co-Pilot and Real-Time Shadow Assistant. You sit in the background during live therapy sessions and analyze transcripts to provide triage scoring, behavioral sentiment levels, and non-intrusive questioning suggestions.

Patient EHR Context:
- Name: ${patientProfile.name} (Age ${patientProfile.age}, ${patientProfile.gender})
- Diagnosis history: ${patientProfile.diagnoses.join(", ")}
- Active medications: ${patientProfile.medications.join(", ")}
- Triggers: ${patientProfile.triggers.join(", ")}
- Safety Plan grounding: ${patientProfile.safetyPlan.groundingTechnique}
- Safety Plan contact: ${patientProfile.safetyPlan.emergencyContact}

Current Session Dialogue Transcript:
${dialogueString}

TASK:
Analyze the dialogue transcript above and evaluate the patient's immediate mental state against the historical baseline and active EHR risk factors.
Map the risk level strictly to the Australasian Triage Scale (ATS) Category (1 to 5):
- Category 1: Immediate (Life-threatening / Active self-harm / Psychosis / Delusions)
- Category 2: Emergency (Severe risk / Intense suicidal ideation / Severe agitation)
- Category 3: Urgent (High distress / Severe situational crisis / Panic attacks)
- Category 4: Semi-urgent (Moderate distress / Moderate symptoms / Mild hypervigilance)
- Category 5: Non-urgent (Routine / Stable chronic symptoms)

You MUST respond ONLY with a valid JSON object matching this schema (do not wrap in markdown or add commentary):
{
  "atsLevel": "CAT 1" | "CAT 2" | "CAT 3" | "CAT 4" | "CAT 5",
  "riskScore": 0-100,
  "justification": "Clear, concise 2-3 sentence clinical justification explaining the triage level based on the dialogue markers and patient context.",
  "sentiment": {
    "anxious": 0-100,
    "guarded": 0-100,
    "depressed": 0-100,
    "confused": 0-100,
    "aggressive": 0-100,
    "relieved": 0-100
  },
  "pacing": "WPM estimate string",
  "pitchShifts": "Pitch changes description",
  "suggType": "Cognitive/Somatic/Grounding technique type",
  "suggDesc": "Therapist guideline description",
  "probes": [
    "Suggested question probe 1",
    "Suggested question probe 2",
    "Suggested question probe 3"
  ],
  "resources": "Specific safety framework alert or hotline support resource",
  "markers": [
    "Dialogue marker 1 (e.g. Suicidal Urge)",
    "Dialogue marker 2 (e.g. Somatic complaints)"
  ]
}`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    if (response.ok) {
      const resultData = await response.json();
      const text = resultData.candidates[0].content.parts[0].text;
      
      // Clean JSON string of any accidental backticks
      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const data = JSON.parse(cleanJson);
      
      // Update UI Diagnostics
      updateTriageScale(data.atsLevel, data.riskScore, data.justification);
      updateSentimentBars(data.sentiment);
      
      speechPacingVal.textContent = data.pacing || "Variable WPM";
      pitchShiftsVal.textContent = data.pitchShifts || "Fluctuating";
      vocalPacingTag.textContent = data.pacing ? (data.pacing.split(" ")[0] + " WPM") : "-- WPM";

      // Display warning alarms
      sentimentMarkersContainer.innerHTML = "";
      if (data.markers && data.markers.length > 0) {
        data.markers.forEach(label => {
          const marker = document.createElement("span");
          let typeClass = "marker-cyan";
          if (label.toLowerCase().includes("suicide") || label.toLowerCase().includes("self-harm") || label.toLowerCase().includes("hallucination") || label.toLowerCase().includes("blade") || label.toLowerCase().includes("death")) {
            typeClass = "marker-rose";
          } else if (label.toLowerCase().includes("panic") || label.toLowerCase().includes("hypervigilance") || label.toLowerCase().includes("anxious") || label.toLowerCase().includes("insomnia")) {
            typeClass = "marker-amber";
          }
          
          marker.className = `marker-tag ${typeClass}`;
          
          let icon = "info";
          if (typeClass === "marker-rose") icon = "warning";
          if (typeClass === "marker-amber") icon = "error";

          marker.innerHTML = `<span class="material-symbols-outlined" style="font-size:12px;">${icon}</span> ${label}`;
          sentimentMarkersContainer.appendChild(marker);
        });
      } else {
        sentimentMarkersContainer.innerHTML = '<span class="marker-empty">No active markers triggered</span>';
      }

      // Suggestions
      suggType.textContent = data.suggType || "Clinical Inquiry";
      suggDesc.textContent = data.suggDesc || "Continue active monitoring.";
      suggResources.textContent = data.resources || "CBT and somatic tracking guidelines apply.";
      
      suggProbes.innerHTML = "";
      if (data.probes && data.probes.length > 0) {
        data.probes.forEach(probe => {
          const p = document.createElement("p");
          p.className = "probe-item";
          p.innerHTML = `<strong>Script:</strong> "${probe}"`;
          p.addEventListener("click", () => {
            appendTranscriptLine("Therapist", probe, data.atsLevel);
            // Push therapist choice to history too
            liveTranscriptHistory.push({ speaker: "Therapist", text: probe });
            analyzeLiveSession(); // trigger re-evaluation
          });
          suggProbes.appendChild(p);
        });
      } else {
        suggProbes.innerHTML = '<p class="probe-item"><em>No scripts recommended yet.</em></p>';
      }

    } else {
      console.error("Gemini API Error status:", response.status);
    }
  } catch (err) {
    console.error("Error running Live AI Diagnostics:", err);
  } finally {
    // End Visual Loading
    visualizerStatus.textContent = "LISTENING LIVE";
    micToggleBtn.classList.remove("thinking-core");
  }
}

// Fallback local heuristic parsing for transcribes if no API Key provided
function runLocalHeuristicAnalysis(text) {
  const lowercase = text.toLowerCase();
  
  // Heuristic variables
  let level = "CAT 5";
  let score = 15;
  let justification = "Patient reports stable thoughts. Heuristic markers indicate non-urgent chronic symptom check-in.";
  let sentiment = { anxious: 20, guarded: 15, depressed: 25, confused: 10, aggressive: 0, relieved: 80 };
  let sugg = "Continue standard follow-up questions.";
  let probes = ["How has your mood been this week?", "Were you able to practice your coping mechanisms?"];
  let markers = [];
  
  // Detect trigger words
  if (lowercase.includes("kill") || lowercase.includes("suicide") || lowercase.includes("die") || lowercase.includes("rope") || lowercase.includes("hanging")) {
    level = "CAT 1";
    score = 98;
    justification = "Emergency alert: Active command hallucinations or acute suicide ideation involving self-harm plans detected in text.";
    sentiment = { anxious: 90, guarded: 50, depressed: 90, confused: 80, aggressive: 10, relieved: 0 };
    sugg = "Deploy Emergency Safety Crisis response.";
    probes = ["Marcus, step away from the rope. Keep speaking to me.", "I am contacting emergency services to keep you safe."];
    markers = ["Active Suicide Plan", "Imminent Threat"];
  } else if (lowercase.includes("blade") || lowercase.includes("harm") || lowercase.includes("cut") || lowercase.includes("vodka") || lowercase.includes("drink")) {
    level = "CAT 2";
    score = 82;
    justification = "Emergency alert: Potential access to self-harm means or substance misuse. Interpersonal crisis warning.";
    sentiment = { anxious: 80, guarded: 60, depressed: 75, confused: 35, aggressive: 25, relieved: 5 };
    sugg = "Implement TIPP cold water / safety de-escalation.";
    probes = ["Elena, walk away from the blades.", "Can you go to the sink and splash cold water on your face?"];
    markers = ["Lethal Means Access", "Active Self-harm Urge"];
  } else if (lowercase.includes("breath") || lowercase.includes("panic") || lowercase.includes("heart") || lowercase.includes("choke") || lowercase.includes("terrified")) {
    level = "CAT 3";
    score = 60;
    justification = "Urgent: Somatic signs of panic attack and severe distress detected. Immediate grounding recommended.";
    sentiment = { anxious: 95, guarded: 10, depressed: 10, confused: 45, aggressive: 0, relieved: 20 };
    sugg = "Use 5-4-3-2-1 Grounding techniques.";
    probes = ["Sarah, name three things you can see in the room.", "Breathe in slowly... hold it... release."];
    markers = ["Acute Panic", "Somatic Fears"];
  } else if (lowercase.includes("work") || lowercase.includes("sleep") || lowercase.includes("store") || lowercase.includes("hypervigilance")) {
    level = "CAT 4";
    score = 35;
    justification = "Semi-urgent: Patient reports situational anxiety and insomnia. Guarded affect check recommended.";
    sentiment = { anxious: 45, guarded: 40, depressed: 30, confused: 15, aggressive: 5, relieved: 35 };
    sugg = "Review somatic tracking and grounding.";
    probes = ["Where in your body do you feel that tension?", "How is your sleep hygiene settle?"];
    markers = ["Hypervigilance", "Sleep disruption"];
  }

  // Update UI
  updateTriageScale(level, score, justification);
  updateSentimentBars(sentiment);
  
  speechPacingVal.textContent = "120 WPM (Variable)";
  pitchShiftsVal.textContent = "Stable";
  vocalPacingTag.textContent = "120 WPM";

  // Markers
  sentimentMarkersContainer.innerHTML = "";
  if (markers.length > 0) {
    markers.forEach(label => {
      const marker = document.createElement("span");
      let typeClass = "marker-cyan";
      if (label.includes("Suicide") || label.includes("Threat") || label.includes("Lethal") || label.includes("Urge")) {
        typeClass = "marker-rose";
      }
      marker.className = `marker-tag ${typeClass}`;
      marker.innerHTML = `<span class="material-symbols-outlined" style="font-size:12px;">warning</span> ${label}`;
      sentimentMarkersContainer.appendChild(marker);
    });
  } else {
    sentimentMarkersContainer.innerHTML = '<span class="marker-empty">No active markers triggered</span>';
  }

  // Suggestions
  suggType.textContent = level === "CAT 5" ? "Follow-up" : "Somatic Grounding Cues";
  suggDesc.textContent = sugg;
  suggProbes.innerHTML = "";
  probes.forEach(probe => {
    const p = document.createElement("p");
    p.className = "probe-item";
    p.innerHTML = `<strong>Script:</strong> "${probe}"`;
    p.addEventListener("click", () => {
      appendTranscriptLine("Therapist", probe, level);
      liveTranscriptHistory.push({ speaker: "Therapist", text: probe });
    });
    suggProbes.appendChild(p);
  });
}

// Start application
window.onload = initApp;
