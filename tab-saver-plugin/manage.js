let savedTabs = {};
let deleteTarget = null;
let selectedCollection = null;

async function loadCollections() {
  const result = await browser.storage.local.get('savedTabs');
  savedTabs = result.savedTabs || {};
  renderSidebar();
  
  // Select first collection by default if none selected
  if (!selectedCollection && Object.keys(savedTabs).length > 0) {
    selectedCollection = Object.keys(savedTabs)[0];
  }
  
  renderCollection();
}

function renderSidebar() {
  const sidebar = document.getElementById('sidebarList');
  
  if (Object.keys(savedTabs).length === 0) {
    sidebar.innerHTML = '<div class="empty">No saved collections</div>';
    return;
  }
  
  sidebar.innerHTML = '';
  
  Object.entries(savedTabs).forEach(([id, data]) => {
    const item = document.createElement('div');
    item.className = 'sidebar-item';
    if (id === selectedCollection) {
      item.classList.add('active');
    }
    item.dataset.id = id;
    
    item.innerHTML = `
      <div class="sidebar-item-label">${data.label}</div>
      <div class="sidebar-item-count">(${data.tabs.length})</div>
    `;
    
    item.addEventListener('click', () => {
      selectedCollection = id;
      renderSidebar();
      renderCollection();
    });
    
    sidebar.appendChild(item);
  });
}

function renderCollection() {
  const container = document.getElementById('collections');
  
  if (Object.keys(savedTabs).length === 0) {
    container.innerHTML = '<div class="empty">No saved tab collections yet.<br>Click the extension icon to save your current tabs.</div>';
    selectedCollection = null;
    return;
  }
  
  if (!selectedCollection || !savedTabs[selectedCollection]) {
    container.innerHTML = '<div class="empty">Select a collection from the sidebar</div>';
    return;
  }
  
  const id = selectedCollection;
  const data = savedTabs[id];
  const collectionId = id;
  
  const savedDate = new Date(data.savedAt).toLocaleString();
  
  container.innerHTML = '';
  
  const collection = document.createElement('div');
  collection.className = 'collection';
  
  collection.innerHTML = `
    <div class="collection-header">
      <div class="collection-label" contenteditable="false" data-id="${collectionId}">${data.label}</div>
      <button class="btn-open-all" data-id="${collectionId}">Open All</button>
      <button class="btn-edit" data-id="${collectionId}">Edit</button>
      <button class="btn-delete" data-id="${collectionId}">Delete</button>
    </div>
    <div class="collection-info">${data.tabs.length} tabs • Saved ${savedDate}</div>
    <div class="tabs-list">
      ${data.tabs.map((tab, idx) => `
        <div class="tab-item">
          <a href="${tab.url}" class="tab-link" target="_blank">${tab.title}</a>
          <button class="btn-remove-tab" data-id="${collectionId}" data-idx="${idx}">Remove</button>
        </div>
      `).join('')}
    </div>
  `;
  
  container.appendChild(collection);
  
  attachEventListeners();
}

function attachEventListeners() {
  // Edit label
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const label = document.querySelector(`.collection-label[data-id="${id}"]`);
      
      if (label.contentEditable === 'false') {
        label.contentEditable = 'true';
        label.classList.add('editing');
        label.focus();
        e.target.textContent = 'Save';
        
        // Select all text
        const range = document.createRange();
        range.selectNodeContents(label);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } else {
        label.contentEditable = 'false';
        label.classList.remove('editing');
        e.target.textContent = 'Edit';
        
        const newLabel = label.textContent.trim();
        if (newLabel) {
          savedTabs[id].label = newLabel;
          browser.storage.local.set({savedTabs});
          renderSidebar(); // Update sidebar with new label
        } else {
          label.textContent = savedTabs[id].label;
        }
      }
    });
  });
  
  // Delete collection
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      deleteTarget = e.target.dataset.id;
      document.getElementById('confirmModal').classList.add('show');
    });
  });
  
  // Open all tabs
  document.querySelectorAll('.btn-open-all').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const tabs = savedTabs[id].tabs;
      tabs.forEach(tab => {
        browser.tabs.create({url: tab.url, active: false});
      });
    });
  });
  
  // Remove individual tab
  document.querySelectorAll('.btn-remove-tab').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const idx = parseInt(e.target.dataset.idx);
      
      savedTabs[id].tabs.splice(idx, 1);
      
      // If no tabs left, delete the collection
      if (savedTabs[id].tabs.length === 0) {
        delete savedTabs[id];
      }
      
      browser.storage.local.set({savedTabs});
      renderSidebar(); // Update sidebar count
      renderCollection();
    });
  });
}

// Modal handlers
document.getElementById('confirmDelete').addEventListener('click', () => {
  if (deleteTarget) {
    delete savedTabs[deleteTarget];
    
    // If deleted collection was selected, clear selection
    if (selectedCollection === deleteTarget) {
      selectedCollection = Object.keys(savedTabs)[0] || null;
    }
    
    browser.storage.local.set({savedTabs});
    renderSidebar();
    renderCollection();
    deleteTarget = null;
  }
  document.getElementById('confirmModal').classList.remove('show');
});

document.getElementById('cancelDelete').addEventListener('click', () => {
  deleteTarget = null;
  document.getElementById('confirmModal').classList.remove('show');
});

// Initial load
loadCollections();
