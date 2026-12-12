# Explorer launcher

A small dialog in Herdr that installs, checks and removes a launcher for your file manager. Once installed, the folder you are looking at in File Explorer, Files, Dolphin or Finder opens as a new Herdr tab: on Windows you type `herdr` in the address bar. The dialog shows whether the launcher is installed, how to use it on your system, and what the last install printed.

![Explorer launcher](preview.png)

## What you see

A centered dialog, 520 px wide and as tall as its content, on the theme's `popover` color with 18 px padding and 12 px between rows. Text is 13 px. From top to bottom:

- **Title row.** "Explorer launcher" in 15 px semibold on the left. "Esc" in 11 px `dim` on the right; it is a button.
- **Description.** One line in `muted`, 12.5 px with a 19 px line height: "Opens the folder shown in your file manager as a new tab in Herdr."
- **Status row.** 36 px high, `surface` background, 1 px `border`, 8 px corners. An 8 px round dot, then the state in medium weight, then the system name ("Windows", "Linux" or "macOS") in 11.5 px `dim` on the right.
- **How to use it.** A small `dim` heading and one line per way to start the launcher on this system, in `foreground`. Windows shows two lines (address bar, Command Prompt), Linux three (Files, Dolphin, terminal), macOS two (Finder, terminal).
- **What Install changes.** One sentence in `dim` naming the files and settings Install writes.
- **Output box.** Only after Install or Uninstall has run: up to the last 6 lines the script printed, in `muted`, in a `surface` box with 8 px corners. The home folder is shown as `~`. When the script failed the border is `blocked` and the text is `foreground`.
- **Button row.** "Uninstall" on the left, only while the launcher is installed. "Close" and the primary button on the right. The primary button reads "Install", or "Reinstall" when the launcher is already there. Buttons are 32 px high with 14 px side padding and 8 px corners; the primary one uses `solid` and `solid_foreground`, the others `raised` with an `input` border.

The mod has no place in the layout. It opens from the command palette entry "Explorer launcher".

## How it behaves

- Opening the dialog checks whether the launcher is installed and changes nothing. The status reads "Checking", then "Installed" (dot in `done`) or "Not installed" (dot in `dim`). If the check itself cannot run it reads "Could not check" (dot in `blocked`) and the reason appears in the output box.
- **Install** runs this system's install script. The status reads "Installing" with the dot in `working`, and the Uninstall and primary buttons dim and stop responding until it ends. Then the output box shows what the script printed and the status is checked again.
- **Uninstall** runs this system's uninstall script the same way, with the status "Removing". Afterwards the Uninstall button is gone and the primary button reads "Install".
- **Reinstall** is Install run again. The install scripts are safe to repeat.
- **Close**, the "Esc" button and the Escape key close the dialog. A click beside the dialog closes it too.
- The dialog does not follow agent status and has no hover behavior beyond the buttons dimming slightly under the pointer.
- While the dialog is open it also answers three mod commands: `explorer-launcher.install`, `explorer-launcher.uninstall` and `explorer-launcher.refresh`. They do what the buttons do and are not bound to any key.
- Once installed, the launcher itself works without the dialog. Every run opens a new tab in the space selected in Herdr, even when another tab is already in that folder. If the Herdr window is closed it starts Herdr and asks again every 2 seconds, up to 10 times. Extra arguments go to `tab.new` unchanged.

## Built from

`mods/explorer-launcher/` holds the mod and everything it installs:

- `mod.json`: `"place": "none"`, `"title": "Explorer launcher"`, `"overlay": { "kind": "dialog", "width": 520 }` and one `palette` entry that runs `mod.open {name: "explorer-launcher"}`.
- `main.js`: one `View`. From `herdr` it uses `exec`, `home`, `appHome`, `window` (for the platform), `theme`, `props`, `closeOverlay`, `checking` and `nextCommand`. It calls no app command with `run`, does not use `hc`, `fetch` or `writeTextFile`, and reads no agent data.
- The check, read-only. Windows: `where.exe /q <home>\.local\bin:herdr.exe` and `reg.exe query "HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\herdr.exe" /ve`; both must exit 0. Linux and macOS: `sh -c 'test -x "$HOME/.local/bin/herdr-open"'`.
- Install and Uninstall. Windows: `cmd.exe /d /c install.cmd` (or `uninstall.cmd`) with the working directory set to this mod's `windows` folder. Linux and macOS: `sh install.sh` (or `uninstall.sh`) in the `linux` or `macos` folder. The timeout is 120 seconds.
- `windows/herdr.cs`: a C# program compiled as a windowless `.exe` (`/target:winexe`). It uses the current directory as the folder, looks for `herdr-app.exe` in `%LOCALAPPDATA%\Programs\herdr-app\` and falls back to `PATH`, runs `herdr-app do tab.new --folder <folder>`, and brings the window forward with `ShowWindow` and `SetForegroundWindow` from `user32.dll`.
- `windows/install.cmd`: compiles `herdr.cs` with `csc.exe` from .NET Framework 4.x (ships with Windows), writes `%USERPROFILE%\.local\bin\herdr.exe`, and sets the default value of the `App Paths\herdr.exe` key for the current user to that path. No admin rights.
- `unix/herdr-open`: a POSIX `sh` script shared by Linux and macOS. It finds `herdr-app` from `HERDR_APP_BIN`, then `PATH`, then `~/.local/bin/herdr-app`. It takes the folder from its first argument, then from `NAUTILUS_SCRIPT_SELECTED_FILE_PATHS`, then from `$PWD`, and runs the same `tab.new` command.
- `linux/install.sh`: copies `herdr-open` to `~/.local/bin`. When `nautilus` exists it links `~/.local/share/nautilus/scripts/Open in Herdr` to it. When `dolphin` exists it writes the service menu `~/.local/share/kio/servicemenus/herdr-open.desktop` and makes it executable.
- `macos/install.sh`: copies `herdr-open` to `~/.local/bin` and builds `~/Applications/Open in Herdr.app` with `osacompile` from `macos/open-in-herdr.applescript`, which asks Finder for the folder of its front window.
- Each system has an uninstall script that removes exactly what its installer wrote.

So this mod runs programs and writes outside its own folder, but only after Install or Uninstall is chosen. It does not use the network. `preview.png` is a screenshot of the dialog taken in Herdr on Windows 11, cropped to the dialog and set on a plain background.

## Watch out

- **The folder name is in the code.** `main.js` finds its scripts at `<appHome>/mods/explorer-launcher/`. If the folder is renamed, change the `NAME` constant at the top of `main.js` and the `name` in the `mod.json` palette entry.
- **Guard the check with `checking()`.** `init()` runs for real during `herdr-app check`, and `window()` is null there. Return before the first `exec`, and render a plain line when there is no platform.
- **Pass the script as a bare file name and set `cwd`.** A home folder with a space in it then needs no quoting inside `cmd.exe /c`.
- **A `.cmd` or `.bat` named `herdr` does not work on Windows.** The File Explorer address bar does not run batch files from `PATH`; it treats the word as a web address and opens the browser. It runs an `.exe` registered under `App Paths`, which is why the launcher is a compiled program.
- **A subfolder named `herdr` wins on Windows.** In a folder that contains one, typing `herdr` opens that subfolder. Typing `herdr.exe` runs the launcher.
- **`herdr.exe` is also the name of the Herdr terminal UI.** If both are installed, a terminal runs whichever comes first on `PATH`. The address bar and `start herdr` follow `App Paths`.
- **The launcher must be windowless.** A console program flashes a black window each time.
- **Do not reuse a tab already in the folder.** An earlier build switched to the existing tab. It was removed on purpose: people run several agents, or an agent next to a dev server, in the same folder.
- **The install scripts must keep their line endings.** `.cmd` files need CRLF and the shell scripts LF.
- **Tested only in part.** On Windows 11 with herdr-app 0.1.21 the dialog, the check, Install and Uninstall were run in the real app through the mod's commands; the buttons were not clicked with a mouse during testing. On Linux and macOS the dialog has never been opened: the install scripts were run under `dash` on Ubuntu with a stand-in for `herdr-app`, and nothing has been run on a Mac.

## Done when

- `herdr-app check` passes on the mod folder.
- The command palette lists "Explorer launcher", and choosing it opens the dialog.
- With the launcher installed the status reads "Installed" and the buttons are Uninstall, Close and Reinstall.
- Uninstall removes `%USERPROFILE%\.local\bin\herdr.exe` and the `App Paths\herdr.exe` key; the status then reads "Not installed" and the output box shows the script's last line.
- Install writes both again, the status reads "Installed", and the output box shows the path with the home folder as `~`.
- After Install on Windows, typing `herdr` in the File Explorer address bar, or `start herdr` in a Command Prompt, opens exactly one new tab whose terminal is in that folder.
- No console window flashes while the dialog checks, installs or uninstalls.
- Close, "Esc" and the Escape key each close the dialog.
