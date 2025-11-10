document.getElementById('saveTabs').addEventListener('click', async () => {
  const label = document.getElementById('labelInput').value.trim();
  const status = document.getElementById('status');
  
  if (!label) {
    status.textContent = 'Please enter a label';
    status.className = 'status';
    status.style.display = 'block';
    status.style.background = '#ffe8e8';
    status.style.color = '#c50042';
    return;
  }
  
  // Get all tabs in current window
  const tabs = await browser.tabs.query({currentWindow: true});
  const tabData = tabs.map(tab => ({
    url: tab.url,
    title: tab.title
  }));
  
  // Load existing saved tabs
  const result = await browser.storage.local.get('savedTabs');
  const savedTabs = result.savedTabs || {};
  
  // Save with timestamp as unique ID
  const id = Date.now().toString();
  savedTabs[id] = {
    label: label,
    tabs: tabData,
    savedAt: new Date().toISOString()
  };
  
  await browser.storage.local.set({savedTabs});
  
  status.textContent = `Saved ${tabData.length} tabs!`;
  status.className = 'status success';
  document.getElementById('labelInput').value = '';
  
  setTimeout(() => {
    status.style.display = 'none';
  }, 2000);
});

document.getElementById('manageTabs').addEventListener('click', () => {
  browser.tabs.create({
    url: browser.runtime.getURL('manage.html')
  });
  window.close();
});