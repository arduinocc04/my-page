(function (global) {
  "use strict";

  global.DISCO_MESSAGES = {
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
})(typeof window !== "undefined" ? window : globalThis);
