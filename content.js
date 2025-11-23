// Check if we should run
const hostname = window.location.hostname;

chrome.storage.sync.get(['blockedDomains', 'intrusivenessLevel', 'adType', 'adImageUrl', 'adDestUrl', 'adHtml'], (result) => {
    const blockedDomains = result.blockedDomains || [];
    const level = parseInt(result.intrusivenessLevel || 1);

    // Ad Configuration
    const adConfig = {
        type: result.adType || 'mock',
        imageUrl: result.adImageUrl || '',
        destUrl: result.adDestUrl || '',
        html: result.adHtml || ''
    };

    const isBlocked = blockedDomains.some(domain => hostname.includes(domain));

    if (isBlocked) {
        console.log(`AdMore: injecting ads at level ${level} (Type: ${adConfig.type})`);
        startAdInjection(level, adConfig);
    }
});

let activePopup = null;

function startAdInjection(level, adConfig) {
    // Level 0: Low - Static banner
    // Level 1: Medium - Occasional popups, 0s delay
    // Level 2: High - Frequent popups, 2s delay
    // Level 3: Strict Block - Overlays, 5s delay

    injectStyles();

    if (level >= 0) {
        createBottomBanner(adConfig);
    }

    if (level >= 1) {
        // Frequency still increases with level, but we only allow one at a time
        const interval = level === 1 ? 15000 : (level === 2 ? 8000 : 3000);
        setInterval(() => {
            if (!activePopup) {
                createPopup(level, adConfig);
            }
        }, interval);
    }

    if (level >= 3) {
        createOverlay();
    }
}

function injectStyles() {
    // Styles are loaded via manifest
}

function renderAdContent(container, adConfig) {
    if (adConfig.type === 'image' && adConfig.imageUrl) {
        const link = document.createElement('a');
        link.href = adConfig.destUrl || '#';
        link.target = '_blank';
        link.style.display = 'block';
        link.style.width = '100%';
        link.style.height = '100%';

        const img = document.createElement('img');
        img.src = adConfig.imageUrl;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'contain';

        link.appendChild(img);
        container.appendChild(link);
        return true;
    } else if (adConfig.type === 'html' && adConfig.html) {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = adConfig.html;

        // Scripts are not executed for security reasons in MV3
        // If you need dynamic ads, use an iframe approach (not implemented here for simplicity)
        container.appendChild(wrapper);
        return true;

        container.appendChild(wrapper);
        return true;
    }
    return false; // Fallback to mock
}

function createBottomBanner(adConfig) {
    const banner = document.createElement('div');
    banner.className = 'admore-banner';

    // Try to render custom ad, otherwise fallback to mock
    const rendered = renderAdContent(banner, adConfig);

    if (!rendered) {
        // MOCK CONTENT
        const bannerContent = [
            { text: "🔥 HOT DEALS! CLICK HERE! 🔥", color: "#ffeb3b", textColor: "black" },
            { text: "⚠️ YOUR COMPUTER MIGHT BE AT RISK! ⚠️", color: "#d32f2f", textColor: "white" },
            { text: "💰 YOU ARE THE 1,000,000th VISITOR! 💰", color: "#388e3c", textColor: "white" },
            { text: "❤️ MEET SINGLES IN YOUR AREA! ❤️", color: "#e91e63", textColor: "white" },
            { text: "🛑 STOP SCROLLING AND CLICK ME! 🛑", color: "#0288d1", textColor: "white" }
        ];

        const randomBanner = bannerContent[Math.floor(Math.random() * bannerContent.length)];

        banner.style.backgroundColor = randomBanner.color;
        banner.style.color = randomBanner.textColor;
        banner.innerHTML = `
            <div class="admore-content">
                <span>${randomBanner.text}</span>
                <button style="color: ${randomBanner.textColor}; border-color: ${randomBanner.textColor}">Close</button>
            </div>
        `;
        banner.querySelector('button').onclick = () => banner.remove();
    } else {
        // Add a close button for custom ads too, just in case
        const closeBtn = document.createElement('button');
        closeBtn.innerText = 'X';
        closeBtn.style.position = 'absolute';
        closeBtn.style.top = '0';
        closeBtn.style.right = '0';
        closeBtn.style.background = 'red';
        closeBtn.style.color = 'white';
        closeBtn.style.border = 'none';
        closeBtn.style.cursor = 'pointer';
        closeBtn.onclick = () => banner.remove();
        banner.appendChild(closeBtn);
    }

    document.body.appendChild(banner);
}

function createPopup(level, adConfig) {
    const popup = document.createElement('div');
    popup.className = 'admore-popup';
    activePopup = popup;

    const x = Math.random() * (window.innerWidth - 300);
    const y = Math.random() * (window.innerHeight - 200);

    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;

    // Determine delay based on level
    let delay = 0;
    if (level === 2) delay = 2;
    if (level === 3) delay = 5;

    const contentContainer = document.createElement('div');
    contentContainer.className = 'admore-body';

    // Try to render custom ad
    const rendered = renderAdContent(contentContainer, adConfig);

    if (!rendered) {
        // MOCK CONTENT
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        if (level >= 2) popup.style.borderColor = randomColor;

        popup.innerHTML = `
            <div class="admore-header">
                <span>WINNER!</span>
                <button class="admore-close" disabled>${delay > 0 ? delay : 'X'}</button>
            </div>
            <div class="admore-body">
                <h3>YOU WON A PRIZE!</h3>
                <p>Claim your free iPhone 99 now!</p>
                <button class="admore-cta">CLAIM NOW</button>
            </div>
        `;
    } else {
        // Custom Ad Structure
        popup.innerHTML = `
             <div class="admore-header">
                <span>ADVERTISEMENT</span>
                <button class="admore-close" disabled>${delay > 0 ? delay : 'X'}</button>
            </div>
        `;
        popup.appendChild(contentContainer);
    }

    document.body.appendChild(popup);

    const closeBtn = popup.querySelector('.admore-close');

    if (delay > 0) {
        closeBtn.style.cursor = 'not-allowed';
        closeBtn.style.opacity = '0.5';

        let remaining = delay;
        const timer = setInterval(() => {
            remaining--;
            if (remaining <= 0) {
                clearInterval(timer);
                closeBtn.textContent = 'X';
                closeBtn.disabled = false;
                closeBtn.style.cursor = 'pointer';
                closeBtn.style.opacity = '1';
            } else {
                closeBtn.textContent = remaining;
            }
        }, 1000);
    } else {
        closeBtn.disabled = false;
    }

    closeBtn.onclick = (e) => {
        e.stopPropagation();
        popup.remove();
        activePopup = null;
    };
}

function createOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'admore-overlay';
    overlay.innerHTML = `<h1>TOO MUCH INTERNET!</h1>`;
    document.body.appendChild(overlay);
}
