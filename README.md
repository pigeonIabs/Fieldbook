# Fieldbook

Fieldbook lets you edit existing save files or create new ones for *Yoshi and the Mysterious Book*.

[Download Fieldbook for Windows x64](https://github.com/pigeonIabs/Fieldbook/releases/latest/download/Fieldbook.exe) · [Releases](https://github.com/pigeonIabs/Fieldbook/releases)

![Fieldbook showing level 1-1 with discovery, hint and flower controls](docs/fieldbook.png)

## Features

| Tab | What you can edit |
| --- | --- |
| Levels | 71 levels, 1,637 discoveries, hints and individual Smiley Flowers |
| Story | 12 chapters, 27 discovery events, story flags and both endings |
| Player | Tokens, stars, flower balances, records, colors and controls |
| Tools | 52 inventions, four badges, favorites and HUD placement |

**100% Chapters** lets you complete one or more chapters from Levels or Story. It includes level clears, creature names, discoveries, both hints, flowers and chapter story progress. You can opt into event requirements from other chapters.

**All levels open** unlocks every level with zero discoveries. **100% Everything** completes the book, reveals all hints, unlocks every tool and maximizes resources and records. It also marks discovery event icons and known one-time chapter scenes as seen. One **Undo** reverses the edit.

## Usage

1. Close the game and back up `Slot00` if it exists.
2. Run `Fieldbook.exe` on Windows x64 with the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/).
3. Choose **Open** or **New**, then make your edits.
4. Choose **Save as…** and save the file in your profile’s save folder as `Slot00` with no extension.

Fieldbook edits raw v1 saves from game version 1.0.2.

## Build from source

Use Node.js 20 or later, Visual Studio Build Tools with **Desktop development with C++**, the Windows SDK and Microsoft.Web.WebView2 1.0.3537.50.

Run these commands from the project root. The first two use the .NET SDK to cache the WebView2 package. Skip them if it’s already installed.

```powershell
dotnet new classlib -o dist/restore
dotnet add dist/restore package Microsoft.Web.WebView2 --version 1.0.3537.50
.\windows\build.cmd
```

For a custom NuGet cache, set `FIELDBOOK_SDK` to the package directory containing `build/native`. The build produces `dist/Fieldbook.exe`.

## License

[AGPL-3.0-only](LICENSE) · [Notices](NOTICE)

Fieldbook is independent of Nintendo and the Lichii project. Neither endorses it. No game code, extracted artwork, keys or player saves are included.
