const OPEN_TO_CLOSE = { "(": ")", "[": "]", "{": "}" };
const CLOSE_TO_OPEN = { ")": "(", "]": "[", "}": "{" };

/**
 * Check balanced (), [], {} pairs using a stack while ignoring strings and comments.
 * Note: This is a lightweight preliminary check, NOT a full syntax validator.
 * @param {string} source
 * @param {string} [language="python"]
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function checkBrackets(source = "", language = "python") {
  const code = String(source);
  const stack = [];
  const errors = [];
  const isPython = language === "python";

  let line = 1;
  let col = 1;
  let i = 0;

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];

    if (ch === "\n") {
      line += 1;
      col = 1;
      i += 1;
      continue;
    }

    // Comments
    if (isPython && ch === "#") {
      while (i < code.length && code[i] !== "\n") i += 1;
      continue;
    }
    if (!isPython && ch === "/" && next === "/") {
      while (i < code.length && code[i] !== "\n") i += 1;
      continue;
    }
    if (!isPython && ch === "/" && next === "*") {
      i += 2;
      col += 2;
      while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) {
        if (code[i] === "\n") {
          line += 1;
          col = 1;
        } else {
          col += 1;
        }
        i += 1;
      }
      i += 2;
      col += 2;
      continue;
    }

    // Strings (including Python triple quotes)
    if (ch === '"' || ch === "'") {
      const triple = isPython && code.slice(i, i + 3) === ch.repeat(3);
      const quote = triple ? ch.repeat(3) : ch;
      i += quote.length;
      col += quote.length;
      while (i < code.length) {
        if (code[i] === "\\") {
          if (code[i + 1] === "\n") {
            line += 1;
            col = 1;
          } else {
            col += 2;
          }
          i += 2;
          continue;
        }
        if (triple ? code.slice(i, i + 3) === quote : code[i] === quote) {
          i += quote.length;
          col += quote.length;
          break;
        }
        if (code[i] === "\n") {
          line += 1;
          col = 1;
          i += 1;
          if (!triple) break;
          continue;
        }
        i += 1;
        col += 1;
      }
      continue;
    }

    // Brackets
    if (OPEN_TO_CLOSE[ch]) {
      stack.push({ ch, line, col });
    } else if (CLOSE_TO_OPEN[ch]) {
      const top = stack[stack.length - 1];
      if (!top) {
        errors.push(`Dư dấu đóng '${ch}' tại dòng ${line}, cột ${col}.`);
      } else if (top.ch !== CLOSE_TO_OPEN[ch]) {
        errors.push(
          `Dấu đóng '${ch}' tại dòng ${line}, cột ${col} không khớp với '${top.ch}' (dòng ${top.line}, cột ${top.col}).`,
        );
        stack.pop();
      } else {
        stack.pop();
      }
    }

    i += 1;
    col += 1;
  }

  for (const unclosed of stack) {
    errors.push(
      `Thiếu dấu đóng '${OPEN_TO_CLOSE[unclosed.ch]}' cho '${unclosed.ch}' tại dòng ${unclosed.line}, cột ${unclosed.col}.`,
    );
  }

  return { ok: errors.length === 0, errors };
}
