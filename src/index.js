import "./styles.scss";
import { createApp } from "./framework/index.js";
import { DemoApp } from "./app.js";

const root = document.getElementById("app");
if (!root) throw new Error("Missing #app root");

let app = null;
let DemoAppWidget = DemoApp;

function mount() {
  app = createApp(root, new DemoAppWidget());
}

mount();

if (import.meta.hot) {
  import.meta.hot.accept("./app.js", (newModule) => {
    DemoAppWidget = newModule.DemoApp;
    app?.unmount?.();
    mount();
  });

  import.meta.hot.dispose(() => {
    app?.unmount?.();
    app = null;
  });
}
