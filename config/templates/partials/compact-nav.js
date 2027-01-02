(function (global) {
  "use strict";

  var SUPPORTED_LOCALES = ["ko", "en", "jp"];

  function findPane() {
    if (!global.document) {
      return null;
    }
    return global.document.querySelector(".main-yorha");
  }

  function readPaneData(pane, key, attribute, fallback) {
    if (pane && pane.dataset && pane.dataset[key] !== undefined) {
      return pane.dataset[key];
    }
    if (pane && typeof pane.getAttribute === "function") {
      var value = pane.getAttribute(attribute);
      if (value !== null) {
        return value;
      }
    }
    return fallback;
  }

  function currentContext() {
    var pane = findPane();
    var context = global.ieumDiscoContext || {};
    return {
      language: readPaneData(
        pane,
        "language",
        "data-language",
        context.language || context.lang || "ko"
      ),
      pageId: readPaneData(
        pane,
        "pageId",
        "data-page-id",
        context.pageId || ""
      ),
      logicalId: readPaneData(
        pane,
        "logicalId",
        "data-logical-id",
        context.logicalId || ""
      )
    };
  }

  function normalizeLanguage(context) {
    var value = (context && context.language) || "ko";
    var primary = String(value).split("-")[0].toLowerCase();
    return SUPPORTED_LOCALES.indexOf(primary) >= 0 ? primary : "ko";
  }

  function logicalUrl(context, targetLanguage, targetId) {
    var pageId = (context && context.pageId) || "";
    var depth = pageId.split("/").filter(function (part) {
      return part.length > 0;
    }).length;

    var target = targetLanguage;
    if (targetId) {
      target += "/" + targetId;
    }
    target += "/";

    var prefix = "";
    for (var i = 0; i < depth; ++i) {
      prefix += "../";
    }
    return prefix + target;
  }

  function navigate(url) {
    if (typeof global.ieumNavigate === "function") {
      global.ieumNavigate(url);
      return;
    }
    if (global.location) {
      global.location.href = url;
    }
  }

  function findControl(element) {
    var current = element;
    while (current && current !== global.document) {
      if (
        current.hasAttribute &&
        (current.hasAttribute("data-compact-section") ||
          current.hasAttribute("data-compact-language"))
      ) {
        return current;
      }
      current = current.parentNode;
    }
    return null;
  }

  function handleClick(event) {
    if (!event || event.defaultPrevented) {
      return;
    }

    var control = findControl(event.target);
    if (!control) {
      return;
    }

    var context = currentContext();
    var language = normalizeLanguage(context);

    if (control.hasAttribute("data-compact-section")) {
      event.preventDefault();
      var section = control.getAttribute("data-compact-section") || "";
      navigate(logicalUrl(context, language, section));
      return;
    }

    event.preventDefault();
    var targetLanguage =
      control.getAttribute("data-compact-language") || "";
    if (targetLanguage && targetLanguage !== language) {
      navigate(logicalUrl(context, targetLanguage, context.logicalId));
    }
  }

  function initCompactNavigation() {
    if (global.__ieumCompactNavigationBound) {
      return;
    }
    global.__ieumCompactNavigationBound = true;

    if (
      global.document &&
      typeof global.document.addEventListener === "function"
    ) {
      global.document.addEventListener("click", handleClick);
    }
  }

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener(
        "DOMContentLoaded",
        initCompactNavigation
      );
    } else {
      initCompactNavigation();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
