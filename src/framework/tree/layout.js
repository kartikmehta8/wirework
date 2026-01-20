import { Dom, Widget } from "./core.js";

function joinClass(a, b) {
  const x = (a || "").trim();
  const y = (b || "").trim();
  if (!x) return y;
  if (!y) return x;
  return `${x} ${y}`;
}

function mergeStyle(a, b) {
  return { ...(a || {}), ...(b || {}) };
}

export function Row(children, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom("div", { ...(props || {}), class: joinClass("ww-row", className), style }, children, { key });
}

export function Column(children, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom("div", { ...(props || {}), class: joinClass("ww-col", className), style }, children, { key });
}

export function Spacer(size = 12, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom(
    "div",
    {
      ...(props || {}),
      class: joinClass("ww-spacer", className),
      style: mergeStyle({ height: `${size}px` }, style)
    },
    [],
    { key }
  );
}

export function Container(child, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom("div", { ...(props || {}), class: joinClass("ww-container", className), style }, [child], {
    key
  });
}

export class Padding extends Widget {
  constructor({ child, all = 0, x = null, y = null, class: className = null, style = null, key } = {}) {
    super({ key });
    this.child = child;
    this.all = all;
    this.x = x;
    this.y = y;
    this.className = className;
    this.style = style;
  }

  createElement() {
    return Dom(
      "div",
      {
        style: {
          padding: `${this.y ?? this.all}px ${this.x ?? this.all}px`,
          ...(this.style || {})
        },
        class: this.className || ""
      },
      [this.child],
      { key: this.key }
    ).createElement();
  }
}

export { Fragment } from "./core.js";
