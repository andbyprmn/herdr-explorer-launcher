# herdr-explorer-launcher

You are looking at a folder in your file manager and want a terminal there in Herdr. On Windows you type `herdr` in the File Explorer address bar; on Linux you right-click and choose **Open in Herdr**; on macOS you click **Open in Herdr** in the Finder toolbar. The Herdr window comes forward with a new tab whose terminal starts in that folder.

![herdr-explorer-launcher](preview.png)

This is a launcher that runs outside Herdr. It adds nothing inside the Herdr window: there is no `main.js`, no `mod.json` and no layout, and nothing is copied into `mods/`. The picture above is a drawing of the flow, not a screenshot.

## What you see

Nothing new in the Herdr window. What changes is in the file manager:

- **Windows.** No new control. The existing File Explorer address bar accepts the word `herdr`. In a Command Prompt, `start herdr` does the same for the current folder.
- **Linux, Files (Nautilus).** A new entry **Open in Herdr** in the right-click menu under **Scripts**.
- **Linux, Dolphin.** A new entry **Open in Herdr** in the right-click menu of a folder, with the `herdr-app` icon.
- **macOS.** An app named **Open in Herdr** in `~/Applications`. The person holds Command and drags it onto the Finder toolbar once; after that it is a toolbar button. It also runs from Spotlight.
- **Linux and macOS terminals.** A command named `herdr-open`.

After any of these, Herdr shows one more tab in the space that is currently selected. The tab's terminal is in the folder the file manager was showing.

## How it behaves

- Every run opens a new tab, even when another tab is already in that folder. Two runs in the same folder give two tabs.
- The folder is the one the file manager is showing. Given a file, it uses the file's parent folder. With no folder (a terminal), it uses the current directory. On macOS with no Finder window open, it uses the home folder.
- If the Herdr window is closed, the launcher starts Herdr, then asks for the tab again every 2 seconds, up to 10 times.
- When the tab is open, the Herdr window comes to the front. On Windows a minimized window is restored first.
- Extra arguments go to `tab.new` unchanged, for example `--focus false` or `--name api`.
- Nothing is shown on success. On Linux a failure started from a file manager shows a desktop notification when `notify-send` exists; from a terminal the reason is printed.
- It does not read agent status and has no keys, hovers or settings.

## Built from

One Herdr command does the work on every system:

```sh
herdr-app do tab.new --folder <folder> [extra arguments]
```

- `windows/herdr.cs`: a C# program compiled as a windowless `.exe` (`/target:winexe`). It uses the current directory as the folder, looks for `herdr-app.exe` in `%LOCALAPPDATA%\Programs\herdr-app\` and falls back to `PATH`, and waits up to 15 seconds for each call. It brings the window forward with `ShowWindow` and `SetForegroundWindow` from `user32.dll`.
- `windows/install.cmd`: compiles `herdr.cs` with `csc.exe` from .NET Framework 4.x (ships with Windows), writes `%USERPROFILE%\.local\bin\herdr.exe`, and sets the default value of `HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\herdr.exe` to that path. No admin rights.
- `unix/herdr-open`: a POSIX `sh` script shared by Linux and macOS. It finds `herdr-app` from `HERDR_APP_BIN`, then `PATH`, then `~/.local/bin/herdr-app`. It takes the folder from its first argument, then from `NAUTILUS_SCRIPT_SELECTED_FILE_PATHS`, then from `$PWD`. On macOS it resolves the `herdr-app` link to its `.app` bundle and runs `open` on the bundle to start Herdr or bring it forward.
- `linux/install.sh`: copies `herdr-open` to `~/.local/bin`. When `nautilus` exists it links `~/.local/share/nautilus/scripts/Open in Herdr` to it. When `dolphin` exists it writes the service menu `~/.local/share/kio/servicemenus/herdr-open.desktop` (`MimeType=inode/directory`, `Exec="…/herdr-open" %f`) and makes it executable.
- `macos/install.sh`: copies `herdr-open` to `~/.local/bin` and builds `~/Applications/Open in Herdr.app` with `osacompile` from `macos/open-in-herdr.applescript`. The script asks Finder for the `target of front Finder window` and passes it to `herdr-open` with `do shell script`.
- Each system has an uninstall script that removes exactly what its installer wrote.
- `preview.png` and the GIFs in `docs/` are drawn by `tools/illustrations/` (an HTML page rendered by headless Chrome).

It does not call `hc`, does not use the network, and does not read or write anything in `~/.config/herdr-app`.

## Watch out

- **A `.cmd` or `.bat` named `herdr` does not work on Windows.** The File Explorer address bar does not run batch files from `PATH`; it treats the word as a web address and opens the browser at `http://herdr/`. It runs an `.exe` registered under `App Paths`, which is why the launcher is a compiled program.
- **A subfolder named `herdr` wins on Windows.** In a folder that contains one, typing `herdr` opens that subfolder and the launcher does not run. Typing `herdr.exe` runs the launcher.
- **`herdr.exe` is also the name of the Herdr terminal UI.** If both are installed, a terminal runs whichever comes first on `PATH`. The address bar follows `App Paths`.
- **The program must be windowless.** A console program flashes a black window each time.
- **Do not try to reuse a tab already in the folder.** An earlier build switched to the existing tab instead of opening a new one. It was removed on purpose: people run several agents, or an agent next to a dev server, in the same folder.
- **Starting Herdr takes a few seconds.** The first `tab.new` fails while the window is closed, so the retry loop is required.
- **The Dolphin service menu must be executable**, or Dolphin ignores it.
- **macOS asks for permission once** before the app may control Finder.
- **Tested only in part.** Windows 11 was tested with the real app (herdr-app 0.1.21). The Linux script was tested under `dash` with a stand-in for `herdr-app`, not on a real desktop. Nothing has been run on a Mac.
- **Network folders are untested.**

## Done when

- Windows: typing `herdr` in the address bar of a folder opens one new tab, and `herdr-app ls` shows a terminal whose folder is that folder.
- Windows: the same works for a folder with spaces in its path and for a drive root.
- Windows: typing `herdr` twice in the same folder gives two tabs.
- Windows: with the Herdr window closed, typing `herdr` starts Herdr and opens exactly one new tab.
- Windows: no console window flashes, and the browser does not open.
- Windows: `start herdr` in a Command Prompt opens one new tab in the current folder, also when `%USERPROFILE%\.local\bin` is not on `PATH`.
- Linux and macOS: `herdr-open` in a folder runs `herdr-app do tab.new --folder` with that folder; `herdr-open path/to/file` uses the file's folder; extra arguments arrive unchanged.
- Linux and macOS: with `herdr-app` missing, `herdr-open` exits with status 1 and prints the reason.
- Each uninstall script leaves none of the files or registry values its installer wrote.
