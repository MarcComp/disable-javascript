# JS Toggle

A Chrome/Edge extension that toggles JavaScript on/off for individual browser tabs.

## Features

- **Per-tab control**: Disable JavaScript on one tab without affecting other tabs, even on the same domain
- **Simple toggle UI**: Click the extension icon and flip the switch
- **Auto-reload**: Pages automatically reload when toggling to apply changes
- **Clean state**: JavaScript settings are restored when tabs are closed

## Installation

1. Open Chrome/Edge and navigate to `chrome://extensions` (or `edge://extensions`)
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `chrome_ext` folder

## Usage

1. Navigate to any webpage
2. Click the JS Toggle extension icon in the toolbar
3. Toggle the switch to disable/enable JavaScript
4. The page will automatically reload with the new setting

## How It Works

The extension uses Chrome's [Debugger API](https://developer.chrome.com/docs/extensions/reference/debugger/) to control JavaScript execution per-tab.

When you disable JavaScript on a tab:
1. The extension attaches the Chrome DevTools debugger to that specific tab
2. It sends the `Emulation.setScriptExecutionDisabled` command via the Chrome DevTools Protocol
3. The page reloads with JavaScript disabled

When you re-enable JavaScript:
1. The debugger is detached from the tab
2. The page reloads with JavaScript enabled again

### Why the Debugger API?

Chrome's `contentSettings.javascript` API only works at the origin level (e.g., `https://example.com/*`), meaning it affects ALL tabs on that domain. The Debugger API is the only way to achieve true per-tab JavaScript control.

## Trade-offs

When JavaScript is disabled on a tab, Chrome displays a yellow banner:

> "JS Toggle started debugging this browser"

This is a Chrome security measure and cannot be disabled. The banner disappears when you re-enable JavaScript (which detaches the debugger).

## File Structure

```
chrome_ext/
├── manifest.json      # Extension configuration (Manifest V3)
├── popup.html         # Extension popup UI
├── popup.css          # Popup styling
├── popup.js           # Popup logic
├── background.js      # Service worker (handles debugger attachment)
├── icons/             # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
└── tests/
    └── extension.spec.js  # Playwright tests
```

## Running Tests

The extension includes Playwright tests to verify functionality.

```bash
# Install dependencies
npm install

# Install Playwright browsers (first time only)
npx playwright install chromium

# Run tests
npm test
```

### Test Coverage

1. **Tab isolation**: Verifies that disabling JS on one tab doesn't affect another
2. **JS toggle**: Confirms inline scripts are blocked when JS is disabled
3. **Extension loading**: Ensures the extension loads correctly with all components

## Permissions

The extension requires the following permissions:

| Permission | Purpose |
|------------|---------|
| `activeTab` | Access the current tab's URL for display |
| `debugger` | Attach debugger to control JavaScript execution |
| `storage` | Persist tab state |
| `tabs` | Query and reload tabs |

## Browser Compatibility

- Google Chrome (Manifest V3)
- Microsoft Edge (Chromium-based)
- Other Chromium-based browsers

## License

MIT
