# Trello Clone (DOM Project)

A **Trello-like task management app** built with **Vanilla JavaScript, HTML, and CSS**, fully integrated with the **official Trello API**.  
It allows you to manage **lists, cards, checklists, and checkitems** with drag-and-drop functionality, synced with your Trello board.

---

## Features
- Display all lists and cards from a Trello board.
- Create, rename, delete, and archive lists.
- Create, rename, archive, and drag-and-drop cards between lists.
- Create, rename, delete checklists in cards.
- Create, check/uncheck, update, and delete checklist items.
- Real-time sync with Trello for all actions.
- Drag-and-drop cards across lists, similar to Trello.

---

## Folder Structure

- `index.html`: Contains the UI structure for the app.
- `style.css`: Handles all styling
- `app.js`: Handles DOM rendering, user actions, and drag-drop.
- `api.js`: Connects to Trello REST API for CRUD operations.
- `config.js`: Stores private Trello credentials; **do not commit**.
- `.gitignore`: Ensures `config.js` and other sensitive files are ignored.
- `requirements.txt`: Optional, e.g., if you want to run a local Python server.

---
## Setup Instructions

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd <repo-folder>
```
2. **Create Trello API Key & Token**
- Get API key: https://trello.com/app-key
- Generate a token using your key.

3. **Configure your app**
- Open config.js and add your credentials

**⚠️ Important** 
- Do NOT commit config.js. Keep it private and add it to .gitignore.

4. **Run locally**

- Open index.html in a browser or use a local server (e.g., Live Server in VSCode).

5. **Start using**

- Create lists, add cards, manage checklists, and watch changes sync with your Trello board.

## Resources

- Trello REST API: https://developer.atlassian.com/cloud/trello/rest/

- Trello API Introduction: https://developer.atlassian.com/cloud/trello/guides/rest-api/api-introduction/

- Test APIs with Postman