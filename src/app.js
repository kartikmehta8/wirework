import {
  Dom,
  Text,
  StatefulWidget,
  State,
  Row,
  Button,
  Card,
  Input,
  Pill,
  List,
  ListTile,
  Scaffold
} from "./framework/index.js";

function uid() {
  return Math.random().toString(16).slice(2);
}

export class DemoApp extends StatefulWidget {
  createState() {
    return new DemoAppState();
  }
}

class DemoAppState extends State {
  initState() {
    this.count = 0;
    this.draft = "";
    this.items = [
      { id: uid(), title: "Widget tree", subtitle: "build() returns widgets, not DOM" },
      { id: uid(), title: "Element tree", subtitle: "mounted elements preserve state" }
    ];
  }

  addItem() {
    const title = this.draft.trim();
    if (!title) return;
    this.items = [{ id: uid(), title, subtitle: "added right now" }, ...this.items];
    this.draft = "";
  }

  removeItem(id) {
    this.items = this.items.filter((x) => x.id !== id);
  }

  build() {
    const doubled = this.count * 2;

    const counterCard = Card([
      Dom("h2", {}, [Text("Counter (StatefulWidget)")]),
      Row([
        Button("−", {
          onClick: () => this.setState(() => (this.count -= 1)),
          variant: "ghost"
        }),
        Dom("div", { class: "ww-kpi" }, [
          Dom("div", { class: "big ww-mono" }, [Text(String(this.count))]),
          Dom("div", { class: "label" }, [Text("rebuilds the widget subtree")])
        ]),
        Button("+", {
          onClick: () => this.setState(() => (this.count += 1)),
          variant: "primary"
        })
      ]),
      Dom("p", { class: "ww-note" }, [
        Text("Derived in build(): "),
        Dom("span", { class: "ww-code" }, [Text(String(doubled))])
      ])
    ]);

    const listCard = Card([
      Dom("h2", {}, [Text("Keyed list")]),
      Row([
        Input({
          placeholder: "Add a new tile…",
          value: this.draft,
          onInput: (v) =>
            this.setState(() => {
              this.draft = v;
            })
        }),
        Button("Add", {
          variant: "primary",
          onClick: () => this.setState(() => this.addItem())
        })
      ]),
      List(
        this.items.map((item) =>
          ListTile({
            key: item.id,
            title: item.title,
            subtitle: item.subtitle,
            onRemove: () => this.setState(() => this.removeItem(item.id))
          })
        )
      )
    ]);

    const aboutCard = Card([
      Dom("h2", {}, [Text("Flutter-style idea in JS")]),
      Dom("p", { class: "ww-note" }, [
        Text("You write "),
        Dom("span", { class: "ww-code" }, [Text("build()")]),
        Text(
          " methods that return a widget tree. The runtime keeps an element tree, so state lives outside the ephemeral widgets."
        )
      ]),
      Dom("p", { class: "ww-note" }, [
        Text(
          "This PoC focuses on the core loop: build → reconcile → patch DOM. No templates, no JSX, minimal surface area."
        )
      ])
    ]);

    return Scaffold({
      title: "Wirework Widgets",
      right: Pill([
        Dom("span", { class: "ww-mono" }, [Text("count:")]),
        Dom("span", { class: "ww-code" }, [Text(String(this.count))])
      ]),
      body: Dom("div", { class: "ww-grid" }, [counterCard, listCard, aboutCard])
    });
  }
}
