// SNoKrunch Background Service Worker (1-Click Execution)

function bruteKrunch() {
  const fields = document.querySelectorAll('textarea');
  let count = 0;
  
  fields.forEach(f => {
    // Only target fields containing the ServiceNow [code] tag
    if (f.value && f.value.includes('[code]')) {
      const withPreProtected = f.value.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (m) =>
        m.replace(/\r?\n/g, '<br>')
      );
      const krunched = withPreProtected
        .replace(/>\s*\r?\n\s*</g, '><')
        .replace(/\r?\n/g, ' ')
        .trim();
      
      f.value = krunched;
      
      // Triggering 'input' ensures ServiceNow's internal state updates
      f.dispatchEvent(new Event('input', { bubbles: true }));
      
      // Visual confirmation: Green border flash (race-condition safe)
      if (f.dataset.snokrunchOrigBorder === undefined) {
        f.dataset.snokrunchOrigBorder = f.style.border || "";
      }
      f.style.border = "3px solid #1A5632";
      if (f._snokrunchBorderTimer) {
        clearTimeout(f._snokrunchBorderTimer);
      }
      f._snokrunchBorderTimer = setTimeout(() => {
        f.style.border = f.dataset.snokrunchOrigBorder || "";
        delete f.dataset.snokrunchOrigBorder;
        delete f._snokrunchBorderTimer;
      }, 800);
      count++;
    }
  });

  return count;
}

async function executeKrunch(tab) {
  if (!tab || !tab.id) return;

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: bruteKrunch
    });

    const totalKrunched = results.reduce((acc, r) => acc + (r.result || 0), 0);

    // Visual toolbar feedback: badge flash
    chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#1A5632" });
    if (totalKrunched > 0) {
      chrome.action.setBadgeText({ tabId: tab.id, text: "✓" });
    } else {
      chrome.action.setBadgeText({ tabId: tab.id, text: "0" });
    }

    setTimeout(() => {
      chrome.action.setBadgeText({ tabId: tab.id, text: "" });
    }, 1200);
  } catch (err) {
    console.error("[SNoKrunch] Execution failed:", err);
  }
}

// 1-Click execution when clicking the extension icon in the toolbar
chrome.action.onClicked.addListener((tab) => {
  executeKrunch(tab);
});

// Keyboard shortcut execution (Alt+Shift+K)
chrome.commands.onCommand.addListener(async (command) => {
  if (command === "_execute_action" || command === "krunch_action") {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      executeKrunch(tab);
    }
  }
});
