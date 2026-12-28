@echo off
rem SPDX-License-Identifier: AGPL-3.0-only
setlocal EnableExtensions
cd /d "%~dp0.."
set "WV=%USERPROFILE%\.nuget\packages\microsoft.web.webview2\1.0.3537.50"
if defined FIELDBOOK_SDK set "WV=%FIELDBOOK_SDK%"
if not exist "%WV%\build\native\include\WebView2.h" (
  echo Restore Microsoft.Web.WebView2 1.0.3537.50 first. See README.md.
  exit /b 1
)
node tools\build.mjs || exit /b 1
node windows\resources.mjs "%WV%" || exit /b 1
set "LOCATOR=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
for /f "usebackq tokens=*" %%i in (`"%LOCATOR%" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VS=%%i"
if not defined VS exit /b 1
call "%VS%\VC\Auxiliary\Build\vcvars64.bat" >nul || exit /b 1
cd dist
cl /nologo /utf-8 /O1 /Os /EHs-c- /GR- /MT ..\windows\lzms.cpp cabinet.lib /link /OPT:REF /OPT:ICF /OUT:lzms.exe >nul || exit /b 1
lzms.exe Fieldbook.raw.html Fieldbook.lzms || exit /b 1
lzms.exe Notices.txt Notices.lzms || exit /b 1
rc /nologo /fo Fieldbook.res ..\windows\Fieldbook.rc || exit /b 1
cl /nologo /utf-8 /W4 /std:c++17 /O1 /Os /GL /Gy /Gw /EHsc /GR- /MT /DUNICODE /D_UNICODE /I"%WV%\build\native\include" ..\windows\Fieldbook.cpp Fieldbook.res "%WV%\build\native\x64\WebView2LoaderStatic.lib" user32.lib gdi32.lib dwmapi.lib ole32.lib shlwapi.lib shell32.lib advapi32.lib crypt32.lib version.lib comdlg32.lib cabinet.lib uuid.lib ucrt.lib /link /LTCG /SUBSYSTEM:WINDOWS /OPT:REF /OPT:ICF /INCREMENTAL:NO /NODEFAULTLIB:libucrt.lib /MANIFEST:EMBED /MANIFESTINPUT:..\windows\Fieldbook.manifest /OUT:Fieldbook.exe || exit /b 1
del /q Fieldbook.obj Fieldbook.res Fieldbook.lzms Fieldbook.ico Fieldbook.raw.html Notices.txt Notices.lzms lzms.obj lzms.exe 2>nul
echo Built dist\Fieldbook.exe
