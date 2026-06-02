// --- GLOBAL DATA STRUCTS ---
let generatorData = {};
let physicalTraits = {};
let factionMatrix = {};
let activeGenerationMode = "character"; // Default mode

// --- DOM ELEMENT TARGETS ---
const screenSetup = document.getElementById("screen-setup");
const screenDisplay = document.getElementById("screen-display");

const btnModeChar = document.getElementById("btn-mode-char");
const btnModeFac = document.getElementById("btn-mode-fac");

const selectLineage = document.getElementById("faction-select");
const selectSubspecies = document.getElementById("subspecies-select");
const selectAlignment = document.getElementById("alignment-select");

const forgeBtn = document.getElementById("forge-btn");
const backToSetupBtn = document.getElementById("back-to-setup-btn");
const displayBadge = document.getElementById("display-badge");

// Cards
const characterCard = document.getElementById("character-card");
const factionCard = document.getElementById("faction-card");

// Character Text Slots
const nameDisplay = document.getElementById("generated-name");
const charAlignmentTag = document.getElementById("char-alignment-tag");
const charSubIdentity = document.getElementById("char-sub-identity");
const loreDisplay = document.getElementById("generated-lore");
const heightDisplay = document.getElementById("trait-height");
const buildDisplay = document.getElementById("trait-build");
const limbsDisplay = document.getElementById("trait-limbs");
const irregularityDisplay = document.getElementById("trait-irregularity");

// Faction Text Slots
const factionNameDisplay = document.getElementById("faction-name");
const facAlignmentTag = document.getElementById("fac-alignment-tag");
const facSubIdentity = document.getElementById("fac-sub-identity");
const factionLoreDisplay = document.getElementById("faction-lore");
const facGovDisplay = document.getElementById("fac-gov");
const facBaseDisplay = document.getElementById("fac-base");
const facIdeaDisplay = document.getElementById("fac-idea");
const facQuirkDisplay = document.getElementById("fac-quirk");

// --- UTILITY ARRAYS ---
function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// --- APP SCREEN NAVIGATION LAYER ---
function navigateToScreen(targetScreen) {
  if (targetScreen === "setup") {
    screenDisplay.classList.add("hidden");
    screenSetup.classList.remove("hidden");
  } else if (targetScreen === "display") {
    screenSetup.classList.add("hidden");
    screenDisplay.classList.remove("hidden");
  }
}

// --- DYNAMIC SETUP BOX BORDER SYNC ---
selectAlignment.addEventListener("change", () => {
  const val = selectAlignment.value;
  if (val === "good") {
    selectAlignment.className = "alignment-box-good";
  } else {
    selectAlignment.className = "alignment-box-evil";
  }
});

// --- SUB-MENU POPULATION ENGINE ---
function syncSubspeciesMenu() {
  if (!generatorData || Object.keys(generatorData).length === 0) return;
  const key = selectLineage.value;
  const subList = generatorData[key].subspecies;

  selectSubspecies.innerHTML = "";
  subList.forEach((sub) => {
    const opt = document.createElement("option");
    opt.value = sub;
    opt.textContent = sub;
    selectSubspecies.appendChild(opt);
  });
}
selectLineage.addEventListener("change", syncSubspeciesMenu);

// --- SELECTION TAB GROUP CONTROLLER ---
function setMode(mode) {
  activeGenerationMode = mode;
  if (mode === "character") {
    btnModeChar.classList.add("active");
    btnModeFac.classList.remove("active");
    forgeBtn.textContent = "Forge Character";
  } else {
    btnModeFac.classList.add("active");
    btnModeChar.classList.remove("active");
    forgeBtn.textContent = "Forge Faction";
  }
}
btnModeChar.addEventListener("click", () => setMode("character"));
btnModeFac.addEventListener("click", () => setMode("faction"));
backToSetupBtn.addEventListener("click", () => navigateToScreen("setup"));

// --- GENERATOR LOGIC PIPELINE ---
function executeForge() {
  if (Object.keys(generatorData).length === 0) return;

  const lineageKey = selectLineage.value;
  const alignmentKey = selectAlignment.value; // "good" or "evil"
  const chosenSubspecies = selectSubspecies.value;

  // Route into structured alignment bucket path inside JSON data
  const segmentedPackage = generatorData[lineageKey][alignmentKey];

  // Configure text indicators
  const alignmentLabel = alignmentKey === "good" ? "Good" : "Evil";
  const alignmentCSSClass =
    alignmentKey === "good" ? "good-profile" : "evil-profile";

  if (activeGenerationMode === "character") {
    displayBadge.textContent = "Character Dossier";
    factionCard.classList.add("hidden");
    characterCard.classList.remove("hidden");

    const charName =
      getRandomItem(segmentedPackage.prefixes) +
      getRandomItem(segmentedPackage.suffixes);
    const feet = Math.floor(Math.random() * (7 - 3 + 1)) + 3;
    const inches = Math.floor(Math.random() * 12);

    nameDisplay.textContent = charName;
    charSubIdentity.textContent = `${chosenSubspecies} (${lineageKey.toUpperCase()})`;

    charAlignmentTag.textContent = alignmentLabel;
    charAlignmentTag.className = `moral-tag ${alignmentCSSClass}`;

    loreDisplay.textContent = `${charName}, an individual of the ${chosenSubspecies} lineage, ${getRandomItem(segmentedPackage.hooks)}`;

    heightDisplay.textContent = `${feet}'${inches}"`;
    buildDisplay.textContent = getRandomItem(physicalTraits.build);
    limbsDisplay.textContent = getRandomItem(physicalTraits.limbs);
    irregularityDisplay.textContent = getRandomItem(
      physicalTraits.irregularities,
    );
  } else {
    displayBadge.textContent = "Faction Manifesto";
    characterCard.classList.add("hidden");
    factionCard.classList.remove("hidden");

    const facName = getRandomItem(segmentedPackage.factionNames);
    const baseLocation = getRandomItem(factionMatrix.foundations);
    const governanceType = getRandomItem(factionMatrix.governance);
    const ideologicalFocus = getRandomItem(factionMatrix.ideology);
    const uniqueQuirk = getRandomItem(factionMatrix.quirks);

    factionNameDisplay.textContent = facName;
    facSubIdentity.textContent = `Primary Demographic: ${chosenSubspecies}`;

    facAlignmentTag.textContent = alignmentLabel;
    facAlignmentTag.className = `moral-tag ${alignmentCSSClass}`;

    factionLoreDisplay.textContent = `Forged predominantly by populations belonging to the ${chosenSubspecies} branch, the collective operating out of ${baseLocation.toLowerCase()} known across the land as "${facName}" governs via ${governanceType.toLowerCase()} and remains aligned with structures that are ${ideologicalFocus}.`;

    facGovDisplay.textContent = governanceType;
    facBaseDisplay.textContent = baseLocation;
    facIdeaDisplay.textContent =
      ideologicalFocus.charAt(0).toUpperCase() + ideologicalFocus.slice(1);
    facQuirkDisplay.textContent = uniqueQuirk;
  }

  // Push viewport to Display screen
  navigateToScreen("display");
}

// --- INIT ENGINE ---
async function startApplication() {
  try {
    const res = await fetch("data.json");
    if (!res.ok)
      throw new Error(`Fetch state failure status code: ${res.status}`);
    const parsedJSON = await res.json();

    generatorData = parsedJSON.generatorData;
    physicalTraits = parsedJSON.physicalTraits;
    factionMatrix = parsedJSON.factionMatrix;

    syncSubspeciesMenu();
    forgeBtn.addEventListener("click", executeForge);
  } catch (err) {
    console.error("Initialization pipeline blocked:", err);
    alert(
      "Could not load data.json. Ensure you are viewing the site over an active web server setup.",
    );
  }
}

startApplication();
