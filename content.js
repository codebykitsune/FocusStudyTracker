// content.js
// content.js
(function () {
    // 設定可能なしきい値（ミリ秒）
    const CHECK_INTERVAL = 1000; // 1秒ごとにチェック
    const SAVE_INTERVAL = 5000; // 保存は5秒ごと
    
    
    let isTracking = false;
    let gazeOnScreen = false;
    let lastStart = null;
    let unsavedAccum = 0; // ミリ秒
    const host = location.hostname;


    async function initIfStudySite() {
        const res = await chrome.storage.local.get({ studySites: [] });
        const sites = res.studySites || [];
        // 単純に host が文字列に含まれるかで判定（必要なら正規表現に拡張）
        const matched = sites.some(s => host.includes(s));
        if (!matched) return; // 学習サイトでない場合は何もしない


        await loadWebGazer();
        startTracking();
    }

    function loadWebGazer() {
        return new Promise((resolve, reject) => {
        // libs/webgazer.min.js を拡張に含めておき、URLを取得
        const script = document.createElement('script');
        script.src = chrome.runtime.getURL('libs/webgazer.min.js');
        script.onload = async () => {
        // webgazer の初期化
        try {
        await webgazer.setRegression('ridge').begin();
        // カメラ映像の表示を消す（オプション）
        const el = document.getElementById('webgazerVideoContainer');
        if (el) el.style.display = 'none';
        resolve();
        } catch (e) {
        console.error('webgazer init failed', e);
        reject(e);
        }
        };
        script.onerror = (e) => reject(e);
        document.head.appendChild(script);
        });
    }

    
    function startTracking() {
    if (isTracking) return;
    isTracking = true;
    
    
    // 定期チェック
    setInterval(async () => {
    try {
    const pred = webgazer.getCurrentPrediction();
    const onScreen = Boolean(pred && pred.x >= 0 && pred.y >= 0 && pred.x <= window.innerWidth && pred.y <= window.innerHeight);
    
    
    if (onScreen && !gazeOnScreen) {
    // 視線が戻ってきた
    gazeOnScreen = true;
    lastStart = Date.now();
    } else if (!onScreen && gazeOnScreen) {
    // 視線が外れた
    gazeOnScreen = false;
    if (lastStart) {
    unsavedAccum += Date.now() - lastStart;
    lastStart = null;
    }
    }
    // また、タブが非アクティブになった場合は停止（visibility API）
    if (document.hidden && gazeOnScreen) {
    gazeOnScreen = false;
    if (lastStart) {
    unsavedAccum += Date.now() - lastStart;
    lastStart = null;
    }
    }
    } catch (e) {
    console.error(e);
    }
    }, CHECK_INTERVAL);
    
    
    // 定期保存
    setInterval(async () => {
    if (unsavedAccum > 0) {
    const key = `study_time_${host}`;
    const data = await chrome.storage.local.get({ [key]: 0 });
    const prev = data[key] || 0;
    const next = prev + unsavedAccum;
    const saveObj = {};
    saveObj[key] = next;
    await chrome.storage.local.set(saveObj);
    unsavedAccum = 0;
    }
    }, SAVE_INTERVAL);
    }
    
    
    // visibilitychange を監視してタブが切り替わったら記録
    document.addEventListener('visibilitychange', () => {
    if (document.hidden && gazeOnScreen) {
    gazeOnScreen = false;
    if (lastStart) {
    unsavedAccum += Date.now() - lastStart;
    lastStart = null;
    }
    }
    });
    
    
    // 初期化
    initIfStudySite();
    })();