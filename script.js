// State management
let state = {
    folders: [],
    snippets: [],
    currentFolder: null,
    currentSnippet: null
};

// Load data from localStorage
function loadData() {
    const savedData = localStorage.getItem('snippetManager');
    if (savedData) {
        state = JSON.parse(savedData);
    }
    renderFolders();
    renderSnippets();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('snippetManager', JSON.stringify(state));
}

// Folder management
function createFolder(name, parentId = null) {
    const folder = {
        id: Date.now(),
        name,
        parentId,
        children: []
    };

    if (parentId) {
        const parent = findFolder(parentId);
        if (parent) {
            parent.children.push(folder);
        }
    } else {
        state.folders.push(folder);
    }

    saveData();
    renderFolders();
}

function findFolder(id) {
    function search(folders) {
        for (let folder of folders) {
            if (folder.id === id) return folder;
            const found = search(folder.children);
            if (found) return found;
        }
        return null;
    }
    return search(state.folders);
}

// Snippet management
function createSnippet(title, language, code, folderId) {
    const snippet = {
        id: Date.now(),
        title,
        language,
        code,
        folderId
    };

    state.snippets.push(snippet);
    saveData();
    renderSnippets();
}

function updateSnippet(id, title, language, code) {
    const snippet = state.snippets.find(s => s.id === id);
    if (snippet) {
        snippet.title = title;
        snippet.language = language;
        snippet.code = code;
        saveData();
        renderSnippets();
        renderSnippetContent(snippet);
    }
}

// UI Rendering
function renderFolders() {
    const folderList = document.getElementById('folderList');
    folderList.innerHTML = '';

    function renderFolderTree(folders, level = 0) {
        folders.forEach(folder => {
            const folderEl = document.createElement('div');
            folderEl.className = 'folder';
            folderEl.style.paddingLeft = `${level * 20}px`;
            folderEl.innerHTML = `
                <span>📁 ${folder.name}</span>
            `;

            folderEl.onclick = (e) => {
                e.stopPropagation();
                state.currentFolder = folder.id;
                renderSnippets();
                document.querySelectorAll('.folder').forEach(f => f.classList.remove('active'));
                folderEl.classList.add('active');
            };

            folderList.appendChild(folderEl);

            if (folder.children.length > 0) {
                renderFolderTree(folder.children, level + 1);
            }
        });
    }

    renderFolderTree(state.folders);
}

function renderSnippets() {
    const snippetsList = document.getElementById('snippetsList');
    snippetsList.innerHTML = '';

    const folderSnippets = state.snippets.filter(s => s.folderId === state.currentFolder);
    folderSnippets.forEach(snippet => {
        const snippetEl = document.createElement('div');
        snippetEl.className = 'snippet-item';
        snippetEl.innerHTML = `<span>📝 ${snippet.title}</span>`;

        snippetEl.onclick = () => {
            state.currentSnippet = snippet.id;
            renderSnippetContent(snippet);
            document.querySelectorAll('.snippet-item').forEach(s => s.classList.remove('active'));
            snippetEl.classList.add('active');
        };

        snippetsList.appendChild(snippetEl);
    });
}

function renderSnippetContent(snippet) {
    const snippetView = document.getElementById('snippetView');
    snippetView.innerHTML = `
        <h3>${snippet.title}</h3>
        <pre><code class="language-${snippet.language}">${snippet.code}</code></pre>
    `;
    Prism.highlightAll();
}

// Modal handling
function setupModals() {
    const snippetModal = document.getElementById('snippetModal');
    const folderModal = document.getElementById('folderModal');
    const closeButtons = document.getElementsByClassName('close');

    document.getElementById('newSnippetBtn').onclick = () => {
        snippetModal.style.display = 'block';
    };

    document.getElementById('newFolderBtn').onclick = () => {
        folderModal.style.display = 'block';
    };

    Array.from(closeButtons).forEach(btn => {
        btn.onclick = function() {
            snippetModal.style.display = 'none';
            folderModal.style.display = 'none';
        };
    });

    window.onclick = function(event) {
        if (event.target === snippetModal) snippetModal.style.display = 'none';
        if (event.target === folderModal) folderModal.style.display = 'none';
    };
}

// Form handling
function setupForms() {
    document.getElementById('snippetForm').onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('snippetTitle').value;
        const language = document.getElementById('snippetLanguage').value;
        const code = document.getElementById('snippetCode').value;

        if (state.currentSnippet) {
            updateSnippet(state.currentSnippet, title, language, code);
        } else {
            createSnippet(title, language, code, state.currentFolder);
        }

        document.getElementById('snippetModal').style.display = 'none';
        e.target.reset();
    };

    document.getElementById('folderForm').onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('folderName').value;
        createFolder(name, state.currentFolder);
        document.getElementById('folderModal').style.display = 'none';
        e.target.reset();
    };
}

// Theme toggle
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.onclick = () => {
        document.body.classList.toggle('dark-mode');
        themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    };
}

// Initialize
function init() {
    loadData();
    setupModals();
    setupForms();
    setupThemeToggle();
}

init();