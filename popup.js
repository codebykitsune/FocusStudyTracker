// popup.js
(async function () {
    const res = await chrome.storage.local.get();
    const keys = Object.keys(res).filter(k => k.startsWith('study_time_'));
    const container = document.getElementById('list');
    if (keys.length === 0) {
    container.innerText = 'No study time recorded yet.';
    return;
    }
    keys.forEach(k => {
    const host = k.replace('study_time_', '');
    const ms = res[k] || 0;
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    
    
    const div = document.createElement('div');
    div.className = 'row';
    div.innerHTML = `<div>${host}</div><div>${h}h ${m}m ${s}s</div>`;
    container.appendChild(div);
    });
    })();