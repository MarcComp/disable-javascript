// Track which tabs have JS disabled (debugger attached)
const disabledTabs = new Set();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggleJS') {
    handleToggle(message.tabId, message.enable).then(sendResponse);
    return true; // Keep channel open for async response
  }

  if (message.action === 'getStatus') {
    sendResponse({ disabled: disabledTabs.has(message.tabId) });
    return true;
  }
});

async function handleToggle(tabId, enable) {
  try {
    if (enable) {
      // Re-enable JS: detach debugger
      if (disabledTabs.has(tabId)) {
        await chrome.debugger.detach({ tabId });
        disabledTabs.delete(tabId);
      }
    } else {
      // Disable JS: attach debugger and disable script execution
      if (!disabledTabs.has(tabId)) {
        await chrome.debugger.attach({ tabId }, '1.3');
        await chrome.debugger.sendCommand(
          { tabId },
          'Emulation.setScriptExecutionDisabled',
          { value: true }
        );
        disabledTabs.add(tabId);
      }
    }

    // Reload the tab
    await chrome.tabs.reload(tabId);

    return { success: true };
  } catch (error) {
    console.error('Toggle error:', error);
    return { success: false, error: error.message };
  }
}

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  disabledTabs.delete(tabId);
});

// Clean up when debugger is detached externally (user clicked cancel on banner)
chrome.debugger.onDetach.addListener((source, reason) => {
  if (source.tabId) {
    disabledTabs.delete(source.tabId);
  }
});
