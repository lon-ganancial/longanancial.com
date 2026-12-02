
/**
 * FUNCTION SUMMARY:
 * Initializes sticky-header visibility and closes the accessible fullscreen navigation before links perform their requested navigation.
 */
function initNav() {
    const header = document.querySelector(".site-header");
    if (!header) {
        return;
    }
    const siteHeader = header;
    const menu = document.querySelector("[data-site-menu]");
    const openButton = document.querySelector("[data-site-menu-open]");
    const closeButton = document.querySelector("[data-site-menu-close]");
    const backgroundElements = Array.from(document.querySelectorAll(".skip-link, .site-header, #main-content, .site-footer"));
    const originalInertStates = new Map(backgroundElements.map((element) => [element, element.inert]));
    const mobileNavigationQuery = window.matchMedia("(max-width: 932px)");
    const hideAfterScrollY = 90;
    const hideDelta = 8;
    const revealDelta = 16;
    let lastScrollY = Math.max(window.scrollY, 0);
    let accumulatedDown = 0;
    let accumulatedUp = 0;
    let lockedScrollX = 0;
    let lockedScrollY = 0;
    let originalScrollBehavior = "";
    let ticking = false;
    siteHeader.addEventListener("focusin", showHeader);
    siteHeader.addEventListener("pointerenter", showHeader);
    window.addEventListener("scroll", requestScrollUpdate, { passive: true });
    if (menu && openButton && closeButton) {
        openButton.addEventListener("click", openMenu);
        closeButton.addEventListener("click", () => closeMenu());
        menu.addEventListener("click", handleMenuClick);
        document.addEventListener("keydown", handleDocumentKeydown);
        window.addEventListener("scroll", holdMenuScrollPosition, { passive: true });
        mobileNavigationQuery.addEventListener("change", handleNavigationBreakpointChange);
    }
    function requestScrollUpdate() {
        if (ticking) {
            return;
        }
        ticking = true;
        window.requestAnimationFrame(updateHeaderVisibility);
    }
    function updateHeaderVisibility() {
        ticking = false;
        const currentScrollY = Math.max(window.scrollY, 0);
        const scrollDelta = currentScrollY - lastScrollY;
        if (document.body.classList.contains("page-home")) {
            showHeader();
            resetScrollDistance();
            lastScrollY = currentScrollY;
            return;
        }
        if (currentScrollY <= hideAfterScrollY ||
            document.body.classList.contains("site-menu-open")) {
            showHeader();
            resetScrollDistance();
            lastScrollY = currentScrollY;
            return;
        }
        if (scrollDelta > 0) {
            accumulatedDown += scrollDelta;
            accumulatedUp = 0;
            if (accumulatedDown >= hideDelta && !siteHeader.matches(":focus-within")) {
                hideHeader();
            }
        }
        if (scrollDelta < 0) {
            accumulatedUp += Math.abs(scrollDelta);
            accumulatedDown = 0;
            if (accumulatedUp >= revealDelta) {
                showHeader();
            }
        }
        lastScrollY = currentScrollY;
    }
    function hideHeader() {
        siteHeader.classList.add("site-header--hidden");
    }
    function showHeader() {
        siteHeader.classList.remove("site-header--hidden");
    }
    function resetScrollDistance() {
        accumulatedDown = 0;
        accumulatedUp = 0;
    }
    function openMenu() {
        if (!menu || !openButton || !closeButton || !mobileNavigationQuery.matches) {
            return;
        }
        showHeader();
        lockedScrollX = window.scrollX;
        lockedScrollY = window.scrollY;
        originalScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = "auto";
        restoreLockedScrollPosition();
        menu.hidden = false;
        menu.setAttribute("aria-hidden", "false");
        openButton.setAttribute("aria-expanded", "true");
        document.body.classList.add("site-menu-open");
        setBackgroundInert(true);
        closeButton.focus({ preventScroll: true });
    }
    function closeMenu(restoreFocus = true) {
        if (!menu || !openButton || menu.hidden) {
            return;
        }
        menu.hidden = true;
        menu.setAttribute("aria-hidden", "true");
        openButton.setAttribute("aria-expanded", "false");
        document.body.classList.remove("site-menu-open");
        setBackgroundInert(false);
        restoreLockedScrollPosition();
        document.documentElement.style.scrollBehavior = originalScrollBehavior;
        if (restoreFocus && mobileNavigationQuery.matches) {
            openButton.focus({ preventScroll: true });
        }
    }
    function handleMenuClick(event) {
        const target = event.target;
        if (!(target instanceof Element)) {
            return;
        }
        if (target.closest("a")) {
            closeMenu();
            return;
        }
        if (target === menu) {
            closeMenu();
        }
    }
    function handleDocumentKeydown(event) {
        if (!menu || menu.hidden) {
            return;
        }
        if (event.key === "Escape") {
            event.preventDefault();
            closeMenu();
            return;
        }
        if (event.key === "Tab") {
            containMenuFocus(event);
            return;
        }

    }
    function containMenuFocus(event) {
        if (!menu) {
            return;
        }
        const focusableElements = Array.from(menu.querySelectorAll("a[href], button:not([disabled])"));
        if (focusableElements.length === 0) {
            event.preventDefault();
            return;
        }
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
            return;
        }
        if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
            return;
        }
        if (!menu.contains(document.activeElement)) {
            event.preventDefault();
            firstElement.focus();
        }
    }
    function handleNavigationBreakpointChange(event) {
        if (!event.matches) {
            closeMenu(false);
        }
    }
    function holdMenuScrollPosition() {
        if (!menu || menu.hidden || (window.scrollX === lockedScrollX && window.scrollY === lockedScrollY)) {
            return;
        }
        restoreLockedScrollPosition();
    }
    function restoreLockedScrollPosition() {
        window.scrollTo({ left: lockedScrollX, top: lockedScrollY, behavior: "auto" });
    }
    function setBackgroundInert(isInert) {
        backgroundElements.forEach((element) => {
            element.inert = isInert ? true : (originalInertStates.get(element) ?? false);
        });
    }
}
/**
 * FUNCTION SUMMARY:
 * Populates the reusable footer with the current browser year at runtime.
 */
function initFooter() {
    const currentYear = String(new Date().getFullYear());
    document.querySelectorAll("[data-current-year]").forEach((element) => {
        element.textContent = currentYear;
    });
}


const main = document.querySelector('#main-content');
function syncHeroBrand() {
  const header = document.querySelector('.site-header');
  const heroLogo = document.body.classList.contains('page-home') && main.querySelector('.home-hero__image');
  const hideBrand = !!heroLogo && heroLogo.getBoundingClientRect().bottom > header.getBoundingClientRect().bottom;
  header.classList.toggle('site-header--hero-brand', hideBrand);
  const mark = header.querySelector('.site-mark');
  if (mark) { mark.tabIndex = hideBrand ? -1 : 0; if (hideBrand) mark.setAttribute('aria-hidden','true'); else mark.removeAttribute('aria-hidden'); }
}
let heroBrandFrame = 0;
function scheduleHeroBrand() {
  if (heroBrandFrame) return;
  heroBrandFrame = requestAnimationFrame(() => { heroBrandFrame = 0; syncHeroBrand(); });
}
addEventListener('scroll', scheduleHeroBrand, { passive: true });
addEventListener('resize', scheduleHeroBrand, { passive: true });
addEventListener('pageshow', scheduleHeroBrand);
function syncThemeControls() {
  const dark = document.documentElement.dataset.theme === 'dark';
  for (const button of document.querySelectorAll('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
  }
}
for (const button of document.querySelectorAll('[data-theme-toggle]')) button.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  try { localStorage.setItem('longanancial-theme', dark ? 'dark' : 'light'); } catch (_) {}
  syncThemeControls();
});
syncThemeControls();
initFooter();initNav();
document.addEventListener('click', async event => {
  if (!event.target.closest('[data-copy-email]')) return;
  const address = main.querySelector('[data-contact-email]');
  const status = main.querySelector('[data-copy-status]');
  if (!address || !status) return;
  const value = address.textContent.trim();
  let copied = false;
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); copied = true; } } catch (_) {}
  if (!copied) {
    const area = document.createElement('textarea'); area.value = value; area.setAttribute('readonly','');
    area.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.append(area);
    const active = document.activeElement; area.select();
    try { copied = document.execCommand('copy'); } catch (_) {}
    area.remove(); active?.focus({preventScroll:true});
  }
  if (!copied) { const range = document.createRange(); range.selectNodeContents(address); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); }
  status.textContent = copied ? 'Email address copied.' : 'Email selected. Use Ctrl+C or Command+C to copy.';
});

// Native static page navigation; do not override browser history or scroll restoration.
for (const link of document.querySelectorAll('.site-header a, #site-menu a, .site-footer a')) {
  try {
    const u = new URL(link.href, document.baseURI);
    if (u.origin === location.origin && u.pathname === location.pathname && (u.hash === '' || u.hash === '#portfolio')) link.setAttribute('aria-current', 'page');
  } catch (_) { /* Standalone previews may lack a navigable base URL. */ }
}
addEventListener('pageshow', () => {
  try { document.documentElement.dataset.theme = localStorage.getItem('longanancial-theme') === 'dark' ? 'dark' : 'light'; } catch (_) {}
  syncThemeControls();
});
syncHeroBrand(); scheduleHeroBrand();
