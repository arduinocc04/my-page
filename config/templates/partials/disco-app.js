(function (global) {
  "use strict";

  var DiscoSystem = global.DiscoSystem;
  var AnswerType = global.AnswerType;
  var discoInst = global.discoInst;

  if (!DiscoSystem || !AnswerType || !discoInst) {
    return;
  }

  var SUPPORTED_LOCALES = ["ko", "en", "jp"];
  var STORAGE_KEY = "ieum-disco-state-v1";
  var STATE_VERSION = 2;

  var DISCO_MESSAGES = {
    ko: {
      disco: {
        langhelper: "언어 도우미",
        "easy-success": "[하찮음: 성공]"
      },
      discoSays: {
        understood: "이 언어를 이해하실 수 있으신가요?",
        "change-lang": "언어를 변경하고 싶으신가요?"
      },
      discoQuestions: {
        en: "영어, English",
        ko: "이대로 가겠습니다.",
        jp: "일본어, 日本語"
      }
    },
    en: {
      disco: {
        langhelper: "Language Helper",
        "easy-success": "[easy: success]"
      },
      discoSays: {
        understood: "Can you understand this language?",
        "change-lang": "Do you want to change language?"
      },
      discoQuestions: {
        en: "Nah, I'll do this language.",
        ko: "Korean, 한국어",
        jp: "Japanese, 日本語"
      }
    },
    jp: {
      disco: {
        langhelper: "言語　ヘルパー",
        "easy-success": "[安い: 成功]"
      },
      discoSays: {
        understood: "この言語ができますか？",
        "change-lang": "言語を変えて欲しいですか?"
      },
      discoQuestions: {
        en: "英語、English",
        ko: "韓国語、한국어",
        jp: "この言語で続く"
      }
    }
  };

  function normalizeLanguage(context) {
    var value = (context && (context.language || context.lang)) || "ko";
    var primary = String(value).split("-")[0].toLowerCase();
    return SUPPORTED_LOCALES.indexOf(primary) >= 0 ? primary : "ko";
  }

  function translate(language, namespace, key) {
    var languageMessages = DISCO_MESSAGES[language] || {};
    var namespaceMessages = languageMessages[namespace];
    if (
      namespaceMessages &&
      Object.prototype.hasOwnProperty.call(namespaceMessages, key)
    ) {
      return namespaceMessages[key];
    }

    var defaultMessages = DISCO_MESSAGES.ko[namespace] || {};
    if (Object.prototype.hasOwnProperty.call(defaultMessages, key)) {
      return defaultMessages[key];
    }
    return key;
  }

  function logicalUrl(context, targetLanguage, logicalId) {
    var pageId = (context && context.pageId) || "";
    var depth = pageId.split("/").filter(function (part) {
      return part.length > 0;
    }).length;

    var targetId =
      logicalId === undefined || logicalId === null
        ? (context && context.logicalId) || ""
        : logicalId;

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

  function addLangDialogues(context) {
    var langHelper = {
      name: "langhelper",
      type: ""
    };

    var answers = SUPPORTED_LOCALES.map(function (locale) {
      return {
        content: locale,
        type: AnswerType.normal,
        callback: function () {
          if (locale !== normalizeLanguage(context)) {
            navigate(logicalUrl(context, locale, context.logicalId));
          }
        }
      };
    });

    DiscoSystem.say(langHelper, [], "understood", function () {}, "easy-success")
      .question(
        langHelper,
        [],
        "change-lang",
        answers,
        function () {},
        "easy-success"
      );
  }

  function buildTutorAnswers(context) {
    return [
      {
        content: "홈",
        type: AnswerType.whiteTry,
        callback: function () {
          navigate(logicalUrl(context, normalizeLanguage(context), ""));
        }
      },
      {
        content: "블로그",
        type: AnswerType.redTry,
        callback: function () {
          navigate(logicalUrl(context, normalizeLanguage(context), "blog"));
        }
      },
      {
        content: "프로젝트",
        type: AnswerType.normal,
        callback: function () {
          navigate(logicalUrl(context, normalizeLanguage(context), "projects"));
        }
      },
      {
        content: "여어어어엉원히 이곳에 남아있는다.",
        type: AnswerType.normal,
        callback: function () {}
      }
    ];
  }

  function addDialogueSpeakers() {
    return {
      conceptualization: {
        name: "개념화",
        type: "intellect"
      },
      innerWorld: {
        name: "내면세계",
        type: "psyche"
      },
      halfLight: {
        name: "어스름",
        type: "physique"
      },
      perceptionSmell: {
        name: "지각 (후각)",
        type: "motorics"
      },
      tutorialHelper: {
        name: "튜토리얼 도우미",
        type: ""
      },
      tutor: {
        name: "튜토리얼",
        type: ""
      }
    };
  }

  function addElysiumQuotes(speakers) {
    DiscoSystem.say(
      speakers.conceptualization,
      [],
      "인생은 고달프지마아이아안. 우리는 나아간다아아아아아...",
      function () {},
      "[쉬움: 성공]"
    )
      .say(
        speakers.innerWorld,
        [],
        "왜 우리는 이 세상을 등진채... 그저 떠나고, 또 떠나야만 하는거지?",
        function () {},
        "[쉬움: 성공]"
      )
      .say(
        speakers.halfLight,
        [],
        "온다. 죽음이",
        function () {},
        "[쉬움: 성공]"
      )
      .say(
        speakers.perceptionSmell,
        [],
        "당신이 발견한 껌 종이와 *정확히* 일치하는 냄새예요. 똑같은 껌인가 봐요...",
        function () {},
        "[쉬움: 성공]"
      );
  }

  function addTutorDialogue(context, speakers) {
    DiscoSystem.say(
      speakers.tutor,
      [],
      "안녕하세요!",
      function () {},
      "[하찮음: 성공]"
    )
      .say(
        speakers.tutor,
        [],
        "반갑습니다.",
        function () {},
        "[하찮음: 성공]"
      )
      .question(
        speakers.tutor,
        [],
        "어디로 가시겠습니까?",
        buildTutorAnswers(context),
        function () {},
        "[하찮음: 성공]"
      )
      .say(
        { name: "1", type: "" },
        [],
        "1",
        function () {},
        "[하찮음: 성공]"
      )
      .newRoute()
      .say(
        { name: "2", type: "" },
        [],
        "2",
        function () {},
        "[하찮음: 성공]"
      )
      .newRoute()
      .say(
        { name: "3", type: "" },
        [],
        "3",
        function () {},
        "[하찮음: 성공]"
      )
      .newRoute()
      .say(
        { name: "4", type: "" },
        [],
        "4",
        function () {},
        "[하찮음: 성공]"
      );
  }

  function addDialogues(context) {
    var speakers = addDialogueSpeakers();

    DiscoSystem.say(
      speakers.tutorialHelper,
      [],
      "이 웹사이트는 제가 좋아하는 게임을 위주로 구성했습니다.",
      function () {},
      ""
    ).say(
      speakers.tutorialHelper,
      [],
      "화면의 왼쪽은 게임 NieR: Automata의 설정창 디자인을 바탕으로 구성되었고, 오른쪽은 게임 Disco Elysium의 대화창 디자인을 바탕으로 구성되었습니다.",
      function () {},
      ""
    );

    addElysiumQuotes(speakers);
    addTutorDialogue(context, speakers);
  }

  function addAboutDialogues(context) {
    var speakers = addDialogueSpeakers();
    addElysiumQuotes(speakers);
    addTutorDialogue(context, speakers);
  }

  function createSayEntry(speaker, level, content, past, language) {
    var safeSpeaker = speaker || { name: "", type: "" };
    var safeLevel = level || "";
    var safeContent = content || "";
    return {
      kind: "say",
      speaker: safeSpeaker,
      level: safeLevel,
      content: safeContent,
      past: !!past,
      display: {
        speaker: translate(language, "disco", safeSpeaker.name || ""),
        level: translate(language, "disco", safeLevel),
        content: translate(language, "discoSays", safeContent)
      }
    };
  }

  function createQuestionEntry(answers, language, past) {
    var safeAnswers = Array.isArray(answers) ? answers : [];
    return {
      kind: "question",
      answers: safeAnswers,
      labels: safeAnswers.map(function (answer) {
        return translate(language, "discoQuestions", answer.content);
      }),
      past: !!past
    };
  }

  function DiscoApp(context) {
    this.context = context || {};
    this.language = normalizeLanguage(this.context);
    this.root = null;
    this.transcript = [];
    this.continueButton = null;
  }

  DiscoApp.prototype.init = function () {
    this.root = global.document
      ? global.document.getElementById("disco-dialogue")
      : null;
    if (!this.root) {
      return;
    }
    this.render();
    this.scrollToBottom();
  };

  DiscoApp.prototype.createSayElement = function (entry) {
    var sayDiv = global.document.createElement("div");
    sayDiv.className = "say-div" + (entry.past ? " past" : "");

    var say = global.document.createElement("span");
    say.className = "say";

    var speaker = global.document.createElement("span");
    var speakerType = entry.speaker && entry.speaker.type ? entry.speaker.type : "";
    speaker.className = ("speaker " + speakerType).trim();
    speaker.textContent =
      entry.display && entry.display.speaker !== undefined
        ? entry.display.speaker
        : translate(this.language, "disco", entry.speaker ? entry.speaker.name : "");

    var level = global.document.createElement("span");
    level.className = "say-level";
    var levelText =
      entry.display && entry.display.level !== undefined
        ? entry.display.level
        : translate(this.language, "disco", entry.level);
    level.textContent = "\u00a0" + levelText;

    say.appendChild(speaker);
    say.appendChild(level);
    var contentText =
      entry.display && entry.display.content !== undefined
        ? entry.display.content
        : translate(this.language, "discoSays", entry.content);
    say.appendChild(
      global.document.createTextNode(
        "\u00a0\u2013\u00a0" +
          contentText
      )
    );
    sayDiv.appendChild(say);
    return sayDiv;
  };

  DiscoApp.prototype.createQuestionElement = function (entry) {
    var self = this;
    var questionDiv = global.document.createElement("div");
    questionDiv.className = "say-div";

    var answers = Array.isArray(entry.answers) ? entry.answers : [];
    var labels = Array.isArray(entry.labels) ? entry.labels : [];
    answers.forEach(function (answer, index) {
      var link = global.document.createElement("a");
      link.href = "javascript:void(0);";

      var answerDiv = global.document.createElement("div");
      if (answer.type === AnswerType.normal) {
        answerDiv.className = "normal-q";
      } else if (answer.type === AnswerType.whiteTry) {
        answerDiv.className = "white-try";
      } else {
        answerDiv.className = "red-try";
      }

      var content = global.document.createElement("span");
      var number = global.document.createElement("span");
      number.className = "speaker";
      number.textContent = (index + 1) + ".\u00a0\u2013\u00a0";
      content.appendChild(number);
      var label =
        labels[index] !== undefined
          ? labels[index]
          : translate(self.language, "discoQuestions", answer.content);
      content.appendChild(
        global.document.createTextNode(
          label
        )
      );
      answerDiv.appendChild(content);
      link.appendChild(answerDiv);

      link.addEventListener("click", function (event) {
        event.preventDefault();
        if (typeof answer.callback === "function") {
          answer.callback();
        }
        self.addChild(index);
      });

      questionDiv.appendChild(link);
    });

    return questionDiv;
  };

  DiscoApp.prototype.render = function () {
    var self = this;
    if (!this.root) {
      return;
    }

    this.root.textContent = "";

    this.transcript.forEach(function (entry) {
      var wrapper = global.document.createElement("div");
      var element =
        entry.kind === "question"
          ? self.createQuestionElement(entry)
          : self.createSayElement(entry);
      wrapper.appendChild(element);
      self.root.appendChild(wrapper);
    });

    var continueLink = global.document.createElement("a");
    continueLink.href = "javascript:void(0);";
    continueLink.addEventListener("click", function (event) {
      event.preventDefault();
      var nextIndex = 0;
      if (self.transcript.length > 0) {
        var lastEntry = self.transcript[self.transcript.length - 1];
        if (lastEntry.kind === "question") {
          var language = normalizeLanguage(self.context);
          var answers = lastEntry.answers || [];
          for (var i = 0; i < answers.length; ++i) {
            if (answers[i].content === language) {
              nextIndex = i;
              break;
            }
          }
        }
      }
      self.addChild(nextIndex);
    });

    var continueButton = global.document.createElement("div");
    continueButton.className = "disco-block-btn";
    continueButton.id = "continue-btn";
    continueButton.textContent = "CONTINUE >";
    continueLink.appendChild(continueButton);
    this.root.appendChild(continueLink);
    this.continueButton = continueLink;
  };

  DiscoApp.prototype.addChild = function (index) {
    var dialogue = discoInst.next(index);
    if (!dialogue) {
      return;
    }

    if (this.transcript.length > 0) {
      var lastIndex = this.transcript.length - 1;
      var last = this.transcript[lastIndex];
      if (last.kind === "question") {
        var selected = last.answers[index];
        if (selected) {
          this.transcript[lastIndex] = createSayEntry(
            { name: "나", type: "me" },
            "",
            selected.content,
            false,
            this.language
          );
        }
      }
    }

    for (var i = this.transcript.length - 1; i >= 0; --i) {
      if (this.transcript[i].past) {
        break;
      }
      this.transcript[i].past = true;
    }

    this.transcript.push(
      createSayEntry(
        dialogue.speaker,
        dialogue.level,
        dialogue.content,
        false,
        this.language
      )
    );

    if ("answers" in dialogue && Array.isArray(dialogue.answers)) {
      this.transcript.push(
        createQuestionEntry(dialogue.answers, this.language, false)
      );
    }

    this.render();
    this.scrollToBottom();
    this.saveState();
  };

  DiscoApp.prototype.scrollToBottom = function () {
    if (
      this.continueButton &&
      typeof this.continueButton.scrollIntoView === "function"
    ) {
      this.continueButton.scrollIntoView({ behavior: "smooth" });
    }
  };

  DiscoApp.prototype.updateContext = function (context) {
    this.context = context || {};
    this.language = normalizeLanguage(this.context);
  };

  function getStorage() {
    try {
      return global.sessionStorage || null;
    } catch (error) {
      return null;
    }
  }

  function serializeEntry(entry) {
    if (entry.kind === "question") {
      var answers = Array.isArray(entry.answers) ? entry.answers : [];
      return {
        kind: "question",
        labels: Array.isArray(entry.labels) ? entry.labels.slice() : [],
        answerContents: answers.map(function (answer) {
          return answer.content;
        }),
        answerTypes: answers.map(function (answer) {
          return answer.type;
        }),
        past: !!entry.past
      };
    }

    return {
      kind: "say",
      speaker: {
        name: entry.speaker ? entry.speaker.name : "",
        type: entry.speaker ? entry.speaker.type : ""
      },
      level: entry.level || "",
      content: entry.content || "",
      past: !!entry.past,
      display: entry.display
        ? {
            speaker: entry.display.speaker,
            level: entry.display.level,
            content: entry.display.content
          }
        : null
    };
  }

  DiscoApp.prototype.saveState = function () {
    var storage = getStorage();
    if (!storage) {
      return;
    }

    try {
      storage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: STATE_VERSION,
          dialogueStack: DiscoSystem._dialogueStack.slice(),
          judgeData: Array.from(DiscoSystem._judgeData.entries()),
          transcript: this.transcript.map(serializeEntry)
        })
      );
    } catch (error) {
      // Storage can be unavailable or full; the panel still works in memory.
    }
  };

  function restoreState(app) {
    var storage = getStorage();
    if (!storage) {
      return false;
    }

    var parsed;
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) {
        return false;
      }
      parsed = JSON.parse(raw);
    } catch (error) {
      return false;
    }

    if (!parsed || parsed.version !== STATE_VERSION) {
      return false;
    }
    if (!Array.isArray(parsed.dialogueStack) || !Array.isArray(parsed.transcript)) {
      return false;
    }

    var stack = [];
    var node = DiscoSystem._dialogueRoot;
    for (var i = 0; i < parsed.dialogueStack.length; ++i) {
      var index = parsed.dialogueStack[i];
      if (
        typeof index !== "number" ||
        !isFinite(index) ||
        Math.floor(index) !== index
      ) {
        return false;
      }
      var child = node.next.get(index);
      if (!child) {
        return false;
      }
      stack.push(index);
      node = child;
    }

    var judgeData = new Map();
    if (parsed.judgeData !== undefined) {
      if (!Array.isArray(parsed.judgeData)) {
        return false;
      }
      for (var j = 0; j < parsed.judgeData.length; ++j) {
        var pair = parsed.judgeData[j];
        if (
          !Array.isArray(pair) ||
          pair.length !== 2 ||
          typeof pair[0] !== "string"
        ) {
          return false;
        }
        judgeData.set(pair[0], pair[1]);
      }
    }

    var transcript = [];
    for (var k = 0; k < parsed.transcript.length; ++k) {
      var rawEntry = parsed.transcript[k];
      if (!rawEntry || typeof rawEntry !== "object") {
        return false;
      }

      if (rawEntry.kind === "say") {
        var rawSpeaker = rawEntry.speaker || {};
        var rawDisplay = rawEntry.display;
        var display;
        if (rawDisplay && typeof rawDisplay === "object") {
          display = {
            speaker: String(
              rawDisplay.speaker === undefined ? "" : rawDisplay.speaker
            ),
            level: String(
              rawDisplay.level === undefined ? "" : rawDisplay.level
            ),
            content: String(
              rawDisplay.content === undefined ? "" : rawDisplay.content
            )
          };
        } else {
          display = {
            speaker: translate(
              app.language,
              "disco",
              String(rawSpeaker.name || "")
            ),
            level: translate(
              app.language,
              "disco",
              String(rawEntry.level || "")
            ),
            content: translate(
              app.language,
              "discoSays",
              String(rawEntry.content || "")
            )
          };
        }

        transcript.push({
          kind: "say",
          speaker: {
            name: String(rawSpeaker.name || ""),
            type: String(rawSpeaker.type || "")
          },
          level: String(rawEntry.level || ""),
          content: String(rawEntry.content || ""),
          past: !!rawEntry.past,
          display: display
        });
      } else if (rawEntry.kind === "question") {
        if (k !== parsed.transcript.length - 1) {
          return false;
        }
        transcript.push({
          kind: "question",
          answers: [],
          labels: Array.isArray(rawEntry.labels)
            ? rawEntry.labels.map(function (value) {
                return String(value);
              })
            : [],
          past: !!rawEntry.past
        });
      } else {
        return false;
      }
    }

    var lastEntry = transcript[transcript.length - 1];
    if (lastEntry && lastEntry.kind === "question") {
      if (
        !("answers" in node) ||
        !Array.isArray(node.answers) ||
        node.answers.length !== lastEntry.labels.length
      ) {
        return false;
      }
      lastEntry.answers = node.answers;
    } else if (
      "answers" in node &&
      Array.isArray(node.answers) &&
      node.answers.length > 0
    ) {
      return false;
    }

    DiscoSystem._dialogueStack = stack;
    DiscoSystem._judgeData = judgeData;
    app.transcript = transcript;
    return true;
  }

  function startDisco(context) {
    var safeContext = context || {};
    DiscoSystem.clear();
    addLangDialogues(safeContext);
    addDialogues(safeContext);
    // Every language answer branch needs the same continuation so the
    // dialogue graph is page-independent and session state can be restored
    // on any URL/language.
    for (var i = 1; i < SUPPORTED_LOCALES.length; ++i) {
      DiscoSystem.newRoute();
      addDialogues(safeContext);
    }

    var app = new DiscoApp(safeContext);
    restoreState(app);
    app.init();
    app.saveState();
    global.ieumDiscoApp = app;

    if (!global.__ieumDiscoPageHideBound) {
      global.__ieumDiscoPageHideBound = true;
      if (typeof global.addEventListener === "function") {
        global.addEventListener("pagehide", function () {
          if (
            global.ieumDiscoApp &&
            typeof global.ieumDiscoApp.saveState === "function"
          ) {
            global.ieumDiscoApp.saveState();
          }
        });
      }
    }

    return app;
  }

  global.DISCO_MESSAGES = DISCO_MESSAGES;
  global.startDisco = startDisco;
  global.DiscoApp = DiscoApp;

  if (typeof global.document !== "undefined") {
    var boot = function () {
      startDisco(global.ieumDiscoContext || {});
    };
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
