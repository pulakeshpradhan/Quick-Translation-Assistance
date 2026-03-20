// content.js
let perplexityBtn = null;
let targetLanguage = 'Bengali';

// ==========================================================
// IFRAME OPTIMIZATION (Runs inside the Google Search Iframe)
// ==========================================================
if (window.self !== window.top && window.location.host.includes('google.com')) {
  const style = document.createElement('style');
  style.textContent = `
    /* Hiding the standard Google headers, logo, and search bar entirely */
    #header, header, .logocontainer, .searchform-container, #top_nav, footer, #fbar, .fbar, #botstuff, .tNav, #sfcnt, #taw {
      display: none !important;
    }
    
    /* Hide the mobile Google logo and icons area often seen at the top */
    .zRbwW, .mS61S, .S899Jd, .rS7p f, .BaX96b, .logocontainer, .m0S59, .r2f8T {
      display: none !important;
    }

    /* Force the main content area to start at the very top */
    #main, #cnt, #viewport, #center_col {
      padding-top: 0 !important;
      margin: 0 !important;
      background-color: white !important;
      width: 100% !important;
    }
    
    /* Make the AI overview result look standard and integrated */
    .Lj9uC, .MjjYud, .g, .VjS9Ec, .m77Zf {
      margin: 0 !important;
      width: 100% !important;
      padding: 15px !important;
      box-sizing: border-box !important;
      border: none !important;
      box-shadow: none !important;
    }

    /* Keep the 'AI Mode' navigation bar but make it very clean */
    .X79P7c, .zp61ed, .fS949 {
       margin: 0 !important;
       padding-bottom: 10px !important;
       border-bottom: 1px solid #f1f5f9 !important;
    }

    /* Ensure horizontal scroll is disabled if possible */
    body {
      overflow-x: hidden !important;
    }
  `;
  document.documentElement.appendChild(style);
}

chrome.storage.sync.get({ targetLanguage: 'Bengali' }, (items) => {
  targetLanguage = items.targetLanguage;
});

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.targetLanguage) {
    targetLanguage = changes.targetLanguage.newValue;
  }
});

// ==========================================================
// STRATEGY 1: Standard & Word Online (DOM Selection)
// ==========================================================
document.addEventListener('mouseup', (e) => {
  // Give the browser a moment to process the selection
  setTimeout(() => {
    // 1. Try standard selection first
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text) {
      // Standard site found text
      handleStandardSelection(selection);
    } else {
      // No standard text? Check if we are in Google Earth Engine
      // and need to ask the injected script for help.
      if (document.querySelector('.ace_editor')) {
        askAceEditorForSelection();
      } else {
        removeButton();
      }
    }
  }, 10);
}, true); // Capture phase to beat event blockers

// Remove button on click elsewhere
document.addEventListener('mousedown', (e) => {
  if (perplexityBtn && !perplexityBtn.contains(e.target)) {
    removeButton();
  }
}, true);


// ==========================================================
// STRATEGY 2: Google Earth Engine (Ace Editor Injection)
// ==========================================================

// 1. Inject the bridge script if we detect Ace Editor
if (document.querySelector('.ace_editor')) {
  injectScript();
}

// 2. Listen for messages from the injected script
window.addEventListener("message", (event) => {
  // We only accept messages from ourselves
  if (event.source != window) return;

  if (event.data.type && (event.data.type === "FROM_ACE_EDITOR")) {
    const { text, coords } = event.data.payload;
    if (text) {
      createButton(coords.top, coords.left, text);
    } else {
      removeButton();
    }
  }
});

function injectScript() {
  const script = document.createElement('script');
  script.textContent = `
    (function() {
      // This runs inside the main page context (Main World)
      // It can access the 'ace' object which content scripts cannot.
      
      function checkAceSelection() {
        const editorDiv = document.querySelector('.ace_editor');
        if (!editorDiv || !editorDiv.env || !editorDiv.env.editor) return;
        
        const editor = editorDiv.env.editor;
        const text = editor.getSelectedText();
        
        if (text) {
          // Get screen coordinates of the cursor
          const cursor = editor.selection.getCursor();
          const screenPos = editor.renderer.textToScreenCoordinates(cursor.row, cursor.column);
          
          // Send data back to the content script
          window.postMessage({
            type: "FROM_ACE_EDITOR",
            payload: {
              text: text,
              coords: {
                top: screenPos.pageY - 40,
                left: screenPos.pageX + 10
              }
            }
          }, "*");
        }
      }

      // Listen for mouseup on the editor specifically
      document.addEventListener('mouseup', function() {
        setTimeout(checkAceSelection, 50);
      });
    })();
  `;
  (document.head || document.documentElement).appendChild(script);
  script.remove();
}

function askAceEditorForSelection() {
  // The injected script listener handles this automatically on mouseup
  // We just wait for the message listener above to trigger.
}


// ==========================================================
// UI & Button Logic (Shared)
// ==========================================================

function handleStandardSelection(selection) {
  if (selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  if (rect.width === 0 && rect.height === 0) return;

  const top = rect.top + window.scrollY - 40;
  const left = rect.right + window.scrollX + 5;

  createButton(top, left, selection.toString().trim());
}

function createButton(top, left, query) {
  removeButton();

  perplexityBtn = document.createElement('div');
  perplexityBtn.id = "translate-ai-btn";
  perplexityBtn.textContent = `Translate to ${targetLanguage}`;

  Object.assign(perplexityBtn.style, {
    position: 'absolute',
    top: `${top}px`,
    left: `${left}px`,
    zIndex: '2147483647',
    backgroundColor: '#1E293B',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '6px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    lineHeight: '1',
    pointerEvents: 'auto',
    userSelect: 'none',
    transition: 'all 0.2s ease',
  });

  perplexityBtn.onmouseover = () => {
    perplexityBtn.style.transform = 'scale(1.05)';
    perplexityBtn.style.backgroundColor = '#334155';
  };
  perplexityBtn.onmouseout = () => {
    perplexityBtn.style.transform = 'scale(1)';
    perplexityBtn.style.backgroundColor = '#1E293B';
  };

  perplexityBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();

    chrome.storage.sync.get(
      {
        searchUrl: 'https://www.google.com/search?udm=50&aep=11&q='
      },
      (items) => {
        const fullPrompt = `Translate this into ${targetLanguage} using native character script for the Most Accurate, Common, Professional, Technical, App use, and a short option for layman context etc: ${query}`;
        const encodedQuery = encodeURIComponent(fullPrompt);
        const url = `${items.searchUrl}${encodedQuery}`;
        openSplitView(url, targetLanguage);
      }
    );
    removeButton();
  });

  document.body.appendChild(perplexityBtn);
}

function removeButton() {
  if (perplexityBtn) {
    perplexityBtn.remove();
    perplexityBtn = null;
  }
}

function openSplitView(url, language) {
  let sidebar = document.getElementById("ai-translator-split-view");
  if (sidebar) {
    sidebar.remove();
  }

  sidebar = document.createElement("div");
  sidebar.id = "ai-translator-split-view";
  Object.assign(sidebar.style, {
    position: "fixed",
    top: "0",
    right: "0",
    width: "500px",
    height: "100vh",
    backgroundColor: "#ffffff",
    zIndex: "2147483647", // Max z-index
    boxShadow: "-4px 0 15px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
    transition: "transform 0.3s ease-in-out",
    transform: "translateX(100%)",
    boxSizing: "border-box",
    margin: "0",
    padding: "0"
  });

  const header = document.createElement("div");
  Object.assign(header.style, {
    padding: "12px 16px",
    backgroundColor: "#1E293B",
    color: "white",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: "bold",
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    fontSize: "14px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    zIndex: "10",
    boxSizing: "border-box",
    margin: "0",
    lineHeight: "1.5"
  });

  const title = document.createElement("span");
  title.textContent = `${language} Translation AI`;

  const closeBtn = document.createElement("span");
  closeBtn.textContent = "×";
  Object.assign(closeBtn.style, {
    cursor: "pointer",
    fontSize: "24px",
    lineHeight: "1",
    padding: "0 4px"
  });
  closeBtn.onclick = () => {
    sidebar.style.transform = "translateX(100%)";
    setTimeout(() => sidebar.remove(), 300);
  };

  header.appendChild(title);
  header.appendChild(closeBtn);

  const loader = document.createElement("div");
  Object.assign(loader.style, {
    padding: "20px",
    textAlign: "center",
    fontFamily: "sans-serif",
    color: "#666",
    flex: "1"
  });
  loader.textContent = "Loading AI Search...";

  const iframe = document.createElement("iframe");
  iframe.src = url;
  Object.assign(iframe.style, {
    flex: "1",
    width: "100%",
    border: "none",
    margin: "0",
    padding: "0",
    backgroundColor: "#ffffff",
    display: "none" // hide until load
  });

  iframe.onload = () => {
    loader.style.display = "none";
    iframe.style.display = "block";
  };

  sidebar.appendChild(header);
  sidebar.appendChild(loader);
  sidebar.appendChild(iframe);
  document.body.appendChild(sidebar);

  // Trigger animation
  requestAnimationFrame(() => {
    sidebar.style.transform = "translateX(0)";
  });
}