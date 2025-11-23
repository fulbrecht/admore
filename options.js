document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('add-domain').addEventListener('click', addDomain);
document.getElementById('intrusiveness').addEventListener('input', updateLevelDescription);
document.getElementById('intrusiveness').addEventListener('change', saveOptions);
document.getElementById('ad-type').addEventListener('change', (e) => {
    updateAdConfigUI(e.target.value);
    saveOptions();
});
document.getElementById('add-ad-btn').addEventListener('click', addNewAd);

const levelDescriptions = [
    "Low: Static banner at the bottom.",
    "Medium: Occasional popups and banners.",
    "High: Frequent popups, flashing colors.",
    "Unusable: Overlays covering content, difficult to close."
];

let adList = [];

function updateAdConfigUI(type) {
    document.getElementById('config-custom').style.display = type === 'custom' ? 'block' : 'none';
}

function saveOptions() {
    const level = document.getElementById('intrusiveness').value;
    const domains = Array.from(document.querySelectorAll('#domain-list li span')).map(span => span.textContent);
    const adType = document.getElementById('ad-type').value;

    chrome.storage.sync.set({
        intrusivenessLevel: level,
        blockedDomains: domains,
        adType: adType,
        adList: adList
    }, () => {
        const status = document.getElementById('status-message');
        status.textContent = 'Options saved.';
        setTimeout(() => {
            status.textContent = '';
        }, 1500);
    });
}

function restoreOptions() {
    chrome.storage.sync.get({
        intrusivenessLevel: 1,
        blockedDomains: [],
        adType: 'mock',
        adList: []
    }, (items) => {
        document.getElementById('intrusiveness').value = items.intrusivenessLevel;
        updateLevelDescription();

        items.blockedDomains.forEach(domain => createDomainElement(domain));

        // Restore Ad Config
        document.getElementById('ad-type').value = items.adType;
        adList = items.adList || [];
        renderAdList();
        updateAdConfigUI(items.adType);
    });
}

function addNewAd() {
    const imgInput = document.getElementById('new-ad-image');
    const destInput = document.getElementById('new-ad-dest');

    const imageUrl = imgInput.value.trim();
    const destUrl = destInput.value.trim();

    if (imageUrl && destUrl) {
        adList.push({
            id: Date.now(),
            imageUrl: imageUrl,
            destUrl: destUrl,
            active: true
        });

        imgInput.value = '';
        destInput.value = '';

        renderAdList();
        saveOptions();
    }
}

function renderAdList() {
    const list = document.getElementById('ad-list');
    const msg = document.getElementById('no-ads-msg');
    list.innerHTML = '';

    if (adList.length === 0) {
        msg.style.display = 'block';
        return;
    }
    msg.style.display = 'none';

    adList.forEach((ad, index) => {
        const li = document.createElement('li');
        li.className = 'ad-item';
        li.innerHTML = `
            <div class="ad-preview">
                <img src="${ad.imageUrl}" alt="Ad Preview" onerror="this.src='icons/icon48.png'">
                <div class="ad-info">
                    <span class="ad-url" title="${ad.destUrl}">${ad.destUrl}</span>
                </div>
            </div>
            <button class="delete-btn" data-index="${index}">Delete</button>
        `;

        li.querySelector('.delete-btn').addEventListener('click', (e) => {
            const idx = parseInt(e.target.getAttribute('data-index'));
            adList.splice(idx, 1);
            renderAdList();
            saveOptions();
        });

        list.appendChild(li);
    });
}

function addDomain() {
    const input = document.getElementById('new-domain');
    const domain = input.value.trim();

    if (domain) {
        createDomainElement(domain);
        saveOptions();
        input.value = '';
    }
}

function createDomainElement(domain) {
    const list = document.getElementById('domain-list');
    const li = document.createElement('li');

    const span = document.createElement('span');
    span.textContent = domain;

    const removeBtn = document.createElement('button');
    removeBtn.textContent = '×';
    removeBtn.className = 'remove-btn';
    removeBtn.addEventListener('click', () => {
        li.remove();
        saveOptions();
    });

    li.appendChild(span);
    li.appendChild(removeBtn);
    list.appendChild(li);
}

function updateLevelDescription() {
    const level = document.getElementById('intrusiveness').value;
    document.getElementById('level-description').textContent = levelDescriptions[level];
}
