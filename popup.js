document.getElementById('open-options').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
});

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentUrl = new URL(tabs[0].url);
    const hostname = currentUrl.hostname;

    chrome.storage.sync.get(['blockedDomains'], (result) => {
        const blockedDomains = result.blockedDomains || [];
        const statusDiv = document.getElementById('status');

        // Simple check: is the hostname exactly in the list or does it end with it
        const isBlocked = blockedDomains.some(domain => hostname.includes(domain));

        if (isBlocked) {
            statusDiv.textContent = "Ads Active";
            statusDiv.className = "status active";
        } else {
            statusDiv.textContent = "No Ads Here";
            statusDiv.className = "status inactive";
        }
    });
});
