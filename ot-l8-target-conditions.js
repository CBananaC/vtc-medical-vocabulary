(() => {
  const DATASET_PATH = "/data/HHS4851/Occupational-Therapy/L8.json";
  const RECALL_PART = "10. Name the target condition or difficulty";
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

  function recallAnswer(word) {
    const key = word.key;
    return Object.hasOwn(TARGET_CONDITIONS, key)
      ? TARGET_CONDITIONS[key].english
      : Object.hasOwn(DEVICE_TARGETS, key) ? DEVICE_TARGETS[key] : "";
  }

  function renderRecall(root, pool, selectedParts) {
    if (!selectedParts?.some(value => window.vtcFilterTaxonomy.partFilterLabel(value) === RECALL_PART)) return false;
    const eligible = pool.filter(word => recallAnswer(word) && !isWordHiddenFromTests(word));
    const queue = sample(eligible, eligible.length);
    let index = 0;

    function renderQuestion() {
      const word = queue[index];
      root.innerHTML = `
        <div class="pw-page">
          <div class="pw-hero">
            <div class="pw-step-label">Occupational Therapy · Lecture 8</div>
            <div class="pw-title">Target condition recall</div>
          </div>
          ${word ? `
            <div class="game-prompt-label">Question ${index + 1} of ${queue.length} · Name a target condition or difficulty</div>
            <div class="game-prompt">${escapeHtml(word.word)}</div>
            <label for="otTargetResponse">Your answer</label>
            <input class="spell-input" id="otTargetResponse" autocomplete="off" placeholder="Name the condition or difficulty">
            <div class="pw-section" id="otTargetAnswer" hidden></div>
          ` : `<div class="pw-count-banner">${queue.length ? "Recall complete" : "No matching study cards"}</div>`}
          <div class="pw-nav">
            <button class="pw-btn secondary" type="button" onclick="practiceGoStep(1)">‹ Back</button>
            ${word ? `<button class="pw-btn primary" id="otTargetNext" type="button">Show answer</button>` : ""}
          </div>
        </div>
      `;
      if (!word) return;
      const next = root.querySelector("#otTargetNext");
      next.onclick = () => {
        const answer = root.querySelector("#otTargetAnswer");
        answer.textContent = `Example answer: ${recallAnswer(word)}`;
        answer.hidden = false;
        next.textContent = index + 1 === queue.length ? "Finish" : "Next question ›";
        next.onclick = () => { index++; renderQuestion(); };
      };
    }
    renderQuestion();
    return true;
  }

  window.renderOtTargetRecall = renderRecall;

  function applyTargetConditions(payload) {
    if (!payload || !Array.isArray(payload.entries)) return payload;
    return {
      ...payload,
      parts: [...new Set([...(payload.parts || []), RECALL_PART])],
      entries: payload.entries.map(entry => {
        const term = String(entry?.term || "").trim().toLowerCase();
        const target = TARGET_CONDITIONS[term];
        const parts = [...new Set([...(entry.parts || []), RECALL_PART])];
        if (!target) return Object.hasOwn(DEVICE_TARGETS, term) ? { ...entry, parts } : entry;
        const english = String(entry.english_definition || "").replace(/^Target condition: [^.]+\.\s*/, "");
        const chinese = String(entry.traditional_chinese_definition || "").replace(/^目標情況：[^。]+。/, "");
        return {
          ...entry,
          parts,
          english_definition: `Target condition: ${target.english}. ${english}`,
          traditional_chinese_definition: `目標情況：${target.chinese}。${chinese}`,
          target_condition: target.english,
          ...(term === "ring / figure-8 splint"
            ? { spelling_answers: ["Ring splint", "Figure-8 splint"] } : {})
        };
      })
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

