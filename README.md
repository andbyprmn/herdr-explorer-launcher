# herdr-explorer-launcher

Open the folder you are looking at in your file manager as a new tab in the [Herdr](https://herdr.dev) desktop app. There is no path to copy and no `cd` to type.

| System | How you trigger it | Status |
|---|---|---|
| Windows | Type `herdr` in the File Explorer address bar | Tested on a real machine |
| Linux | Right-click in Files (Nautilus) or Dolphin, choose **Open in Herdr** | Script tested with a stand-in for Herdr; not yet tried on a real desktop |
| macOS | Click **Open in Herdr** in the Finder toolbar, or run it from Spotlight | Not tested yet |

On every system it runs the same Herdr command: `herdr-app do tab.new --folder <folder>`. The new tab is added to the space currently selected in Herdr, and its terminal starts in that folder. If the Herdr window is closed, the launcher starts it and retries for about 20 seconds.

Every run opens a new tab, even when another tab is already in that folder. That is on purpose: you can run several agents, or an agent next to a dev server, in the same folder.

This is for the Herdr desktop app (`herdr-app`). It does not use the `herdr` terminal UI.

The animations below are illustrations of the flow, not screen recordings.

## Install

There are two ways to install, and both end with the same launcher. Do step 1 first, then pick A or B.

### 1. Get the files

1. On GitHub, click **Code**, then **Download ZIP**, and extract it. Or run `git clone https://github.com/andbyprmn/herdr-explorer-launcher.git`.
2. Open a terminal in the extracted folder (the one that contains `README.md`).

### A. Install from inside Herdr

![The Explorer launcher dialog in Herdr](preview.png)

The repository is also a Herdr mod: a small dialog that installs, checks and removes the launcher.

1. Copy the mod folder into Herdr's `mods` folder.

   Windows (Command Prompt):

   ```cmd
   xcopy /e /i mods\explorer-launcher "%USERPROFILE%\.config\herdr-app\mods\explorer-launcher"
   ```

   Linux and macOS:

   ```sh
   mkdir -p ~/.config/herdr-app/mods && cp -R mods/explorer-launcher ~/.config/herdr-app/mods/
   ```

2. In Herdr, open the command palette (`app.palette`; Ctrl+Shift+P on the Windows setup this was tested on) and choose **Explorer launcher**.
3. Click **Install**. The status changes to **Installed** and the box under it shows what was written.
4. Try it: the last steps of your system's section below show how to open a folder in Herdr.

Opening the dialog only checks what is installed. Nothing is written until you click a button. To remove everything later, open the dialog, click **Uninstall**, then delete the `explorer-launcher` folder you copied.

### B. Run the install script yourself

Follow the numbered steps in your system's section below. This does not need the mod.

## Windows

![Windows: type herdr in the File Explorer address bar and Herdr opens a new tab in that folder](docs/windows.gif)

Requires .NET Framework 4.x, which Windows 10 and 11 include, and the Herdr app in `%LOCALAPPDATA%\Programs\herdr-app` or on `PATH`.

Install:

1. Open a Command Prompt in the repository folder.
2. Run the installer:

   ```cmd
   mods\explorer-launcher\windows\install.cmd
   ```

3. Wait for the line `Installed ...\herdr.exe`.
4. Open any folder in File Explorer, click the address bar, type `herdr` and press Enter. Herdr comes forward with a new tab in that folder.

The installer compiles `mods\explorer-launcher\windows\herdr.cs` with the C# compiler that ships with Windows, puts `herdr.exe` in `%USERPROFILE%\.local\bin`, and registers the name under `App Paths` for the current user.

Use: type `herdr` in the File Explorer address bar, as in step 4. Extra arguments are passed to `tab.new`, for example `herdr --focus false`.

If the folder you are in contains a subfolder named `herdr`, Explorer opens that subfolder instead of running the launcher. Type `herdr.exe` there.

![Command Prompt: type start herdr and Herdr opens a new tab in that folder](docs/cmd.gif)

From a Command Prompt that is already in the folder, type `start herdr`. It uses the same `App Paths` entry as the address bar, so it works without changing `PATH`. Plain `herdr` works only when `%USERPROFILE%\.local\bin` is on your `PATH`; the installer does not add it.

Uninstall:

```cmd
mods\explorer-launcher\windows\uninstall.cmd
```

Why an `.exe`: the address bar does not run `.cmd` or `.bat` files found on `PATH`. It treats the word as a web address and hands it to the browser. A real executable registered under `App Paths` is resolved.

If the `herdr` terminal UI is also installed, both programs are called `herdr.exe`. In a terminal, whichever comes first on `PATH` wins. The address bar follows the `App Paths` entry.

## Linux

![Linux: right-click in the file manager, choose Open in Herdr, and Herdr opens a new tab in that folder](docs/linux.gif)

Requires the Herdr app, whose installer puts `herdr-app` in `~/.local/bin`.

Install:

1. Open a terminal in the repository folder.
2. Run the installer:

   ```sh
   sh mods/explorer-launcher/linux/install.sh
   ```

3. Close every window of your file manager and open it again, so it picks up the new entry.
4. Use it:
   - Files (Nautilus): right-click, **Scripts**, **Open in Herdr**.
   - Dolphin: right-click a folder, **Open in Herdr**.

The installer copies `herdr-open` to `~/.local/bin` and adds an **Open in Herdr** entry for each file manager it finds.

Other file managers can call `~/.local/bin/herdr-open <folder>` from their own custom actions.

Uninstall:

```sh
sh mods/explorer-launcher/linux/uninstall.sh
```

The launcher does not raise the Herdr window on Linux.

## macOS

![macOS: click Open in Herdr in the Finder toolbar and Herdr opens a new tab in that folder](docs/macos.gif)

Requires the Herdr app, which links `herdr-app` into `~/.local/bin` when it starts.

Install:

1. Open Terminal in the repository folder.
2. Run the installer:

   ```sh
   sh mods/explorer-launcher/macos/install.sh
   ```

3. Open `~/Applications` in Finder, hold Command and drag **Open in Herdr** onto the Finder toolbar.
4. Click it in any Finder window. The first run asks for permission to control Finder, which it needs to read the folder of the front window. Allow it.

The installer copies `herdr-open` to `~/.local/bin` and builds `~/Applications/Open in Herdr.app` from `mods/explorer-launcher/macos/open-in-herdr.applescript`. The app also runs from Spotlight.

Uninstall:

```sh
sh mods/explorer-launcher/macos/uninstall.sh
```

## From a terminal

![Terminal: run herdr-open and Herdr opens a new tab in that folder](docs/terminal.gif)

On Linux and macOS, `herdr-open` works on its own:

```sh
herdr-open                 # the current folder
herdr-open ~/projects/api  # a folder
herdr-open notes/todo.md   # a file opens its folder
herdr-open --focus false   # extra arguments go to tab.new
```

Set `HERDR_APP_BIN` to the full path of `herdr-app` if it is not on `PATH` or in `~/.local/bin`.

## If it does not work

- **Windows opens the browser at `http://herdr/`.** The launcher is not registered. Run `mods\explorer-launcher\windows\install.cmd` again.
- **Windows opens a subfolder instead.** The current folder has a subfolder named `herdr`. Type `herdr.exe`.
- **Nothing happens.** Check that the Herdr app is installed: `herdr-app --version` in a terminal should print a version.
- **Linux or macOS.** Run `herdr-open` in a terminal from any folder. It prints the reason when it fails.
- **The menu entry does not show up on Linux.** Close every window of the file manager and open it again.

## What was tested

- Windows 11 with herdr-app 0.1.21 and herdr-core 0.1.23: typing `herdr` in the address bar, a folder with spaces in its path, a drive root, both install scripts, starting from a closed Herdr window, and `start herdr` from Command Prompt with and without `.local\bin` on `PATH`.
- The mod, on the same Windows 11 machine: `herdr-app check`, opening the dialog, and Install and Uninstall through the mod's commands, each confirmed by the file and the registry key appearing or disappearing and by `start herdr` opening a tab afterwards. The three buttons were not clicked with a mouse during testing. On Linux and macOS the dialog has never been opened.
- Linux: `herdr-open`, `install.sh` and `uninstall.sh` under `dash` on Ubuntu 24.04, with a stand-in for `herdr-app`. This covers folder handling, argument passing, the retry when Herdr is closed, and the files the installer writes. The menu entries have not been clicked in a real Nautilus or Dolphin, and the real Linux build of Herdr was not involved.
- macOS: nothing has been run on a Mac. Only the shell syntax of the scripts was checked.

Not tested on any system: network folders. Starting from a closed Herdr window was tested with the real app on Windows only.

## Illustrations

The GIFs in `docs/` and `docs/overview.png` are drawn, not recorded. `tools/illustrations/` holds the page and the script that generate them. `preview.png` is a real screenshot of the mod's dialog, cropped to the dialog and set on a plain background.

## Recipe

[RECIPE.md](RECIPE.md) describes the mod and the launcher it installs, in the format Herdr uses for shared mods. The launcher itself runs outside Herdr; the mod is the dialog that installs and removes it.

## License

[MIT](LICENSE)
