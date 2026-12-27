const STORAGE_KEY = "du-evs-y2-revised-v1";
const THEME_KEY = "du-evs-notes-theme";

const flashcardsData = [
  {
    tag: "Unit 5 • Act",
    front: "When was the Wildlife Protection Act enacted?",
    back: "1972 — Protects wild flora/fauna, bans poaching, and establishes protected areas."
  },
  {
    tag: "Unit 5 • Act",
    front: "When was the Water (Prevention & Control of Pollution) Act passed?",
    back: "1974 — Established CPCB & SPCBs to control water pollution."
  },
  {
    tag: "Unit 5 • Act",
    front: "When was the Forest (Conservation) Act passed?",
    back: "1980 — Restricts diversion of forest land for non-forest uses."
  },
  {
    tag: "Unit 5 • Act",
    front: "When was the Air (Prevention & Control of Pollution) Act passed?",
    back: "1981 — Prevents and controls air pollution across India."
  },
  {
    tag: "Unit 5 • Act",
    front: "When was the Environment Protection Act passed?",
    back: "1986 — Umbrella environmental law enacted after the Bhopal gas tragedy."
  },
  {
    tag: "Unit 5 • Act",
    front: "When was the Forest Rights Act (ST & OTFD) enacted?",
    back: "2006 — Recognizes land and resource rights of forest-dwelling communities."
  },
  {
    tag: "Unit 5 • Treaty",
    front: "What is the Montreal Protocol (1987) known for?",
    back: "Phasing out ozone-depleting substances like CFCs."
  },
  {
    tag: "Unit 5 • Treaty",
    front: "What does the Ramsar Convention (1971) protect?",
    back: "Wetlands of international importance."
  },
  {
    tag: "Unit 5 • Treaty",
    front: "What is the difference between Kyoto Protocol and UNFCCC?",
    back: "UNFCCC is the overarching climate treaty; Kyoto Protocol set binding GHG emission cuts for developed countries."
  },
  {
    tag: "Unit 5 • Policy",
    front: "What is NAPCC?",
    back: "National Action Plan on Climate Change (2008) — India's 8-mission climate strategy."
  },
  {
    tag: "Unit 6 • Biodiversity",
    front: "What are India's 4 Biodiversity Hotspots?",
    back: "Himalaya, Western Ghats, Indo-Burma, and Sundaland (Nicobar Islands)."
  },
  {
    tag: "Unit 6 • Conservation",
    front: "In-situ vs. Ex-situ conservation — give examples of each.",
    back: "In-situ (on-site): National Parks, Sanctuaries, Biosphere Reserves. Ex-situ (off-site): Zoos, seed banks, botanical gardens."
  },
  {
    tag: "Unit 6 • Species",
    front: "Difference between Keystone, Flagship, Umbrella & Indicator species?",
    back: "Keystone maintains balance; Flagship rallies public support; Umbrella shields co-occurring species; Indicator signals ecosystem health."
  },
  {
    tag: "Unit 7 • Justice",
    front: "What is the National Green Tribunal (NGT)?",
    back: "Specialized fast-track body (2010) for resolving environmental disputes and awarding compensation."
  },
  {
    tag: "Unit 7 • Movements",
    front: "Who led the Bishnoi sacrifice in Rajasthan and why?",
    back: "Amrita Devi & Bishnoi villagers (1730, Khejarli) sacrificed lives hugging Khejri trees to protect them."
  }
];

// Theme setup
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

function applyTheme(theme) {
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
    themeIcon.textContent = "☀";
  } else {
    root.removeAttribute("data-theme");
    themeIcon.textContent = "☾";
  }
}

const savedTheme =
  localStorage.getItem(THEME_KEY) ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

// Print button
document.getElementById("printBtn").addEventListener("click", () => window.print());

// Progress tracking
const unitChecks = Array.from(document.querySelectorAll(".unit-check"));
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const progressBar = document.querySelector(".progress-bar");

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function updateProgressUI() {
  const revised = unitChecks.filter((c) => c.checked).length;
  const total = unitChecks.length;
  progressText.textContent = `${revised} / ${total} units revised`;
  progressFill.style.width = `${(revised / total) * 100}%`;
  progressBar.setAttribute("aria-valuenow", String(revised));

  unitChecks.forEach((c) => {
    const card = c.closest(".unit-card");
    if (card) card.classList.toggle("is-revised", c.checked);
  });
}

const savedProgress = loadProgress();
unitChecks.forEach((c) => {
  c.checked = Boolean(savedProgress[c.dataset.unit]);
  c.addEventListener("change", () => {
    const current = loadProgress();
    current[c.dataset.unit] = c.checked;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    updateProgressUI();
  });
});
updateProgressUI();

// Tabs & Search filtering
const tabs = Array.from(document.querySelectorAll(".tab"));
const unitsContainer = document.getElementById("unitsContainer");
const unitCards = Array.from(document.querySelectorAll(".unit-card"));
const yearHeading = document.querySelector("#unitsContainer .year-heading");
const tablesSection = document.getElementById("tablesSection");
const flashcardsSection = document.getElementById("flashcardsSection");
const snapshot = document.querySelector(".snapshot");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const emptyState = document.getElementById("emptyState");
const emptyQuery = document.getElementById("emptyQuery");
const resetSearchBtn = document.getElementById("resetSearchBtn");

let activeFilter = "all";

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  clearSearch.hidden = q.length === 0;

  if (activeFilter === "tables" && !q) {
    unitsContainer.hidden = true;
    flashcardsSection.hidden = true;
    snapshot.hidden = true;
    tablesSection.hidden = false;
    emptyState.hidden = true;
    return;
  }

  if (activeFilter === "flashcards" && !q) {
    unitsContainer.hidden = true;
    tablesSection.hidden = true;
    snapshot.hidden = true;
    flashcardsSection.hidden = false;
    emptyState.hidden = true;
    return;
  }

  // Show units view (and search across units + tables when searching)
  unitsContainer.hidden = false;
  flashcardsSection.hidden = true;
  snapshot.hidden = q.length > 0 || activeFilter !== "all";
  tablesSection.hidden = !q;

  let visibleUnits = 0;

  unitCards.forEach((card) => {
    const matchesUnit =
      activeFilter === "all" ||
      activeFilter === "tables" ||
      activeFilter === "flashcards" ||
      card.dataset.unitId === activeFilter;
    const matchesQuery = !q || card.textContent.toLowerCase().includes(q);
    const show = matchesUnit && matchesQuery;
    card.hidden = !show;
    if (show) visibleUnits++;
  });

  if (yearHeading) yearHeading.hidden = visibleUnits === 0;

  let visibleTableCards = 0;
  if (q) {
    const tableCards = Array.from(tablesSection.querySelectorAll(".card"));
    tableCards.forEach((tc) => {
      const show = tc.textContent.toLowerCase().includes(q);
      tc.hidden = !show;
      if (show) visibleTableCards++;
    });
    if (visibleTableCards === 0) tablesSection.hidden = true;
  } else {
    tablesSection.querySelectorAll(".card").forEach((tc) => (tc.hidden = false));
  }

  const totalVisible = visibleUnits + visibleTableCards;
  emptyState.hidden = totalVisible > 0;
  emptyQuery.textContent = `"${searchInput.value.trim()}"`;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filter;
    tabs.forEach((t) => {
      const selected = t === tab;
      t.classList.toggle("active", selected);
      t.setAttribute("aria-selected", String(selected));
    });
    applyFilters();
  });
});

searchInput.addEventListener("input", applyFilters);
clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  applyFilters();
  searchInput.focus();
});
resetSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  applyFilters();
});

// Flashcards logic
let deck = [...flashcardsData];
let cardIndex = 0;

const flashcardEl = document.getElementById("flashcard");
const fcTag = document.getElementById("fcTag");
const fcFront = document.getElementById("fcFront");
const fcBack = document.getElementById("fcBack");
const cardCounter = document.getElementById("cardCounter");

function renderCard() {
  const card = deck[cardIndex];
  flashcardEl.classList.remove("flipped");
  fcTag.textContent = card.tag;
  fcFront.textContent = card.front;
  fcBack.textContent = card.back;
  cardCounter.textContent = `Card ${cardIndex + 1} of ${deck.length}`;
}

flashcardEl.addEventListener("click", () => {
  flashcardEl.classList.toggle("flipped");
});

document.getElementById("nextCard").addEventListener("click", () => {
  cardIndex = (cardIndex + 1) % deck.length;
  renderCard();
});

document.getElementById("prevCard").addEventListener("click", () => {
  cardIndex = (cardIndex - 1 + deck.length) % deck.length;
  renderCard();
});

document.getElementById("shuffleCards").addEventListener("click", () => {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  cardIndex = 0;
  renderCard();
});

renderCard();
