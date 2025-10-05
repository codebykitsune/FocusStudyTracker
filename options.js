// options.js
(async function () {
    const input = document.getElementById('siteInput');
    const addBtn = document.getElementById('addBtn');
    const list = document.getElementById('sites');
    
    
    function render(sites) {
    list.innerHTML = '';
    sites.forEach((s, i) => {
    const li = document.createElement('li');
    li.textContent = s + ' ';
    const btn = document.createElement('button');
    btn.textContent = 'Remove';
    btn.addEventListener('click', async () => {
    sites.splice(i,1);
    await chrome.storage.local.set({ studySites: sites });
    render(sites);
    });
    li.appendChild(btn);
    list.appendChild(li);
    });
    }
    
    
    const res = await chrome.storage.local.get({ studySites: [] });
    const sites = res.studySites || [];
    render(sites);
    
    
    addBtn.addEventListener('click', async () => {
    const val = input.value.trim();
    if (!val) return;
    sites.push(val);
    await chrome.storage.local.set({ studySites: sites });
    input.value = '';
    render(sites);
    });
    })();