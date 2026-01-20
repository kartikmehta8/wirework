import { schedule } from "./scheduler.js";

export class Widget {
  constructor({ key } = {}) {
    this.key = key ?? null;
  }

  createElement() {
    throw new Error("Widget.createElement() not implemented");
  }
}

export class StatelessWidget extends Widget {
  build(_ctx) {
    throw new Error("StatelessWidget.build(ctx) not implemented");
  }

  createElement() {
    return new StatelessElement(this);
  }
}

export class StatefulWidget extends Widget {
  createState() {
    throw new Error("StatefulWidget.createState() not implemented");
  }

  createElement() {
    return new StatefulElement(this);
  }
}

export class State {
  constructor() {
    this._element = null;
    this._mounted = false;
  }

  initState() {}
  dispose() {}

  setState(mutator) {
    if (!this._mounted) return;
    if (typeof mutator === "function") mutator();
    this._element._markNeedsBuild();
  }

  build(_ctx) {
    throw new Error("State.build(ctx) not implemented");
  }
}

export function Text(value, opts = {}) {
  return new TextWidget({ value, key: opts.key });
}

export function Fragment(children, opts = {}) {
  return new FragmentWidget({ children, key: opts.key });
}

export function Dom(tag, props, children, opts = {}) {
  return new DomWidget({ tag, props, children, key: opts.key });
}

class BuildContext {
  constructor(element) {
    this.element = element;
  }
}

class Element {
  constructor(widget) {
    this.widget = widget;
    this.parent = null;
    this.parentDom = null;
    this.start = null;
    this.end = null;
  }

  mount(parentDom, beforeNode) {
    this.parentDom = parentDom;
    this.start = document.createComment(`ww:${this.constructor.name}:start`);
    this.end = document.createComment(`ww:${this.constructor.name}:end`);
    parentDom.insertBefore(this.end, beforeNode ?? null);
    parentDom.insertBefore(this.start, this.end);
    this.onMount();
  }

  onMount() {}

  update(nextWidget) {
    this.widget = nextWidget;
    this.onUpdate();
  }

  onUpdate() {}

  unmount() {
    this.onUnmount();
    this.removeRange();
  }

  onUnmount() {}

  removeRange() {
    if (!this.parentDom || !this.start || !this.end) return;
    let node = this.start;
    while (node) {
      const next = node.nextSibling;
      node.remove();
      if (node === this.end) break;
      node = next;
    }
    this.parentDom = null;
    this.start = null;
    this.end = null;
  }

  get firstNode() {
    return this.start;
  }

  get lastNode() {
    return this.end;
  }
}

class TextWidget extends Widget {
  constructor({ value, key } = {}) {
    super({ key });
    this.value = value ?? "";
  }

  createElement() {
    return new TextElement(this);
  }
}

class TextElement extends Element {
  onMount() {
    this.node = document.createTextNode("");
    this.parentDom.insertBefore(this.node, this.end);
    this._apply();
  }

  onUpdate() {
    this._apply();
  }

  _apply() {
    const v = typeof this.widget.value === "function" ? this.widget.value() : this.widget.value;
    this.node.nodeValue = v == null ? "" : String(v);
  }

  onUnmount() {
    this.node?.remove();
    this.node = null;
  }
}

class DomWidget extends Widget {
  constructor({ tag, props, children, key } = {}) {
    super({ key });
    this.tag = tag;
    this.props = props || {};
    this.children = children || [];
  }

  createElement() {
    return new DomElement(this);
  }
}

class DomElement extends Element {
  onMount() {
    this.node = document.createElement(this.widget.tag);
    this.parentDom.insertBefore(this.node, this.end);
    this._applyProps({}, this.widget.props);
    this._mountChildren(this.widget.children);
  }

  onUpdate() {
    const prevProps = this._prevProps || {};
    const nextProps = this.widget.props || {};
    this._applyProps(prevProps, nextProps);
    this._prevProps = nextProps;
    this._updateChildren(this.widget.children || []);
  }

  _applyProps(prevProps, nextProps) {
    this._prevProps = nextProps;
    this._listeners ||= new Map();

    for (const key of Object.keys(prevProps)) {
      if (key in nextProps) continue;
      if (key.startsWith("on") && typeof prevProps[key] === "function") {
        const eventName = key.slice(2).toLowerCase();
        const prev = this._listeners.get(key);
        if (prev) this.node.removeEventListener(eventName, prev);
        this._listeners.delete(key);
        continue;
      }
      if (key === "class") {
        this.node.className = "";
        continue;
      }
      if (key === "style") {
        this.node.removeAttribute("style");
        continue;
      }
      this.node.removeAttribute(key);
    }

    for (const [key, value] of Object.entries(nextProps)) {
      if (key === "ref" && typeof value === "function") {
        value(this.node);
        continue;
      }

      if (key.startsWith("on") && typeof value === "function") {
        const eventName = key.slice(2).toLowerCase();
        const prev = this._listeners.get(key);
        if (prev) this.node.removeEventListener(eventName, prev);
        this.node.addEventListener(eventName, value);
        this._listeners.set(key, value);
        continue;
      }

      if (key === "class") {
        this.node.className = value || "";
        continue;
      }

      if (key === "style" && value && typeof value === "object") {
        for (const [styleKey, styleVal] of Object.entries(value)) {
          this.node.style[styleKey] = styleVal == null ? "" : String(styleVal);
        }
        continue;
      }

      if (key === "value") {
        this.node.value = value ?? "";
        continue;
      }

      if (value == null || value === false) this.node.removeAttribute(key);
      else this.node.setAttribute(key, String(value));
    }
  }

  _mountChildren(children) {
    this._childrenEl = new FragmentWidget({ children }).createElement();
    this._childrenEl.mount(this.node, null);
  }

  _updateChildren(children) {
    this._childrenEl.update(new FragmentWidget({ children }));
  }

  onUnmount() {
    this._childrenEl?.unmount();
    this._childrenEl = null;
    this.node?.remove();
    this.node = null;
  }
}

class FragmentWidget extends Widget {
  constructor({ children, key } = {}) {
    super({ key });
    this.children = children || [];
  }

  createElement() {
    return new FragmentElement(this);
  }
}

class FragmentElement extends Element {
  onMount() {
    this.children = [];
    this._reconcile(this.widget.children || []);
  }

  onUpdate() {
    this._reconcile(this.widget.children || []);
  }

  onUnmount() {
    for (const child of this.children) child.unmount();
    this.children = [];
  }

  _reconcile(nextWidgets) {
    const parentDom = this.parentDom;
    if (!parentDom) return;

    const old = this.children || [];
    const oldKeyed = new Map();
    for (const el of old) {
      const key = el.widget?.key;
      if (key != null) oldKeyed.set(key, el);
    }

    const next = [];
    let scanIndex = 0;

    for (let i = 0; i < nextWidgets.length; i++) {
      const w = normalizeWidget(nextWidgets[i]);
      const key = w?.key ?? null;

      let reused = null;
      if (key != null) {
        const candidate = oldKeyed.get(key);
        if (candidate && canUpdate(candidate.widget, w)) reused = candidate;
      } else {
        while (scanIndex < old.length && old[scanIndex].widget?.key != null) scanIndex++;
        const candidate = old[scanIndex];
        if (candidate && candidate.widget?.key == null && canUpdate(candidate.widget, w)) {
          reused = candidate;
          scanIndex++;
        }
      }

      if (reused) {
        reused.update(w);
        next.push(reused);
      } else {
        const el = createElement(w);
        el.parent = this;
        const before = this._beforeNodeForIndex(next, i);
        el.mount(parentDom, before);
        next.push(el);
      }
    }

    const nextSet = new Set(next);
    for (const el of old) {
      if (!nextSet.has(el)) el.unmount();
    }

    let cursor = this.start.nextSibling;
    for (const el of next) {
      if (el.firstNode !== cursor) moveRange(parentDom, el.firstNode, el.lastNode, cursor || this.end);
      cursor = el.lastNode.nextSibling;
    }

    this.children = next;
  }

  _beforeNodeForIndex(next, i) {
    if (i === 0) return this.end;
    const prev = next[i - 1];
    return prev?.lastNode?.nextSibling ?? this.end;
  }
}

class StatelessElement extends Element {
  onMount() {
    this.child = null;
    this._rebuild();
  }

  onUpdate() {
    this._rebuild();
  }

  onUnmount() {
    this.child?.unmount();
    this.child = null;
  }

  _rebuild() {
    const ctx = new BuildContext(this);
    const built = normalizeWidget(this.widget.build(ctx));
    this.child = updateChild(this, this.child, built, this.end);
  }
}

class StatefulElement extends Element {
  onMount() {
    this.child = null;
    this._dirty = false;
    this.state = this.widget.createState();
    this.state._element = this;
    this.state._mounted = true;
    this.state.widget = this.widget;
    this.state.initState?.();
    this._rebuild();
  }

  onUpdate() {
    if (this.state) this.state.widget = this.widget;
    this._rebuild();
  }

  onUnmount() {
    this.state?._mounted && this.state.dispose?.();
    if (this.state) this.state._mounted = false;
    this.child?.unmount();
    this.child = null;
  }

  _markNeedsBuild() {
    if (this._dirty) return;
    this._dirty = true;
    schedule(() => {
      if (!this.parentDom) return;
      this._dirty = false;
      this._rebuild();
    });
  }

  _rebuild() {
    const ctx = new BuildContext(this);
    const built = normalizeWidget(this.state.build(ctx));
    this.child = updateChild(this, this.child, built, this.end);
  }
}

function normalizeWidget(w) {
  if (w == null || w === false) return Text("");
  if (typeof w === "string" || typeof w === "number") return Text(String(w));
  return w;
}

function canUpdate(a, b) {
  if (!a || !b) return false;
  return a.constructor === b.constructor && (a.key ?? null) === (b.key ?? null);
}

function createElement(widget) {
  const w = normalizeWidget(widget);
  if (!w || typeof w.createElement !== "function") {
    throw new Error("Invalid widget in tree");
  }
  return w.createElement();
}

function updateChild(parentEl, prevChild, nextWidget, beforeNode) {
  if (!prevChild) {
    const el = createElement(nextWidget);
    el.parent = parentEl;
    el.mount(parentEl.parentDom, beforeNode);
    return el;
  }

  if (canUpdate(prevChild.widget, nextWidget)) {
    prevChild.update(nextWidget);
    return prevChild;
  }

  prevChild.unmount();
  const el = createElement(nextWidget);
  el.parent = parentEl;
  el.mount(parentEl.parentDom, beforeNode);
  return el;
}

function moveRange(parentDom, startNode, endNode, beforeNode) {
  if (!parentDom || !startNode || !endNode) return;
  if (beforeNode) {
    for (let n = startNode; n; n = n.nextSibling) {
      if (n === beforeNode) return;
      if (n === endNode) break;
    }
  }
  let node = startNode;
  while (node) {
    const next = node.nextSibling;
    parentDom.insertBefore(node, beforeNode ?? null);
    if (node === endNode) break;
    node = next;
  }
}
