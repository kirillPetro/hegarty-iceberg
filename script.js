const worldEl = document.getElementById("world");
const levelsRoot = document.getElementById("levels");
const dotsRoot = document.getElementById("side-dots");

const modal = document.getElementById("modal");
const modalLevel = document.getElementById("modal-level");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
const modalClose = document.getElementById("modal-close");
const modalBackdrop = document.getElementById("modal-backdrop");

const totalLevels = ICEBERG_LEVELS.filter((l) => !l.isHero).length;

let activeIndex = 0;
let programmaticScrollTimer = null;

function openModal(levelTitle, item) {
    modalTitle.textContent = item.title;
    modalLevel.textContent = levelTitle;
    modalText.textContent = item.description;
    modal.classList.remove("hidden");
    document.body.classList.add("modal-open");
}

function closeModal() {
    modal.classList.add("hidden");
    document.body.classList.remove("modal-open");
}

modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
});

function applyWorldMood(mood) {
    worldEl.classList.remove("mood-eerie", "mood-abyss");
    dotsRoot.classList.remove("mood-eerie", "mood-abyss");
    if (mood === "eerie") {
        worldEl.classList.add("mood-eerie");
        dotsRoot.classList.add("mood-eerie");
    }
    if (mood === "abyss") {
        worldEl.classList.add("mood-abyss");
        dotsRoot.classList.add("mood-abyss");
    }
}

function setActiveSection(index) {
    const sec = allSections[index];
    if (!sec) return;
    activeIndex = index;
    allDots.forEach((d, i) => d.classList.toggle("active", i === index));
    applyWorldMood(sec.dataset.mood || "normal");
}

ICEBERG_LEVELS.forEach((lvl, idx) => {
    const section = document.createElement("section");
    section.className = "level" + (lvl.isHero ? " is-hero" : "");
    section.id = lvl.id;
    section.dataset.mood = lvl.mood || "normal";

    if (lvl.isHero) {
        const hero = document.createElement("header");
        hero.className = "hero-header";
        hero.innerHTML = `
      <h1 class="hero-title">${lvl.heroTitle}</h1>
      ${lvl.heroAuthor ? `<div class="hero-author">${lvl.heroAuthor}</div>` : ""}
      ${lvl.heroSubtitle ? `<p class="hero-subtitle">${lvl.heroSubtitle}</p>` : ""}
    `;
        section.appendChild(hero);
    } else {
        const card = document.createElement("div");
        card.className = "level-card";
        card.innerHTML = `
      <div class="level-tag">Уровень ${lvl.number} из ${totalLevels}</div>
      <h2>${lvl.title}</h2>
      <p class="level-desc">${lvl.description}</p>
      <div class="facts-grid"></div>
    `;

        const grid = card.querySelector(".facts-grid");
        section.appendChild(card);

        lvl.facts.forEach((item, itemIdx) => {
            const btn = document.createElement("button");
            btn.className = "fact-btn";
            btn.textContent = `${item.index || itemIdx + 1}. ${item.title}`;
            btn.addEventListener("click", () => openModal(lvl.title, item));
            grid.appendChild(btn);

            if (typeof item.x === "number" && typeof item.y === "number") {
                const pin = document.createElement("button");
                pin.className = "pin";
                pin.style.setProperty("--x", `${item.x}%`);
                pin.style.setProperty("--y", `${item.y}%`);
                pin.title = item.title;
                pin.setAttribute("aria-label", item.title);
                pin.innerHTML = `
          <span class="pin-dot"></span>
          <span class="pin-label">${item.title}</span>
          <span class="pin-num">${item.index || itemIdx + 1}</span>
        `;
                pin.addEventListener("click", () => openModal(lvl.title, item));
                section.appendChild(pin);
            }
        });
    }

    levelsRoot.appendChild(section);

    const dot = document.createElement("button");
    dot.className = "side-dot" + (idx === 0 ? " active" : "");
    dot.title = lvl.title;
    dot.setAttribute("aria-label", lvl.title);
    dot.addEventListener("click", () => {
        setActiveSection(idx);
        document.documentElement.classList.add("programmatic-scroll");
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        clearTimeout(programmaticScrollTimer);
        programmaticScrollTimer = setTimeout(() => {
            document.documentElement.classList.remove("programmatic-scroll");
        }, 950);
    });
    dotsRoot.appendChild(dot);
});

const allSections = Array.from(document.querySelectorAll(".level"));
const allDots = Array.from(document.querySelectorAll(".side-dot"));

const observer = new IntersectionObserver(
    (entries) => {
        if (document.documentElement.classList.contains("programmatic-scroll")) return;
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const index = allSections.indexOf(entry.target);
                if (index !== -1 && index !== activeIndex) {
                    setActiveSection(index);
                }
            }
        });
    },
    { threshold: 0.6 }
);

allSections.forEach((sec) => observer.observe(sec));
setActiveSection(0);