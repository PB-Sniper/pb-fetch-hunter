// ============================================================================
// Project: PB-Fetch-Hunter
// Version: 1.0
// Authors: Industrial Revolution + 議長
// Description: Automatically captures headers and generates fetch code for P-Bandai
// ============================================================================

(function() {
    'use strict';

    // 1. 防止重複開啟
    const UI_ID = 'pb-hunter-v1-panel';
    if (document.getElementById(UI_ID)) return;

    // ========================================================================
    // UI Construction (Matching V7.3.2 Style)
    // ========================================================================
    const panel = document.createElement('div');
    panel.id = UI_ID;
    
    // CSS Styles
    const styles = `
        #${UI_ID} {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 999999;
            width: 360px;
            background-color: rgba(0, 0, 0, 0.9);
            border: 2px solid #00ff00;
            border-radius: 8px;
            padding: 15px;
            font-family: 'Consolas', 'Monaco', monospace;
            color: #00ff00;
            box-shadow: 0 0 20px rgba(0, 255, 0, 0.2);
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        #${UI_ID} * { box-sizing: border-box; }
        #${UI_ID} .pb-header {
            display: flex; justify-content: space-between; align-items: center;
            border-bottom: 1px solid #333; padding-bottom: 8px;
            font-size: 14px; font-weight: bold; text-shadow: 0 0 5px #00ff00;
        }
        #${UI_ID} .pb-close { cursor: pointer; color: #555; transition: 0.2s; }
        #${UI_ID} .pb-close:hover { color: #fff; }
        
        #${UI_ID} .pb-status {
            text-align: center; font-size: 12px; color: #f1c40f;
            background: #222; padding: 5px; border-radius: 4px;
        }
        
        #${UI_ID} textarea {
            width: 100%; height: 120px;
            background: #111; color: #00ff00;
            border: 1px solid #333; border-radius: 4px;
            padding: 5px; font-size: 10px; resize: vertical;
            font-family: monospace;
        }
        
        #${UI_ID} button {
            width: 100%; padding: 10px;
            background: #004400; color: #fff;
            border: 1px solid #00ff00; border-radius: 4px;
            font-weight: bold; cursor: pointer;
            transition: all 0.2s; text-transform: uppercase;
        }
        #${UI_ID} button:hover { background: #006600; box-shadow: 0 0 10px rgba(0,255,0,0.4); }
        #${UI_ID} button:active { transform: translateY(1px); }
        
        #${UI_ID} .pb-footer {
            display: flex; justify-content: space-between; align-items: flex-end;
            font-size: 10px; color: #555; margin-top: 5px; border-top: 1px solid #222; padding-top: 5px;
        }
        #${UI_ID} .pb-authors { font-style: italic; }
        #${UI_ID} .pb-version { color: #00ff00; font-weight: bold; }
    `;

    // Inject Styles
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);

    // HTML Content
    panel.innerHTML = `
        <div class="pb-header">
            <span>🛰️ PB-Fetch-Hunter</span>
            <span class="pb-close" id="pb-btn-close">✖</span>
        </div>

        <div class="pb-status" id="pb-status-text">
            ⚠️ WAITING FOR ACTION...<br>
            (請按一次訂購按鈕)
        </div>

        <textarea id="pb-output" readonly placeholder="// Fetch Code will appear here..."></textarea>

        <button id="pb-btn-copy">📋 Copy Code</button>

        <div class="pb-footer">
            <span class="pb-authors">By: Industrial Revolution + 議長</span>
            <span class="pb-version">v1.0</span>
        </div>
    `;

    document.body.appendChild(panel);

    // Events
    document.getElementById('pb-btn-close').onclick = () => panel.remove();
    const copyBtn = document.getElementById('pb-btn-copy');
    const outputBox = document.getElementById('pb-output');
    const statusBox = document.getElementById('pb-status-text');

    copyBtn.onclick = () => {
        if (!outputBox.value) return;
        outputBox.select();
        document.execCommand('copy');
        
        const originalText = copyBtn.innerText;
        copyBtn.innerText = "✅ COPIED!";
        copyBtn.style.background = "#fff";
        copyBtn.style.color = "#000";
        
        setTimeout(() => {
            copyBtn.innerText = originalText;
            copyBtn.style.background = "#004400";
            copyBtn.style.color = "#fff";
        }, 1500);
    };

    // ========================================================================
    // Interceptor Logic (The Hunter)
    // ========================================================================
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSetHeader = XMLHttpRequest.prototype.setRequestHeader;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url) {
        this._method = method;
        this._url = url;
        this._headers = {};
        return originalOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.setRequestHeader = function(key, value) {
        this._headers[key] = value;
        return originalSetHeader.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function(body) {
        // Filter: Only Capture P-Bandai AddToCart POST requests
        if (this._method === 'POST' && this._url.includes('/api/cart/addToCart')) {
            
            console.log('%c [PB-Hunter] Captured!', 'color: #0f0; font-weight: bold');

            // Format as readable fetch code
            const fetchCode = `fetch('${this._url}', {
  "headers": ${JSON.stringify(this._headers, null, 4)},
  "body": ${body},
  "method": "POST",
  "mode": "cors",
  "credentials": "include"
});`;

            // Update UI
            outputBox.value = fetchCode;
            statusBox.innerHTML = "✅ CAPTURED SUCCESSFULLY!<br>(Code Generated)";
            statusBox.style.color = "#00ff00";
            statusBox.style.border = "1px solid #00ff00";
            
            // Auto-focus copy button
            copyBtn.focus();
        }
        return originalSend.apply(this, arguments);
    };

    console.log('%c 🛰️ PB-Fetch-Hunter v1.0 Loaded', 'color: #0f0; font-size: 14px');

})();
