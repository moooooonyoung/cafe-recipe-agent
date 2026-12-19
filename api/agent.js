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
  chamomile_teabag: { unit: "ea" },
  // 디저트(data/desserts.ts): 남은 개수
  cheesecake: { unit: "ea" },
  chocolate_cake: { unit: "ea" }
};

// src/data/desserts.ts
var dessertIds = ["cheesecake", "chocolate_cake"];
var DEFAULT_DESSERTS = 10;

// src/data/stock.ts
var DEFAULT_SERVINGS = 20;
var LOW_STOCK_SERVINGS = 5;
var MAX_SERVINGS = 99;
var defaultStock = Object.fromEntries(
  Object.keys(ingredients).map((id) => [
    id,
    dessertIds.includes(id) ? DEFAULT_DESSERTS : DEFAULT_SERVINGS
  ])
);

// src/logic/stockStorage.ts
function parseStock(saved) {
  const stock = { ...defaultStock };
  if (typeof saved !== "object" || saved === null) return stock;
  for (const id of Object.keys(ingredients)) {
    const value = saved[id];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_SERVINGS) {
      stock[id] = value;
    }
  }
  return stock;
}

// src/agent/gemini.ts
import { FunctionCallingConfigMode, GoogleGenAI } from "@google/genai";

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
function getMenu(id) {
  const menu = menus.find((m) => m.id === id);
  if (!menu) throw new Error(`알 수 없는 메뉴: ${id}`);
  return menu;
}

// src/i18n/ko/menus/americano.ts
var americano2 = {
  name: "아메리카노",
  steps: {
    hot: [
      "{espresso} 추출해 컵에 받기",
      "{syrup} 넣고 저어 섞기",
      "뜨거운 {water} 붓기",
      "뚜껑을 닫아 전달하기"
    ],
    ice: [
      "컵에 {ice} 담기",
      "{water} 붓기",
      "{espresso} 추출해 샷잔에 받기",
      "{syrup} 넣고 저어 섞기",
      "샷잔의 에스프레소를 컵에 붓고 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/cappuccino.ts
var cappuccino2 = {
  name: "카푸치노",
  steps: {
    hot: [
      "{espresso} 추출해 컵에 받기",
      "{syrup} 넣고 저어 섞기",
      "{milk} 스팀해 거품을 두껍게 만들기",
      "거품과 함께 붓고 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/chamomile_tea.ts
var chamomileTea2 = {
  name: "캐모마일 티",
  steps: {
    hot: [
      "컵에 {chamomile_teabag} 넣기",
      "뜨거운 {water} 붓기",
      "3분 우린 뒤 {chamomile_teabag} 꺼내기",
      "{syrup} 넣고 저어 섞기",
      "뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/choco_latte.ts
var chocoLatte2 = {
  name: "초코 라떼",
  steps: {
    hot: [
      "컵에 {chocolate_sauce} 담기",
      "{syrup} 넣기",
      "{milk} 스팀해 붓기",
      "소스가 풀리도록 저어 뚜껑을 닫아 전달하기"
    ],
    ice: [
      "컵에 {chocolate_sauce} 담기",
      "{syrup} 넣기",
      "{milk} 붓고 소스가 풀리도록 젓기",
      "{ice} 담기",
      "뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/grapefruit_ade.ts
var grapefruitAde2 = {
  name: "자몽 에이드",
  steps: {
    ice: [
      "컵에 {grapefruit_syrup} 담기",
      "{ice} 담기",
      "{sparkling_water} 천천히 붓기",
      "가볍게 저어 전달하기"
    ]
  }
};

// src/i18n/ko/menus/latte.ts
var latte2 = {
  name: "카페라떼",
  steps: {
    hot: [
      "{espresso} 추출해 컵에 받기",
      "{syrup} 넣고 저어 섞기",
      "{milk} 스팀해 붓기",
      "뚜껑을 닫아 전달하기"
    ],
    ice: [
      "컵에 {ice} 담기",
      "{milk} 붓기",
      "{espresso} 추출해 샷잔에 받기",
      "{syrup} 넣고 저어 섞기",
      "샷잔의 에스프레소를 컵에 붓고 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/lemon_ade.ts
var lemonAde2 = {
  name: "레몬 에이드",
  steps: {
    ice: [
      "컵에 {lemon_syrup} 담기",
      "{ice} 담기",
      "{sparkling_water} 천천히 붓기",
      "가볍게 저어 전달하기"
    ]
  }
};

// src/i18n/ko/menus/matcha_latte.ts
var matchaLatte2 = {
  name: "말차 라떼",
  steps: {
    hot: [
      "{matcha_powder}에 뜨거운 {water} 붓고 덩어리 없이 풀기",
      "{syrup} 넣고 저어 섞기",
      "{milk} 스팀해 붓기",
      "뚜껑을 닫아 전달하기"
    ],
    ice: [
      "{matcha_powder}에 {water} 붓고 덩어리 없이 풀기",
      "{syrup} 넣고 저어 섞기",
      "{ice} 담기",
      "{milk} 붓기",
      "가볍게 저어 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/oat_latte.ts
var oatLatte2 = {
  name: "오트 라떼",
  steps: {
    hot: [
      "{espresso} 추출해 컵에 받기",
      "{syrup} 넣고 저어 섞기",
      "{oat_milk} 스팀해 붓기",
      "뚜껑을 닫아 전달하기"
    ],
    ice: [
      "컵에 {ice} 담기",
      "{oat_milk} 붓기",
      "{espresso} 추출해 샷잔에 받기",
      "{syrup} 넣고 저어 섞기",
      "샷잔의 에스프레소를 컵에 붓고 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/strawberry_latte.ts
var strawberryLatte2 = {
  name: "딸기 라떼",
  steps: {
    ice: [
      "컵에 {strawberry_puree} 담기",
      "{syrup} 넣고 저어 섞기",
      "{ice} 담기",
      "{milk} 천천히 부어 층 만들기",
      "저어 섞지 않고 층을 살려 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/vanilla_latte.ts
var vanillaLatte2 = {
  name: "바닐라 라떼",
  steps: {
    hot: [
      "{espresso} 추출해 컵에 받기",
      "{vanilla_syrup} 넣고 저어 섞기",
      "{milk} 스팀해 붓기",
      "뚜껑을 닫아 전달하기"
    ],
    ice: [
      "컵에 {ice} 담기",
      "{milk} 붓기",
      "{espresso} 추출해 샷잔에 받기",
      "{vanilla_syrup} 넣고 저어 섞기",
      "샷잔의 에스프레소를 컵에 붓고 뚜껑을 닫아 전달하기"
    ]
  }
};

// src/i18n/ko/menus/index.ts
var menuText = {
  americano: americano2,
  latte: latte2,
  vanilla_latte: vanillaLatte2,
  cappuccino: cappuccino2,
  oat_latte: oatLatte2,
  choco_latte: chocoLatte2,
  matcha_latte: matchaLatte2,
  strawberry_latte: strawberryLatte2,
  lemon_ade: lemonAde2,
  grapefruit_ade: grapefruitAde2,
  chamomile_tea: chamomileTea2
};

// src/i18n/ko/menus/aliases.ts
var menuAliases = {
  americano: ["아아", "뜨아"],
  latte: ["라떼"],
  vanilla_latte: ["아바라"],
  oat_latte: ["오트로", "오트밀크", "오트우유"],
  choco_latte: ["초코"],
  chamomile_tea: ["캐모마일"]
};

// src/agent/prompt.ts
var menuList = menus.map((m) => {
  const menu = m;
  const extra = [menu.category === "coffee" ? "커피" : "", menu.sweetener ? "당도 선택" : ""].filter(Boolean);
  return `- ${m.id}: ${menuText[m.id].name} (${menu.temps.join("/")}${extra.length ? `, ${extra.join(", ")}` : ""})`;
}).join("\n");
var systemPrompt = `너는 카페 직원이 적은 손님 주문을 해석한다. 글로 답하지 말고 함수만 호출한다.

# 메뉴
${menuList}

# 말 풀이
- "아아"=아이스 아메리카노, "뜨아"=뜨거운 아메리카노, "아바라"=아이스 바닐라 라떼, 그냥 "라떼"=latte.
- 라떼를 "오트로", "오트밀크로" 해 달라면 menuId는 oat_latte다. 이것은 지원하는 주문이니 unsupported에 적지 않는다.
- 라떼가 아닌 메뉴의 우유를 바꿔 달라면 지원하지 않는다(milk_change). 바닐라 라떼, 초코 라떼처럼 이름이 따로 있는 라떼는 "오트로"라고 해도 oat_latte로 바꾸지 않는다. menuId는 그대로 두고 unsupported에 milk_change를 적는다.
- "아아", "뜨아", "아바라"는 온도를 말한 것이다. temp를 채우고 tempEvidence에 그 말을 적는다.

# 항목 채우기
- 음료 1잔마다 항목 1개. "두 잔"이면 항목 2개.
- 모든 항목에 menuId를 적는다. 메뉴에 없는 음료만 menuId를 unknown으로 하고 unsupported에 menu를 적는다.
- temp와 size는 손님이 말했을 때만 넣고, 그 근거 표현을 문장에 있는 그대로 적는다. 말하지 않았으면 비운다. 절대 추측하지 않는다.
- 다른 잔에 말한 사이즈를 가져오지 않는다. 단 "두 잔, 하나는 ~"처럼 같은 음료를 나눠 말하면 둘 다에 적용한다.
- 샷 추가는 extraShots. 당도는 말했을 때만 sweetness와 sweetnessEvidence를 넣는다(덜 달게=less, 보통=normal, 달게=more, 시럽 빼기=none).
- 요청 메모(memos)는 네 가지뿐이다: less_ice(얼음 적게), more_ice(얼음 많이), light(연하게), strong(진하게).
- 그 밖의 요청(디카페인, 휘핑, 없는 메뉴 등)은 그 잔의 unsupported에 종류를 적는다. 안 되는 잔도 drinks에 담고, 다른 잔은 평소대로 담는다.

- "포장", "테이크아웃"은 앱이 알아서 처리한다. unsupported에 적지 않고 음료는 평소대로 담는다.

- 케이크는 음료가 아니다. drinks에 담지 말고 desserts에 담는다(치즈케이크=cheesecake, 초코케이크=chocolate_cake, 종류를 말하지 않으면 cake). 케이크만 주문하면 drinks를 비운다.

# 순서 (한 번에 부를 수 있는 함수는 한꺼번에 부른다)
1. 음료 종류마다 search_menu.
2. 온도(한 가지만 파는 메뉴는 제외)나 사이즈가 빠진 잔이 있으면 ask_staff를 부르고 끝낸다.
3. 음료 종류마다 check_stock.
4. 품절 재료가 있으면 find_substitute.
5. submit_order.
재고가 없다는 이유로 손님이 말한 메뉴·온도·옵션을 바꾸지 않는다. 만들 수 없어도 말한 그대로 낸다.

# 주문이 아닌 말
- 음료가 나갔다는 말이면 complete_order. 부족한 재료를 물으면 flag_low_stock. 그 밖에는 submit_order에 drinks를 비우고 unsupported를 not_order로.`;

// src/data/substitutions.ts
var substitutions = {
  oat_milk: [{ id: "milk" }, { id: "soy_milk" }],
  milk: [{ id: "oat_milk" }, { id: "soy_milk" }],
  // 검토에서 유지하기로 정함. 반대 방향(바닐라 시럽 → 시럽)은 두지 않는다.
  syrup: [{ id: "vanilla_syrup" }]
};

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

// src/logic/stock.ts
function isAvailable(id, stock) {
  const info = ingredients[id];
  return info.alwaysAvailable === true || stock[id] > 0;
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

// src/logic/inventory.ts
function isCounted(id) {
  const info = ingredients[id];
  return !info.alwaysAvailable;
}
function deduct(stock, ids) {
  const next = { ...stock };
  for (const id of new Set(ids)) {
    if (isCounted(id)) next[id] = Math.max(0, next[id] - 1);
  }
  return next;
}
function planDrinks(stock, drinks) {
  let left = stock;
  return drinks.map(({ menu, options }) => {
    const lines = resolveOrder(menu, options, left);
    if (statusOf(lines) !== "blocked") {
      left = deduct(
        left,
        lines.map((l) => l.state === "suggest" ? l.candidate.id : l.use)
      );
    }
    return lines;
  });
}
function lowStock(stock) {
  return Object.keys(ingredients).filter((id) => isCounted(id) && stock[id] <= LOW_STOCK_SERVINGS);
}

// src/logic/order.ts
var memos = ["less_ice", "more_ice", "light", "strong"];
var rejectReasons = ["decaf", "milk_change", "menu", "option", "too_many", "not_order", "other"];
var skippableRequests = ["whip"];

// src/agent/rules.ts
var squash = (text) => text.replace(/\s+/g, "").toLowerCase();
var nicknames = {
  americano: { ice: "아아", hot: "뜨아" },
  vanilla_latte: { ice: "아바라" }
};
function nicknameTemp(menuId, input) {
  const text = squash(input);
  const said2 = Object.entries(nicknames[menuId] ?? {}).filter(([, name]) => text.includes(name));
  if (said2.length !== 1 || text.includes(squash(menuText[menuId].name))) return void 0;
  return said2[0][0];
}
function plainSyrup(input, evidence) {
  const amount = /덜|많이|달게|달달|조금|듬뿍|빼|더|두번|펌프/;
  return typeof evidence === "string" && evidence.includes("시럽") && !amount.test(squash(evidence)) && /시럽(을|좀)?넣/.test(squash(input)) && !amount.test(squash(input));
}
var sizes = [
  ["large", /라지|큰(거|걸|사이즈)/g],
  ["regular", /레귤러|작은(거|걸|사이즈)/g]
];
var splitMemos = [
  ["light", "연하게"],
  ["strong", "진하게"],
  ["less_ice", "얼음적게"],
  ["more_ice", "얼음많이"]
];
function fillSplit(drinks, input) {
  const text = squash(input);
  const oneMenu = drinks.length > 1 && drinks.every((d) => d.menuId === drinks[0].menuId);
  if (!oneMenu || !/(두|세|네|[2-9])잔.*하나(는|만)/.test(text)) return drinks;
  const said2 = sizes.filter(([, pattern]) => text.match(pattern));
  let next = said2.length === 1 ? drinks.map((d) => ({ ...d, size: d.size ?? said2[0][0] })) : drinks;
  const menu = getMenu(drinks[0].menuId);
  for (const [memo, word] of splitMemos) {
    const ice = memo === "less_ice" || memo === "more_ice";
    if (!new RegExp(`하나(는|만)${word}`).test(text) || next.some((d) => d.memos.includes(memo))) continue;
    if (ice && !menu.temps.includes("ice")) continue;
    next = next.map((d, i) => i === next.length - 1 ? { ...d, memos: [...d.memos, memo] } : d);
  }
  return next;
}

// src/agent/validate.ts
var MAX_DRINKS = 10;
var squash2 = (text) => text.replace(/\s+/g, "").toLowerCase();
function said(input, evidence) {
  return typeof evidence === "string" && squash2(evidence) !== "" && squash2(input).includes(squash2(evidence));
}
function oneOf(values, value) {
  return values.includes(value);
}
var quantity = "(라지|레귤러|큰거|큰걸로|작은거|작은걸로|하나|한잔|두잔|세잔|[0-9]+잔|는|은|도|로|를)*";
var contradictions = [
  { menuId: "americano", nickname: "아아", said: "hot" },
  { menuId: "vanilla_latte", nickname: "아바라", said: "hot" },
  { menuId: "americano", nickname: "뜨아", said: "ice" }
].map(({ menuId, nickname, said: said2 }) => {
  const [after, before] = said2 === "hot" ? ["(따뜻하게|뜨겁게|따뜻한걸로|따뜻한거로|핫으로)", "(따뜻한|뜨거운)"] : ["(차갑게|시원하게|차가운걸로|차가운거로|아이스로)", "(차가운|시원한|아이스)"];
  return { menuId, said: said2, pattern: new RegExp(`${nickname}${quantity}${after}|${before}${nickname}`) };
});
function validateDrink(raw, input) {
  if (typeof raw !== "object" || raw === null) return "other";
  const d = raw;
  const menu = menus.find((m) => m.id === d.menuId);
  if (!menu) return "menu";
  const base = defaultOptions(menu);
  let temp;
  if (said(input, d.tempEvidence) && (d.temp === "hot" || d.temp === "ice")) {
    if (!menu.temps.includes(d.temp)) return "option";
    temp = d.temp;
  } else if (menu.temps.length === 1) {
    temp = menu.temps[0];
  }
  const confirmTemp = contradictions.find((c) => c.menuId === menu.id && c.pattern.test(squash2(input)))?.said;
  if (confirmTemp) temp = void 0;
  else temp ??= nicknameTemp(menu.id, input);
  const size = said(input, d.sizeEvidence) && oneOf(["regular", "large"], d.size) ? d.size : void 0;
  const extraShots = d.extraShots ?? 0;
  if (!oneOf([0, 1, 2], extraShots)) return "option";
  if (extraShots > 0 && menu.category !== "coffee") return "option";
  let sweetness = base.sweetness;
  if (said(input, d.sweetnessEvidence) && d.sweetness !== void 0) {
    if (!oneOf(sweetnessLevels, d.sweetness)) return "option";
    if (!menu.sweetener) return "option";
    sweetness = d.sweetness;
    if (plainSyrup(input, d.sweetnessEvidence)) sweetness = "normal";
  }
  const rawMemos = d.memos ?? [];
  if (!Array.isArray(rawMemos) || !rawMemos.every((m) => oneOf(memos, m))) return "other";
  const list = [...new Set(rawMemos)];
  const both = (a, b) => list.includes(a) && list.includes(b);
  if (both("less_ice", "more_ice") || both("light", "strong")) return "option";
  if (temp === "hot" && (list.includes("less_ice") || list.includes("more_ice"))) return "option";
  return {
    menuId: menu.id,
    ...temp && { temp },
    ...confirmTemp && { confirmTemp },
    ...size && { size },
    extraShots,
    sweetness,
    memos: list
  };
}
var askedForOat = /(오트|오트밀크|오트우유)로/;
var fixedMilkMenus = menus.filter(
  (m) => m.id !== "latte" && m.id !== "oat_latte" && Object.values(m.recipes).some((r) => r && "milk" in r)
);
var between = "(아이스|따뜻한|따뜻하게|뜨거운|핫|라지|레귤러|큰거|큰걸로|작은거|하나|한잔|는|은|도)*";
function fixedMilkAskedOat(input) {
  let rest = squash2(input);
  const ids = /* @__PURE__ */ new Set();
  for (const menu of fixedMilkMenus) {
    const id = menu.id;
    const terms = [menuText[id].name, ...menuAliases[id] ?? []].map(squash2).join("|");
    const pattern = new RegExp(`((${terms})${between}오트|오트(${terms}))`, "g");
    if (!pattern.test(rest)) continue;
    ids.add(id);
    rest = rest.replace(pattern, "");
  }
  return { ids, otherOat: rest.includes("오트") };
}
function validateDrinks(raw, input, withDesserts = false) {
  if (!Array.isArray(raw) || raw.length === 0) {
    return withDesserts ? { drinks: [], rejected: [], skipped: [] } : { reject: "not_order" };
  }
  if (raw.length > MAX_DRINKS) return { reject: "too_many" };
  const drinks = [];
  const rejected = [];
  const skipped = /* @__PURE__ */ new Set();
  const oat = fixedMilkAskedOat(input);
  for (const item of raw) {
    let d = typeof item === "object" && item !== null ? item : {};
    let requests = Array.isArray(d.unsupported) ? d.unsupported : [];
    if (d.menuId === "oat_latte" && oat.ids.size > 0 && !oat.otherOat) d = { ...d, menuId: [...oat.ids][0] };
    if (oat.ids.has(d.menuId) && !requests.includes("milk_change")) requests = [...requests, "milk_change"];
    if (d.menuId === "latte" && requests.includes("milk_change") && askedForOat.test(squash2(input))) {
      d = { ...d, menuId: "oat_latte" };
      requests = requests.filter((r) => r !== "milk_change");
    }
    for (const r of skippableRequests) if (requests.includes(r)) skipped.add(r);
    const blocking = requests.find((r) => !skippableRequests.some((s) => s === r));
    const result = blocking !== void 0 ? rejectReasons.find((r) => r === blocking) ?? "other" : validateDrink(d, input);
    if (typeof result === "string") {
      const menu = menus.find((m) => m.id === d.menuId);
      const reason = menu && result === "menu" ? askedForOat.test(squash2(input)) ? "milk_change" : "other" : result;
      rejected.push({ ...menu && { menuId: menu.id }, reason });
    } else {
      drinks.push(result);
    }
  }
  if (drinks.length === 0 && !withDesserts) return { reject: rejected[0].reason };
  return { drinks: fillSplit(drinks, input), rejected, skipped: [...skipped] };
}
function isComplete(drink) {
  return drink.temp !== void 0 && drink.size !== void 0;
}

// src/agent/tools.ts
var menuIds = menus.map((m) => m.id);
var object = (properties, required = []) => ({ type: "object", properties, required });
var oneOf2 = (values) => ({ type: "string", enum: values });
var drinkSchema = object(
  {
    menuId: oneOf2([...menuIds, "unknown"]),
    temp: oneOf2(["hot", "ice"]),
    tempEvidence: { type: "string", description: "온도를 알 수 있는, 주문 문장에 있는 그대로의 표현" },
    size: oneOf2(["regular", "large"]),
    sizeEvidence: { type: "string", description: "사이즈를 말한, 주문 문장에 있는 그대로의 표현" },
    extraShots: { type: "integer", minimum: 0, maximum: 2 },
    sweetness: oneOf2(sweetnessLevels),
    sweetnessEvidence: { type: "string", description: "당도를 말한, 주문 문장에 있는 그대로의 표현" },
    memos: { type: "array", items: oneOf2(memos) },
    unsupported: {
      type: "array",
      items: oneOf2([...rejectReasons, ...skippableRequests]),
      description: "이 잔에 지원하지 않는 요청이 있으면 적는다"
    }
  },
  // menuId를 선택으로 두면 모델이 멀쩡한 잔에서도 빠뜨린다. 없는 메뉴는 unknown으로 받는다.
  ["menuId"]
);
var drinksSchema = { type: "array", items: drinkSchema, maxItems: MAX_DRINKS, description: "음료 1잔마다 항목 1개" };
var dessertsSchema = {
  type: "array",
  items: object({ dessertId: oneOf2([...dessertIds, "cake"]), count: { type: "integer", minimum: 1, maximum: 10 } }, [
    "dessertId",
    "count"
  ]),
  description: "케이크. 종류를 말하지 않았으면 dessertId는 cake"
};
var unsupportedSchema = { type: "array", items: oneOf2(["not_order"]) };
var declarations = [
  {
    name: "search_menu",
    description: "손님이 말한 음료 이름으로 메뉴를 찾는다. 음료 종류마다 한 번, 한꺼번에 부른다.",
    parametersJsonSchema: object({ query: { type: "string" } }, ["query"])
  },
  {
    name: "check_stock",
    description: "현재 재고로 그 메뉴를 만들 수 있는지 확인한다.",
    parametersJsonSchema: object(
      {
        menuId: oneOf2(menuIds),
        temp: oneOf2(["hot", "ice"]),
        size: oneOf2(["regular", "large"]),
        sweetness: oneOf2(sweetnessLevels)
      },
      ["menuId"]
    )
  },
  {
    name: "find_substitute",
    description: "품절된 재료를 대신할 수 있는 재료를 규칙에서 찾는다.",
    parametersJsonSchema: object(
      { menuId: oneOf2(menuIds), ingredientId: oneOf2(Object.keys(ingredients)) },
      ["menuId", "ingredientId"]
    )
  },
  {
    name: "ask_staff",
    description: "온도나 사이즈를 말하지 않은 음료가 있으면 직원에게 되묻는다. 주문의 모든 잔을 넘긴다.",
    parametersJsonSchema: object(
      { drinks: drinksSchema, desserts: dessertsSchema, unsupported: unsupportedSchema },
      ["drinks"]
    )
  },
  {
    name: "submit_order",
    description: "해석을 마친 주문을 낸다. 지원하지 않는 요청이 있으면 unsupported에 적는다.",
    parametersJsonSchema: object(
      { drinks: drinksSchema, desserts: dessertsSchema, unsupported: unsupportedSchema },
      ["drinks"]
    )
  },
  {
    name: "complete_order",
    description: "직원이 방금 주문의 음료가 나갔다고 하면 부른다.",
    parametersJsonSchema: object({})
  },
  {
    name: "flag_low_stock",
    description: "직원이 부족한 재료를 물으면 부른다.",
    parametersJsonSchema: object({})
  }
];
var squash3 = (text) => text.replace(/\s+/g, "").toLowerCase();
function searchMenu(query) {
  const q = squash3(query);
  if (q === "") return [];
  const matched = menuIds.map((id) => {
    const terms = [menuText[id].name, ...menuAliases[id] ?? []].map(squash3);
    return Math.max(0, ...terms.filter((term) => q.includes(term)).map((term) => term.length));
  });
  const best = Math.max(...matched);
  const hits = best > 0 ? menuIds.filter((_, i) => matched[i] === best) : menuIds.filter((id) => squash3(menuText[id].name).includes(q));
  if (hits.length === 1 && hits[0] === "latte" && !q.includes(squash3(menuText.latte.name))) hits.push("oat_latte");
  return hits;
}
function describeMenu(id) {
  const menu = menus.find((m) => m.id === id);
  return { menuId: id, name: menuText[id].name, temps: menu.temps };
}
function runTool(name, args, stock) {
  if (name === "search_menu") {
    const hits = searchMenu(String(args.query ?? ""));
    return {
      response: { matches: (hits.length > 0 ? hits : menuIds).map(describeMenu) },
      step: { tool: "search_menu", menuIds: hits }
    };
  }
  if (name === "flag_low_stock") {
    const low = lowStock(stock);
    return { response: { low }, step: { tool: "flag_low_stock", ingredients: low } };
  }
  const menu = menus.find((m) => m.id === args.menuId);
  if (!menu) return { response: { error: "unknown menu" } };
  const menuId = menu.id;
  if (name === "check_stock") {
    const base = defaultOptions(menu);
    const temp = menu.temps.find((t) => t === args.temp) ?? (menu.temps.includes(base.temp) ? base.temp : menu.temps[0]);
    const size = args.size === "large" ? "large" : "regular";
    const sweetness = sweetnessLevels.find((s) => s === args.sweetness) ?? base.sweetness;
    const lines = resolveOrder(menu, { ...base, temp, size, sweetness }, stock);
    const status = statusOf(lines);
    const soldOut = lines.filter((l) => !isAvailable(l.id, stock)).map((l) => l.id);
    const counted = lines.filter((l) => l.state === "ok" && !("alwaysAvailable" in ingredients[l.id]));
    const servings = status === "ok" ? Math.min(...counted.map((l) => stock[l.id])) : void 0;
    return {
      response: { status, soldOut, servings },
      step: { tool: "check_stock", menuId, status, soldOut, ...servings !== void 0 && { servings } }
    };
  }
  if (name === "find_substitute") {
    const ingredient = String(args.ingredientId);
    if (!(ingredient in ingredients)) return { response: { error: "unknown ingredient" } };
    const candidates = menu.nonSubstitutable?.includes(ingredient) ? [] : substitutions[ingredient] ?? [];
    const substitute = candidates.find((c) => isAvailable(c.id, stock))?.id;
    return {
      response: { substitute: substitute ?? null },
      step: { tool: "find_substitute", ingredient, ...substitute && { substitute } }
    };
  }
  return { response: { error: "unknown function" } };
}

// src/agent/gemini.ts
function geminiEnv() {
  return { apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL };
}
function createGemini() {
  const { apiKey, model } = geminiEnv();
  if (!apiKey || !model) throw new Error("GEMINI_API_KEY와 GEMINI_MODEL이 필요하다");
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 15e3 } });
  return async (contents) => {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0,
        tools: [{ functionDeclarations: declarations }],
        // ANY: 글로 답하지 않고 반드시 함수를 호출하게 한다
        toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY } }
      }
    });
    const content = response.candidates?.[0]?.content ?? { role: "model", parts: [] };
    const calls = (response.functionCalls ?? []).map((c) => ({ id: c.id, name: c.name ?? "", args: c.args ?? {} }));
    return { content, calls };
  };
}

// src/logic/offerHot.ts
function markOfferHot(input, stock) {
  const drinks = input.map(({ offerHot: _, ...drink }) => drink);
  const orders = drinks.map((d) => ({
    menu: getMenu(d.menuId),
    options: { temp: d.temp ?? "hot", size: d.size ?? "regular", extraShots: d.extraShots, sweetness: d.sweetness }
  }));
  const plan = planDrinks(stock, orders);
  return drinks.map((drink, i) => {
    const { menu, options } = orders[i];
    const noIce = drink.temp === "ice" && plan[i].some((l) => l.id === "ice" && l.state === "blocked");
    if (!noIce || !menu.temps.includes("hot")) return drink;
    const hot = resolveOrder(menu, { ...options, temp: "hot" }, stock);
    return statusOf(hot) === "blocked" ? drink : { ...drink, offerHot: true };
  });
}

// src/agent/desserts.ts
var kinds = {
  cheesecake: /치즈(케이크|케익)|치케/,
  chocolate_cake: /(초코|초콜릿|초콜렛)(케이크|케익)/
};
var anyCake = /케이크|케익|치케/;
var MAX_COUNT = 10;
var count = (value) => typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_COUNT ? value : 1;
function validateDesserts(raw, input) {
  const text = input.replace(/\s+/g, "");
  if (!anyCake.test(text)) return [];
  const said2 = Object.keys(kinds).filter((id) => kinds[id].test(text));
  const items = Array.isArray(raw) ? raw : [];
  if (items.length === 0) {
    return said2.length > 0 ? said2.map((dessertId) => ({ dessertId, count: 1 })) : [{ count: 1 }];
  }
  return items.map((item) => {
    const dessertId = said2.find((id) => id === item?.dessertId);
    return { ...dessertId && { dessertId }, count: count(item?.count) };
  });
}

// src/agent/takeout.ts
function saidTakeout(input) {
  const text = input.replace(/\s+/g, "");
  return /포장|테이크아웃|가져갈|가지고갈/.test(text) && !/포장(말고|안|은아니)/.test(text);
}

// src/agent/loop.ts
var MAX_TURNS = 6;
function checkWhileAsking(drinks, stock, trace) {
  for (const drink of drinks) {
    const { menuId, temp, size, sweetness } = drink;
    const seen = trace.some((s) => s.tool === "check_stock" && s.menuId === menuId && s.soldOut.length > 0);
    if (seen) continue;
    const check = runTool("check_stock", { menuId, temp, size, sweetness }, stock);
    if (!("step" in check) || check.step.tool !== "check_stock") continue;
    const missing = check.step.soldOut.filter((id) => id !== "ice");
    if (missing.length === 0) continue;
    trace.push(check.step);
    for (const ingredientId of missing) {
      const found = runTool("find_substitute", { menuId, ingredientId }, stock);
      if ("step" in found) trace.push(found.step);
    }
  }
}
function finish(call, input, trace) {
  if (call.name === "complete_order") {
    trace.push({ tool: "complete_order" });
    if (input.hasOrder) return { kind: "complete" };
    trace.push({ tool: "check", result: "reject" });
    return { kind: "reject", reason: "no_order" };
  }
  if (call.name !== "submit_order" && call.name !== "ask_staff") return void 0;
  const reject = (given) => {
    const unsold = /(한|두|세|네|[0-9])\s*잔/.test(input.text) && searchMenu(input.text).length === 0;
    const reason = given === "not_order" && unsold ? "menu" : given;
    trace.push({ tool: "check", result: "reject" });
    return { kind: "reject", reason };
  };
  const drinkList = Array.isArray(call.args.drinks) ? call.args.drinks : [];
  const sellable = drinkList.some((d) => menus.some((m) => m.id === d?.menuId));
  const flagged = Array.isArray(call.args.unsupported) ? call.args.unsupported : [];
  const desserts = validateDesserts(call.args.desserts, input.text);
  const unsupported = flagged.filter((r) => !((sellable || desserts.length > 0) && (r === "not_order" || r === "menu")));
  const skipped = skippableRequests.filter((r) => unsupported.includes(r));
  const blocking = unsupported.find((r) => !skippableRequests.some((s) => s === r));
  if (blocking !== void 0) return reject(rejectReasons.find((r) => r === blocking) ?? "other");
  const result = validateDrinks(call.args.drinks, input.text, desserts.length > 0);
  if ("reject" in result) return reject(result.reject);
  const asDrink = desserts.length > 0 && !(Array.isArray(call.args.desserts) && call.args.desserts.length > 0);
  const rejected = result.rejected.filter((r) => !(asDrink && !r.menuId && r.reason === "menu"));
  const allSkipped = [.../* @__PURE__ */ new Set([...skipped, ...result.skipped])];
  const notice = {
    ...saidTakeout(input.text) && { takeout: true },
    ...allSkipped.length > 0 && { skipped: allSkipped },
    ...rejected.length > 0 && { rejected },
    ...desserts.length > 0 && { desserts }
  };
  if (rejected.length > 0) trace.push({ tool: "check", result: "reject" });
  const drinks = markOfferHot(result.drinks, input.stock);
  const offering = drinks.some((d) => d.offerHot);
  const known = desserts.every((d) => d.dessertId);
  if (drinks.every(isComplete) && !offering && known) {
    return { kind: "order", drinks: drinks.filter(isComplete), ...notice };
  }
  const missing = [];
  if (drinks.some((d) => d.temp === void 0)) missing.push("temp");
  if (drinks.some((d) => d.size === void 0)) missing.push("size");
  if (!known) missing.push("dessert");
  if (missing.length > 0) {
    trace.push(call.name === "ask_staff" ? { tool: "ask_staff", missing } : { tool: "check", result: "ask", missing });
  }
  if (offering) trace.push({ tool: "check", result: "offer_hot" });
  checkWhileAsking(drinks, input.stock, trace);
  return { kind: "ask", drinks, ...notice };
}
async function runAgent(input, generate) {
  const contents = [{ role: "user", parts: [{ text: input.text }] }];
  const trace = [];
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const { content, calls } = await generate(contents);
    if (calls.length === 0) break;
    const responses = [];
    const endings = [];
    for (const call of calls) {
      if (["submit_order", "ask_staff", "complete_order"].includes(call.name)) {
        endings.push(call);
        continue;
      }
      const run = runTool(call.name, call.args, input.stock);
      if ("step" in run) trace.push(run.step);
      responses.push({ functionResponse: { id: call.id, name: call.name, response: run.response } });
    }
    if (endings.length > 0) return { ...finish(endings[0], input, trace), trace };
    if (calls.every((c) => c.name === "flag_low_stock")) return { kind: "low_stock", trace };
    contents.push(content, { role: "user", parts: responses });
  }
  throw new Error("agent: no final function call");
}

// src/agent/retry.ts
var RETRY_DELAY_MS = 1500;
var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function withRetry(generate, sleep = wait) {
  return async (contents) => {
    try {
      return await generate(contents);
    } catch (error) {
      if (error.status !== 503) throw error;
      await sleep(RETRY_DELAY_MS);
      return generate(contents);
    }
  };
}

// src/agent/handler.ts
var MAX_TEXT_LENGTH = 200;
function createHandler(makeGenerate) {
  return {
    async fetch(request) {
      if (request.method === "GET") {
        const { apiKey, model } = geminiEnv();
        return Response.json({ ok: true, env: { GEMINI_API_KEY: Boolean(apiKey), GEMINI_MODEL: Boolean(model) } });
      }
      if (request.method !== "POST") return new Response(null, { status: 405 });
      let body;
      try {
        body = await request.json() ?? {};
      } catch {
        return Response.json({ error: "bad_request" }, { status: 400 });
      }
      const text = typeof body.text === "string" ? body.text.trim() : "";
      if (text === "" || text.length > MAX_TEXT_LENGTH) {
        return Response.json({ error: "bad_request" }, { status: 400 });
      }
      try {
        const input = { text, stock: parseStock(body.stock), hasOrder: body.hasOrder === true };
        return Response.json(await runAgent(input, withRetry(makeGenerate())));
      } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        return Response.json({ error: "agent_failed" }, { status: 502 });
      }
    }
  };
}
var handler_default = createHandler(createGemini);
export {
  MAX_TEXT_LENGTH,
  createHandler,
  handler_default as default
};
