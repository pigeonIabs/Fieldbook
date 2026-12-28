// SPDX-License-Identifier: AGPL-3.0-only
// Bundle the editor into the HTML resource embedded in Fieldbook.exe.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";

const project = fileURLToPath(new URL("../", import.meta.url));
const input = resolve(project, "src");
const output = resolve(project, "dist", "Fieldbook.raw.html");
const read = path => readFile(resolve(input, path), "utf8");

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/^\s+|\s+$/g, "");
}

// Lexer-aware JS minifier: strips comments and non-significant whitespace while
// preserving strings, nested template literals, regex literals, and ASI newlines.
function minifyJs(src) {
  const n = src.length;
  let out = "", i = 0, prevTok = "", prevWord = "", pendingSpace = false, pendingNl = false;
  const tplStack = [];
  const isId = c => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36 || c > 127;
  const regexPrevWords = new Set(["return","throw","case","in","of","typeof","void","delete","new","else","do","yield","await"]);
  const regexPrevToks = new Set(["","(","[","{",",",";",":","?","=","!","&","|","^","~","+","-","*","%","<",">","\n"]);
  const noAsiEnd = new Set(["","(","[","{",",",";",":","?","=","!","&","|","^","~","*","%","<",">","."]);

  function emitSpaceBefore(ch) {
    if (!out.length) { pendingSpace = pendingNl = false; return; }
    const last = out.charCodeAt(out.length - 1);
    const next = ch.charCodeAt(0);
    if (pendingNl && !noAsiEnd.has(prevTok) && ch !== "." && ch !== "?" && ch !== ":" && ch !== ")" && ch !== "]" && ch !== "}" && ch !== "," && ch !== ";") {
      out += "\n";
    } else if (pendingSpace || pendingNl) {
      if ((isId(last) && isId(next)) || (last === 43 && next === 43) || (last === 45 && next === 45) || (last === 47 && next === 47)) {
        out += " ";
      }
    }
    pendingSpace = pendingNl = false;
  }

  function scanTemplateChunk() {
    while (i < n) {
      const c = src[i];
      if (c === "\\") { out += src[i] + (src[i + 1] ?? ""); i += 2; continue; }
      if (c === "`") { out += "`"; i++; prevTok = "`"; prevWord = ""; return; }
      if (c === "$" && src[i + 1] === "{") {
        out += "${"; i += 2;
        tplStack.push(1);
        prevTok = "{"; prevWord = "";
        return;
      }
      // Collapse HTML template indentation between tags without touching data tables.
      if (c === "\n" && out.endsWith(">")) {
        let j = i + 1;
        while (j < n && (src[j] === " " || src[j] === "\t")) j++;
        if (j < n && (src[j] === "<" || (src[j] === "$" && src[j + 1] === "{"))) { i = j; continue; }
      }
      out += c; i++;
    }
  }

  while (i < n) {
    const c = src[i];
    // Whitespace
    if (c === " " || c === "\t" || c === "\r") { pendingSpace = true; i++; continue; }
    if (c === "\n") { pendingNl = true; i++; continue; }
    // Comments
    if (c === "/" && src[i + 1] === "/") {
      i += 2;
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") pendingNl = true;
        i++;
      }
      i += 2; pendingSpace = true; continue;
    }
    // Template literal end inside ${...}
    if (c === "}" && tplStack.length) {
      const top = tplStack[tplStack.length - 1] - 1;
      if (top === 0) {
        tplStack.pop();
        pendingSpace = pendingNl = false;
        out += "}"; i++;
        scanTemplateChunk();
        continue;
      }
      tplStack[tplStack.length - 1] = top;
    } else if (c === "{" && tplStack.length) {
      tplStack[tplStack.length - 1]++;
    }
    // Strings
    if (c === '"' || c === "'") {
      emitSpaceBefore(c);
      const q = c; out += q; i++;
      while (i < n && src[i] !== q) {
        if (src[i] === "\\") { out += src[i] + (src[i + 1] ?? ""); i += 2; }
        else { out += src[i++]; }
      }
      if (i < n) { out += q; i++; }
      prevTok = q; prevWord = "";
      continue;
    }
    // Template literal start
    if (c === "`") {
      emitSpaceBefore("`");
      out += "`"; i++;
      scanTemplateChunk();
      continue;
    }
    // Regex literal
    if (c === "/" && (regexPrevToks.has(prevTok) || regexPrevWords.has(prevWord))) {
      emitSpaceBefore("/");
      out += "/"; i++;
      let inClass = false;
      while (i < n) {
        const ch = src[i];
        if (ch === "\\") { out += ch + (src[i + 1] ?? ""); i += 2; continue; }
        if (ch === "[") inClass = true;
        else if (ch === "]") inClass = false;
        else if (ch === "/" && !inClass) { out += "/"; i++; break; }
        out += ch; i++;
      }
      while (i < n && /[a-z]/i.test(src[i])) out += src[i++];
      prevTok = ")"; prevWord = "";
      continue;
    }
    // Identifiers / numbers
    if (isId(c.charCodeAt(0))) {
      emitSpaceBefore(c);
      const start = i;
      while (i < n && isId(src.charCodeAt(i))) i++;
      const word = src.slice(start, i);
      out += word;
      prevTok = "id"; prevWord = word;
      continue;
    }
    // Punctuator
    emitSpaceBefore(c);
    out += c; i++;
    prevTok = c; prevWord = "";
  }
  return out;
}

const definitions = [], loaded = new Map();
async function build(name) {
  if (loaded.has(name)) return loaded.get(name);
  let code = await read(name);
  const deps = [...code.matchAll(/^import (\{[^\n]+\}|\* as \w+) from "\.\/([\w.-]+)";$/gm)];
  for (const [line, what, dep] of deps) {
    const { variable, members } = await build(dep);
    if (what.startsWith("{")) {
      for (const key of what.slice(1,-1).split(",").map(s=>s.trim()).filter(Boolean)) {
        if (!members.includes(key)) throw Error(name + " imports " + key + " missing from bundled " + dep);
      }
    }
    code = code.replace(line, "const " + what.replace("* as ", "") + "=" + variable + ";");
  }
  const members = [...code.matchAll(/^export (?:const|class|function|async function) (\w+)/gm)].map(match => match[1]);
  code = code.replace(/^export /gm, "");
  if (/^(?:export|import) /m.test(code)) throw Error("Unsupported import or export in " + name);
  const variable = "m" + loaded.size;
  loaded.set(name, { variable, members });
  definitions.push("const " + variable + "=(()=>{\n" + code + "\nreturn{" + members.join(",") + "}})();");
  return loaded.get(name);
}

await build("app.mjs");
const rawScript = '(()=>{"use strict";\n' + definitions.join("\n") + "\n})();";
const script = minifyJs(rawScript);
// Verify minified JS parses cleanly in V8 before emitting.
new vm.Script(script);

const template = await read("index.html");
const style = minifyCss(await read("style.css"));
const license = await readFile(resolve(project, "LICENSE"), "utf8");
const notice = await readFile(resolve(project, "NOTICE"), "utf8");
const notices = notice + "\n" + license;
if (/<\/script/i.test(notices)) throw Error("Unexpected script terminator in notices.");

const minTemplate = template
  .replace(/>\s+</g, "><")
  .replace("</head>", () => '<script type="text/plain" id="license-text">' + notices + '</script></head>');

const html = minTemplate
  .replace('<link rel="stylesheet" href="style.css">', () => "<style>" + style + "</style>")
  .replace('<script type="module" src="app.mjs"></script>', () => "<script>" + script.replace(/<\/script/gi, "<\\/script") + "</script>");

if (html.includes('href="style.css"') || html.includes('src="app.mjs"')) throw Error("Unresolved resource.");
await mkdir(dirname(output), { recursive: true });
await writeFile(output, html);
console.log("Built " + output + " (" + Buffer.byteLength(html) + " bytes)");
