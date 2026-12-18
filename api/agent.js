// src/data/menus/americano.ts
var americano = {
  id: "americano",
  category: "coffee",
  temps: ["hot", "ice"],
  defaults: { sweetness: "none" },
  // 샘플 값
  sweetener: "syrup",
  recipes: {
    hot: {
      espresso: { regular: 2, large: 3 },
      // 샘플 값
      water: { regular: "to-full", large: "to-full" }
      // 근무 경험 기준
    },
    ice: {
      ice: { regular: 180, large: 200 },
      // 근무 경험 기준. 라지 200g은 추정
      water: { regular: "to-line", large: "to-line" },
      // 근무 경험 기준
      espresso: { regular: 2, large: 3 }
      // 근무 경험 기준
    }
  }
};

// src/data/menus/cappuccino.ts
var cappuccino = {
  id: "cappuccino",
  category: "coffee",
  temps: ["hot"],
  defaults: { temp: "hot", sweetness: "none" },
  sweetener: "syrup",
  recipes: {
    hot: {
      espresso: { regular: 2, large: 3 },
      milk: { regular: 120, large: 180 }
    }
  },
  nonSubstitutable: ["milk"]
};

// src/data/menus/chamomile_tea.ts
var chamomileTea = {
  id: "chamomile_tea",
  category: "tea-ade",
  temps: ["hot"],
  defaults: { temp: "hot", sweetness: "none" },
  sweetener: "syrup",
  recipes: {
    hot: {
      chamomile_teabag: { regular: 1, large: 1 },
      water: { regular: 300, large: 400 }
    }
  },
  nonSubstitutable: ["chamomile_teabag"]
};

// src/data/menus/choco_latte.ts
var chocoLatte = {
  id: "choco_latte",
  category: "non-coffee",
  temps: ["hot", "ice"],
  defaults: { sweetness: "none" },
  sweetener: "syrup",
  recipes: {
    hot: {
      chocolate_sauce: { regular: 3, large: 4 },
      milk: { regular: 200, large: 280 }
    },
    ice: {
      chocolate_sauce: { regular: 3, large: 4 },
      milk: { regular: 150, large: 210 },
      ice: { regular: 150, large: 200 }
    }
  },
  nonSubstitutable: ["chocolate_sauce"]
};

// src/data/menus/grapefruit_ade.ts
var grapefruitAde = {
  id: "grapefruit_ade",
  category: "tea-ade",
  temps: ["ice"],
  recipes: {
    ice: {
      grapefruit_syrup: { regular: 50, large: 70 },
      sparkling_water: { regular: 150, large: 220 },
      ice: { regular: 150, large: 200 }
    }
  },
  nonSubstitutable: ["grapefruit_syrup"]
};

// src/data/menus/latte.ts
var latte = {
  id: "latte",
  category: "coffee",
  temps: ["hot", "ice"],
  defaults: { sweetness: "none" },
  sweetener: "syrup",
  recipes: {
    hot: {
      espresso: { regular: 2, large: 3 },
      milk: { regular: 200, large: 280 }
    },
    ice: {
      ice: { regular: 150, large: 200 },
      milk: { regular: 150, large: 210 },
      espresso: { regular: 2, large: 3 }
    }
  }
};

// src/data/menus/lemon_ade.ts
var lemonAde = {
  id: "lemon_ade",
  category: "tea-ade",
  temps: ["ice"],
  recipes: {
    ice: {
      lemon_syrup: { regular: 40, large: 60 },
      sparkling_water: { regular: 150, large: 220 },
      ice: { regular: 150, large: 200 }
    }
  },
  nonSubstitutable: ["lemon_syrup"]
};

// src/data/menus/matcha_latte.ts
var matchaLatte = {
  id: "matcha_latte",
  category: "non-coffee",
  temps: ["hot", "ice"],
  sweetener: "syrup",
  recipes: {
    hot: {
      matcha_powder: { regular: 10, large: 15 },
      water: { regular: 40, large: 60 },
      milk: { regular: 180, large: 250 }
    },
    ice: {
      matcha_powder: { regular: 10, large: 15 },
      water: { regular: 40, large: 60 },
      milk: { regular: 150, large: 210 },
      ice: { regular: 150, large: 200 }
    }
  },
  nonSubstitutable: ["matcha_powder"]
};

// src/data/menus/oat_latte.ts
var oatLatte = {
  id: "oat_latte",
  category: "coffee",
  temps: ["hot", "ice"],
  defaults: { sweetness: "none" },
  sweetener: "syrup",
  recipes: {
    hot: {
      espresso: { regular: 2, large: 3 },
      oat_milk: { regular: 200, large: 280 }
    },
    ice: {
      ice: { regular: 150, large: 200 },
      oat_milk: { regular: 150, large: 210 },
      espresso: { regular: 2, large: 3 }
    }
  }
};

// src/data/menus/strawberry_latte.ts
var strawberryLatte = {
  id: "strawberry_latte",
  category: "non-coffee",
  temps: ["ice"],
  defaults: { sweetness: "none" },
  sweetener: "syrup",
  recipes: {
    ice: {
      strawberry_puree: { regular: 60, large: 90 },
      milk: { regular: 150, large: 210 },
      ice: { regular: 150, large: 200 }
    }
  },
  nonSubstitutable: ["strawberry_puree"]
};

// src/data/menus/vanilla_latte.ts
var vanillaLatte = {
  id: "vanilla_latte",
  category: "coffee",
  temps: ["hot", "ice"],
  sweetener: "vanilla_syrup",
  recipes: {
    hot: {
      espresso: { regular: 2, large: 3 },
      milk: { regular: 200, large: 280 }
    },
    ice: {
      ice: { regular: 150, large: 200 },
      milk: { regular: 150, large: 210 },
      espresso: { regular: 2, large: 3 }
    }
  },
  nonSubstitutable: ["vanilla_syrup"]
};

// src/data/menus/index.ts
var menus = [
  americano,
  latte,
  vanillaLatte,
  cappuccino,
  oatLatte,
  chocoLatte,
  matchaLatte,
  strawberryLatte,
  lemonAde,
  grapefruitAde,
  chamomileTea
];

// src/data/stock.ts
var defaultStock = {
  espresso: true,
  milk: true,
  oat_milk: true,
  soy_milk: true,
  ice: true,
  water: true,
  sparkling_water: true,
  syrup: true,
  vanilla_syrup: true,
  chocolate_sauce: true,
  matcha_powder: true,
  strawberry_puree: true,
  lemon_syrup: true,
  grapefruit_syrup: true,
  chamomile_teabag: true
};

// src/i18n/ko/josa.ts
function euro(word) {
  const code = word.charCodeAt(word.length - 1) - 44032;
  if (code < 0 || code > 11171) return `${word}(으)로`;
  const finalConsonant = code % 28;
  return finalConsonant === 0 || finalConsonant === 8 ? `${word}로` : `${word}으로`;
}

// src/i18n/ko/ui.ts
var ko = {
  // 이 언어의 정렬 기준(Intl.Collator에 넘긴다). 영어를 추가하면 'en'.
  locale: "ko",
  appTitle: "카페 레시피 가이드",
  sweetness: {
    none: "없음",
    less: "덜 달게",
    normal: "보통",
    more: "많이"
  },
  // 숫자 대신 FillLevel로 적은 재료 양(예: 물 '컵 선까지')
  fillLevel: {
    "to-line": "컵 선까지",
    "to-full": "컵 가득"
  },
  // 숫자 양 뒤에 붙는 단위
  unit: {
    ml: "ml",
    g: "g",
    shot: "샷",
    pump: "펌프",
    ea: "개"
  },
  // 아이스·핫은 색과 글자를 함께 쓴다(색만으로 구분하지 않는다)
  temp: {
    ice: "ICE ❄️",
    hot: "HOT 🔥"
  },
  size: { regular: "레귤러", large: "라지" },
  shots: { 0: "추가 없음", 1: "+1샷", 2: "+2샷" },
  // 옵션 요약(가이드 화면 맨 위)
  summary: {
    shots: (n) => `샷 +${n}`,
    sweetness: (label) => `당도 ${label}`
  },
  // 옵션 확인 화면
  options: {
    back: "메뉴로 돌아가기",
    temp: "온도",
    size: "사이즈",
    extraShots: "샷 추가",
    sweetness: "당도",
    start: "레시피 보기",
    // 기본 옵션이 재고 때문에 막혀서 옵션을 자동으로 바꿨을 때의 안내. cause는 '얼음 품절' 같은 이유
    notice: "안내",
    switchedTemp: {
      ice: (cause) => `${cause}로 ICE로 바꿨어요`,
      hot: (cause) => `${cause}로 HOT으로 바꿨어요`
    },
    switchedSweetness: (cause, label) => `${cause}로 당도를 바꿨어요 (${label})`
  },
  // 제조 가이드 화면
  guide: {
    editOptions: "옵션 바꾸기",
    // 옵션 요약을 누르면 옵션 화면으로 돌아간다
    ingredients: "재료",
    stepsLabel: "만드는 순서",
    // 단계 목록의 이름(화면 낭독기용)
    soldOut: "✕ 품절",
    // 대체한 재료에 붙는 배지. from은 원래 재료 이름
    substituted: (from) => `대체 · ${from} 대신`,
    // 대체 제안 배너. from은 품절된 재료, to는 대체 후보
    suggest: (from, to) => `${from} 품절 → ${euro(to)} 대체할까요?`,
    apply: "대체 적용",
    cancel: "취소",
    blocked: "✕ 제조 불가",
    // 제조 불가 패널의 설명: 후보를 모두 취소했는지, 처음부터 대체할 수 없었는지
    blockedHint: {
      cancelled: "대체 후보를 모두 취소했어요",
      unavailable: "대체할 수 있는 재료가 없어요"
    },
    done: "✓ 완료",
    toMenu: "메뉴로 돌아가기"
  },
  // 메뉴 선택 화면
  menu: {
    openStock: "재고 관리",
    category: {
      coffee: "커피",
      "non-coffee": "논커피",
      "tea-ade": "티·에이드"
    },
    substitute: "대체 필요",
    blocked: "✕ 제조 불가",
    tempOff: "불가"
    // 안 되는 온도 칩(취소선)을 화면 낭독기에 알린다
  },
  // 재고 관리 화면
  stock: {
    title: "재고 관리",
    back: "메뉴로 돌아가기",
    hint: "재료를 누르면 있음과 품절이 바뀝니다",
    inStock: "있음",
    soldOut: "품절",
    allInStock: "모두 있음",
    soldOutCount: (n) => `품절 ${n}개`,
    reset: "초기화",
    resetAsk: "기본 재고로 되돌릴까요?",
    resetCancel: "취소"
  },
  // 메뉴 카드 배지와 옵션 선택지에 붙는 짧은 사유
  reason: {
    soldOut: (name) => `${name} 품절`,
    substitute: (from, to) => `${from} → ${to} 대체`,
    onlyTemp: { hot: "HOT만 가능", ice: "ICE만 가능" },
    onlySweetness: (label) => `당도 ${label}만 가능`,
    separator: " · "
  }
};

// src/i18n/ko/ingredients.ts
var ingredientNames = {
  espresso: "에스프레소",
  milk: "우유",
  oat_milk: "오트밀크",
  soy_milk: "두유",
  ice: "얼음",
  water: "물",
  sparkling_water: "탄산수",
  syrup: "시럽",
  vanilla_syrup: "바닐라 시럽",
  chocolate_sauce: "초코 소스",
  matcha_powder: "말차 가루",
  strawberry_puree: "딸기 퓨레",
  lemon_syrup: "레몬청",
  grapefruit_syrup: "자몽청",
  chamomile_teabag: "캐모마일 티백"
};

// src/i18n/index.ts
var strings = ko;

// src/data/options.ts
var baseDefaults = {
  temp: "ice",
  size: "regular",
  extraShots: 0,
  sweetness: "normal"
};
var sweetnessPumps = {
  regular: { none: 0, less: 1, normal: 2, more: 3 },
  large: { none: 0, less: 2, normal: 3, more: 4 }
};

// src/logic/recipe.ts
var sweetnessLevels = ["none", "less", "normal", "more"];
function defaultOptions(menu) {
  return { ...baseDefaults, ...menu.defaults };
}
function orderLines(menu, options) {
  const recipe = menu.recipes[options.temp];
  if (!recipe) throw new Error(`${menu.id}: ${options.temp} 레시피가 없다`);
  const lines = Object.entries(recipe).map(([id, amount]) => {
    const qty = amount[options.size];
    if (id === "espresso" && typeof qty === "number") return { id, amount: qty + options.extraShots };
    return { id, amount: qty };
  });
  const pumps = sweetnessPumps[options.size][options.sweetness];
  if (menu.sweetener && pumps > 0) lines.push({ id: menu.sweetener, amount: pumps });
  return lines;
}

// src/data/substitutions.ts
var substitutions = {
  oat_milk: [{ id: "milk" }, { id: "soy_milk" }],
  milk: [{ id: "oat_milk" }, { id: "soy_milk" }],
  // 검토에서 유지하기로 정함. 반대 방향(바닐라 시럽 → 시럽)은 두지 않는다.
  syrup: [{ id: "vanilla_syrup" }]
};

// src/data/ingredients.ts
var ingredients = {
  espresso: { unit: "shot" },
  milk: { unit: "ml" },
  oat_milk: { unit: "ml" },
  soy_milk: { unit: "ml" },
  ice: { unit: "g" },
  water: { unit: "ml", alwaysAvailable: true },
  sparkling_water: { unit: "ml" },
  syrup: { unit: "pump" },
  vanilla_syrup: { unit: "pump" },
  chocolate_sauce: { unit: "pump" },
  matcha_powder: { unit: "g" },
  strawberry_puree: { unit: "g" },
  lemon_syrup: { unit: "ml" },
  grapefruit_syrup: { unit: "ml" },
  chamomile_teabag: { unit: "ea" }
};

// src/logic/stock.ts
function isAvailable(id, stock) {
  const info = ingredients[id];
  return info.alwaysAvailable === true || stock[id];
}

// src/logic/substitution.ts
var noDecisions = { applied: {}, rejected: {} };
function scale(amount, ratio = 1) {
  return typeof amount === "number" ? amount * ratio : amount;
}
function resolveLine(line, menu, stock, decisions) {
  const { id, amount } = line;
  if (isAvailable(id, stock)) return { id, use: id, amount, state: "ok" };
  if (menu.nonSubstitutable?.includes(id)) return { id, use: id, amount, state: "blocked" };
  const candidates = substitutions[id] ?? [];
  const applied = candidates.find((c) => c.id === decisions.applied[id] && isAvailable(c.id, stock));
  if (applied) return { id, use: applied.id, amount: scale(amount, applied.ratio), state: "substituted" };
  const rejected = decisions.rejected[id] ?? [];
  const next = candidates.find((c) => !rejected.includes(c.id) && isAvailable(c.id, stock));
  if (next) return { id, use: id, amount, state: "suggest", candidate: next };
  const cancelled = candidates.some((c) => isAvailable(c.id, stock));
  return cancelled ? { id, use: id, amount, state: "blocked", cancelled: true } : { id, use: id, amount, state: "blocked" };
}
function resolveOrder(menu, options, stock, decisions = noDecisions) {
  return orderLines(menu, options).map((line) => resolveLine(line, menu, stock, decisions));
}

// src/logic/status.ts
function statusOf(lines) {
  if (lines.some((l) => l.state === "blocked")) return "blocked";
  if (lines.some((l) => l.state === "suggest" || l.state === "substituted")) return "substitute";
  return "ok";
}
function blockedReason(lines) {
  const blocked = lines.find((l) => l.state === "blocked");
  return blocked ? strings.reason.soldOut(ingredientNames[blocked.id]) : "";
}
function substituteReasons(lines) {
  return lines.filter((l) => l.state === "suggest" || l.state === "substituted").map((l) => {
    const to = l.state === "suggest" ? l.candidate.id : l.use;
    return strings.reason.substitute(ingredientNames[l.id], ingredientNames[to]);
  });
}
function menuStatus(menu, stock) {
  const base = defaultOptions(menu);
  const lines = resolveOrder(menu, base, stock);
  const status = statusOf(lines);
  if (status === "ok") return { status };
  if (status === "substitute") return { status, reasons: substituteReasons(lines) };
  const blocked = blockedReason(lines);
  const alt = workableAlternative(menu, base, stock);
  if (!alt) return { status: "blocked", reasons: [blocked] };
  const reasons = [blocked + strings.reason.separator + alt.label];
  if (statusOf(alt.lines) === "substitute") reasons.push(...substituteReasons(alt.lines));
  return { status: "substitute", reasons };
}
function workableAlternative(menu, base, stock) {
  for (const alt of alternatives(menu, base)) {
    const lines = resolveOrder(menu, alt.options, stock);
    if (statusOf(lines) !== "blocked") return { ...alt, lines };
  }
  return void 0;
}
function alternatives(menu, base) {
  const list = [];
  for (const temp of menu.temps) {
    if (temp !== base.temp) list.push({ options: { ...base, temp }, label: strings.reason.onlyTemp[temp] });
  }
  if (menu.sweetener) {
    for (const sweetness of sweetnessLevels) {
      if (sweetness === base.sweetness) continue;
      const label = strings.reason.onlySweetness(strings.sweetness[sweetness]);
      list.push({ options: { ...base, sweetness }, label });
    }
  }
  return list;
}

// src/agent/handler.ts
var handler_default = {
  fetch(request) {
    if (request.method !== "GET") return new Response(null, { status: 405 });
    const makeable = menus.filter((menu) => menuStatus(menu, defaultStock).status !== "blocked").length;
    return Response.json({
      ok: true,
      menus: makeable,
      env: {
        GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
        GEMINI_MODEL: Boolean(process.env.GEMINI_MODEL)
      }
    });
  }
};
export {
  handler_default as default
};
