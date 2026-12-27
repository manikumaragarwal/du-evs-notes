const STORAGE_KEY = "du-evs-notes-revised-v1";
const THEME_KEY = "du-evs-notes-theme";

const flashcardsData = [
  {
    tag: "Act • Year",
    front: "When was the Wildlife Protection Act enacted?",
    back: "1972 — Protects wild animals, birds, and plants; creates protected areas."
  },
  {
    tag: "Act • Year",
    front: "When was the Water (Prevention & Control of Pollution) Act passed?",
    back: "1974 — Established Pollution Control Boards to curb water pollution."
  },
  {
    tag: "Act • Year",
    front: "When was the Forest (Conservation) Act passed?",
    back: "1980 — Restricts diversion of forest land for non-forest uses."
  },
  {
    tag: "Act • Year",
    front: "When was the Air (Prevention & Control of Pollution) Act passed?",
    back: "1981 — Prevents and controls air pollution in India."
  },
  {
    tag: "Act • Year",
    front: "When was the Environment Protection Act passed?",
    back: "1986 — Umbrella environmental law enacted after the Bhopal gas tragedy."
  },
  {
    tag: "Act • Year",
    front: "When was the Forest Rights Act (ST & OTFD) enacted?",
    back: "2006 — Recognizes land and resource rights of forest-dwelling communities."
  },
  {
    tag: "International Treaty",
    front: "What is the Montreal Protocol known for?",
    back: "Phasing out ozone-depleting substances (like CFCs)."
  },
  {
    tag: "International Treaty",
    front: "What does the Ramsar Convention protect?",
    back: "Wetlands of international importance."
  },
  {
    tag: "International Treaty",
    front: "What is CITES?",
    back: "Controls international trade in endangered plant & animal species."
  },
  {
    tag: "Ecosystems",
    front: "What are the 4 categories of Ecosystem Services?",
    back: "Provisioning, Regulating, Cultural, and Supporting."
  },
  {
    tag: "Biodiversity",
    front: "Difference between Keystone and Umbrella species?",
    back: "Keystone maintains ecosystem balance; protecting an Umbrella species shields many other species/large habitats."
  },
  {
    tag: "Indian Movement",
    front: "What was the Silent Valley movement?",
    back: "Movement in Kerala that saved a tropical rainforest from a proposed hydroelectric dam."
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
const yearHeadings = Array.from(document.querySelectorAll("#unitsContainer .year-heading"));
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

  // Show units view (and search across units + tables if searching)
  unitsContainer.hidden = false;
  flashcardsSection.hidden = true;
  snapshot.hidden = q.length > 0;
  tablesSection.hidden = !q;

  let visibleUnits = 0;

  unitCards.forEach((card) => {
    const matchesYear =
      activeFilter === "all" ||
      activeFilter === "tables" ||
      activeFilter === "flashcards" ||
      card.dataset.year === activeFilter;
    const matchesQuery = !q || card.textContent.toLowerCase().includes(q);
    const show = matchesYear && matchesQuery;
    card.hidden = !show;
    if (show) visibleUnits++;
  });

  yearHeadings.forEach((heading) => {
    const year = heading.dataset.year;
    const hasVisible = unitCards.some((c) => c.dataset.year === year && !c.hidden);
    heading.hidden = !hasVisible;
  });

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
