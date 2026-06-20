// =============================================
// STARDEW SAVE EDITOR v2.0 — Main App Logic
// Aparência, Receitas, Farmhands, Backups
// =============================================

'use strict';

// ---- State ----
let state = {
  xmlDoc: null,
  originalXmlString: '',
  fileName: '',
  isDemoMode: false,
  isModified: false,
  inventoryItems: [],
  relations: {},
  cookingUnlocked: new Set(),
  craftingUnlocked: new Set(),
  currentFarmhandIndex: 0,
  farmhands: [], // Array of player nodes
};

// ---- XP thresholds por nível ----
const SKILL_XP = [0, 100, 380, 770, 1300, 2150, 3300, 4800, 6900, 10000, 15000];

// ---- Cores de pele do Stardew Valley (24 tons) ----
const SKIN_COLORS = [
  '#f0d4a0','#e8c080','#d4a464','#c08840','#a06820','#884800',
  '#f4c8b0','#e8a890','#d48870','#c06840','#a04820','#882400',
  '#ffe8d0','#f0c8a0','#d4a870','#b88040','#8c5820','#6c3800',
  '#f0e8c8','#d8c890','#b8a060','#907030','#684800','#3c2800',
];

// ---- Acessórios do Stardew Valley ----
const ACCESSORY_NAMES = [
  'Nenhum (-1)','Óculos Redondos','Óculos Pequenos','Óculos Grandes',
  'Óculos Escuros','Brinco de Pérola','Óculos de Sol Azuis',
  'Brinco de Diamante','Lenço Vermelho','Máscara de Halloween',
  'Barba Elegante','Meia Barba','Bigode','Barba Grande',
  'Colar de Hortênsias','Chapéu de Palha','Laço Vermelho','Laço Azul',
  'Pena de Chapéu','Óculos Triangulares','Óculos Quadrados',
];

// ---- Demo Save XML ----
const DEMO_SAVE_XML = `<?xml version="1.0" encoding="utf-8"?>
<SaveGame xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <player>
    <name>Fazendeiro Demo</name>
    <farmName>Fazenda Pixel</farmName>
    <money>15000</money>
    <health>100</health>
    <maxHealth>100</maxHealth>
    <stamina>270</stamina>
    <maxStamina>270</maxStamina>
    <gender>Male</gender>
    <favoriteThing>Sweet</favoriteThing>
    <skin>0</skin>
    <hairstyle>2</hairstyle>
    <shirt>0</shirt>
    <pants>0</pants>
    <hat>-1</hat>
    <accessory>-1</accessory>
    <boots>-1</boots>
    <hairColor><R>90</R><G>46</G><B>13</B><A>255</A></hairColor>
    <eyeColor><R>59</R><G>122</G><B>173</B><A>255</A></eyeColor>
    <pantsColor><R>61</R><G>61</G><B>61</B><A>255</A></pantsColor>
    <shirtColor><R>255</R><G>255</G><B>255</B><A>255</A></shirtColor>
    <farmingLevel>3</farmingLevel>
    <fishingLevel>2</fishingLevel>
    <foragingLevel>1</foragingLevel>
    <miningLevel>4</miningLevel>
    <combatLevel>1</combatLevel>
    <experiencePoints>
      <int>770</int>
      <int>380</int>
      <int>100</int>
      <int>1300</int>
      <int>100</int>
    </experiencePoints>
    <cookingRecipes>
      <item><key><string>Fried Egg</string></key><value><int>1</int></value></item>
      <item><key><string>Salad</string></key><value><int>1</int></value></item>
      <item><key><string>Bread</string></key><value><int>1</int></value></item>
    </cookingRecipes>
    <craftingRecipes>
      <item><key><string>Chest</string></key><value><int>1</int></value></item>
      <item><key><string>Wood Fence</string></key><value><int>3</int></value></item>
      <item><key><string>Furnace</string></key><value><int>1</int></value></item>
      <item><key><string>Scarecrow</string></key><value><int>1</int></value></item>
    </craftingRecipes>
    <items>
      <Item xsi:type="Object"><parentSheetIndex>72</parentSheetIndex><name>Diamond</name><stack>3</stack><quality>2</quality></Item>
      <Item xsi:type="Object"><parentSheetIndex>336</parentSheetIndex><name>Gold Bar</name><stack>15</stack><quality>0</quality></Item>
      <Item xsi:type="Object"><parentSheetIndex>74</parentSheetIndex><name>Prismatic Shard</name><stack>1</stack><quality>0</quality></Item>
    </items>
    <friendshipData>
      <item><key><string>Abigail</string></key><value><Friendship><Points>1200</Points></Friendship></value></item>
      <item><key><string>Alex</string></key><value><Friendship><Points>500</Points></Friendship></value></item>
      <item><key><string>Emily</string></key><value><Friendship><Points>2500</Points></Friendship></value></item>
      <item><key><string>Harvey</string></key><value><Friendship><Points>250</Points></Friendship></value></item>
      <item><key><string>Penny</string></key><value><Friendship><Points>1750</Points></Friendship></value></item>
    </friendshipData>
    <petType>Dog</petType>
    <petBreed>0</petBreed>
    <petName>Dog</petName>
  </player>
  <currentSeason>spring</currentSeason>
  <dayOfMonth>15</dayOfMonth>
  <year>1</year>
  <stats>
    <daysPlayed>15</daysPlayed>
    <totalMoneyEarned>25000</totalMoneyEarned>
    <seedsSown>42</seedsSown>
    <itemsHarvested>38</itemsHarvested>
    <timesFished>12</timesFished>
    <timesUnconscious>1</timesUnconscious>
    <nightsOut>1</nightsOut>
    <rocksCrushed>200</rocksCrushed>
    <treesChopped>50</treesChopped>
    <itemsCrafted>8</itemsCrafted>
    <monstersKilled>42</monstersKilled>
    <giftsGiven>5</giftsGiven>
    <stepsTaken>12500</stepsTaken>
    <lettersReceived>3</lettersReceived>
  </stats>
  <whichFarm>0</whichFarm>
  <farmhands />
</SaveGame>`;

// =============================================
// LOADING ANIMATION
// =============================================
const LOADING_MSGS = [
  "Acordando os animais...", "Regando as plantações...", "Preparando as ferramentas...",
  "Carregando o mapa...", "Acordando Pierre...", "Desbloqueando receitas...",
  "Organizando o inventário...", "Pronto! 🌾"
];

function runLoadingScreen() {
  const bar = document.getElementById('loading-bar');
  const text = document.getElementById('loading-text');
  let progress = 0, msgIdx = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 18 + 8;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        document.getElementById('loading-screen').style.opacity = '0';
        document.getElementById('loading-screen').style.transition = 'opacity 0.5s';
        setTimeout(() => {
          document.getElementById('loading-screen').classList.add('hidden');
          document.getElementById('app').classList.remove('hidden');
        }, 500);
      }, 400);
    }
    bar.style.width = progress + '%';
    if (msgIdx < LOADING_MSGS.length - 1 && progress > (msgIdx + 1) * (100 / LOADING_MSGS.length)) {
      msgIdx++;
      text.textContent = LOADING_MSGS[msgIdx];
    }
  }, 220);
}

// =============================================
// TOAST
// =============================================
function showToast(msg, type = 'success', duration = 3000) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// =============================================
// XML HELPERS
// =============================================
function parseXML(xmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'text/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error('XML inválido: ' + err.textContent.substring(0, 100));
  return doc;
}

function getXmlText(parent, selector, fallback = '') {
  try {
    const el = parent.querySelector(selector);
    return el ? el.textContent.trim() : fallback;
  } catch { return fallback; }
}

function setOrCreate(parent, tagName, value) {
  let el = parent.querySelector(':scope > ' + tagName);
  if (!el) { el = parent.ownerDocument.createElement(tagName); parent.appendChild(el); }
  el.textContent = value;
  return el;
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, parseInt(v) || 0)).toString(16).padStart(2, '0')).join('');
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : { r: 255, g: 255, b: 255 };
}

// =============================================
// LOAD SAVE FILE
// =============================================
function loadSave(xmlString, fileName, isDemo = false) {
  try {
    const doc = parseXML(xmlString);
    state.xmlDoc = doc;
    state.originalXmlString = xmlString;
    state.fileName = fileName;
    state.isDemoMode = isDemo;
    state.isModified = false;
    state.currentFarmhandIndex = 0;

    // Find all player nodes (host + farmhands)
    const mainPlayer = doc.querySelector('SaveGame > player');
    const farmhandNodes = doc.querySelectorAll('farmhands > Farmer, farmhands > farmer');
    state.farmhands = [mainPlayer, ...Array.from(farmhandNodes)].filter(Boolean);

    setupFarmhandSelector();
    loadPlayerData(0);

    document.getElementById('upload-section').classList.add('hidden');
    document.getElementById('editor-section').classList.remove('hidden');
    document.getElementById('file-name-display').textContent = fileName;
    document.getElementById('btn-save-download').classList.remove('hidden');
    document.getElementById('btn-apply').classList.remove('hidden');
    document.getElementById('btn-backup').classList.remove('hidden');
    document.getElementById('modified-badge').classList.add('hidden');

    showToast(`"${fileName}" carregado!`, 'success');
    if (isDemo) setTimeout(() => showToast('🎮 Modo demo — edite à vontade!', 'info'), 700);

    // Auto-backup
    saveBackup(fileName, xmlString);
  } catch (e) {
    showToast('Erro: ' + e.message, 'error', 5000);
    console.error(e);
  }
}

function setupFarmhandSelector() {
  const wrapper = document.getElementById('farmhand-selector-wrapper');
  const select = document.getElementById('farmhand-selector');
  if (state.farmhands.length <= 1) {
    wrapper.classList.add('hidden');
    return;
  }
  wrapper.classList.remove('hidden');
  select.innerHTML = state.farmhands.map((p, i) => {
    const name = getXmlText(p, 'name', `Fazendeiro ${i + 1}`);
    return `<option value="${i}">${i === 0 ? '👑' : '👤'} ${name}</option>`;
  }).join('');
  select.onchange = () => {
    state.currentFarmhandIndex = parseInt(select.value);
    loadPlayerData(state.currentFarmhandIndex);
    showToast(`Editando: ${getXmlText(state.farmhands[state.currentFarmhandIndex], 'name', 'Fazendeiro')}`, 'info');
  };
}

function loadPlayerData(index) {
  const player = state.farmhands[index];
  if (!player) return;
  populateFields(player);
  populateAppearance(player);
  populateInventory(player);
  populateRelations(player);
  populateRecipes(player);
  updatePlayerCard();
}

// =============================================
// POPULATE FIELDS
// =============================================
function populateFields(player) {
  const doc = state.xmlDoc;
  const g = (p, sel, fb) => getXmlText(p, sel, fb);

  setField('field-farmer-name', g(player, 'name', ''));
  setField('field-farm-name', g(player, 'farmName', ''));
  setField('field-money', g(player, 'money', '0'));
  setField('field-health', g(player, 'health', '100'));
  setField('field-max-health', g(player, 'maxHealth', '100'));
  setField('field-stamina', g(player, 'stamina', '270'));
  setField('field-max-stamina', g(player, 'maxStamina', '270'));
  setField('field-gender', g(player, 'gender', 'Male'));
  setField('field-favorite', g(player, 'favoriteThing', 'Sweet'));

  // Date (global)
  setField('field-day', g(doc.documentElement, 'dayOfMonth', '1'));
  setField('field-season', g(doc.documentElement, 'currentSeason', 'spring'));
  setField('field-year', g(doc.documentElement, 'year', '1'));
  setField('field-days-played', g(doc.documentElement, 'stats > daysPlayed', '1'));

  // Farm type
  setField('field-farm-type', g(doc.documentElement, 'whichFarm', '0'));

  // Stats
  const statsEl = doc.querySelector('stats');
  if (statsEl) {
    setField('field-total-earned', g(statsEl, 'totalMoneyEarned', '0'));
    setField('field-seeds-sown', g(statsEl, 'seedsSown', '0'));
    setField('field-crops-harvested', g(statsEl, 'itemsHarvested', '0'));
    setField('field-nights-slept', g(statsEl, 'nightsOut', '0'));
    setField('field-rocks-hit', g(statsEl, 'rocksCrushed', '0'));
    setField('field-trees-fallen', g(statsEl, 'treesChopped', '0'));
    setField('field-fish-caught', g(statsEl, 'timesFished', '0'));
    setField('field-items-crafted', g(statsEl, 'itemsCrafted', '0'));
    setField('field-monsters-killed', g(statsEl, 'monstersKilled', '0'));
    setField('field-gifts-given', g(statsEl, 'giftsGiven', '0'));
    setField('field-steps-taken', g(statsEl, 'stepsTaken', '0'));
    setField('field-letters-sent', g(statsEl, 'lettersReceived', '0'));
  }

  // Pet
  setField('field-pet-type', g(player, 'petType', 'Dog'));
  setField('field-pet-breed', g(player, 'petBreed', '0'));
  setField('field-pet-name', g(player, 'petName', ''));

  // Skills
  const skills = ['farming', 'fishing', 'foraging', 'mining', 'combat'];
  const skillTags = ['farmingLevel', 'fishingLevel', 'foragingLevel', 'miningLevel', 'combatLevel'];
  const xpNodes = player.querySelectorAll('experiencePoints > int');
  skills.forEach((skill, i) => {
    const lvl = parseInt(g(player, skillTags[i], '0')) || 0;
    setField(`skill-${skill}`, lvl);
    updateSkillBar(skill, lvl);
    if (xpNodes[i]) setField(`xp-${skill}`, xpNodes[i].textContent.trim());
  });
}

function setField(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  if (el.tagName === 'SELECT') {
    const opt = Array.from(el.options).find(o => o.value === String(value));
    el.value = opt ? value : (el.options[0]?.value || '');
  } else {
    el.value = value;
  }
}

function updateSkillBar(skill, level) {
  const bar = document.getElementById(`bar-${skill}`);
  if (bar) bar.style.width = Math.min(100, (level / 10) * 100) + '%';
}

// =============================================
// APPEARANCE
// =============================================
function populateAppearance(player) {
  const g = (sel, fb) => getXmlText(player, sel, fb);

  // Skin
  const skinIdx = parseInt(g('skin', '0')) || 0;
  renderSkinSwatches(skinIdx);

  // Hair style
  const hairStyle = parseInt(g('hairstyle', '0')) || 0;
  document.getElementById('field-hair-style').value = hairStyle;
  document.getElementById('hair-style-val').textContent = hairStyle;

  // Hair color
  const hR = parseInt(g('hairColor > R', '90')), hG = parseInt(g('hairColor > G', '46')), hB = parseInt(g('hairColor > B', '13'));
  document.getElementById('hair-r').value = hR;
  document.getElementById('hair-g').value = hG;
  document.getElementById('hair-b').value = hB;
  document.getElementById('field-hair-color').value = rgbToHex(hR, hG, hB);

  // Eye color
  const eR = parseInt(g('eyeColor > R', '59')), eG = parseInt(g('eyeColor > G', '122')), eB = parseInt(g('eyeColor > B', '173'));
  document.getElementById('eye-r').value = eR;
  document.getElementById('eye-g').value = eG;
  document.getElementById('eye-b').value = eB;
  document.getElementById('field-eye-color').value = rgbToHex(eR, eG, eB);

  // Accessory
  const acc = parseInt(g('accessory', '-1'));
  document.getElementById('field-accessory').value = acc;
  document.getElementById('acc-val').textContent = acc;
  document.getElementById('accessory-name').textContent = ACCESSORY_NAMES[acc + 1] || 'Desconhecido';

  // Shirt
  const shirt = parseInt(g('shirt', '0'));
  document.getElementById('field-shirt').value = shirt;
  document.getElementById('shirt-val').textContent = shirt;

  // Shirt color
  const sR = parseInt(g('shirtColor > R', '255')), sG = parseInt(g('shirtColor > G', '255')), sB = parseInt(g('shirtColor > B', '255'));
  document.getElementById('shirt-r').value = sR;
  document.getElementById('shirt-g').value = sG;
  document.getElementById('shirt-b').value = sB;
  document.getElementById('field-shirt-color').value = rgbToHex(sR, sG, sB);

  // Pants
  const pants = parseInt(g('pants', '0'));
  document.getElementById('field-pants').value = pants;
  document.getElementById('pants-val').textContent = pants;

  // Pants color
  const pR = parseInt(g('pantsColor > R', '61')), pG = parseInt(g('pantsColor > G', '61')), pB = parseInt(g('pantsColor > B', '61'));
  document.getElementById('pants-r').value = pR;
  document.getElementById('pants-g').value = pG;
  document.getElementById('pants-b').value = pB;
  document.getElementById('field-pants-color').value = rgbToHex(pR, pG, pB);

  // Hat
  const hat = parseInt(g('hat', '-1'));
  document.getElementById('field-hat').value = hat;
  document.getElementById('hat-val').textContent = hat;

  // Boots
  const boots = parseInt(g('boots', '-1'));
  document.getElementById('field-boots').value = boots;
  document.getElementById('boots-val').textContent = boots;
}

function renderSkinSwatches(selectedIdx) {
  const container = document.getElementById('skin-swatches');
  container.innerHTML = SKIN_COLORS.map((color, i) =>
    `<div class="skin-swatch ${i === selectedIdx ? 'selected' : ''}" 
          style="background:${color}" 
          data-idx="${i}" title="Pele ${i}"
          onclick="selectSkin(${i})"></div>`
  ).join('');
}

function selectSkin(idx) {
  document.getElementById('skin-swatches').querySelectorAll('.skin-swatch').forEach(s => s.classList.remove('selected'));
  document.querySelector(`.skin-swatch[data-idx="${idx}"]`)?.classList.add('selected');
  document.getElementById('skin-val').textContent = idx;
  markModified();
}

// Sync color picker ↔ RGB inputs
function syncColorToRGB(pickerId, rId, gId, bId) {
  const hex = document.getElementById(pickerId).value;
  const { r, g, b } = hexToRgb(hex);
  document.getElementById(rId).value = r;
  document.getElementById(gId).value = g;
  document.getElementById(bId).value = b;
  markModified();
}

function syncRGBToColor(pickerId, rId, gId, bId) {
  const r = document.getElementById(rId).value;
  const g = document.getElementById(gId).value;
  const b = document.getElementById(bId).value;
  document.getElementById(pickerId).value = rgbToHex(r, g, b);
  markModified();
}

// =============================================
// RECIPES
// =============================================
function populateRecipes(player) {
  // Parse unlocked cooking recipes
  state.cookingUnlocked = new Set();
  player.querySelectorAll('cookingRecipes > item').forEach(item => {
    const name = item.querySelector('key > string')?.textContent?.trim();
    if (name) state.cookingUnlocked.add(name);
  });

  // Parse unlocked crafting recipes
  state.craftingUnlocked = new Set();
  player.querySelectorAll('craftingRecipes > item').forEach(item => {
    const name = item.querySelector('key > string')?.textContent?.trim();
    if (name) state.craftingUnlocked.add(name);
  });

  renderRecipes('cooking', COOKING_RECIPES, state.cookingUnlocked);
  renderRecipes('crafting', CRAFTING_RECIPES, state.craftingUnlocked);
}

function renderRecipes(type, recipeList, unlockedSet, filter = '') {
  const listEl = document.getElementById(`${type}-recipes-list`);
  const progressBar = document.getElementById(`${type}-progress-bar`);
  const progressText = document.getElementById(`${type}-progress-text`);

  const filtered = filter
    ? recipeList.filter(r => r.id.toLowerCase().includes(filter.toLowerCase()))
    : recipeList;

  const totalUnlocked = recipeList.filter(r => unlockedSet.has(r.id)).length;
  const pct = recipeList.length > 0 ? (totalUnlocked / recipeList.length) * 100 : 0;
  progressBar.style.width = pct + '%';
  progressText.textContent = `${totalUnlocked} / ${recipeList.length}`;

  listEl.innerHTML = filtered.map(recipe => {
    const unlocked = unlockedSet.has(recipe.id);
    return `<div class="recipe-item ${unlocked ? 'unlocked' : ''}" onclick="toggleRecipe('${type}', '${recipe.id.replace(/'/g, "\\'")}')">
      <input type="checkbox" class="recipe-checkbox" ${unlocked ? 'checked' : ''} 
        onclick="event.stopPropagation(); toggleRecipe('${type}', '${recipe.id.replace(/'/g, "\\'")}')">
      <span class="recipe-icon">${recipe.icon}</span>
      <div class="recipe-info">
        <div class="recipe-name">${recipe.id}</div>
        <div class="recipe-source">${recipe.source}</div>
      </div>
      ${unlocked ? '<span class="recipe-unlocked-badge">✓</span>' : ''}
    </div>`;
  }).join('');
}

function toggleRecipe(type, recipeId) {
  const set = type === 'cooking' ? state.cookingUnlocked : state.craftingUnlocked;
  const list = type === 'cooking' ? COOKING_RECIPES : CRAFTING_RECIPES;
  if (set.has(recipeId)) set.delete(recipeId);
  else set.add(recipeId);
  const filter = document.getElementById(`${type}-search`).value;
  renderRecipes(type, list, set, filter);
  markModified();
}

function unlockAllRecipes(type) {
  const list = type === 'cooking' ? COOKING_RECIPES : CRAFTING_RECIPES;
  const set = type === 'cooking' ? state.cookingUnlocked : state.craftingUnlocked;
  list.forEach(r => set.add(r.id));
  renderRecipes(type, list, set);
  markModified();
  showToast(`✅ Todas as receitas de ${type === 'cooking' ? 'culinária' : 'artesanato'} desbloqueadas!`, 'success');
}

function lockAllRecipes(type) {
  const list = type === 'cooking' ? COOKING_RECIPES : CRAFTING_RECIPES;
  const set = type === 'cooking' ? state.cookingUnlocked : state.craftingUnlocked;
  set.clear();
  renderRecipes(type, list, set);
  markModified();
}

// =============================================
// INVENTORY
// =============================================
function populateInventory(player) {
  state.inventoryItems = [];
  const items = player.querySelectorAll('items > Item');
  items.forEach((item, i) => {
    const id = item.querySelector('parentSheetIndex')?.textContent?.trim() || '0';
    const name = item.querySelector('name')?.textContent?.trim() || 'Desconhecido';
    const stack = parseInt(item.querySelector('stack')?.textContent?.trim() || '1');
    const quality = parseInt(item.querySelector('quality')?.textContent?.trim() || '0');
    const dbItem = STARDEW_ITEMS.find(it => String(it.id) === id);
    state.inventoryItems.push({ xmlIndex: i, id, name: dbItem?.name || name, icon: dbItem?.icon || '📦', stack, quality });
  });
  renderInventory();
}

function renderInventory() {
  const list = document.getElementById('inventory-list');
  if (!list) return;
  if (state.inventoryItems.length === 0) {
    list.innerHTML = `<div class="inv-empty">📦 Inventário vazio<br><small>Clique em "+ Adicionar"</small></div>`;
    return;
  }
  list.innerHTML = state.inventoryItems.map((item, i) => {
    const qualBadge = item.quality > 0 ? `<span class="inv-quality-badge ${item.quality===1?'silver':item.quality===2?'gold':'iridium'}">${item.quality===1?'⭐ Prata':item.quality===2?'⭐⭐ Ouro':'💜 Iridescente'}</span>` : '';
    return `<div class="inventory-item">
      <div class="inv-item-icon">${item.icon}</div>
      <div class="inv-item-info">
        <div class="inv-item-name">${item.name}</div>
        <div class="inv-item-meta">ID: ${item.id} ${qualBadge}</div>
      </div>
      <div class="inv-item-controls">
        <input type="number" class="inv-qty-input" value="${item.stack}" min="1" max="999" onchange="updateInvQty(${i}, this.value)" />
        <button class="inv-remove-btn" onclick="removeInvItem(${i})">🗑️</button>
      </div>
    </div>`;
  }).join('');
}

function updateInvQty(idx, val) {
  state.inventoryItems[idx].stack = Math.max(1, parseInt(val) || 1);
  markModified();
}

function removeInvItem(idx) {
  state.inventoryItems.splice(idx, 1);
  renderInventory();
  markModified();
}

// =============================================
// RELATIONS
// =============================================
function populateRelations(player) {
  state.relations = {};
  player.querySelectorAll('friendshipData > item').forEach(item => {
    const key = item.querySelector('key > string')?.textContent?.trim();
    const pts = parseInt(item.querySelector('value > Friendship > Points')?.textContent?.trim() || '0');
    if (key) state.relations[key] = pts;
  });
  renderRelations('');
}

function renderRelations(filter) {
  const list = document.getElementById('relations-list');
  if (!list) return;
  const filtered = STARDEW_NPCS.filter(npc =>
    !filter || npc.name.toLowerCase().includes(filter.toLowerCase())
  );
  list.innerHTML = filtered.map(npc => {
    const pts = state.relations[npc.id] || 0;
    const hearts = Math.floor(pts / 250);
    const heartStr = '❤️'.repeat(Math.min(hearts, 14));
    return `<div class="relation-item" data-npc="${npc.id}">
      <div class="relation-avatar">${npc.icon}</div>
      <div class="relation-info">
        <div class="relation-name">${npc.name}</div>
        <div class="relation-hearts" title="${pts} pts">${heartStr || '🖤'} (${hearts}♥)</div>
      </div>
      <input type="number" class="relation-pts-input" value="${pts}" min="0" max="3750"
        data-npc="${npc.id}" onchange="updateRelation('${npc.id}', this.value)" />
      <button class="relation-max-btn" onclick="maxRelation('${npc.id}')">MAX</button>
    </div>`;
  }).join('');
}

function updateRelation(npcId, val) {
  state.relations[npcId] = Math.max(0, Math.min(3750, parseInt(val) || 0));
  const item = document.querySelector(`.relation-item[data-npc="${npcId}"]`);
  if (item) {
    const hearts = Math.floor(state.relations[npcId] / 250);
    const heartStr = '❤️'.repeat(Math.min(hearts, 14));
    const heartsEl = item.querySelector('.relation-hearts');
    if (heartsEl) heartsEl.innerHTML = `${heartStr || '🖤'} (${hearts}♥)`;
  }
  markModified();
}

function maxRelation(npcId) {
  state.relations[npcId] = 3750;
  const input = document.querySelector(`.relation-pts-input[data-npc="${npcId}"]`);
  if (input) { input.value = 3750; updateRelation(npcId, 3750); }
}

// =============================================
// PLAYER CARD UPDATE
// =============================================
function updatePlayerCard() {
  const name = document.getElementById('field-farmer-name')?.value || 'Fazendeiro';
  const farm = document.getElementById('field-farm-name')?.value || 'Fazenda';
  const money = document.getElementById('field-money')?.value || '0';
  const day = document.getElementById('field-day')?.value || '1';
  const season = document.getElementById('field-season')?.value || 'spring';
  const year = document.getElementById('field-year')?.value || '1';
  const gender = document.getElementById('field-gender')?.value || 'Male';
  const seasons = { spring: '🌸', summer: '☀️', fall: '🍂', winter: '❄️' };
  const genderIcons = { Male: '👨‍🌾', Female: '👩‍🌾', 'Non-binary': '🧑‍🌾' };
  document.getElementById('player-name-display').textContent = name;
  document.getElementById('player-farm-display').textContent = `🏡 ${farm}`;
  document.getElementById('mini-gold').textContent = formatNumber(money);
  document.getElementById('mini-day').textContent = `Dia ${day} ${seasons[season] || '📅'} Ano ${year}`;
  document.getElementById('player-avatar').textContent = genderIcons[gender] || '👨‍🌾';
  document.getElementById('gold-display').textContent = formatNumber(money);
}

function formatNumber(n) {
  const num = parseInt(n) || 0;
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toLocaleString('pt-BR');
}

function markModified() {
  state.isModified = true;
  document.getElementById('modified-badge').classList.remove('hidden');
}

// =============================================
// APPLY CHANGES TO XML & DOWNLOAD
// =============================================
function applyChangesAndDownload() {
  if (!state.xmlDoc) { showToast('Nenhum save carregado!', 'error'); return; }
  const doc = state.xmlDoc;
  const player = state.farmhands[state.currentFarmhandIndex];
  if (!player) { showToast('Player não encontrado!', 'error'); return; }
  const g = id => document.getElementById(id)?.value || '';

  // Jogador
  setOrCreate(player, 'name', g('field-farmer-name'));
  setOrCreate(player, 'farmName', g('field-farm-name'));
  setOrCreate(player, 'money', g('field-money'));
  setOrCreate(player, 'health', g('field-health'));
  setOrCreate(player, 'maxHealth', g('field-max-health'));
  setOrCreate(player, 'stamina', g('field-stamina'));
  setOrCreate(player, 'maxStamina', g('field-max-stamina'));
  setOrCreate(player, 'gender', g('field-gender'));
  setOrCreate(player, 'favoriteThing', g('field-favorite'));
  setOrCreate(player, 'petType', g('field-pet-type'));
  setOrCreate(player, 'petBreed', g('field-pet-breed'));
  setOrCreate(player, 'petName', g('field-pet-name'));

  // Aparência
  const selectedSkin = document.querySelector('.skin-swatch.selected');
  setOrCreate(player, 'skin', selectedSkin ? selectedSkin.dataset.idx : '0');
  setOrCreate(player, 'hairstyle', g('field-hair-style'));
  setOrCreate(player, 'accessory', g('field-accessory'));
  setOrCreate(player, 'shirt', g('field-shirt'));
  setOrCreate(player, 'pants', g('field-pants'));
  setOrCreate(player, 'hat', g('field-hat'));
  setOrCreate(player, 'boots', g('field-boots'));

  // Cores (criar nó com subnós R/G/B/A)
  function setColorNode(tagName, rId, gId, bId) {
    let node = player.querySelector(':scope > ' + tagName);
    if (!node) { node = doc.createElement(tagName); player.appendChild(node); }
    node.innerHTML = `<R>${g(rId)}</R><G>${g(gId)}</G><B>${g(bId)}</B><A>255</A>`;
  }
  setColorNode('hairColor', 'hair-r', 'hair-g', 'hair-b');
  setColorNode('eyeColor', 'eye-r', 'eye-g', 'eye-b');
  setColorNode('shirtColor', 'shirt-r', 'shirt-g', 'shirt-b');
  setColorNode('pantsColor', 'pants-r', 'pants-g', 'pants-b');

  // Skills
  const skills = ['farming', 'fishing', 'foraging', 'mining', 'combat'];
  const skillTags = ['farmingLevel', 'fishingLevel', 'foragingLevel', 'miningLevel', 'combatLevel'];
  skills.forEach((skill, i) => setOrCreate(player, skillTags[i], g(`skill-${skill}`)));

  let xpParent = player.querySelector('experiencePoints');
  if (!xpParent) { xpParent = doc.createElement('experiencePoints'); player.appendChild(xpParent); }
  xpParent.innerHTML = '';
  skills.forEach(skill => {
    const el = doc.createElement('int');
    el.textContent = g(`xp-${skill}`) || '0';
    xpParent.appendChild(el);
  });

  // Data
  setOrCreate(doc.documentElement, 'dayOfMonth', g('field-day'));
  setOrCreate(doc.documentElement, 'currentSeason', g('field-season'));
  setOrCreate(doc.documentElement, 'year', g('field-year'));

  // Stats
  let statsEl = doc.querySelector('stats');
  if (!statsEl) { statsEl = doc.createElement('stats'); doc.documentElement.appendChild(statsEl); }
  setOrCreate(statsEl, 'daysPlayed', g('field-days-played'));
  setOrCreate(statsEl, 'totalMoneyEarned', g('field-total-earned'));
  setOrCreate(statsEl, 'seedsSown', g('field-seeds-sown'));
  setOrCreate(statsEl, 'itemsHarvested', g('field-crops-harvested'));
  setOrCreate(statsEl, 'nightsOut', g('field-nights-slept'));
  setOrCreate(statsEl, 'rocksCrushed', g('field-rocks-hit'));
  setOrCreate(statsEl, 'treesChopped', g('field-trees-fallen'));
  setOrCreate(statsEl, 'timesFished', g('field-fish-caught'));
  setOrCreate(statsEl, 'itemsCrafted', g('field-items-crafted'));
  setOrCreate(statsEl, 'monstersKilled', g('field-monsters-killed'));
  setOrCreate(statsEl, 'giftsGiven', g('field-gifts-given'));
  setOrCreate(statsEl, 'stepsTaken', g('field-steps-taken'));
  setOrCreate(statsEl, 'lettersReceived', g('field-letters-sent'));

  // Fazenda
  setOrCreate(doc.documentElement, 'whichFarm', g('field-farm-type'));

  // Cooking Recipes
  let cookEl = player.querySelector('cookingRecipes');
  if (!cookEl) { cookEl = doc.createElement('cookingRecipes'); player.appendChild(cookEl); }
  cookEl.innerHTML = '';
  state.cookingUnlocked.forEach(recipeId => {
    cookEl.innerHTML += `<item><key><string>${recipeId}</string></key><value><int>1</int></value></item>`;
  });

  // Crafting Recipes
  let craftEl = player.querySelector('craftingRecipes');
  if (!craftEl) { craftEl = doc.createElement('craftingRecipes'); player.appendChild(craftEl); }
  craftEl.innerHTML = '';
  state.craftingUnlocked.forEach(recipeId => {
    craftEl.innerHTML += `<item><key><string>${recipeId}</string></key><value><int>1</int></value></item>`;
  });

  // Inventory
  let itemsEl = player.querySelector('items');
  if (!itemsEl) { itemsEl = doc.createElement('items'); player.appendChild(itemsEl); }
  itemsEl.innerHTML = '';
  state.inventoryItems.forEach(item => {
    const itemEl = doc.createElement('Item');
    itemEl.setAttribute('xsi:type', 'Object');
    itemEl.innerHTML = `<parentSheetIndex>${item.id}</parentSheetIndex><name>${item.name}</name><stack>${item.stack}</stack><quality>${item.quality}</quality>`;
    itemsEl.appendChild(itemEl);
  });

  // Relations
  let friendshipEl = player.querySelector('friendshipData');
  if (!friendshipEl) { friendshipEl = doc.createElement('friendshipData'); player.appendChild(friendshipEl); }
  friendshipEl.innerHTML = '';
  Object.entries(state.relations).forEach(([npcId, pts]) => {
    friendshipEl.innerHTML += `<item><key><string>${npcId}</string></key><value><Friendship><Points>${pts}</Points></Friendship></value></item>`;
  });

  // Serialize
  const serializer = new XMLSerializer();
  const xmlOut = '<?xml version="1.0" encoding="utf-8"?>\n' +
    serializer.serializeToString(doc).replace(/<\?xml[^?>]*\?>\s*/i, '');

  downloadFile(xmlOut, state.isDemoMode ? 'Demo_123456789' : state.fileName);
  showToast('✅ Save modificado baixado!', 'success', 4000);
  document.getElementById('modified-badge').classList.add('hidden');
  state.isModified = false;
}

function downloadFile(content, fileName) {
  const blob = new Blob([content], { type: 'text/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =============================================
// BACKUPS
// =============================================
const BACKUP_KEY = 'stardew_editor_backups';
const MAX_BACKUPS = 10;

function saveBackup(fileName, xmlString) {
  try {
    const backups = getBackups();
    const backup = { id: Date.now(), fileName, date: new Date().toLocaleString('pt-BR'), xml: xmlString };
    backups.unshift(backup);
    if (backups.length > MAX_BACKUPS) backups.pop();
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backups));
  } catch (e) { console.warn('Backup falhou:', e); }
}

function getBackups() {
  try { return JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]'); }
  catch { return []; }
}

function renderBackupList() {
  const list = document.getElementById('backup-list');
  const backups = getBackups();
  if (backups.length === 0) {
    list.innerHTML = '<div class="backup-empty">📭 Nenhum backup disponível</div>';
    return;
  }
  list.innerHTML = backups.map(b => `
    <div class="backup-item">
      <div class="backup-item-info">
        <div class="backup-item-name">📁 ${b.fileName}</div>
        <div class="backup-item-time">🕐 ${b.date}</div>
      </div>
      <button class="backup-restore-btn" onclick="restoreBackup(${b.id})">Restaurar</button>
      <button class="backup-delete-btn" onclick="deleteBackup(${b.id})" title="Apagar">🗑️</button>
    </div>`
  ).join('');
}

function restoreBackup(id) {
  const backups = getBackups();
  const backup = backups.find(b => b.id === id);
  if (!backup) return;
  if (confirm(`Restaurar backup "${backup.fileName}" de ${backup.date}?`)) {
    loadSave(backup.xml, backup.fileName);
    document.getElementById('backup-panel').classList.add('hidden');
    showToast(`🔄 Backup restaurado: ${backup.fileName}`, 'success');
  }
}

function deleteBackup(id) {
  const backups = getBackups().filter(b => b.id !== id);
  localStorage.setItem(BACKUP_KEY, JSON.stringify(backups));
  renderBackupList();
  showToast('Backup removido.', 'info');
}

// =============================================
// ITEM SEARCH MODAL
// =============================================
let selectedItemForAdd = null;

function renderItemSearchResults(query) {
  const container = document.getElementById('item-search-results');
  const q = query.toLowerCase().trim();
  const seen = new Set();
  const filtered = STARDEW_ITEMS.filter(item => {
    const key = `${item.id}-${item.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    if (!q) return true;
    return item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || String(item.id).includes(q);
  }).slice(0, 40);

  if (filtered.length === 0) {
    container.innerHTML = '<div style="padding:16px;text-align:center;color:var(--text-muted)">Nenhum item encontrado</div>';
    return;
  }
  container.innerHTML = filtered.map(item =>
    `<div class="item-result-row" onclick="selectItem(${JSON.stringify(item).replace(/"/g, '&quot;')})" data-item-id="${item.id}">
      <span class="item-result-icon">${item.icon}</span>
      <div>
        <div class="item-result-name">${item.name}</div>
        <div class="item-result-id">ID: ${item.id} • ${item.category}</div>
      </div>
    </div>`
  ).join('');
}

function selectItem(item) {
  selectedItemForAdd = item;
  document.querySelectorAll('.item-result-row').forEach(r => r.classList.remove('selected'));
  document.querySelector(`.item-result-row[data-item-id="${item.id}"]`)?.classList.add('selected');
  document.getElementById('selected-item-icon').textContent = item.icon;
  document.getElementById('selected-item-name').textContent = item.name;
  document.getElementById('selected-item-id').textContent = `ID: ${item.id} • ${item.category}`;
  document.getElementById('selected-item-info').classList.remove('hidden');
}

function addItemToInventory() {
  if (!selectedItemForAdd) return;
  const qty = parseInt(document.getElementById('item-qty').value) || 1;
  const quality = parseInt(document.getElementById('item-quality').value) || 0;
  state.inventoryItems.push({ xmlIndex: -1, id: String(selectedItemForAdd.id), name: selectedItemForAdd.name, icon: selectedItemForAdd.icon, stack: qty, quality });
  renderInventory();
  closeItemModal();
  markModified();
  showToast(`${selectedItemForAdd.icon} ${selectedItemForAdd.name} x${qty} adicionado!`, 'success');
}

function openItemModal() {
  document.getElementById('add-item-modal').classList.remove('hidden');
  selectedItemForAdd = null;
  document.getElementById('selected-item-info').classList.add('hidden');
  document.getElementById('item-search').value = '';
  document.getElementById('item-qty').value = 1;
  document.getElementById('item-quality').value = 0;
  renderItemSearchResults('');
  setTimeout(() => document.getElementById('item-search').focus(), 200);
}

function closeItemModal() { document.getElementById('add-item-modal').classList.add('hidden'); }

// =============================================
// EVENT LISTENERS
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  runLoadingScreen();
  renderSkinSwatches(0);

  // ---- File input ----
  const fileInput = document.getElementById('file-input');
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => loadSave(ev.target.result, file.name);
    reader.onerror = () => showToast('Erro ao ler arquivo!', 'error');
    reader.readAsText(file, 'utf-8');
  });

  const dropzone = document.getElementById('dropzone');
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => loadSave(ev.target.result, file.name);
    reader.readAsText(file, 'utf-8');
  });

  // ---- Demo ----
  document.getElementById('btn-demo').addEventListener('click', () => loadSave(DEMO_SAVE_XML, 'Demo_Fazenda', true));

  // ---- Novo ----
  document.getElementById('btn-new').addEventListener('click', () => {
    if (state.isModified && !confirm('Descartar alterações?')) return;
    document.getElementById('editor-section').classList.add('hidden');
    document.getElementById('upload-section').classList.remove('hidden');
    document.getElementById('btn-save-download').classList.add('hidden');
    document.getElementById('btn-apply').classList.add('hidden');
    document.getElementById('btn-backup').classList.add('hidden');
    document.getElementById('backup-panel').classList.add('hidden');
    state.xmlDoc = null; state.isModified = false;
    document.getElementById('file-input').value = '';
  });

  // ---- Download ----
  document.getElementById('btn-save-download').addEventListener('click', applyChangesAndDownload);
  document.getElementById('btn-apply').addEventListener('click', applyChangesAndDownload);

  // ---- Backups ----
  document.getElementById('btn-backup').addEventListener('click', () => {
    const panel = document.getElementById('backup-panel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) renderBackupList();
  });
  document.getElementById('btn-close-backup').addEventListener('click', () => document.getElementById('backup-panel').classList.add('hidden'));
  document.getElementById('btn-create-backup').addEventListener('click', () => {
    if (!state.xmlDoc) { showToast('Nenhum save carregado!', 'error'); return; }
    const serializer = new XMLSerializer();
    const xml = serializer.serializeToString(state.xmlDoc);
    saveBackup(state.fileName, xml);
    renderBackupList();
    showToast('📸 Backup criado!', 'success');
  });

  // ---- Tabs ----
  document.getElementById('tab-nav').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
  });

  // ---- Gold quick buttons ----
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('field-money');
      if (btn.dataset.set) input.value = btn.dataset.set;
      else input.value = Math.min(2147483647, (parseInt(input.value) || 0) + (parseInt(btn.dataset.add) || 0));
      updatePlayerCard();
      markModified();
    });
  });

  // ---- Live card updates ----
  ['field-farmer-name','field-farm-name','field-day','field-season','field-year','field-gender','field-money'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => { updatePlayerCard(); markModified(); });
    document.getElementById(id)?.addEventListener('change', () => { updatePlayerCard(); markModified(); });
  });

  // ---- Max vita/stamina ----
  document.querySelectorAll('.btn-max-inline').forEach(btn => {
    btn.addEventListener('click', () => {
      const maxVal = document.getElementById(btn.dataset.maxRef)?.value;
      if (maxVal) { document.getElementById(btn.dataset.target).value = maxVal; markModified(); }
    });
  });

  // ---- Skills +/- ----
  document.querySelectorAll('.skill-item').forEach(item => {
    const skill = item.dataset.skill;
    const input = item.querySelector('.skill-input');
    item.querySelector('.skill-dec')?.addEventListener('click', () => {
      const val = Math.max(0, (parseInt(input.value) || 0) - 1);
      input.value = val; updateSkillBar(skill, val); markModified();
    });
    item.querySelector('.skill-inc')?.addEventListener('click', () => {
      const val = Math.min(10, (parseInt(input.value) || 0) + 1);
      input.value = val; updateSkillBar(skill, val); markModified();
    });
    input?.addEventListener('input', () => {
      updateSkillBar(skill, Math.max(0, Math.min(10, parseInt(input.value) || 0)));
      markModified();
    });
  });

  document.getElementById('btn-max-all-skills')?.addEventListener('click', () => {
    ['farming','fishing','foraging','mining','combat'].forEach(s => {
      document.getElementById(`skill-${s}`).value = 10;
      document.getElementById(`xp-${s}`).value = 15000;
      updateSkillBar(s, 10);
    });
    markModified();
    showToast('⭐ Todas as habilidades no nível 10!', 'success');
  });

  // ---- Appearance +/- buttons ----
  document.querySelectorAll('.app-dec, .app-inc').forEach(btn => {
    btn.addEventListener('click', () => {
      const field = btn.dataset.field;
      const input = document.getElementById(`field-${field}`);
      const valEl = document.getElementById(`${field.replace('-','-')}-val`) ||
                    document.getElementById(`${field.split('-')[0]}-val`);
      const min = parseInt(input.min); const max = parseInt(input.max);
      let val = parseInt(input.value) || 0;
      val = btn.classList.contains('app-inc') ? Math.min(max, val + 1) : Math.max(min, val - 1);
      input.value = val;
      if (valEl) valEl.textContent = val;
      // Update accessory name
      if (field === 'accessory') document.getElementById('accessory-name').textContent = ACCESSORY_NAMES[val + 1] || 'Desconhecido';
      markModified();
    });
  });

  document.querySelectorAll('.app-input').forEach(input => {
    input.addEventListener('input', () => {
      const field = input.id.replace('field-', '');
      const valEl = document.getElementById(`${field}-val`);
      if (valEl) valEl.textContent = input.value;
      if (input.id === 'field-accessory') {
        const idx = parseInt(input.value);
        document.getElementById('accessory-name').textContent = ACCESSORY_NAMES[idx + 1] || 'Desconhecido';
      }
      markModified();
    });
  });

  // ---- Color pickers ----
  [
    ['field-hair-color', 'hair-r', 'hair-g', 'hair-b'],
    ['field-eye-color',  'eye-r',  'eye-g',  'eye-b'],
    ['field-shirt-color','shirt-r','shirt-g','shirt-b'],
    ['field-pants-color','pants-r','pants-g','pants-b'],
  ].forEach(([pickerId, rId, gId, bId]) => {
    document.getElementById(pickerId)?.addEventListener('input', () => syncColorToRGB(pickerId, rId, gId, bId));
    [rId, gId, bId].forEach(id => document.getElementById(id)?.addEventListener('input', () => syncRGBToColor(pickerId, rId, gId, bId)));
  });

  // ---- Recipes ----
  document.getElementById('btn-unlock-all-cooking')?.addEventListener('click', () => unlockAllRecipes('cooking'));
  document.getElementById('btn-lock-all-cooking')?.addEventListener('click', () => lockAllRecipes('cooking'));
  document.getElementById('btn-unlock-all-crafting')?.addEventListener('click', () => unlockAllRecipes('crafting'));
  document.getElementById('btn-lock-all-crafting')?.addEventListener('click', () => lockAllRecipes('crafting'));

  document.getElementById('cooking-search')?.addEventListener('input', (e) => {
    renderRecipes('cooking', COOKING_RECIPES, state.cookingUnlocked, e.target.value);
  });
  document.getElementById('crafting-search')?.addEventListener('input', (e) => {
    renderRecipes('crafting', CRAFTING_RECIPES, state.craftingUnlocked, e.target.value);
  });

  // ---- Relations search ----
  document.getElementById('relation-search')?.addEventListener('input', (e) => renderRelations(e.target.value));

  // ---- Max all relations ----
  document.getElementById('btn-max-all-relations')?.addEventListener('click', () => {
    STARDEW_NPCS.forEach(npc => maxRelation(npc.id));
    showToast('💝 Todos os corações no máximo!', 'success');
  });

  // ---- Inventory modal ----
  document.getElementById('btn-add-item')?.addEventListener('click', openItemModal);
  document.getElementById('modal-close-item')?.addEventListener('click', closeItemModal);
  document.getElementById('btn-confirm-add-item')?.addEventListener('click', addItemToInventory);
  document.getElementById('item-search')?.addEventListener('input', (e) => {
    renderItemSearchResults(e.target.value);
    selectedItemForAdd = null;
    document.getElementById('selected-item-info').classList.add('hidden');
  });
  document.getElementById('add-item-modal')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) closeItemModal();
  });

  // ---- General change tracking ----
  document.querySelectorAll('.form-input, .stat-input').forEach(el => {
    el.addEventListener('input', () => markModified());
    el.addEventListener('change', () => markModified());
  });

  // ---- Keyboard ----
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeItemModal();
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); applyChangesAndDownload(); }
  });

  // ---- Prevent accidental close ----
  window.addEventListener('beforeunload', (e) => {
    if (state.isModified) { e.preventDefault(); e.returnValue = ''; }
  });
});
