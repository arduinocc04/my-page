(function (global) {
  "use strict";

  var requestId = 0;
  var DATA_ATTRIBUTES = [
    ["lang", "data-lang"],
    ["language", "data-language"],
    ["writingMode", "data-writing-mode"],
    ["pageId", "data-page-id"],
    ["logicalId", "data-logical-id"],
    ["section", "data-section"],
    ["isVirtual", "data-is-virtual"]
  ];

  function findMainPane(doc) {
    if (!doc || typeof doc.querySelector !== "function") {
      return null;
    }
    return doc.querySelector(".main-yorha");
  }

  function getAttribute(element, name) {
    if (!element || typeof element.getAttribute !== "function") {
      return "";
    }
    var value = element.getAttribute(name);
    return value === null || value === undefined ? "" : value;
  }

  function readPaneData(pane, key, attribute) {
    if (pane.dataset && pane.dataset[key] !== undefined) {
      return pane.dataset[key];
    }
    return getAttribute(pane, attribute);
  }

  function writePaneData(pane, key, attribute, value) {
    if (pane.dataset) {
      pane.dataset[key] = value;
    } else if (typeof pane.setAttribute === "function") {
      pane.setAttribute(attribute, value);
    }
  }

  function syncContextFromPane(pane) {
    if (!pane) {
      return;
    }

    var context = global.ieumDiscoContext;
    if (!context) {
      context = {};
      global.ieumDiscoContext = context;
    }

    context.lang = readPaneData(pane, "lang", "data-lang");
    context.language = readPaneData(pane, "language", "data-language");
    context.pageId = readPaneData(pane, "pageId", "data-page-id");
    context.logicalId = readPaneData(pane, "logicalId", "data-logical-id");
    context.section = readPaneData(pane, "section", "data-section");
    context.isVirtual =
      String(readPaneData(pane, "isVirtual", "data-is-virtual")).toLowerCase() ===
      "true";

    if (
      global.ieumDiscoApp &&
      typeof global.ieumDiscoApp.updateContext === "function"
    ) {
      global.ieumDiscoApp.updateContext(context);
    }
  }

  function hardNavigate(url) {
    if (global.location) {
      global.location.href = url;
    }
  }

  function normalizeTarget(url) {
    if (!url || !global.location) {
      return null;
    }
    try {
      return new URL(url, global.location.href);
    } catch (error) {
      return null;
    }
  }

  function isHttpUrl(url) {
    return url && (url.protocol === "http:" || url.protocol === "https:");
  }

  function replaceMathLeafElements(pane, tagName, open, close) {
    if (!pane || typeof pane.querySelectorAll !== "function") {
      return;
    }
    var elements = pane.querySelectorAll(tagName);
    for (var i = 0; i < elements.length; ++i) {
      var element = elements[i];
      if (
        element.parentNode &&
        typeof global.document.createTextNode === "function"
      ) {
        element.parentNode.replaceChild(
          global.document.createTextNode(
            open + element.textContent + close
          ),
          element
        );
      }
    }
  }

  function refreshMath(pane) {
    replaceMathLeafElements(pane, "eq", "\\(", "\\)");
    replaceMathLeafElements(pane, "eqn", "\\[", "\\]");
    if (
      pane &&
      global.MathJax &&
      typeof global.MathJax.typesetPromise === "function"
    ) {
      try {
        global.MathJax.typesetPromise([pane]).catch(function () {});
      } catch (error) {
        // MathJax is optional.
      }
    }
  }

  function updateDescriptionMeta(parsedDoc) {
    var head = global.document.head;
    if (!head || typeof head.querySelector !== "function") {
      return;
    }

    var currentMeta = head.querySelector('meta[name="description"]');
    var nextMeta =
      parsedDoc && typeof parsedDoc.querySelector === "function"
        ? parsedDoc.querySelector('meta[name="description"]')
        : null;

    if (nextMeta) {
      if (
        !currentMeta &&
        typeof global.document.createElement === "function" &&
        typeof head.appendChild === "function"
      ) {
        currentMeta = global.document.createElement("meta");
        currentMeta.setAttribute("name", "description");
        head.appendChild(currentMeta);
      }
      if (currentMeta) {
        currentMeta.setAttribute(
          "content",
          getAttribute(nextMeta, "content")
        );
      }
    } else if (currentMeta && currentMeta.parentNode) {
      currentMeta.parentNode.removeChild(currentMeta);
    }
  }

  function scrollToFragment(targetUrl) {
    if (!targetUrl.hash) {
      return;
    }
    var rawId = targetUrl.hash.slice(1);
    var id = rawId;
    try {
      id = decodeURIComponent(rawId);
    } catch (error) {
      id = rawId;
    }
    var element = null;
    try {
      element = global.document.getElementById(id);
    } catch (error) {
      element = null;
    }
    if (!element && typeof global.document.querySelector === "function") {
      try {
        element = global.document.querySelector(targetUrl.hash);
      } catch (error) {
        element = null;
      }
    }
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView();
    }
  }

  function applyPage(parsedDoc, nextPane, targetUrl, options) {
    var pane = findMainPane(global.document);
    if (!pane) {
      hardNavigate(targetUrl.href);
      return;
    }
    var currentWritingMode =
      getAttribute(pane, "data-writing-mode") || "horizontal-lr";
    var nextWritingMode =
      getAttribute(nextPane, "data-writing-mode") || "horizontal-lr";
    if (currentWritingMode !== nextWritingMode) {
      hardNavigate(targetUrl.href);
      return;
    }

    pane.innerHTML = nextPane.innerHTML;

    for (var i = 0; i < DATA_ATTRIBUTES.length; ++i) {
      var attribute = DATA_ATTRIBUTES[i][1];
      writePaneData(
        pane,
        DATA_ATTRIBUTES[i][0],
        attribute,
        getAttribute(nextPane, attribute)
      );
    }

    if (parsedDoc.title !== undefined) {
      global.document.title = parsedDoc.title;
    }
    if (global.document.documentElement) {
      global.document.documentElement.lang = getAttribute(
        nextPane,
        "data-lang"
      );
    }
    updateDescriptionMeta(parsedDoc);
    syncContextFromPane(pane);
    if (typeof global.ieumUpdatePageDates === "function") {
      global.ieumUpdatePageDates(pane);
    }

    if (
      options.push !== false &&
      global.history &&
      typeof global.history.pushState === "function"
    ) {
      global.history.pushState({ ieum: true }, "", targetUrl.href);
    }

    pane.scrollTop = 0;
    if (typeof global.scrollTo === "function") {
      try {
        global.scrollTo(0, 0);
      } catch (error) {
        // Ignore scroll failures in environments without a viewport.
      }
    }

    refreshMath(pane);
    scrollToFragment(targetUrl);
  }

  function navigateTo(url, options) {
    var targetUrl = normalizeTarget(url);
    if (!targetUrl) {
      hardNavigate(url);
      return;
    }
    if (
      !isHttpUrl(targetUrl) ||
      typeof global.fetch !== "function" ||
      typeof global.DOMParser !== "function"
    ) {
      hardNavigate(targetUrl.href);
      return;
    }

    var token = ++requestId;
    global
      .fetch(targetUrl.href, { credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (html) {
        if (token !== requestId) {
          return;
        }
        var parsedDoc = new global.DOMParser().parseFromString(
          html,
          "text/html"
        );
        var nextPane = findMainPane(parsedDoc);
        if (!nextPane) {
          hardNavigate(targetUrl.href);
          return;
        }
        applyPage(parsedDoc, nextPane, targetUrl, options || {});
      })
      .catch(function () {
        if (token === requestId) {
          hardNavigate(targetUrl.href);
        }
      });
  }

  function findAnchor(element) {
    var current = element;
    while (current && current !== global.document) {
      if (
        current.tagName &&
        String(current.tagName).toLowerCase() === "a" &&
        (typeof current.hasAttribute !== "function" ||
          current.hasAttribute("href"))
      ) {
        return current;
      }
      current = current.parentNode;
    }
    return null;
  }

  function isInsideMainPane(element) {
    var current = element;
    while (current && current !== global.document) {
      if (current.className && typeof current.className === "string") {
        if (
          (" " + current.className + " ").indexOf(" main-yorha ") >= 0
        ) {
          return true;
        }
      }
      current = current.parentNode;
    }
    return false;
  }

  function handleDocumentClick(event) {
    if (!event || event.defaultPrevented) {
      return;
    }
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    var anchor = findAnchor(event.target);
    if (!anchor || !isInsideMainPane(anchor)) {
      return;
    }
    if (anchor.target && anchor.target !== "_self") {
      return;
    }
    if (
      typeof anchor.hasAttribute === "function" &&
      anchor.hasAttribute("download")
    ) {
      return;
    }

    var rawHref =
      typeof anchor.getAttribute === "function"
        ? anchor.getAttribute("href")
        : anchor.href;
    if (!rawHref) {
      return;
    }
    if (/^(javascript:|mailto:|tel:|data:|#)/i.test(rawHref)) {
      return;
    }

    var targetUrl = normalizeTarget(anchor.href || rawHref);
    if (!targetUrl || !isHttpUrl(targetUrl)) {
      return;
    }
    if (
      global.location &&
      targetUrl.origin !== global.location.origin
    ) {
      return;
    }
    if (
      global.location &&
      targetUrl.pathname === global.location.pathname &&
      targetUrl.search === global.location.search &&
      targetUrl.hash
    ) {
      return;
    }

    if (typeof event.preventDefault === "function") {
      event.preventDefault();
    }
    navigateTo(targetUrl.href, { push: true });
  }

  function ieumNavigate(url) {
    var targetUrl = normalizeTarget(url);
    if (!targetUrl) {
      hardNavigate(url);
      return;
    }
    if (
      global.location &&
      targetUrl.origin !== global.location.origin
    ) {
      hardNavigate(targetUrl.href);
      return;
    }
    navigateTo(targetUrl.href, { push: true });
  }

  function handleVerticalWritingWheel(event) {
    var pane = event && event.currentTarget;
    if (
      !pane ||
      pane.getAttribute("data-writing-mode") !== "vertical-rl" ||
      event.ctrlKey
    ) {
      return;
    }

    var deltaY = event.deltaY || 0;
    var deltaX = event.deltaX || 0;
    if (!deltaY || Math.abs(deltaX) >= Math.abs(deltaY)) {
      return;
    }
    if (event.deltaMode === 1) {
      deltaY *= 32;
    } else if (event.deltaMode === 2) {
      deltaY *= pane.clientWidth;
    }

    if (typeof event.preventDefault === "function") {
      event.preventDefault();
    }
    if (typeof pane.scrollBy === "function") {
      pane.scrollBy({ left: -deltaY, top: 0, behavior: "auto" });
    } else {
      pane.scrollLeft -= deltaY;
    }
  }

  function initNavigation() {
    if (global.__ieumNavigationBound) {
      return;
    }
    global.__ieumNavigationBound = true;

    var pane = findMainPane(global.document);
    if (pane && typeof pane.addEventListener === "function") {
      pane.addEventListener("wheel", handleVerticalWritingWheel, {
        passive: false
      });
    }

    if (
      global.document &&
      typeof global.document.addEventListener === "function"
    ) {
      global.document.addEventListener("click", handleDocumentClick);
    }
    if (typeof global.addEventListener === "function") {
      global.addEventListener("popstate", function () {
        if (global.location) {
          navigateTo(global.location.href, { push: false });
        }
      });
    }

    syncContextFromPane(pane);
  }

  global.ieumNavigate = ieumNavigate;
  global.ieumLoadPage = navigateTo;

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener(
        "DOMContentLoaded",
        initNavigation
      );
    } else {
      initNavigation();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
