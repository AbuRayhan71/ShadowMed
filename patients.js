// Simulated Secure EHR Database - Med-Assist Shadow
const PatientDatabase = {
  "PAT-8092": {
    id: "PAT-8092",
    name: "Sarah Jenkins",
    age: 34,
    gender: "Female",
    diagnoses: ["Generalized Anxiety Disorder (GAD)", "Major Depressive Disorder (MDD) - Recurrent"],
    medications: ["Sertraline (Zoloft) 100mg daily", "Clonazepam (Klonopin) 0.5mg PRN for panic"],
    baselineVocal: {
      pitch: "Variable, tends to rise under stress",
      pacing: "Rapid when anxious (140-160 WPM), slow/monotone when depressed",
      vocabulary: "High use of negative emotion words, frequent sighs"
    },
    historicalTriageScore: "Category 4 (Semi-urgent)",
    riskFactors: "Moderate chronic anxiety, history of situational panic attacks, stable housing, strong support system.",
    safetyPlan: {
      groundingTechnique: "5-4-3-2-1 Sensory Grounding",
      deescalationSteps: "Coached diaphragmatic breathing, validation of emotional state.",
      emergencyContact: "Husband (David Jenkins) - 555-0192",
      crisisLine: "988 Crisis & Suicide Lifeline"
    },
    pastSessions: [
      { date: "2026-05-18", summary: "Discussed workplace stress. Patient exhibited mild symptoms of generalized anxiety but utilized cognitive reframing effectively.", triage: "Category 5" },
      { date: "2026-06-01", summary: "Reports trouble sleeping and increased irritability. Explored negative automatic thoughts regarding professional adequacy.", triage: "Category 4" }
    ],
    triggers: ["Workplace performance reviews", "Health of aging mother", "Feelings of loss of control"]
  },
  "PAT-4401": {
    id: "PAT-4401",
    name: "Michael Chen",
    age: 29,
    gender: "Male",
    diagnoses: ["Post-Traumatic Stress Disorder (PTSD) - Combat Related", "Alcohol Use Disorder - In Early Remission"],
    medications: ["Prazosin 5mg at bedtime (for nightmares)", "Sertraline (Zoloft) 150mg daily"],
    baselineVocal: {
      pitch: "Low, flat resonance",
      pacing: "Guarded, slow with long pauses (90-110 WPM)",
      vocabulary: "Minimalist, avoids first-person emotional verbs unless prompted"
    },
    historicalTriageScore: "Category 3 (Urgent)",
    riskFactors: "Combat history, survivor guilt, intermittent hyperarousal, past history of self-medicating with alcohol.",
    safetyPlan: {
      groundingTechnique: "Box Breathing (4-4-4-4 technique), physical touch grounding (holding a weighted object)",
      deescalationSteps: "Acknowledge physical safety, orient to the present room, avoid sudden changes in tone.",
      emergencyContact: "Sister (Lisa Chen) - 555-0248",
      crisisLine: "Veterans Crisis Line - Dial 988 (Press 1)"
    },
    pastSessions: [
      { date: "2026-05-12", summary: "Discussed nightmares and sleep hygiene. Patient engaged in EMDR processing of secondary combat memory.", triage: "Category 3" },
      { date: "2026-05-26", summary: "Felt trigger by Memorial Day celebrations. Addressed hypervigilance in public spaces using somatic tracking.", triage: "Category 3" }
    ],
    triggers: ["Sudden loud noises (fireworks, backfires)", "Feeling physically trapped or enclosed", "Anniversaries of deployments"]
  },
  "PAT-1205": {
    id: "PAT-1205",
    name: "Elena Rostova",
    age: 41,
    gender: "Female",
    diagnoses: ["Bipolar I Disorder - Most Recent Episode Mixed", "Borderline Personality Disorder (BPD) traits"],
    medications: ["Lithium Carbonate 900mg daily", "Quetiapine (Seroquel) 150mg at bedtime", "Lamotrigine 200mg daily"],
    baselineVocal: {
      pitch: "Highly expressive, rapid fluctuations",
      pacing: "Pressured speech when manic (160-190 WPM), high volume",
      vocabulary: "Grandiose metaphors, rapid switching between topics (flight of ideas)"
    },
    historicalTriageScore: "Category 2 (Emergency)",
    riskFactors: "History of suicide attempts (most recent 2 years ago), unstable interpersonal relationships, high impulsivity, mixed episodes.",
    safetyPlan: {
      groundingTechnique: "TIPP Skills (Temperature, Intense exercise, Paced breathing, Paired muscle relaxation)",
      deescalationSteps: "Validate pain without reinforcing delusions, set clear professional boundaries, check for active intent.",
      emergencyContact: "Case Manager (Robert Vance, LCSW) - 555-0371",
      crisisLine: "Crisis Text Line (Text HOME to 741741) or 988"
    },
    pastSessions: [
      { date: "2026-04-15", summary: "Patient was highly animated with pressured speech. Addressed medication compliance. Lithium levels verified within therapeutic range.", triage: "Category 4" },
      { date: "2026-05-20", summary: "Experienced severe interpersonal conflict. Engaged DBT distress tolerance skills. Assessed safety; no active intent present.", triage: "Category 3" }
    ],
    triggers: ["Interpersonal rejection or perceived abandonment", "Sleep deprivation", "Sudden changes in medication dosage"]
  },
  "PAT-9033": {
    id: "PAT-9033",
    name: "Marcus Vance",
    age: 22,
    gender: "Male",
    diagnoses: ["Major Depressive Disorder (MDD) with Severe Psychotic Features", "Social Anxiety Disorder"],
    medications: ["Fluoxetine (Prozac) 40mg daily", "Aripiprazole (Abilify) 5mg daily"],
    baselineVocal: {
      pitch: "Extremely flat, low pitch",
      pacing: "Severe psychomotor retardation (60-80 WPM), long latency to respond",
      vocabulary: "Frequent focus on themes of decay, guilt, worthlessness, or external voices"
    },
    historicalTriageScore: "Category 1 (Immediate)",
    riskFactors: "Recent active command hallucinations, severe social isolation, history of involuntary psychiatric holds (5150) within the last year.",
    safetyPlan: {
      groundingTechnique: "Focusing on external physical environment (counting objects in room), verbal anchors",
      deescalationSteps: "Direct, simple language. Avoid arguing with hallucinatory beliefs, assess command content immediately, verify access to lethal means.",
      emergencyContact: "Mother (Eleanor Vance) - 555-0982",
      crisisLine: "County Psychiatric Emergency Services (PES) - 555-9111 or 988"
    },
    pastSessions: [
      { date: "2026-05-10", summary: "Initial intake. Severe psychomotor slowing observed. Denied current command auditory hallucinations but reported paranoia.", triage: "Category 3" },
      { date: "2026-05-24", summary: "Follow-up session. Reports feeling 'detached from reality.' Safety checks performed; family confirmed medication supervision.", triage: "Category 2" }
    ],
    triggers: ["High sensory environments", "Academic failure/perceived failure", "Being left alone for extended periods"]
  }
};

// Export for module/browser usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PatientDatabase };
}
