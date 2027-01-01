(function (global) {
  "use strict";

  var ConstraintType = Object.freeze({
    leq: 0,
    l: 1,
    eq: 2,
    g: 3,
    geq: 4
  });

  var AnswerType = Object.freeze({
    redTry: 0,
    whiteTry: 1,
    normal: 2
  });

  function createDialogueRoot() {
    return {
      speaker: {
        name: "root",
        type: ""
      },
      constraints: [],
      content: "",
      answers: [],
      done: false,
      callback: function () {},
      next: new Map(),
      level: ""
    };
  }

  class DiscoSystem {
    constructor() {}

    static clear() {
      this._dialogueStack = [];
      this._generatingDialogueStack = [0];
      this._judgeData = new Map();
      this._dialogueRoot = createDialogueRoot();
    }

    static _attach(node) {
      var stack = this._generatingDialogueStack;
      if (!stack || stack.length === 0) {
        stack = [0];
        this._generatingDialogueStack = stack;
      }

      var dialogue = this._dialogueRoot;
      for (var i = 0; i < stack.length - 1; ++i) {
        var next = dialogue.next.get(stack[i]);
        if (!next) {
          return false;
        }
        dialogue = next;
      }

      dialogue.next.set(stack[stack.length - 1], node);
      stack.push(0);
      return true;
    }

    static newRoute() {
      var stack = this._generatingDialogueStack;
      if (!stack || stack.length === 0) {
        this._generatingDialogueStack = [this._dialogueRoot.next.size];
        return DiscoSystem;
      }

      stack.pop(); // Remove the placeholder added by say or question.

      if (stack.length === 0) {
        this._generatingDialogueStack = [this._dialogueRoot.next.size];
        return DiscoSystem;
      }

      if (stack.length === 1) {
        var root = this._dialogueRoot;
        if ("answers" in root && root.answers.length > root.next.size) {
          stack.push(root.next.size);
        } else {
          this._generatingDialogueStack = [root.next.size];
        }
        return DiscoSystem;
      }

      var dialogues = [];
      var current = this._dialogueRoot;
      for (var i = 0; i < stack.length; ++i) {
        current = current.next.get(stack[i]);
        if (!current) {
          break;
        }
        dialogues.push(current);
      }

      while (dialogues.length > 0) {
        var dialogue = dialogues[dialogues.length - 1];
        if ("answers" in dialogue && dialogue.answers.length > dialogue.next.size) {
          stack.push(dialogue.next.size);
          return DiscoSystem;
        }
        dialogues.pop();
        stack.pop();
      }

      this._generatingDialogueStack = [this._dialogueRoot.next.size];
      return DiscoSystem;
    }

    static question(speaker, constraints, question, answers, callback, level) {
      this._attach({
        speaker: speaker,
        constraints: constraints || [],
        content: question,
        answers: answers || [],
        done: false,
        callback: callback || function () {},
        next: new Map(),
        level: level || ""
      });
      return DiscoSystem;
    }

    static say(speaker, constraints, content, callback, level) {
      this._attach({
        speaker: speaker,
        constraints: constraints || [],
        content: content,
        done: false,
        callback: callback || function () {},
        next: new Map(),
        level: level || ""
      });
      return DiscoSystem;
    }

    static next(index) {
      if (typeof index !== "number") {
        index = 0;
      }

      var dialogue = this._dialogueRoot;
      for (var i = 0; i < this._dialogueStack.length; ++i) {
        var child = dialogue.next.get(this._dialogueStack[i]);
        if (!child) {
          break;
        }
        dialogue = child;
      }

      if (dialogue.next.size > index) {
        var selected = dialogue.next.get(index);
        if (selected) {
          this._dialogueStack.push(index);
          dialogue = selected;
        }
      } else {
        var dialogues = [];
        var cursor = this._dialogueRoot;
        for (var j = 0; j < this._dialogueStack.length; ++j) {
          var node = cursor.next.get(this._dialogueStack[j]);
          if (!node) {
            break;
          }
          cursor = node;
          dialogues.push(node);
        }

        while (dialogues.length > 0) {
          var candidate = dialogues[dialogues.length - 1];
          if ("answers" in candidate) {
            dialogue = candidate;
            break;
          }
          dialogues.pop();
          this._dialogueStack.pop();
        }
      }

      var valid = true;
      var constraints = dialogue.constraints || [];
      constraints.forEach(function (constraint) {
        var hasValue = DiscoSystem._judgeData.has(constraint.variable);
        var value = DiscoSystem._judgeData.get(constraint.variable);
        switch (constraint.type) {
          case ConstraintType.leq:
            if (!hasValue || value > constraint.value) {
              valid = false;
            }
            break;
          case ConstraintType.l:
            if (!hasValue || value >= constraint.value) {
              valid = false;
            }
            break;
          case ConstraintType.eq:
            if (!hasValue || value !== constraint.value) {
              valid = false;
            }
            break;
          case ConstraintType.g:
            if (!hasValue || value <= constraint.value) {
              valid = false;
            }
            break;
          case ConstraintType.geq:
            if (!hasValue || value < constraint.value) {
              valid = false;
            }
            break;
          default:
            break;
        }
      });

      dialogue.done = true;
      if (valid) {
        if (typeof dialogue.callback === "function") {
          dialogue.callback();
        }
        return dialogue;
      }
      if (dialogue === this._dialogueRoot) {
        return dialogue;
      }
      return this.next(0);
    }

    next(index) {
      return DiscoSystem.next(index);
    }

    newRoute() {
      return DiscoSystem.newRoute();
    }

    say(speaker, constraints, content, callback, level) {
      return DiscoSystem.say(speaker, constraints, content, callback, level);
    }

    question(speaker, constraints, question, answers, callback, level) {
      return DiscoSystem.question(
        speaker,
        constraints,
        question,
        answers,
        callback,
        level
      );
    }

    clear() {
      DiscoSystem.clear();
    }

    static get instance() {
      if (!this._instance) {
        this._instance = new this();
      }
      return this._instance;
    }
  }

  DiscoSystem._instance = null;
  DiscoSystem._judgeData = new Map();
  DiscoSystem._dialogueRoot = createDialogueRoot();
  DiscoSystem._dialogueStack = [];
  DiscoSystem._generatingDialogueStack = [0];

  var discoInst = DiscoSystem.instance;

  global.ConstraintType = ConstraintType;
  global.AnswerType = AnswerType;
  global.DiscoSystem = DiscoSystem;
  global.discoInst = discoInst;
})(typeof window !== "undefined" ? window : globalThis);
