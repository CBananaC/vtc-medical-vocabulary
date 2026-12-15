(() => {
  const DATASET_PATH = "/data/HHS4851/Occupational-Therapy/L8.json";
  const SPLINT_RECALL_PART = "10. Target conditions: Splints and orthoses";
  const AT_RECALL_PART = "11. Target conditions: Other assistive devices";
  const DEVICE_TARGETS = Object.freeze({
    "button hook": "Difficulty fastening buttons because of reduced hand dexterity or one-handed use",
    "wardrobe with moving hanger": "Difficulty reaching clothes on a high wardrobe rail",
    "bendable fork": "Difficulty bringing food to the mouth with limited wrist or forearm movement",
    "bendable spoon": "Difficulty bringing a spoon to the mouth with limited wrist or forearm movement",
    "chopsticks with aiding clip": "Difficulty coordinating or gripping standard chopsticks",
    "scoop plate": "Difficulty scooping food onto a utensil with one hand",
    "dining apron": "Difficulty keeping clothing clean when food or drink spills during meals",
    "luminous tumbler": "Difficulty locating a drinking cup in dim light",
    "liftware steady": "Hand tremor that interferes with self-feeding",
    "pivoting/sliding dining chair": "Difficulty getting into position at a dining table",
    "bath board": "Difficulty stepping into the bathtub or standing while bathing",
    "shower chair": "Difficulty standing safely through a shower",
    "rotatory shower chair": "Difficulty turning while transferring to or from a shower seat",
    "adjustable/foldable shower seat": "Difficulty standing to shower when an adjustable or stowable seat is needed",
    "quick-fitting bath grip": "Difficulty balancing while stepping over the bathtub edge",
    "toilet and shower handrail": "Difficulty maintaining balance or transferring in the bathroom",
    "movable toilet handrail": "Difficulty sitting down on or standing up from the toilet",
    "long-handled comb": "Difficulty reaching the hair because of limited shoulder movement",
    "long-handled brush": "Difficulty reaching areas of the body during bathing",
    "suction brush": "Difficulty holding a brush steady while washing with one hand",
    "looped towel": "Difficulty gripping a towel firmly while drying",
    "nail clipper with magnifier and led": "Difficulty seeing the nail edge clearly during trimming",
    "pill organizer": "Difficulty keeping track of which medicines to take at each scheduled time",
    "personal recording alarm clock": "Difficulty remembering a scheduled task without a spoken cue",
    "non-slip jar opener": "Difficulty gripping or twisting a tight jar lid",
    "multi-purpose opener": "Difficulty opening a range of lids or packages because of reduced hand strength",
    "key holder": "Difficulty gripping and turning a small key",
    "door knob gripper": "Difficulty gripping or turning a round doorknob",
    "electric ceiling clothes drying rack": "Difficulty reaching overhead to hang clothes",
    "telephone with amplifier and large keypad": "Difficulty hearing calls or seeing and pressing small keys",
    "object finder": "Difficulty locating frequently misplaced belongings",
    "edge protector": "Risk of injury from bumping into sharp furniture edges",
    "night light": "Difficulty navigating safely in low light",
    "non-slip indoor shoes": "Risk of slipping while walking indoors",
    "smart wi-fi socket": "Difficulty reaching a socket or operating an appliance switch directly",
    "smart electric switch": "Difficulty reaching or using a conventional wall switch",
    "smart home door/window alarm": "Difficulty noticing when a door or window is opened",
    "smartwatch: locating and fall alert": "Risk of falls or getting lost when away from immediate assistance",
    "wheelchair cushion": "Risk of pressure injury or discomfort during prolonged wheelchair sitting",
    "bed rail": "Difficulty moving in bed or transferring at the bedside",
    "bed ladder / rope ladder": "Difficulty pulling up from lying to sitting in bed",
    "high-back chair": "Difficulty maintaining a supported upright sitting posture",
    "foldable smart power wheelchair": "Limited walking or manual propulsion when powered mobility and portability are needed",
    "electric recliner and lift chair": "Difficulty standing up from a chair",
    "intelligent body analyzer": "Need to monitor weight or body-composition trends",
    "blood glucose monitor": "Need to monitor blood glucose, for example in diabetes",
    "blood pressure monitor": "Need to monitor blood pressure, for example in hypertension",
    "rice paddle with calories calculator": "Difficulty estimating the energy content of a serving of rice",
  });
  const TARGET_CONDITIONS = Object.freeze({
  "static splint": {
    "english": "Joint or soft-tissue injury requiring immobilization",
    "chinese": "需要固定的關節或軟組織損傷"
  },
  "dynamic splint": {
    "english": "Tendon injury, including tendon laceration or rupture",
    "chinese": "肌腱撕裂或斷裂等肌腱損傷"
  },
  "serial static splint": {
    "english": "Contracture after prolonged immobility",
    "chinese": "長期不活動引起的攣縮"
  },
  "volar wrist-hand splint": {
    "english": "Stroke",
    "chinese": "中風"
  },
  "finger extension splint": {
    "english": "Finger-flexor spasticity",
    "chinese": "手指屈肌痙攣"
  },
  "night splint": {
    "english": "Contracture after prolonged immobility",
    "chinese": "長期不活動引起的攣縮"
  },
  "ankle-foot orthosis (afo)": {
    "english": "Cerebral palsy with excessive plantarflexion",
    "chinese": "腦性麻痺伴過度蹠屈"
  },
  "hand splint": {
    "english": "Cerebral palsy with impaired motor control",
    "chinese": "腦性麻痺伴運動控制受損"
  },
  "thumb spica splint": {
    "english": "Scaphoid fracture",
    "chinese": "舟骨骨折"
  },
  "sugar-tong splint": {
    "english": "Distal radius fracture",
    "chinese": "橈骨遠端骨折"
  },
  "coaptation splint": {
    "english": "Humeral fracture",
    "chinese": "肱骨骨折"
  },
  "resting hand splint": {
    "english": "Rheumatoid arthritis",
    "chinese": "類風濕關節炎"
  },
  "three-point pressure splint": {
    "english": "Boutonnière deformity",
    "chinese": "鈕孔狀畸形"
  },
  "ring / figure-8 splint": {
    "english": "Swan-neck deformity",
    "chinese": "天鵝頸畸形"
  },
  "thumb abduction splint": {
    "english": "Z-thumb deformity",
    "chinese": "Z形拇指畸形"
  },
  "mcp-blocking splint": {
    "english": "Ulnar drift",
    "chinese": "尺側偏移"
  },
  "supportive splint": {
    "english": "Osteoarthritis",
    "chinese": "骨關節炎"
  },
  "wrist stabilization splint": {
    "english": "Weak grip caused by wrist muscle weakness or instability",
    "chinese": "腕肌無力或腕關節不穩造成的握力弱"
  },
  "thumb positioning splint": {
    "english": "Weak pinch caused by muscle weakness",
    "chinese": "肌肉無力造成的捏力弱"
  },
  "task-specific splint": {
    "english": "Difficulty performing activities of daily living",
    "chinese": "日常生活活動困難"
  }
});
  const sourceFetch = window.fetch.bind(window);

  const SHORT_ANSWERS = Object.freeze({
    "button hook": ["Difficulty fastening buttons", "Reduced hand dexterity", "One-handed dressing", "One-handed use"],
    "wardrobe with moving hanger": ["Difficulty reaching clothes on a high rail", "Difficulty reaching a high wardrobe rail"],
    "bendable fork": ["Limited wrist or forearm movement", "Limited wrist movement", "Limited forearm movement"],
    "bendable spoon": ["Limited wrist or forearm movement", "Limited wrist movement", "Limited forearm movement"],
    "chopsticks with aiding clip": ["Difficulty using chopsticks", "Poor grip or coordination"],
    "scoop plate": ["Difficulty scooping food with one hand", "One-handed eating"],
    "liftware steady": ["Hand tremor", "Tremor during self-feeding"],
    "bath board": ["Difficulty stepping into the bathtub", "Difficulty standing while bathing"],
    "shower chair": ["Difficulty standing in the shower", "Difficulty standing safely in the shower"],
    "long-handled comb": ["Limited shoulder movement", "Difficulty reaching the hair"],
    "wheelchair cushion": ["Risk of pressure injury", "Pressure injury risk"],
    "blood glucose monitor": ["Diabetes", "Blood glucose monitoring"],
    "blood pressure monitor": ["Hypertension", "Blood pressure monitoring"],
    "dynamic splint": ["Tendon injury", "Tendon laceration", "Tendon rupture"],
    "serial static splint": ["Contracture"],
    "night splint": ["Contracture"],
    "coaptation splint": ["Humerus fracture", "Fractured humerus"],
    "wrist stabilization splint": ["Weak grip due to wrist instability", "Wrist instability", "Wrist muscle weakness"],
    "thumb positioning splint": ["Weak pinch"],
    "task-specific splint": ["Difficulty with activities of daily living", "Difficulty with ADLs"]
  });

  function applyTargetConditions(payload) {
    if (!payload || !Array.isArray(payload.entries)) return payload;
    const recallCards = [];
    const seen = new Set();
    const entries = payload.entries.map(entry => {
        const term = String(entry?.term || "").trim().toLowerCase();
        const target = Object.hasOwn(TARGET_CONDITIONS, term) ? TARGET_CONDITIONS[term] : null;
        const answer = target?.english || (Object.hasOwn(DEVICE_TARGETS, term) ? DEVICE_TARGETS[term] : "");
        const device = String(entry?.term || "").trim();
        if (answer && !seen.has(term)) {
          seen.add(term);
          recallCards.push({
            term: `${device} — target condition`,
            parts: [target ? SPLINT_RECALL_PART : AT_RECALL_PART],
            spelling_prompt: `What is one target condition or functional difficulty for this device?

${device}`,
            spelling_answer_kind: "ot-target-condition",
            spelling_answers: [answer, ...(SHORT_ANSWERS[term] || [])],
            english_definition: `One target condition or difficulty for ${device}: ${answer}.`,
            traditional_chinese_definition: target?.chinese || ""
          });
        }
        if (!target) return entry;
        const english = String(entry.english_definition || "").replace(/^Target condition: [^.]+\.\s*/, "");
        const chinese = String(entry.traditional_chinese_definition || "").replace(/^目標情況：[^。]+。/, "");
        return {
          ...entry,
          english_definition: `Target condition: ${target.english}. ${english}`,
          traditional_chinese_definition: `目標情況：${target.chinese}。${chinese}`,
          target_condition: target.english,
          ...(term === "ring / figure-8 splint"
            ? { spelling_answers: ["Ring splint", "Figure-8 splint"] } : {})
        };
    });
    return {
      ...payload,
      parts: [...new Set([...(payload.parts || []), ...recallCards.map(card => card.parts[0])])],
      entries: [...entries, ...recallCards]
    };
  }

  window.fetch = async (input, init) => {
    let requestUrl;
    try {
      const value = input && typeof input === "object" && "url" in input ? input.url : input;
      requestUrl = new URL(value, window.location.href);
    } catch {
      return sourceFetch(input, init);
    }

    const response = await sourceFetch(input, init);
    if (requestUrl.origin !== window.location.origin || requestUrl.pathname !== DATASET_PATH || !response.ok) {
      return response;
    }

    try {
      const payload = applyTargetConditions(await response.clone().json());
      const headers = new Headers(response.headers);
      headers.set("Content-Type", "application/json; charset=utf-8");
      headers.set("Cache-Control", "no-store");
      return new Response(JSON.stringify(payload), {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    } catch {
      return response;
    }
  };
})();

