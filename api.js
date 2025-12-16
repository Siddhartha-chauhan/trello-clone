/**
 * Trello API Handler - Fixed for proper POST requests
 */

const TrelloAPI = {
  baseUrl: 'https://api.trello.com/1',

  buildUrl(endpoint) {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    url.searchParams.append('key', CONFIG.apiKey);
    url.searchParams.append('token', CONFIG.token);
    return url.toString();
  },

  async request(endpoint, options = {}) {
    const url = this.buildUrl(endpoint);
    const response = await fetch(url, options);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status}`);
    }
    return response.json();
  },

  // ========== LISTS ==========
  async getLists() {
    return this.request(`/boards/${CONFIG.boardId}/lists`);
  },

  async createList(name) {
    const url = this.buildUrl('/lists');
    const form = new URLSearchParams({ name, idBoard: CONFIG.boardId, pos: 'bottom' });
    return this.request(`/lists?${form.toString()}`, { method: 'POST' });
  },

  async updateList(listId, name) {
    const url = this.buildUrl(`/lists/${listId}`);
    const form = new URLSearchParams({ name });
    return this.request(`/lists/${listId}?${form.toString()}`, { method: 'PUT' });
  },

  async archiveList(listId) {
    const form = new URLSearchParams({ value: true });
    return this.request(`/lists/${listId}/closed?${form.toString()}`, { method: 'PUT' });
  },

  // ========== CARDS ==========
  async getCards(listId) {
    return this.request(`/lists/${listId}/cards`);
  },

  async createCard(listId, name) {
    const form = new URLSearchParams({ idList: listId, name });
    return this.request(`/cards?${form.toString()}`, { method: 'POST' });
  },

  async updateCard(cardId, name) {
    const form = new URLSearchParams({ name });
    return this.request(`/cards/${cardId}?${form.toString()}`, { method: 'PUT' });
  },

  async archiveCard(cardId) {
    const form = new URLSearchParams({ closed: true });
    return this.request(`/cards/${cardId}?${form.toString()}`, { method: 'PUT' });
  },

  // ========== CHECKLISTS ==========
  async getChecklists(cardId) {
    return this.request(`/cards/${cardId}/checklists`);
  },

  async createChecklist(cardId, name) {
    const form = new URLSearchParams({ idCard: cardId, name });
    return this.request(`/checklists?${form.toString()}`, { method: 'POST' });
  },

  async updateChecklist(checklistId, name) {
    const form = new URLSearchParams({ name });
    return this.request(`/checklists/${checklistId}?${form.toString()}`, { method: 'PUT' });
  },

  async deleteChecklist(checklistId) {
    return this.request(`/checklists/${checklistId}`, { method: 'DELETE' });
  },

  // ========== CHECKITEMS ==========
  async createCheckitem(checklistId, name) {
    const form = new URLSearchParams({ name });
    return this.request(`/checklists/${checklistId}/checkItems?${form.toString()}`, { method: 'POST' });
  },

  async updateCheckitem(cardId, checkitemId, updates) {
    const form = new URLSearchParams(updates);
    return this.request(`/cards/${cardId}/checkItem/${checkitemId}?${form.toString()}`, { method: 'PUT' });
  },

  async deleteCheckitem(checklistId, checkitemId) {
    return this.request(`/checklists/${checklistId}/checkItems/${checkitemId}`, { method: 'DELETE' });
  },
};
