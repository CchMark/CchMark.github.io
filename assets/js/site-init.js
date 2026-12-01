// 網站初始化與安全互動腳本（取代所有 inline script 與 inline event handler，以支援嚴格 CSP）
(function() {
  'use strict';

  // 1. 生產環境強制 HTTPS 重定向
  if (
    window.location.protocol !== 'https:' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    window.location.hostname !== ''
  ) {
    window.location.replace(
      'https:' + window.location.href.substring(window.location.protocol.length)
    );
    return;
  }

  // 1.5 啟用非阻斷載入的外部樣式表（如 Google Fonts）
  function enableAsyncStylesheets() {
    document.querySelectorAll('link[data-async-css]').forEach(function(link) {
      link.media = 'all';
    });
  }

  // 2. 側邊欄收合切換
  function initSidebarToggle() {
    const toggleBtn = document.getElementById('sidebar-toggle');
    const toggleIcon = toggleBtn ? toggleBtn.querySelector('.toggle-icon') : null;
    const body = document.body;
    if (!toggleBtn || !toggleIcon) return;

    const isCollapsed = localStorage.getItem('sidebar-collapsed') === 'true';
    if (isCollapsed) {
      body.classList.add('sidebar-collapsed');
      toggleBtn.title = '展開側邊欄';
      toggleIcon.textContent = '☰';
    }

    toggleBtn.addEventListener('click', function() {
      const collapsed = body.classList.toggle('sidebar-collapsed');
      localStorage.setItem('sidebar-collapsed', String(collapsed));
      toggleBtn.title = collapsed ? '展開側邊欄' : '收起側邊欄';
      toggleIcon.textContent = collapsed ? '☰' : '‹';
    });
  }

  // 3. 本地端隱私友好訪問計數（不使用 innerHTML）
  function initPrivacyCounter() {
    const counter = document.getElementById('privacy-visit-counter');
    if (!counter) return;

    const localKey = 'privacy-visit-count';
    const sessionKey = 'privacy-session-active';

    let visitCount = parseInt(localStorage.getItem(localKey) || '0', 10);
    if (Number.isNaN(visitCount) || visitCount < 0) {
      visitCount = 0;
    }

    if (!sessionStorage.getItem(sessionKey)) {
      visitCount += 1;
      localStorage.setItem(localKey, visitCount.toString());
      sessionStorage.setItem(sessionKey, 'true');
    }

    counter.textContent = '';
    counter.appendChild(document.createTextNode(' \u00b7 本次訪問第 '));
    const countSpan = document.createElement('span');
    countSpan.className = 'visit-count-number';
    countSpan.textContent = visitCount.toString();
    counter.appendChild(countSpan);
    counter.appendChild(document.createTextNode(' 次'));
  }

  // 4. 贊助區塊展開／收合
  function initPayToggle() {
    const payToggle = document.getElementById('pay-toggle');
    const payBlock = document.getElementById('pay');
    if (!payToggle || !payBlock) return;

    payToggle.addEventListener('click', function() {
      if (payBlock.style.height === '0px' || payBlock.style.height === '') {
        payBlock.style.height = '360px';
      } else {
        payBlock.style.height = '0px';
      }
    });
  }

  // 5. Giscus 留言板動態載入與主題同步
  function initGiscus() {
    const container = document.querySelector('.giscus-container[data-repo]');
    if (!container) return;

    const repo = container.getAttribute('data-repo');
    const repoId = container.getAttribute('data-repo-id');
    const category = container.getAttribute('data-category');
    const categoryId = container.getAttribute('data-category-id');
    if (!repo || !repoId || !categoryId) return;

    const getGiscusTheme = () => {
      const theme = localStorage.getItem('theme') || 'auto';
      if (theme === 'auto') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return theme;
    };

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category || 'General');
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', container.getAttribute('data-mapping') || 'pathname');
    script.setAttribute('data-strict', container.getAttribute('data-strict') || '0');
    script.setAttribute('data-reactions-enabled', container.getAttribute('data-reactions-enabled') || '1');
    script.setAttribute('data-emit-metadata', container.getAttribute('data-emit-metadata') || '0');
    script.setAttribute('data-input-position', container.getAttribute('data-input-position') || 'bottom');
    script.setAttribute('data-theme', getGiscusTheme());
    script.setAttribute('data-lang', container.getAttribute('data-lang') || 'zh-TW');
    script.setAttribute('data-loading', container.getAttribute('data-loading') || 'lazy');
    script.setAttribute('crossorigin', 'anonymous');
    script.async = true;
    document.head.appendChild(script);

    const updateGiscusTheme = () => {
      const iframe = document.querySelector('iframe.giscus-frame');
      if (!iframe || !iframe.contentWindow) return;
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: getGiscusTheme() } } },
        'https://giscus.app'
      );
    };

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') {
          updateGiscusTheme();
        }
      });
    });
    observer.observe(document.documentElement, { attributes: true });
  }

  function initAll() {
    enableAsyncStylesheets();
    initSidebarToggle();
    initPrivacyCounter();
    initPayToggle();
    initGiscus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
