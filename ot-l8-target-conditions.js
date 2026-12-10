(() => {
  const DATASET_PATH = "/data/HHS4851/Occupational-Therapy/L8.json";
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

  function applyTargetConditions(payload) {
    if (!payload || !Array.isArray(payload.entries)) return payload;
    return {
      ...payload,
      entries: payload.entries.map(entry => {
        const term = String(entry?.term || "").trim().toLowerCase();
        const target = TARGET_CONDITIONS[term];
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

