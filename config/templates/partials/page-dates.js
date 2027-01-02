(function (global) {
  "use strict";

  var LOCALES = {
    ko: "ko",
    en: "en",
    jp: "ja",
    ja: "ja"
  };

  var MESSAGES = {
    ko: {
      updatedSummary: "수정 {date}",
      published: "게시",
      updated: "수정",
      justNow: "방금 전",
      units: {
        minute: "분 전",
        hour: "시간 전",
        day: "일 전",
        week: "주 전",
        month: "개월 전",
        year: "년 전"
      }
    },
    en: {
      updatedSummary: "updated {date}",
      published: "published",
      updated: "updated",
      justNow: "just now",
      units: {
        minute: "m ago",
        hour: "h ago",
        day: "d ago",
        week: "w ago",
        month: "mo ago",
        year: "y ago"
      }
    },
    jp: {
      updatedSummary: "更新 {date}",
      published: "公開",
      updated: "更新",
      justNow: "たった今",
      units: {
        minute: "分前",
        hour: "時間前",
        day: "日前",
        week: "週間前",
        month: "か月前",
        year: "年前"
      }
    }
  };

  function normalizeLanguage(context, container) {
    var value = context && (context.language || context.lang);
    if (!value && container) {
      var pane = container.closest
        ? container.closest(".main-yorha")
        : null;
      if (pane && pane.dataset) {
        value = pane.dataset.language || pane.dataset.lang;
      }
    }
    if (!value && global.document) {
      value = global.document.documentElement.lang;
    }
    var primary = String(value || "en").split("-")[0].toLowerCase();
    if (primary === "ja") {
      return "jp";
    }
    return Object.prototype.hasOwnProperty.call(MESSAGES, primary)
      ? primary
      : "en";
  }

  function parseTimestamp(value) {
    var timestamp = parseFloat(value);
    if (!isFinite(timestamp) || timestamp <= 0) {
      return null;
    }
    return timestamp * 1000;
  }

  function formatRelative(timestamp, language) {
    var messages = MESSAGES[language];
    var elapsed = Math.max(0, Date.now() - timestamp);
    var minutes = Math.floor(elapsed / 60000);
    if (minutes < 1) {
      return messages.justNow;
    }
    if (minutes < 60) {
      return minutes + messages.units.minute;
    }
    var hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return hours + messages.units.hour;
    }
    var days = Math.floor(hours / 24);
    if (days < 7) {
      return days + messages.units.day;
    }
    if (days < 30) {
      return Math.floor(days / 7) + messages.units.week;
    }
    if (days < 365) {
      return (
        Math.max(1, Math.floor(days / 30.4375)) + messages.units.month
      );
    }
    return (
      Math.max(1, Math.floor(days / 365.25)) + messages.units.year
    );
  }

  function formatExact(timestamp, language) {
    var date = new Date(timestamp);
    var locale = LOCALES[language] || "en";
    try {
      return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric"
      }).format(date);
    } catch (error) {
      return date.toISOString().slice(0, 10);
    }
  }

  function applyExactDate(
    container,
    kind,
    timestamp,
    language,
    messages
  ) {
    var label = container.querySelector(
      '[data-page-date-label="' + kind + '"]'
    );
    var time = container.querySelector(
      '[data-page-date-exact="' + kind + '"]'
    );
    if (label) {
      label.textContent = messages[kind];
    }
    if (time && timestamp !== null) {
      time.dateTime = new Date(timestamp).toISOString();
      time.textContent = formatExact(timestamp, language);
    }
  }

  function updateContainer(container) {
    var language = normalizeLanguage(global.ieumDiscoContext, container);
    var messages = MESSAGES[language];
    var published = parseTimestamp(container.dataset.publishedAt);
    var updated = parseTimestamp(container.dataset.updatedAt);
    var summaryTime = updated !== null ? updated : published;
    var summary = container.querySelector(".page-dates-summary");

    if (!summary || summaryTime === null) {
      container.hidden = true;
      return;
    }

    summary.textContent = messages.updatedSummary.replace(
      "{date}",
      formatRelative(summaryTime, language)
    );
    applyExactDate(
      container,
      "published",
      published,
      language,
      messages
    );
    applyExactDate(
      container,
      "updated",
      updated,
      language,
      messages
    );
    container.hidden = false;
  }

  function updatePageDates(root) {
    var scope = root || global.document;
    if (!scope || typeof scope.querySelectorAll !== "function") {
      return;
    }
    var containers = scope.querySelectorAll("[data-page-dates]");
    for (var i = 0; i < containers.length; ++i) {
      updateContainer(containers[i]);
    }
  }

  function initPageDates() {
    updatePageDates(global.document);
  }

  global.ieumUpdatePageDates = updatePageDates;

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", initPageDates);
    } else {
      initPageDates();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
