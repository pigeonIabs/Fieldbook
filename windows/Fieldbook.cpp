// SPDX-License-Identifier: AGPL-3.0-only
// Fieldbook for Windows. All editor logic and compressed assets are embedded in this executable.
#define NOMINMAX
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <commdlg.h>
#include <shellapi.h>
#include <dwmapi.h>
#include <wincrypt.h>
#include <compressapi.h>
#include <objbase.h>
#include <WebView2.h>
#include <shlobj.h>
#include <tlhelp32.h>
#include <filesystem>
#include <cstdio>
#include <algorithm>
#include <map>
#include <memory>
#include <vector>
#include <string>

namespace {

constexpr DWORD kLimit = 16 * 1024 * 1024;
constexpr UINT kDispatch = WM_APP + 1;
constexpr wchar_t kTitle[] = L"Fieldbook: Yoshi and the Mysterious Book Save File Editor";
constexpr wchar_t kDirtyTitle[] = L"* Fieldbook: Yoshi and the Mysterious Book Save File Editor";

HWND gWindow = nullptr;
ICoreWebView2Controller* gController = nullptr;
ICoreWebView2* gView = nullptr;
wchar_t gCache[MAX_PATH]{};
wchar_t gStartup[32768]{};
wchar_t gFolder[32768]{};
wchar_t gLastInput[32768]{};
BYTE* gLastBytes = nullptr;
DWORD gLastLen = 0;
bool gDirty = false, gActive = false, gFirstNav = true;
int gResult = 0;

void* allocMem(SIZE_T n) { return HeapAlloc(GetProcessHeap(), 0, n ? n : 1); }
void freeMem(void* p) { if (p) HeapFree(GetProcessHeap(), 0, p); }

struct Bytes {
    BYTE* ptr = nullptr;
    DWORD len = 0;
    Bytes() = default;
    Bytes(const Bytes&) = delete;
    Bytes& operator=(const Bytes&) = delete;
    ~Bytes() { freeMem(ptr); }
    void reset(BYTE* p = nullptr, DWORD n = 0) { freeMem(ptr); ptr = p; len = n; }
    bool equals(const BYTE* other, DWORD otherLen) const {
        return len == otherLen && (len == 0 || memcmp(ptr, other, len) == 0);
    }
};

struct WStr {
    wchar_t* ptr = nullptr;
    DWORD len = 0;
    WStr() = default;
    WStr(const WStr&) = delete;
    WStr& operator=(const WStr&) = delete;
    ~WStr() { freeMem(ptr); }
    void reset(wchar_t* p = nullptr, DWORD n = 0) { freeMem(ptr); ptr = p; len = n; }
};

struct Handle {
    HANDLE h = INVALID_HANDLE_VALUE;
    ~Handle() { if (h != INVALID_HANDLE_VALUE) CloseHandle(h); }
    void close() { if (h != INVALID_HANDLE_VALUE) { CloseHandle(h); h = INVALID_HANDLE_VALUE; } }
};

template <typename Iface, typename A, typename B, typename Fn>
struct ComCallback final : Iface {
    ULONG refs = 1;
    Fn fn;
    explicit ComCallback(Fn f) : fn(f) {}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (!ppv) return E_POINTER;
        if (riid == IID_IUnknown || riid == __uuidof(Iface)) { *ppv = static_cast<Iface*>(this); AddRef(); return S_OK; }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refs); }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG r = InterlockedDecrement(&refs);
        if (!r) delete this;
        return r;
    }
    HRESULT STDMETHODCALLTYPE Invoke(A a, B b) override { return fn(a, b); }
};

template <typename Iface, typename A, typename B, typename Fn>
Iface* makeCallback(Fn fn) { return new ComCallback<Iface, A, B, Fn>(fn); }

void sendMsg(const wchar_t* msg) {
    if (gView) gView->PostWebMessageAsString(msg);
}

void sendError(const wchar_t* reason) {
    DWORD n = lstrlenW(reason);
    WStr out;
    out.reset((wchar_t*)allocMem((n + 7) * sizeof(wchar_t)), n + 6);
    memcpy(out.ptr, L"error\n", 6 * sizeof(wchar_t));
    memcpy(out.ptr + 6, reason, (n + 1) * sizeof(wchar_t));
    sendMsg(out.ptr);
}

void fail(const wchar_t* info) {
    gResult = 1;
    MessageBoxW(gWindow, info, L"Fieldbook", MB_ICONERROR);
    DestroyWindow(gWindow);
}

const wchar_t* baseName(const wchar_t* path) {
    const wchar_t* p = path;
    for (const wchar_t* q = path; *q; ++q) {
        if (*q == L'\\' || *q == L'/') p = q + 1;
    }
    return p;
}

void copyParentDir(const wchar_t* path, wchar_t* dst, DWORD cap) {
    const wchar_t* name = baseName(path);
    DWORD n = (DWORD)(name - path);
    if (n > 1 && (path[n - 1] == L'\\' || path[n - 1] == L'/')) {
        if (!(n == 3 && path[1] == L':')) --n;
    }
    if (n >= cap) n = cap - 1;
    memcpy(dst, path, n * sizeof(wchar_t));
    dst[n] = 0;
}

bool loadCompressedResource(WORD id, WStr& out) {
    HRSRC r = FindResourceW(nullptr, MAKEINTRESOURCEW(id), RT_RCDATA);
    if (!r) return false;
    HGLOBAL hg = LoadResource(nullptr, r);
    const BYTE* comp = (const BYTE*)LockResource(hg);
    DWORD compLen = SizeofResource(nullptr, r);
    if (!comp || !compLen) return false;

    DECOMPRESSOR_HANDLE dec = nullptr;
    if (!CreateDecompressor(COMPRESS_ALGORITHM_LZMS, nullptr, &dec)) return false;
    SIZE_T rawLen = 0;
    Decompress(dec, comp, compLen, nullptr, 0, &rawLen);
    if (!rawLen) { CloseDecompressor(dec); return false; }
    Bytes raw;
    raw.reset((BYTE*)allocMem(rawLen), (DWORD)rawLen);
    SIZE_T actual = 0;
    BOOL ok = Decompress(dec, comp, compLen, raw.ptr, rawLen, &actual);
    CloseDecompressor(dec);
    if (!ok || !actual) return false;

    int count = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, (LPCCH)raw.ptr, (int)actual, nullptr, 0);
    if (count <= 0) return false;
    wchar_t* wstr = (wchar_t*)allocMem((SIZE_T)(count + 1) * sizeof(wchar_t));
    MultiByteToWideChar(CP_UTF8, 0, (LPCCH)raw.ptr, (int)actual, wstr, count);
    wstr[count] = 0;
    out.reset(wstr, (DWORD)count);
    return true;
}

bool encodeBase64(const BYTE* data, DWORD len, WStr& out) {
    if (!len) {
        wchar_t* empty = (wchar_t*)allocMem(sizeof(wchar_t));
        empty[0] = 0;
        out.reset(empty, 0);
        return true;
    }
    DWORD n = 0;
    const DWORD flags = CRYPT_STRING_BASE64 | CRYPT_STRING_NOCRLF;
    if (!CryptBinaryToStringW(data, len, flags, nullptr, &n)) return false;
    wchar_t* buf = (wchar_t*)allocMem((SIZE_T)(n + 1) * sizeof(wchar_t));
    if (!CryptBinaryToStringW(data, len, flags, buf, &n)) { freeMem(buf); return false; }
    buf[n] = 0;
    out.reset(buf, n);
    return true;
}

bool decodeBase64(const wchar_t* s, Bytes& out, const wchar_t*& err) {
    DWORD slen = lstrlenW(s);
    DWORD n = 0;
    if (slen > kLimit * 2 || !CryptStringToBinaryW(s, slen, CRYPT_STRING_BASE64, nullptr, &n, nullptr, nullptr) || n == 0 || n > kLimit) {
        err = L"Unexpected file size.";
        return false;
    }
    BYTE* buf = (BYTE*)allocMem(n);
    if (!CryptStringToBinaryW(s, slen, CRYPT_STRING_BASE64, buf, &n, nullptr, nullptr)) {
        freeMem(buf);
        err = L"Invalid data.";
        return false;
    }
    out.reset(buf, n);
    return true;
}

bool readFileBytes(const wchar_t* path, Bytes& out, const wchar_t*& err) {
    Handle file{ CreateFileW(path, GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING, 0, nullptr) };
    if (file.h == INVALID_HANDLE_VALUE) {
        err = L"Could not read that file. Close the game and try again.";
        return false;
    }
    LARGE_INTEGER length{};
    if (!GetFileSizeEx(file.h, &length) || length.QuadPart < 0 || length.QuadPart > kLimit) {
        err = L"Select a Slot00 save up to 16 MiB. Game packages aren't needed.";
        return false;
    }
    DWORD n = length.LowPart;
    BYTE* buf = (BYTE*)allocMem(n);
    DWORD got = 0;
    if (n && (!ReadFile(file.h, buf, n, &got, nullptr) || got != n)) {
        freeMem(buf);
        err = L"Could not finish reading the file.";
        return false;
    }
    out.reset(buf, n);
    return true;
}

bool sameFile(const wchar_t* a, const wchar_t* b) {
    if (!a[0] || !b[0]) return false;
    Handle fa{ CreateFileW(a, 0, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, nullptr, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, nullptr) };
    Handle fb{ CreateFileW(b, 0, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, nullptr, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, nullptr) };
    if (fa.h == INVALID_HANDLE_VALUE || fb.h == INVALID_HANDLE_VALUE) return false;
    BY_HANDLE_FILE_INFORMATION ia{}, ib{};
    if (!GetFileInformationByHandle(fa.h, &ia) || !GetFileInformationByHandle(fb.h, &ib)) return false;
    return ia.dwVolumeSerialNumber == ib.dwVolumeSerialNumber &&
           ia.nFileIndexHigh == ib.nFileIndexHigh && ia.nFileIndexLow == ib.nFileIndexLow;
}

void storeLastFile(const wchar_t* path, const BYTE* data, DWORD len) {
    lstrcpynW(gLastInput, path, 32768);
    copyParentDir(path, gFolder, 32768);
    freeMem(gLastBytes);
    gLastBytes = (BYTE*)allocMem(len);
    if (len) memcpy(gLastBytes, data, len);
    gLastLen = len;
}

void openFile(const wchar_t* path) {
    Bytes bytes;
    const wchar_t* err = nullptr;
    if (!readFileBytes(path, bytes, err)) { sendError(err); return; }
    WStr b64;
    if (!encodeBase64(bytes.ptr, bytes.len, b64)) { sendError(L"Unable to read file."); return; }
    storeLastFile(path, bytes.ptr, bytes.len);

    const wchar_t* fname = baseName(path);
    DWORD fnLen = lstrlenW(fname);
    SIZE_T total = 5 + fnLen + 1 + b64.len + 1;
    WStr msg;
    msg.reset((wchar_t*)allocMem(total * sizeof(wchar_t)), (DWORD)(total - 1));
    wchar_t* p = msg.ptr;
    memcpy(p, L"file\n", 5 * sizeof(wchar_t)); p += 5;
    memcpy(p, fname, fnLen * sizeof(wchar_t)); p += fnLen;
    *p++ = L'\n';
    memcpy(p, b64.ptr, (b64.len + 1) * sizeof(wchar_t));
    sendMsg(msg.ptr);
}

bool pickFile(bool save, bool original, wchar_t* outPath, DWORD cap, const wchar_t*& err) {
    outPath[0] = 0;
    if (save) lstrcpynW(outPath, original ? L"Slot00.original.bak" : L"Slot00", cap);
    OPENFILENAMEW ofn{};
    ofn.lStructSize = sizeof(ofn);
    ofn.hwndOwner = gWindow;
    ofn.lpstrFilter = save
        ? L"All files (*.*)\0*.*\0"
        : L"Save files (Slot*, *.bak)\0Slot*;*.bak\0All files (*.*)\0*.*\0";
    ofn.lpstrTitle = save ? L"Save a copy  —  Close the game before replacing Slot00" : L"Open save";
    ofn.lpstrFile = outPath;
    ofn.nMaxFile = cap;
    ofn.lpstrInitialDir = gFolder[0] ? gFolder : nullptr;
    ofn.Flags = OFN_NOCHANGEDIR | OFN_PATHMUSTEXIST | OFN_EXPLORER | OFN_DONTADDTORECENT |
                (save ? OFN_OVERWRITEPROMPT : OFN_FILEMUSTEXIST);
    if (!(save ? GetSaveFileNameW(&ofn) : GetOpenFileNameW(&ofn))) {
        if (CommDlgExtendedError()) { err = L"Windows couldn't open the file dialog."; return false; }
        outPath[0] = 0;
        return true;
    }
    return true;
}

bool saveFileVerified(const wchar_t* dest, const Bytes& bytes, wchar_t* statusOut, DWORD statusCap, const wchar_t*& err,
                      const Bytes* snapshot = nullptr, bool existed = false) {
    DWORD attr = GetFileAttributesW(dest);
    bool exists = attr != INVALID_FILE_ATTRIBUTES;
    // Direct writes require an exact match with the version already backed up.
    if (snapshot && exists != existed) {
        err = L"The destination changed. Reopen the save manager and check the slot.";
        return false;
    }
    Bytes before;
    if (exists) {
        if (attr & (FILE_ATTRIBUTE_REPARSE_POINT | FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_READONLY)) {
            err = L"Select a regular writable save file.";
            return false;
        }
        if (!readFileBytes(dest, before, err)) return false;
        if (snapshot && !before.equals(snapshot->ptr, snapshot->len)) {
            err = L"The save changed on disk. Reopen it before saving.";
            return false;
        }
        if (before.equals(bytes.ptr, bytes.len)) {
            lstrcpynW(statusOut, L"Already up to date", statusCap);
            return true;
        }
        if (!snapshot && gLastInput[0] && sameFile(gLastInput, dest) && !before.equals(gLastBytes, gLastLen)) {
            err = L"This file changed since it was opened. Reopen it or save a copy elsewhere.";
            return false;
        }
    }

    SYSTEMTIME t{};
    GetLocalTime(&t);
    wchar_t stamp[96];
    wsprintfW(stamp, L".%04u%02u%02u-%02u%02u%02u-%03u-%lu",
        t.wYear, t.wMonth, t.wDay, t.wHour, t.wMinute, t.wSecond, t.wMilliseconds, GetCurrentProcessId());

    DWORD destLen = lstrlenW(dest);
    DWORD stampLen = lstrlenW(stamp);
    WStr temp, backup;
    temp.reset((wchar_t*)allocMem((destLen + stampLen + 5) * sizeof(wchar_t)));
    backup.reset((wchar_t*)allocMem((destLen + stampLen + 5) * sizeof(wchar_t)));
    memcpy(temp.ptr, dest, destLen * sizeof(wchar_t));
    memcpy(temp.ptr + destLen, stamp, stampLen * sizeof(wchar_t));
    memcpy(temp.ptr + destLen + stampLen, L".tmp", 5 * sizeof(wchar_t));
    memcpy(backup.ptr, dest, destLen * sizeof(wchar_t));
    memcpy(backup.ptr + destLen, stamp, stampLen * sizeof(wchar_t));
    memcpy(backup.ptr + destLen + stampLen, L".bak", 5 * sizeof(wchar_t));

    {
        Handle file{ CreateFileW(temp.ptr, GENERIC_WRITE, 0, nullptr, CREATE_NEW, FILE_ATTRIBUTE_NORMAL, nullptr) };
        if (file.h == INVALID_HANDLE_VALUE) {
            err = L"Cannot write here. Select a writable folder.";
            return false;
        }
        DWORD wrote = 0;
        if (!WriteFile(file.h, bytes.ptr, bytes.len, &wrote, nullptr) || wrote != bytes.len || !FlushFileBuffers(file.h)) {
            file.close();
            DeleteFileW(temp.ptr);
            err = L"Could not write the complete file. Check free space.";
            return false;
        }
    }

    Bytes checkTmp, checkBak, checkDest;
    if (!readFileBytes(temp.ptr, checkTmp, err) || !checkTmp.equals(bytes.ptr, bytes.len)) {
        DeleteFileW(temp.ptr);
        err = L"Temporary file verification failed.";
        return false;
    }
    if (exists) {
        if ((!snapshot && (!CopyFileW(dest, backup.ptr, TRUE) ||
            !readFileBytes(backup.ptr, checkBak, err) || !checkBak.equals(before.ptr, before.len))) ||
            !readFileBytes(dest, checkDest, err) || !checkDest.equals(before.ptr, before.len)) {
            DeleteFileW(temp.ptr);
            err = L"The file changed or the backup failed. The editor stopped before replacing the save.";
            return false;
        }
    }
    if (!MoveFileExW(temp.ptr, dest, MOVEFILE_WRITE_THROUGH | (exists ? MOVEFILE_REPLACE_EXISTING : 0))) {
        DeleteFileW(temp.ptr);
        err = L"Could not move the verified file into place. Close the game and retry.";
        return false;
    }
    if (!readFileBytes(dest, checkDest, err) || !checkDest.equals(bytes.ptr, bytes.len)) {
        err = L"Saved file failed verification. Check the destination and any backup before playing.";
        return false;
    }

    if (exists && !snapshot) {
        const wchar_t* bname = baseName(backup.ptr);
        lstrcpynW(statusOut, L"Backup saved as ", statusCap);
        DWORD used = lstrlenW(statusOut);
        if (used < statusCap) lstrcpynW(statusOut + used, bname, statusCap - used);
    } else {
        lstrcpynW(statusOut, L"Verified on disk", statusCap);
    }
    return true;
}

#include "Lichii.h"

void handleMessage(const wchar_t* msg) {
    if (lstrcmpW(msg,L"detach")==0) { lichii::selected.reset(); return; }
    if (wcsncmp(msg, L"manager:", 8) == 0) { lichii::dispatch(msg + 8); return; }
    if (lstrcmpW(msg, L"ready") == 0) {
        lichii::dispatch(L"startup");
        if (gStartup[0]) openFile(gStartup);
        return;
    }
    if (lstrcmpW(msg, L"open") == 0) {
        WStr path;
        path.reset((wchar_t*)allocMem(32768 * sizeof(wchar_t)));
        const wchar_t* err = nullptr;
        if (!pickFile(false, false, path.ptr, 32768, err)) { sendError(err); return; }
        if (path.ptr[0]) openFile(path.ptr); else sendMsg(L"cancel");
        return;
    }
    if (lstrcmpW(msg, L"licenses") == 0) {
        WStr notices;
        if (!loadCompressedResource(103, notices)) { sendError(L"Unable to load license notices."); return; }
        WStr out;
        out.reset((wchar_t*)allocMem((notices.len + 9) * sizeof(wchar_t)));
        memcpy(out.ptr, L"notices\n", 8 * sizeof(wchar_t));
        memcpy(out.ptr + 8, notices.ptr, (notices.len + 1) * sizeof(wchar_t));
        sendMsg(out.ptr);
        return;
    }
    bool isSave = wcsncmp(msg, L"save\n", 5) == 0;
    bool isCopy = wcsncmp(msg, L"copy\n", 5) == 0;
    if (isSave || isCopy) {
        Bytes bytes;
        const wchar_t* err = nullptr;
        if (!decodeBase64(msg + 5, bytes, err)) { sendError(err); return; }
        WStr path;
        path.reset((wchar_t*)allocMem(32768 * sizeof(wchar_t)));
        if (!pickFile(true, isCopy, path.ptr, 32768, err)) { sendError(err); return; }
        if (!path.ptr[0]) { sendMsg(L"cancel"); return; }
        wchar_t status[512]{};
        if (!lichii::saveAs(path.ptr, bytes, status, 512, err)) { sendError(err); return; }
        copyParentDir(path.ptr, gFolder, 32768);
        if (!isCopy) storeLastFile(path.ptr, bytes.ptr, bytes.len);

        const wchar_t* prefix = isCopy ? L"copied\n" : L"saved\n";
        const wchar_t* fname = baseName(path.ptr);
        DWORD preLen = lstrlenW(prefix), fnLen = lstrlenW(fname), stLen = lstrlenW(status);
        WStr out;
        out.reset((wchar_t*)allocMem((preLen + fnLen + 1 + stLen + 1) * sizeof(wchar_t)));
        wchar_t* p = out.ptr;
        memcpy(p, prefix, preLen * sizeof(wchar_t)); p += preLen;
        memcpy(p, fname, fnLen * sizeof(wchar_t)); p += fnLen;
        *p++ = L'\n';
        memcpy(p, status, (stLen + 1) * sizeof(wchar_t));
        sendMsg(out.ptr);
    }
}

void resizeView() {
    if (!gController) return;
    RECT rc{};
    GetClientRect(gWindow, &rc);
    gController->put_Bounds(rc);
}

void initWebView() {
    ICoreWebView2Settings* settings = nullptr;
    if (SUCCEEDED(gView->get_Settings(&settings)) && settings) {
        settings->put_AreDefaultContextMenusEnabled(FALSE);
        settings->put_AreDevToolsEnabled(FALSE);
        settings->put_IsStatusBarEnabled(FALSE);
        ICoreWebView2Settings3* keys = nullptr;
        if (SUCCEEDED(settings->QueryInterface(IID_PPV_ARGS(&keys))) && keys) {
            keys->put_AreBrowserAcceleratorKeysEnabled(FALSE);
            keys->Release();
        }
        settings->Release();
    }
    EventRegistrationToken token{};
    auto* newWin = makeCallback<ICoreWebView2NewWindowRequestedEventHandler, ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs*>(
        [](ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs* a) -> HRESULT {
            return a->put_Handled(TRUE);
        });
    gView->add_NewWindowRequested(newWin, &token);
    newWin->Release();

    auto* nav = makeCallback<ICoreWebView2NavigationStartingEventHandler, ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs*>(
        [](ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs* a) -> HRESULT {
            if (!gFirstNav) a->put_Cancel(TRUE);
            gFirstNav = false;
            return S_OK;
        });
    gView->add_NavigationStarting(nav, &token);
    nav->Release();

    auto* msgHandler = makeCallback<ICoreWebView2WebMessageReceivedEventHandler, ICoreWebView2*, ICoreWebView2WebMessageReceivedEventArgs*>(
        [](ICoreWebView2*, ICoreWebView2WebMessageReceivedEventArgs* a) -> HRESULT {
            LPWSTR raw = nullptr;
            if (FAILED(a->TryGetWebMessageAsString(&raw)) || !raw) return S_OK;
            if (lstrcmpW(raw, L"dirty") == 0 || lstrcmpW(raw, L"clean") == 0) {
                gDirty = raw[0] == L'd';
                SetWindowTextW(gWindow, gDirty ? kDirtyTitle : kTitle);
                CoTaskMemFree(raw);
            } else if (!gActive) {
                // Transfer ownership of raw CoTaskMem string directly to the UI message loop.
                PostMessageW(gWindow, kDispatch, 0, reinterpret_cast<LPARAM>(raw));
            } else {
                CoTaskMemFree(raw);
            }
            return S_OK;
        });
    gView->add_WebMessageReceived(msgHandler, &token);
    msgHandler->Release();

    gController->put_IsVisible(TRUE);
    resizeView();
    WStr page;
    if (!loadCompressedResource(102, page) || FAILED(gView->NavigateToString(page.ptr))) {
        fail(L"Unable to load the embedded editor.");
    }
}

bool removeDirRecursive(const wchar_t* dir) {
    wchar_t pattern[1024];
    DWORD len = lstrlenW(dir);
    if (len + 3 >= 1024) return false;
    memcpy(pattern, dir, len * sizeof(wchar_t));
    memcpy(pattern + len, L"\\*", 3 * sizeof(wchar_t));
    WIN32_FIND_DATAW fd{};
    HANDLE find = FindFirstFileW(pattern, &fd);
    if (find != INVALID_HANDLE_VALUE) {
        do {
            if (fd.cFileName[0] == L'.' && (fd.cFileName[1] == 0 || (fd.cFileName[1] == L'.' && fd.cFileName[2] == 0)))
                continue;
            wchar_t child[1024];
            DWORD clen = lstrlenW(fd.cFileName);
            if (len + 1 + clen < 1024) {
                memcpy(child, dir, len * sizeof(wchar_t));
                child[len] = L'\\';
                memcpy(child + len + 1, fd.cFileName, (clen + 1) * sizeof(wchar_t));
                if (fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) removeDirRecursive(child);
                else {
                    SetFileAttributesW(child, FILE_ATTRIBUTE_NORMAL);
                    DeleteFileW(child);
                }
            }
        } while (FindNextFileW(find, &fd));
        FindClose(find);
    }
    return RemoveDirectoryW(dir) != FALSE;
}

LRESULT CALLBACK windowProc(HWND h, UINT m, WPARAM w, LPARAM l) {
    switch (m) {
    case kDispatch: {
        LPWSTR raw = reinterpret_cast<LPWSTR>(l);
        gActive = true;
        handleMessage(raw);
        CoTaskMemFree(raw);
        gActive = false;
        return 0;
    }
    case WM_SIZE:
        resizeView();
        return 0;
    case WM_SETFOCUS:
        if (gController) gController->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        return 0;
    case WM_DPICHANGED: {
        auto* rect = reinterpret_cast<RECT*>(l);
        SetWindowPos(h, nullptr, rect->left, rect->top, rect->right - rect->left, rect->bottom - rect->top, SWP_NOACTIVATE | SWP_NOZORDER);
        return 0;
    }
    case WM_GETMINMAXINFO: {
        auto* info = reinterpret_cast<MINMAXINFO*>(l);
        info->ptMinTrackSize = { 560, 430 };
        return 0;
    }
    case WM_CLOSE:
        if (gActive) return 0;
        if (gDirty && MessageBoxW(h, L"Discard unsaved changes?", L"Fieldbook", MB_YESNO | MB_DEFBUTTON2 | MB_ICONWARNING) != IDYES)
            return 0;
        ShowWindow(h, SW_HIDE);
        DestroyWindow(h);
        return 0;
    case WM_DESTROY:
        if (gController) { gController->Close(); gController->Release(); gController = nullptr; }
        if (gView) { gView->Release(); gView = nullptr; }
        PostQuitMessage(gResult);
        return 0;
    }
    return DefWindowProcW(h, m, w, l);
}

} // namespace

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, LPWSTR, int show) {
    if (FAILED(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED))) return 1;
    int argc = 0;
    LPWSTR* argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    if (argv && argc > 1) {
        if (!GetFullPathNameW(argv[1], 32768, gStartup, nullptr)) lstrcpynW(gStartup, argv[1], 32768);
    }
    if (argv) LocalFree(argv);

    GUID g{};
    wchar_t guid[40]{};
    if (FAILED(CoCreateGuid(&g))) return 1;
    StringFromGUID2(g, guid, 40);
    DWORD tlen = GetTempPathW(MAX_PATH - 54, gCache);
    if (!tlen || tlen >= MAX_PATH - 54) return 1;
    lstrcpyW(gCache + tlen, L"Fieldbook-");
    lstrcpyW(gCache + tlen + 10, guid);
    if (!CreateDirectoryW(gCache, nullptr)) {
        MessageBoxW(nullptr, L"Cannot create a temporary WebView profile. Check the Windows temporary folder.", L"Fieldbook", MB_ICONERROR);
        return 1;
    }

    WNDCLASSW cls{};
    cls.hInstance = instance;
    cls.lpfnWndProc = windowProc;
    cls.lpszClassName = L"FieldbookEditor";
    cls.hIcon = LoadIconW(instance, MAKEINTRESOURCEW(101));
    cls.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    cls.hbrBackground = CreateSolidBrush(RGB(29, 32, 37));
    RegisterClassW(&cls);

    RECT work{};
    SystemParametersInfoW(SPI_GETWORKAREA, 0, &work, 0);
    int dpi = (int)GetDpiForSystem();
    int maxW = work.right - work.left, maxH = work.bottom - work.top;
    int width = MulDiv(1190, dpi, 96); if (width > maxW) width = maxW;
    int height = MulDiv(800, dpi, 96); if (height > maxH) height = maxH;
    gWindow = CreateWindowW(cls.lpszClassName, kTitle, WS_OVERLAPPEDWINDOW,
        (work.right + work.left - width) / 2, (work.top + work.bottom - height) / 2,
        width, height, nullptr, nullptr, instance, nullptr);
    if (!gWindow) return 1;
    BOOL dark = TRUE;
    DwmSetWindowAttribute(gWindow, 20, &dark, sizeof dark);
    ShowWindow(gWindow, show);
    UpdateWindow(gWindow);

    auto* envCb = makeCallback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler, HRESULT, ICoreWebView2Environment*>(
        [](HRESULT status, ICoreWebView2Environment* env) -> HRESULT {
            if (FAILED(status) || !env) { fail(L"Could not initialize Microsoft Edge WebView2 Runtime."); return S_OK; }
            auto* ctrlCb = makeCallback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler, HRESULT, ICoreWebView2Controller*>(
                [](HRESULT status2, ICoreWebView2Controller* c) -> HRESULT {
                    if (FAILED(status2) || !c || FAILED(c->get_CoreWebView2(&gView)) || !gView) {
                        fail(L"Could not create the editor window.");
                        return S_OK;
                    }
                    gController = c;
                    gController->AddRef();
                    initWebView();
                    return S_OK;
                });
            HRESULT r = env->CreateCoreWebView2Controller(gWindow, ctrlCb);
            ctrlCb->Release();
            if (FAILED(r)) fail(L"Could not initialize the editor.");
            return S_OK;
        });
    HRESULT hr = CreateCoreWebView2EnvironmentWithOptions(nullptr, gCache, nullptr, envCb);
    envCb->Release();
    if (FAILED(hr)) fail(L"Fieldbook needs the Microsoft Edge WebView2 Runtime for Windows.");

    MSG msg{};
    while (GetMessageW(&msg, nullptr, 0, 0) > 0) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    CoUninitialize();
    freeMem(gLastBytes);
    for (int i = 0; i < 25; ++i) {
        if (removeDirRecursive(gCache) || GetFileAttributesW(gCache) == INVALID_FILE_ATTRIBUTES) break;
        Sleep(100);
    }
    return gResult;
}
