// Explorer launcher: installs, checks and removes the small program that
// lets a file manager open its folder as a new Herdr tab (the File Explorer
// address bar on Windows, a right-click entry on Linux, a Finder app on
// macOS). Opened as a dialog: "Explorer launcher" in the command palette,
// or `mod.open explorer-launcher`.
//
// Opening it only reads what is installed. Install and Uninstall run the
// scripts in this folder's windows/, linux/ or macos/ subfolder, which
// write outside this folder (see RECIPE.md).

import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, home, appHome, window, theme, props, closeOverlay, checking, nextCommand } from "herdr";

// This folder's name under mods/. Change it here if the folder is renamed.
const NAME = "explorer-launcher";
const APP_PATHS = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\herdr.exe";

const PLATFORMS = {
  windows: {
    label: "Windows",
    use: ["File Explorer: click the address bar, type herdr, press Enter.", "Command Prompt: type start herdr."],
    changes: "Install compiles herdr.exe into ~\\.local\\bin and adds one App Paths entry for your user. No admin rights.",
  },
  linux: {
    label: "Linux",
    use: ["Files (Nautilus): right-click, Scripts, Open in Herdr.", "Dolphin: right-click a folder, Open in Herdr.", "Terminal: herdr-open"],
    changes: "Install copies herdr-open into ~/.local/bin and adds an entry to the file managers it finds.",
  },
  macos: {
    label: "macOS",
    use: ["Finder: run Open in Herdr from the toolbar or Spotlight.", "Terminal: herdr-open"],
    changes: "Install copies herdr-open into ~/.local/bin and builds ~/Applications/Open in Herdr.app.",
  },
};

const STATES = {
  yes: "Installed",
  no: "Not installed",
  checking: "Checking",
  unknown: "Not checked",
  error: "Could not check",
};

const scripts = (os) => [appHome(), "mods", NAME, os].join(os === "windows" ? "\\" : "/");

// Read-only: is the launcher there?
async function installed(os) {
  if (os === "windows") {
    const file = await exec("where.exe", ["/q", `${home()}\\.local\\bin:herdr.exe`]);
    const key = await exec("reg.exe", ["query", APP_PATHS, "/ve"]);
    return file.code === 0 && key.code === 0;
  }
  const r = await exec("sh", ["-c", 'test -x "$HOME/.local/bin/herdr-open"']);
  return r.code === 0;
}

// The script's file name is the only argument and the folder is the cwd,
// so a home folder with spaces needs no quoting.
function command(os, action) {
  if (os === "windows") return ["cmd.exe", ["/d", "/c", `${action}.cmd`]];
  return ["sh", [`${action}.sh`]];
}

// The last lines a script printed, with the home folder shown as ~.
const tidy = (text) =>
  text
    .split(home())
    .join("~")
    .split("\n")
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .slice(-6);

export default class ExplorerLauncher extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
    this.os = window()?.platform ?? null;
    this.state = "unknown";
    this.busy = null;
    this.output = [];
    this.failed = false;
    if (checking()) return;
    this.refresh(cx);
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (c === "install" || c === "uninstall") this.act(c, cx);
        else if (c === "refresh") this.refresh(cx);
      }
    });
  }

  refresh(cx) {
    if (!PLATFORMS[this.os] || this.busy) return;
    this.state = "checking";
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        this.state = (await installed(this.os)) ? "yes" : "no";
      } catch (e) {
        this.state = "error";
        this.failed = true;
        this.output = tidy(String(e?.message ?? e));
      }
      cx.notify();
    });
  }

  act(action, cx) {
    if (!PLATFORMS[this.os] || this.busy) return;
    this.busy = action;
    this.output = [];
    this.failed = false;
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        const [program, args] = command(this.os, action);
        const r = await exec(program, args, { cwd: scripts(this.os), timeout: 120000 });
        this.failed = r.code !== 0;
        this.output = tidy(`${r.stdout}\n${r.stderr}`);
        if (this.failed && !this.output.length) this.output = [`${action} stopped with exit code ${r.code}.`];
        this.state = (await installed(this.os)) ? "yes" : "no";
      } catch (e) {
        this.failed = true;
        this.output = tidy(String(e?.message ?? e));
      }
      this.busy = null;
      cx.notify();
    });
  }

  close() {
    const id = props()?.overlay;
    if (id) closeOverlay(id);
  }

  render(cx) {
    const t = theme();
    const p = PLATFORMS[this.os];
    const working = this.busy !== null;
    const status = working ? (this.busy === "install" ? "Installing" : "Removing") : STATES[this.state];
    const dot = working ? t.working : this.state === "yes" ? t.done : this.state === "error" ? t.blocked : t.dim;

    const button = (id, label, primary, onClick) =>
      h_flex()
        .id(id)
        .h(32)
        .px(14)
        .items_center()
        .rounded(8)
        .border_1()
        .border_color(primary ? t.solid : t.input)
        .bg(primary ? t.solid : t.raised)
        .text_color(primary ? t.solid_foreground : t.foreground)
        .when(working, (el) => el.opacity(0.5))
        .when(!working, (el) => el.cursor_pointer().hover((s) => s.opacity(0.88)).on_click(onClick))
        .child(label);

    const line = (text, color) => div().text_size(12.5).line_height("19px").text_color(color).child(text);

    return v_flex()
      .id("explorer-launcher")
      .track_focus(this.handle)
      .on_key_down((e, cx) => {
        if (e.key !== "escape") return;
        this.close();
        cx.stop_propagation();
      })
      .w_full()
      .min_h(0)
      .p(18)
      .gap(12)
      .bg(t.popover)
      .text_size(13)
      .text_color(t.foreground)
      .child(
        h_flex()
          .items_center()
          .child(div().flex_1().text_size(15).font_semibold().child("Explorer launcher"))
          .child(div().id("el-esc").px(6).py(2).rounded(5).text_size(11).text_color(t.dim).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground)).on_click(() => this.close()).child("Esc")),
      )
      .child(line("Opens the folder shown in your file manager as a new tab in Herdr.", t.muted))
      .when(!p, (el) => el.child(line("This needs a Herdr window on Windows, Linux or macOS.", t.dim)))
      .when(!!p, (el) =>
        el
          .child(
            h_flex()
              .h(36)
              .px(12)
              .gap(10)
              .items_center()
              .rounded(8)
              .bg(t.surface)
              .border_1()
              .border_color(t.border)
              .child(div().w(8).h(8).rounded(4).bg(dot))
              .child(div().flex_1().font_medium().child(status))
              .child(div().text_size(11.5).text_color(t.dim).child(p.label)),
          )
          .child(
            v_flex()
              .gap(2)
              .child(div().pb(2).text_size(11.5).font_medium().text_color(t.dim).child("How to use it"))
              .children(p.use.map((text) => line(text, t.foreground))),
          )
          .child(line(p.changes, t.dim))
          .when(this.output.length > 0, (el) =>
            el.child(
              v_flex()
                .px(12)
                .py(8)
                .rounded(8)
                .bg(t.surface)
                .border_1()
                .border_color(this.failed ? t.blocked : t.border)
                .children(this.output.map((text) => line(text, this.failed ? t.foreground : t.muted))),
            ),
          ),
      )
      .child(
        h_flex()
          .pt(2)
          .gap(8)
          .items_center()
          .text_size(12)
          .when(!!p && this.state === "yes", (el) => el.child(button("el-uninstall", "Uninstall", false, (_e, cx) => this.act("uninstall", cx))))
          .child(div().flex_1())
          .child(
            h_flex()
              .id("el-close")
              .h(32)
              .px(14)
              .items_center()
              .rounded(8)
              .border_1()
              .border_color(t.input)
              .bg(t.raised)
              .cursor_pointer()
              .hover((s) => s.opacity(0.88))
              .on_click(() => this.close())
              .child("Close"),
          )
          .when(!!p, (el) => el.child(button("el-install", this.state === "yes" ? "Reinstall" : "Install", true, (_e, cx) => this.act("install", cx)))),
      );
  }
}
