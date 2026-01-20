import { Dom, Text } from "./core.js";
import { Column, Row } from "./layout.js";

function joinClass(a, b) {
  const x = (a || "").trim();
  const y = (b || "").trim();
  if (!x) return y;
  if (!y) return x;
  return `${x} ${y}`;
}

export function Card(children, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom("section", { ...(props || {}), class: joinClass("ww-card", className), style }, children, {
    key
  });
}

export function Button(label, opts = {}) {
  const { onClick, variant = "default", class: className, style, key, disabled = false, props } = opts;
  return Dom(
    "button",
    {
      ...(props || {}),
      class: joinClass(`ww-btn ww-btn--${variant}`, className),
      style,
      onClick,
      disabled: disabled ? "true" : null
    },
    [Text(label)],
    { key }
  );
}

export function Input(opts = {}) {
  const { placeholder, value, onInput, ref, class: className, style, key, props } = opts;
  return Dom(
    "input",
    {
      ...(props || {}),
      class: joinClass("ww-input", className),
      style,
      placeholder,
      value: value ?? "",
      onInput: (e) => onInput?.(e.target.value, e),
      ref
    },
    [],
    { key }
  );
}

export function Pill(children, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom("div", { ...(props || {}), class: joinClass("ww-pill", className), style }, children, { key });
}

export function List(children, opts = {}) {
  const { class: className, style, key, props } = opts;
  return Dom("ul", { ...(props || {}), class: joinClass("ww-list", className), style }, children, { key });
}

export function ListTile(opts = {}) {
  const { title, subtitle, trailing, onRemove, key, class: className, style, props } = opts;
  return Dom(
    "li",
    { ...(props || {}), class: joinClass("ww-tile", className), style },
    [
      Column(
        [
          Dom("div", { class: "ww-tile__title" }, [Text(title)]),
          subtitle ? Dom("div", { class: "ww-tile__subtitle" }, [Text(subtitle)]) : null
        ],
        { class: "ww-tile__meta" }
      ),
      trailing ?? (onRemove ? Button("Remove", { onClick: onRemove, variant: "ghost" }) : null)
    ],
    { key }
  );
}

export function AppBar(opts = {}) {
  const {
    title,
    subtitle = "Widget-tree UI framework PoC",
    right,
    class: className,
    style,
    key,
    props
  } = opts;
  return Dom(
    "header",
    { ...(props || {}), class: joinClass("ww-appbar", className), style },
    [
      Column(
        [
          Dom("div", { class: "ww-appbar__title" }, [Text(title)]),
          Dom("div", { class: "ww-appbar__subtitle" }, [Text(subtitle)])
        ],
        { class: "ww-appbar__left" }
      ),
      Dom("div", { class: "ww-appbar__right" }, right ? [right] : [])
    ],
    { key }
  );
}

export function Scaffold(opts = {}) {
  const {
    title,
    subtitle,
    body,
    right,
    key,
    class: className,
    style,
    appBarClass,
    appBarStyle,
    mainClass,
    mainStyle,
    props
  } = opts;
  return Dom(
    "div",
    { ...(props || {}), class: joinClass("ww-app", className), style },
    [
      AppBar({ title, subtitle, right, class: appBarClass, style: appBarStyle }),
      Dom("main", { class: joinClass("ww-main", mainClass), style: mainStyle }, [body])
    ],
    { key }
  );
}

export { Fragment } from "./core.js";
