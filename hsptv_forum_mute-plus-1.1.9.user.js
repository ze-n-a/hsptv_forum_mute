// ==UserScript==
// @name         hsptv_forum_mute-plus
// @namespace    https://github.com/ze-n-a
// @version      1.1.9
// @description  HSPTV!掲示板のミュート機能です
// @author       ze-n-a
// @match        https://hsp.tv/play/pforum.php*
// @match        https://www.hsp.tv/play/pforum.php*
// @icon         https://hsp.tv/favicon.ico
// @grant        GM_getValue
// @grant        GM_setValue
// @license      MIT
// ==/UserScript==

(function () {
    'use strict';
    const defaultMuteList = `^ユーザ名1$
ユーザ名2
\\bワード1\\b
ワード2
num=000001,000002,000003-000013
num=000014`;
    let muteUserList = GM_getValue('muteUserList', defaultMuteList)
        .split(/\r?\n/)
        .map(pattern => pattern.trim())
        .filter(pattern => pattern.length > 0)
        .flatMap(pattern => {
            if (pattern.startsWith('num=')) {
                return pattern
                    .replace('num=', '')
                    .split(',')
                    .map(num => ({ type: 'num', artno: num.trim() }));
            } else {
                return { type: 'user', regex: new RegExp(`${pattern}`) };
            }
        });
    let isMutePlusOn = GM_getValue('isMutePlusOn', true);
    let isMuteKwdsOn = GM_getValue('isMuteKwdsOn', true);
    let isArtRefrmOn = GM_getValue('isArtRefrmOn', true);
    let isArtNumOff = false;
    const currentURL = window.location.href;
    const isModeAll = currentURL.includes('mode=all');
    const isModePastWch = currentURL.includes('mode=pastwch');
    const isModePast = currentURL.includes('mode=past') && !isModePastWch;
    const isModeSpecified = currentURL.includes('mode=');
    const isTypeNormal = currentURL.includes('type=normal');
    const isGeneralMode = !isModeSpecified || isModeAll || isModePastWch;
    const isTitleList = !isModeSpecified || isTypeNormal || isModePast;

    function saveMuteList(newList, mutePlusOn, muteKwdsOn, artRefrmOn) {
        const trimmedList = newList.split(/\r?\n/)
        .map(pattern => pattern.trim())
        .filter(pattern => pattern.length > 0);
        GM_setValue('muteUserList', trimmedList.join('\n'));
        GM_setValue('isMutePlusOn', mutePlusOn);
        GM_setValue('isMuteKwdsOn', muteKwdsOn);
        GM_setValue('isArtRefrmOn', artRefrmOn);
        location.reload();
    }

    function createMuteListUI() {
        const container = document.createElement('div');
        container.id = 'muteListContainer';
        const style = document.createElement('style');
        style.textContent = `
    #muteListContainer {
        position: fixed;
        top: 10px;
        right: 10px;
        width: 250px;
        height: 350px;
        background-color: white;
        border: 1px solid gray;
        padding: 10px;
        z-index: 10000;
        display: none;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        border-radius: 10px;
    }
    #muteListContainer h3 {
        margin: 0;
        font-size: 14px;
        font-weight: bold;
        text-align: center;
    }
    #muteListContainer textarea {
        width: 100%;
        height: 200px;
        border: 1px solid gray;
        border-radius: 5px;
        resize: none;
    }
`;
        document.head.appendChild(style);
        const title = document.createElement('h3');
        title.textContent = 'Mute Users/Words/ArticleNo';
        const textarea = document.createElement('textarea');
        textarea.value = GM_getValue('muteUserList', defaultMuteList);
        container.appendChild(title);
        container.appendChild(textarea);
        const options = [
            { text: 'ミュート拡張機能を使用する', checked: isMutePlusOn },
            { text: 'キーワードミュートを使う', checked: isMuteKwdsOn },
            { text: '掲示板機能を使いやすくする', checked: isArtRefrmOn }
        ];
        const checkboxes = [];
        options.forEach(option => {
            const { label, checkbox } = createCheckbox(option.text, option.checked);
            container.appendChild(label);
            checkboxes.push(checkbox);
        });
        const saveButton = document.createElement('button');
        saveButton.textContent = '保存';
        saveButton.style.margin = '5px';
        saveButton.onclick = () => saveMuteList(
            textarea.value,
            ...checkboxes.map(cb => cb.checked)
        );
        const closeButton = document.createElement('button');
        closeButton.textContent = '閉じる';
        closeButton.style.margin = '5px';
        closeButton.onclick = () => {
            container.style.display = 'none';
        };
        container.appendChild(saveButton);
        container.appendChild(closeButton);
        document.body.appendChild(container);
    }

    function createToggleButton() {
        const button = document.createElement('button');
        button.id = 'muteToggleButton';
        button.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 16px;
        width: 48px;
        height: 48px;
        background-color: #60aaa0;
        color: white;
        border: none;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        font-weight: bold;
        cursor: pointer;
        z-index: 10000;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    `;
        button.textContent = 'M';
        button.onclick = () => {
            const container = document.getElementById('muteListContainer');
            if (!container) {
                console.warn('muteListContainer が見つかりません');
                return;
            }
            const isHidden = getComputedStyle(container).display === 'none';
            container.style.display = isHidden ? 'block' : 'none';
        };

        document.body.appendChild(button);
    }

    function createCheckbox(labelText, isChecked) {
        const label = document.createElement('label');
        label.style.display = 'block';
        label.style.marginTop = '5px';
        label.style.fontSize = '14px';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = isChecked;
        checkbox.style.marginRight = '5px';

        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(labelText));

        return { label, checkbox };
    }

    function checkMuted(item, value) {
        if (item.type === 'num') {
            if (item.artno.includes('-')) {
                let [start, end] = item.artno.split('-').map(num => parseInt(num, 10));
                const artNumInt = parseInt(value, 10);
                if (start > end) [start, end] = [end, start];
                return artNumInt >= start && artNumInt <= end;
            } else {
                return item.artno === value;
            }
        } else if (item.type === 'user') {
            return item.regex.test(value);
        }
        return false;
    }

    function replaceMutedTitle() {
        const match = currentURL.match(/[?&]num=([^&]+)/);
        if (match) {
            const artNums = match[1].split(/[#,&]/).map(num => num.trim()).filter(Boolean);
            isArtNumOff = artNums.some(artNum =>
                                       muteUserList.some(item => checkMuted(item, artNum))
                                      );
            if (isArtNumOff) {
                document.title = '[ミュートNoの記事] - HSPTV!掲示板';
            }
        }
    }

    function replaceMutedUserNames() {
        const tables = document.querySelectorAll('table[width="800"]');
        if (tables.length < 3) return;
        const targetTable = tables[2];

        const userElements = targetTable.querySelectorAll('.date + .text');
        userElements.forEach(element => {
            const userName = element.textContent.trim();
            if (muteUserList.some(item => checkMuted(item, userName))) {
                element.textContent = '[ミュート]';
            }
        });
        const titleElements = targetTable.querySelectorAll('a[onmouseover]');
        titleElements.forEach(element => {
            const imgElement = element.querySelector('img[id^="bbs_arrow"]');
            if (!imgElement) return;
            const titleTextNode = imgElement.nextSibling;
            if (!titleTextNode || !titleTextNode.textContent) return;
            const href = element.getAttribute('href');
            const match = href.match(/[?&]num=([^&]+)/);
            if (!match) return;
            const artNums = match[1].split(/[#,&]/).map(num => num.trim()).filter(Boolean);
            const isMuted = artNums.some(artNum => muteUserList.some(item => checkMuted(item, artNum)));
            if (isMuted) {
                titleTextNode.textContent = '[ミュートNoの記事]';
            }
        });
    }

    function replaceMutedUserNames2() {
        const mainTable = document.querySelectorAll('table[width="800"]')[2];
        if (!mainTable) return;
        const articles = mainTable.querySelectorAll('table[width="756"]');
        articles.forEach(article => {
            const userInfo = article.querySelector('#info table[width="130"] td p');
            if (!userInfo) return;
            const username = userInfo.textContent.trim();
            const isMutedUser = muteUserList.some(item => checkMuted(item, username));
            if (isMutedUser || isArtNumOff) {
                if (isMutedUser) {
                    const infoDiv = article.querySelector('#info');
                    if (infoDiv) {
                        infoDiv.innerHTML = '';
                    }
                }
                const articleContent = article.querySelector('div.main');
                if (articleContent) {
                    articleContent.textContent = isMutedUser ? 'ミュートユーザの記事です' : 'ミュートNoの記事です';
                }
            } else {
                if (isMuteKwdsOn) {
                    const articleContent = article.querySelector('div.main');
                    if (articleContent) {
                        muteUserList.forEach(item => {
                            if (item.type === 'user') {
                                const regex = new RegExp(item.regex.source, 'g');
                                articleContent.innerHTML = articleContent.innerHTML.replace(regex, '[ミュート]');
                            }
                        });
                    }
                }
            }
        });
        if (isArtRefrmOn) {
            document.body.querySelectorAll("*").forEach(el => {
                if (el.tagName === "A" && el.hasAttribute("href")) {
                    processThumbnail(el);
                } else if (el.tagName === "PRE") {
                    processCodeBlock(el);
                }
            });
            document.querySelectorAll('img[src="../images/bbs/icon_hp_g_link.gif"], img[src="../images/bbs/icon_hp_link.gif"]').forEach(function(icon) {
                icon.style.height = '26px';
                icon.style.width = '34px';
            });
            document.querySelectorAll('p.numberres').forEach(function(element) {
                const match = element.textContent.match(/NO\.(\d+)/);
                if (match) {
                    const articleNumber = match[1];
                    const parentTd = element.closest('td');
                    const imageLink = parentTd.querySelector('a[href*="play/pforum.php"] > img');
                    if (imageLink && imageLink.parentElement) {
                        const parentLink = imageLink.parentElement;
                        let finalHref = parentLink.href;
                        if (imageLink.src.includes("mark_main_g.gif")) {
                            finalHref += `#${articleNumber}`;
                        }
                        const numberLink = document.createElement('a');
                        numberLink.href = finalHref;
                        numberLink.textContent = `NO.${articleNumber}`;
                        const numberSpan = element.querySelector('span').nextSibling;
                        if (numberSpan) {
                            numberSpan.replaceWith(numberLink);
                        }
                    }
                    if (isGeneralMode) {
                        const replyLink = document.createElement('a');
                        replyLink.href = '#res';
                        replyLink.textContent = '[レス]';
                        replyLink.style.marginLeft = '10px';
                        element.appendChild(replyLink);
                    }
                }
            });
        }
    }

    function processThumbnail(link) {
        const url = link.href;
        if (!url.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) return;
        const fileName = url.split('/').pop();
        const label = document.createElement("span");
        Object.assign(label.style, {
            display: "block",
            fontSize: "12px",
            cursor: "pointer"
        });
        label.textContent = `画像ファイル [${fileName}] - [縮小表示]`;
        let img = null;
        link.addEventListener("click", event => {
            event.preventDefault();
            if (!img) {
                img = document.createElement("img");
                Object.assign(img.style, {
                    maxWidth: "240px",
                    maxHeight: "240px",
                    border: "1px solid #ccc",
                    marginTop: "5px",
                    cursor: "pointer"
                });
                img.src = url;
                img.onclick = () => window.open(url, "_blank");
                link.appendChild(img);
            } else {
                img.style.display = img.style.display === "none" ? "block" : "none";
            }
        });
        link.innerHTML = "";
        link.appendChild(label);
    }

    function processCodeBlock(pre) {
        if (!pre.textContent.trim()) return;
        let text = pre.innerHTML.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        if (text.startsWith("&lt;br&gt;")) {
            text = text.substring(11);
        }
        pre.innerHTML = text;
        Object.assign(pre.style, {
            fontSize: "12px",
            fontFamily: "monospace",
            background: "#fffbf0",
            border: "1px solid #ccc",
            padding: "10px",
            borderRadius: "5px",
            overflowX: "auto",
            overflowY: "auto",
            maxHeight: "480px",
            whiteSpace: "pre",
            wordWrap: "normal",
            lineHeight: "1.4",
            position: "relative",
            tabSize: "4",
            boxSizing: "border-box",
            margin: "10px",
            width: "100%",
            maxWidth: "570px"
        });
        const wrapper = document.createElement("div");
        Object.assign(wrapper.style, { position: "relative", display: "block" });
        pre.parentNode.replaceChild(wrapper, pre);
        wrapper.appendChild(pre);
        wrapper.appendChild(createCopyButton(pre));
    }

    function createCopyButton(pre) {
        const button = document.createElement("button");
        Object.assign(button.style, {
            position: "absolute",
            right: "30px",
            top: "2px",
            opacity: "0.8",
            background: "#808080",
            color: "white",
            border: "none",
            padding: "5px",
            fontSize: "12px",
            cursor: "pointer",
            borderRadius: "3px"
        });
        button.textContent = "コピー";
        button.addEventListener("click", () => {
            navigator.clipboard.writeText(pre.textContent).then(() => {
                button.textContent = "✔ コピー済み";
                setTimeout(() => button.textContent = "コピー", 2000);
            });
        });
        return button;
    }

    function replaceMutedUserNames3() {
        const titleElements = document.querySelectorAll('.FsTree');
        titleElements.forEach(element => {
            const anchorElement = element.nextElementSibling;
            if (!anchorElement || !anchorElement.matches('a[href]')) return;
            const href = anchorElement.href;
            const match = href.match(/[?&]num=(\d+)/);
            const artNum = match?.[1];
            if (artNum) {
                const isMuted = muteUserList.some(item => checkMuted(item, artNum));
                if (isMuted) {
                    anchorElement.textContent = '[ミュートNoの記事]';
                }
            }
        });
        const userElements = document.querySelectorAll('.FsName');
        userElements.forEach(element => {
            const match = element.textContent.match(/投稿者：(.+?)さん\s/);
            if (match) {
                muteUserList.forEach(item => {
                    if (item.type === 'user') {
                        const regex = new RegExp(item.regex.source, 'g');
                        element.textContent = element.textContent.replace(regex, '[ミュート]');
                    }
                });
            }
        });
        if (!isArtRefrmOn) return;
        let entries = document.querySelectorAll('span.FsTree');
        if (entries.length === 0) return;
        entries.forEach(span => {
            let spanText = span.textContent.trim();
            if (spanText === '・') {
                span.textContent = '・';
                span.style.marginLeft = '0';
                span.style.paddingLeft = '0';
                let titleLink = span.nextElementSibling;
                if (titleLink && titleLink.tagName === 'A') {
                    let url = titleLink.href;
                    let match = url.match(/[?&]num=(\d+)/);
                    if (match) {
                        let formattedNumber = match[1].padStart(6, '0');
                        titleLink.innerHTML = `<span style="font-size: 12px;">[${formattedNumber}] ${titleLink.innerText}</span>`;
                    }
                }
            }
            let titleLink = span.nextElementSibling;
            if (!titleLink || titleLink.tagName !== 'A') return;
            let parentDiv = span.closest('div');
            if (!parentDiv) return;
            let infoSpans = parentDiv.querySelectorAll('span.FsName');
            let countFonts = parentDiv.querySelectorAll('font[color="red"]');
            infoSpans.forEach(infoSpan => {
                let infoText = infoSpan.innerText.trim();
                infoText = infoText
                    .replace(/投稿者：|さん/g, '')
                    .replace(/\(.*?\)/g, '')
                    .replace(/\d{2}:\d{2}:\d{2}/, '')
                    .trim();
                infoSpan.innerText = infoText;
                infoSpan.style.fontSize = '12px';
            });
            countFonts.forEach(countFont => {
                countFont.innerText = countFont.innerText.replace(/記事数：/g, '');
                countFont.style.fontSize = '12px';
            });
        });
    }

    function CustomPageNumbers() {
        let currentPageNum = 1;
        let totalPages = 1;
        const pageContainer = Array.from(document.querySelectorAll('div[align="center"]'))
        .find(div => {
            const cleanedText = div.textContent.replace(/\s+/g, '').trim();
            return cleanedText.startsWith("PageNo.");
        });
        if (pageContainer) {
            const currentPage = pageContainer.querySelector('b');
            if (currentPage) {
                currentPageNum = parseInt(currentPage.textContent, 10);
                const pageLinks = Array.from(pageContainer.querySelectorAll('a'));
                totalPages = Math.max(
                    ...pageLinks.map(link => parseInt(link.textContent, 10)).filter(n => !isNaN(n)),
                    currentPageNum
                );
            }
            pageContainer.style.fontSize = '16px';
            formatPagination(pageContainer, currentPageNum, totalPages);
        } else {
            const threadPageContainer = Array.from(document.querySelectorAll('font[style*="font-size: 12px"]'))
            .find(font => font.querySelector('b'));
            if (threadPageContainer) {
                const currentPageList = threadPageContainer.querySelector('b');
                if (currentPageList) {
                    currentPageNum = parseInt(currentPageList.textContent, 10);
                    const pageLinks = Array.from(threadPageContainer.querySelectorAll('a'));
                    totalPages = Math.max(
                        ...pageLinks.map(link => parseInt(link.textContent, 10)).filter(n => !isNaN(n)),
                        currentPageNum
                    );
                }
                threadPageContainer.style.fontSize = '16px';
                formatPagination(threadPageContainer, currentPageNum, totalPages);
            } else {
                console.log("一致する要素が見つかりませんでした。");
            }
        }
    }

    function formatPagination(container, currentPage, totalPages) {
        const baseUrl = `/play/pforum.php?${isTypeNormal ? "type=normal&" : isModePast ? "mode=past&" : ""}pn=`;
        let pagesHtml = "|";
        if (currentPage > 1) pagesHtml += `<a href='${baseUrl}${currentPage - 2}'>&lt;&lt;</a>|`;
        pagesHtml += currentPage > 1
            ? `<a href='${baseUrl}0'>1</a>|`
        : `<b>(1)</b>|`;
        if (currentPage > 6) pagesHtml += "…|";
        for (let i = Math.max(2, currentPage - 4); i <= Math.min(totalPages - 1, currentPage + 4); i++) {
            pagesHtml += i === currentPage
                ? `<b>(${i})</b>|`
            : `<a href='${baseUrl}${i - 1}'>${i}</a>|`;
        }
        if (currentPage < totalPages - 5) pagesHtml += "…|";
        pagesHtml += currentPage < totalPages
            ? `<a href='${baseUrl}${totalPages - 1}'>${totalPages}</a>|`
        : `<b>(${totalPages})</b>|`;
        if (currentPage < totalPages) pagesHtml += `<a href='${baseUrl}${currentPage}'>&gt;&gt;</a>|`;

        container.innerHTML = pagesHtml;
    }

    function createScrollButton() {
        const button = document.createElement('button');
        button.id = 'scrollToTop';
        button.textContent = '▲';
        const style = document.createElement('style');
        style.type = 'text/css';
        style.textContent = `
    #scrollToTop {
        position: fixed;
        bottom: 70px;
        right: 20px;
        background-color: #555555;
        color: white;
        padding: 8px 10px;
        text-align: center;
        border-radius: 5px;
        font-size: 20px;
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.2);
        opacity: 0.8;
        z-index: 1000;
        border: none;
        cursor: pointer;
        display: none;
    }
    #scrollToTop:hover {
        background-color: #858585;
        opacity: 1;
    }
`;
        document.head.appendChild(style);
        document.body.appendChild(button);
        button.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) {
                button.style.display = 'block';
            } else {
                button.style.display = 'none';
            }
        });
    }
    createMuteListUI();
    createToggleButton();
    if (isMutePlusOn) {
        if (isModeAll || isModePastWch) replaceMutedTitle();
        if (isGeneralMode) replaceMutedUserNames();
        if (isModeSpecified) replaceMutedUserNames2();
        if (isModePast) replaceMutedUserNames3();
        if (isArtRefrmOn) {
            if (isTitleList) CustomPageNumbers();
            createScrollButton();
        }
    }
})();
