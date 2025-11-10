// Handle tab switching
browser.commands.onCommand.addListener((command) => {
  if (command === "next-tab") {
    browser.tabs.query({currentWindow: true}).then(tabs => {
      browser.tabs.query({active: true, currentWindow: true}).then(activeTabs => {
        if (activeTabs.length > 0) {
          const currentIndex = tabs.findIndex(tab => tab.id === activeTabs[0].id);
          const nextIndex = (currentIndex + 1) % tabs.length;
          browser.tabs.update(tabs[nextIndex].id, {active: true});
        }
      });
    });
  }
});