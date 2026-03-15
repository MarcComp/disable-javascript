document.addEventListener('DOMContentLoaded', async () => {
  const toggle = document.getElementById('jsToggle');
  const status = document.getElementById('status');
  const urlDisplay = document.getElementById('currentUrl');

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.url) {
    urlDisplay.textContent = 'Unable to access this page';
    toggle.disabled = true;
    return;
  }

  // Check if URL is valid
  const url = new URL(tab.url);
  if (!url.protocol.startsWith('http')) {
    urlDisplay.textContent = 'Cannot control JS on this page';
    status.textContent = 'Only works on http/https pages';
    status.className = 'status';
    toggle.disabled = true;
    return;
  }

  // Display current URL
  const displayUrl = url.hostname + url.pathname;
  urlDisplay.textContent = displayUrl.length > 40
    ? displayUrl.substring(0, 40) + '...'
    : displayUrl;

  // Get current JS status from background
  const response = await chrome.runtime.sendMessage({
    action: 'getStatus',
    tabId: tab.id
  });

  const isEnabled = !response.disabled;
  toggle.checked = isEnabled;
  updateStatus(isEnabled);

  // Handle toggle
  toggle.addEventListener('change', async () => {
    const enable = toggle.checked;
    toggle.disabled = true;

    const result = await chrome.runtime.sendMessage({
      action: 'toggleJS',
      tabId: tab.id,
      enable: enable
    });

    toggle.disabled = false;

    if (result.success) {
      updateStatus(enable);
      // Close popup after successful toggle
      window.close();
    } else {
      toggle.checked = !enable;
      status.textContent = 'Error: ' + result.error;
      status.className = 'status disabled';
    }
  });

  function updateStatus(enabled) {
    if (enabled) {
      status.textContent = 'JavaScript is ENABLED';
      status.className = 'status enabled';
    } else {
      status.textContent = 'JavaScript is DISABLED';
      status.className = 'status disabled';
    }
  }
});
