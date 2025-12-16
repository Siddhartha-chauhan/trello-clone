/**
 * Trello Clone App.js 
 */

const board = document.getElementById("board");
const listInput = document.getElementById("list-input");
const addListBtn = document.getElementById("add-list");
const toast = document.getElementById("toast");

// ========== UTILITY ==========
function showToast(message, type = "info") {
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function sanitizeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ========== INITIALIZATION ==========
async function init() {
  try {
    await loadBoard();
  } catch (err) {
    console.error(err);
    showToast("Failed to load board", "error");
  }
}

async function loadBoard() {
  board.innerHTML = "";
  try {
    const lists = await TrelloAPI.getLists();
    for (const list of lists) {
      const cards = await TrelloAPI.getCards(list.id);
      const listEl = createListElement(list, cards);
      board.appendChild(listEl);
      setupList(listEl, list.id);
    }
  } catch (err) {
    console.error("Error loading board:", err);
  }
}

// ========== LIST FUNCTIONS ==========
function createListElement(listData, cards = []) {
  const list = document.createElement("div");
  list.className = "list";
  if (listData.id) list.dataset.listId = listData.id;

  list.innerHTML = `
    <div class="list-header">
      <h3 contenteditable="true" data-original="${sanitizeHTML(listData.name)}">${sanitizeHTML(listData.name)}</h3>
      <button class="delete-list">🗑️</button>
    </div>
    <div class="cards" ondragover="event.preventDefault()"></div>
    <input class="card-input" placeholder="Card name" />
    <button class="add-card">+ Add Card</button>
  `;

  const cardsContainer = list.querySelector(".cards");
  cards.forEach(card => {
    const cardEl = createCardElement(card);
    cardsContainer.appendChild(cardEl);
    setupCard(cardEl);
  });

  return list;
}

function setupList(listEl, listId) {
  const title = listEl.querySelector("h3");
  const deleteBtn = listEl.querySelector(".delete-list");
  const addCardBtn = listEl.querySelector(".add-card");
  const cardInput = listEl.querySelector(".card-input");
  const cardsContainer = listEl.querySelector(".cards");

  // Rename List
  title.addEventListener("blur", async () => {
    const newName = title.textContent.trim();
    if (!newName || newName === title.dataset.original) return;
    title.dataset.original = newName;
    try {
      if (listId) await TrelloAPI.updateList(listId, newName);
      showToast("List renamed", "success");
    } catch {
      showToast("Failed to rename list", "error");
    }
  });

  title.addEventListener("keydown", e => {
    if (e.key === "Enter") e.preventDefault() && title.blur();
  });

  // Delete List
  deleteBtn.addEventListener("click", async () => {
    listEl.remove(); // Optimistic
    try {
      if (listId) await TrelloAPI.archiveList(listId);
      showToast("List archived", "success");
    } catch {
      showToast("Failed to archive list", "error");
    }
  });

  // Add Card
  addCardBtn.addEventListener("click", async () => {
    const name = cardInput.value.trim();
    if (!name) return;

    const cardEl = createCardElement({ name });
    cardsContainer.appendChild(cardEl);
    setupCard(cardEl);
    cardInput.value = "";

    try {
      if (listId) {
        const cardData = await TrelloAPI.createCard(listId, name);
        cardEl.dataset.cardId = cardData.id;
        showToast("Card created", "success");
      }
    } catch {
      cardEl.remove();
      showToast("Failed to create card", "error");
    }
  });
}

// ========== CARD FUNCTIONS ==========
function createCardElement(cardData) {
  const card = document.createElement("div");
  card.className = "card";
  card.draggable = true;
  if (cardData.id) card.dataset.cardId = cardData.id;

  card.innerHTML = `
    <div class="card-header">
      <h4 contenteditable="true" data-original="${sanitizeHTML(cardData.name || '')}">${sanitizeHTML(cardData.name || '')}</h4>
      <button class="archive-card">📦</button>
    </div>
    <div class="checklists"></div>
    <input class="checklist-input" placeholder="Add checklist..." />
    <button class="add-checklist">+ Add Checklist</button>
  `;
  return card;
}

function setupCard(card) {
  const cardTitle = card.querySelector("h4");
  const archiveBtn = card.querySelector(".archive-card");
  const checklistInput = card.querySelector(".checklist-input");
  const addChecklistBtn = card.querySelector(".add-checklist");
  const checklistContainer = card.querySelector(".checklists");

  // Rename Card
  cardTitle.addEventListener("blur", async () => {
    const newName = cardTitle.textContent.trim();
    if (!newName || newName === cardTitle.dataset.original) return;
    cardTitle.dataset.original = newName;
    try {
      if (card.dataset.cardId) await TrelloAPI.updateCard(card.dataset.cardId, newName);
      showToast("Card renamed", "success");
    } catch {
      showToast("Failed to rename card", "error");
    }
  });

  cardTitle.addEventListener("keydown", e => {
    if (e.key === "Enter") e.preventDefault() && cardTitle.blur();
  });

  // Archive Card
  archiveBtn.addEventListener("click", async () => {
    card.remove(); // Optimistic
    try {
      if (card.dataset.cardId) await TrelloAPI.archiveCard(card.dataset.cardId);
      showToast("Card archived", "success");
    } catch {
      showToast("Failed to archive card", "error");
    }
  });

  // Add Checklist
  addChecklistBtn.addEventListener("click", async () => {
    const name = checklistInput.value.trim();
    if (!name) return;

    const checklistEl = document.createElement("div");
    checklistEl.className = "checklist";
    checklistEl.innerHTML = `
      <strong contenteditable="true">${sanitizeHTML(name)}</strong>
      <button class="delete-checklist">Delete Checklist</button>
      <div class="checkitems"></div>
      <input class="checkitem-input" placeholder="Checkitem text" />
      <button class="add-checkitem">Add Checkitem</button>
    `;
    checklistContainer.appendChild(checklistEl);
    setupChecklist(checklistEl);
    checklistInput.value = "";

    try {
      if (card.dataset.cardId) {
        const checklistData = await TrelloAPI.createChecklist(card.dataset.cardId, name);
        checklistEl.dataset.checklistId = checklistData.id;
        showToast("Checklist created", "success");
      }
    } catch {
      checklistEl.remove();
      showToast("Failed to create checklist", "error");
    }
  });

  // Drag & Drop
  card.addEventListener("dragstart", e => {
    e.dataTransfer.setData("text/plain", card.dataset.cardId || '');
    e.dataTransfer.effectAllowed = "move";
  });

  const cardsContainer = card.parentElement;
  cardsContainer.addEventListener("dragover", e => e.preventDefault());
  cardsContainer.addEventListener("drop", async e => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain");
    if (!draggedId) return;

    const draggedCard = document.querySelector(`.card[data-card-id="${draggedId}"]`);
    if (!draggedCard || draggedCard === card) return;

    cardsContainer.insertBefore(draggedCard, card);

    try {
      const listId = cardsContainer.parentElement.dataset.listId;
      if (draggedCard.dataset.cardId && listId) {
        await TrelloAPI.updateCard(draggedCard.dataset.cardId, draggedCard.querySelector("h4").textContent);
        showToast("Card moved", "success");
      }
    } catch {
      showToast("Failed to move card", "error");
    }
  });
}

// ========== CHECKLIST ==========
function setupChecklist(checklist) {
  const deleteBtn = checklist.querySelector(".delete-checklist");
  const input = checklist.querySelector(".checkitem-input");
  const addBtn = checklist.querySelector(".add-checkitem");
  const container = checklist.querySelector(".checkitems");

  // Delete Checklist
  deleteBtn.addEventListener("click", async () => {
    checklist.remove(); // Optimistic
    try {
      if (checklist.dataset.checklistId) await TrelloAPI.deleteChecklist(checklist.dataset.checklistId);
      showToast("Checklist deleted", "success");
    } catch {
      showToast("Failed to delete checklist", "error");
    }
  });

  // Add Checkitem
  addBtn.addEventListener("click", async () => {
    const text = input.value.trim();
    if (!text) return;

    const item = document.createElement("div");
    item.className = "checkitem";
    item.contentEditable = true;
    item.textContent = text;
    item.onclick = () => item.classList.toggle("checked");
    item.oncontextmenu = e => { e.preventDefault(); item.remove(); };
    container.appendChild(item);
    input.value = "";

    try {
      if (checklist.dataset.checklistId) await TrelloAPI.createCheckitem(checklist.dataset.checklistId, text);
      showToast("Checkitem created", "success");
    } catch {
      item.remove();
      showToast("Failed to create checkitem", "error");
    }
  });
}

// ========== CREATE LIST BUTTON ==========
addListBtn.addEventListener("click", async () => {
  const name = listInput.value.trim();
  if (!name) return;

  const tempList = createListElement({ name });
  board.appendChild(tempList);
  setupList(tempList);
  listInput.value = "";

  try {
    const listData = await TrelloAPI.createList(name);
    tempList.dataset.listId = listData.id;
    showToast("List created", "success");
  } catch {
    showToast("Failed to create list", "error");
  }
});

init();
