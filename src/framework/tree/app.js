import { schedule } from "./scheduler.js";

export function createApp(rootDom, rootWidget) {
  let rootElement = null;
  let dirty = false;

  function render() {
    dirty = false;
    if (!rootElement) {
      rootElement = rootWidget.createElement();
      rootElement.mount(rootDom, null);
      return;
    }
    rootElement.update(rootWidget);
  }

  function invalidate() {
    if (dirty) return;
    dirty = true;
    schedule(render);
  }

  render();

  return {
    invalidate,
    unmount() {
      rootElement?.unmount();
      rootElement = null;
    }
  };
}
