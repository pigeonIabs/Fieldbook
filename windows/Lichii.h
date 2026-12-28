// SPDX-License-Identifier: AGPL-3.0-only
// Included by the Windows host. Only the native side resolves writable targets.
namespace lichii {
namespace fs = std::filesystem;
using Path = fs::path;
using Text = std::wstring;
using Paths = std::vector<Path>;
constexpr wchar_t title[] = L"0400245021D2C000";
constexpr wchar_t volume[] = L"0000000000000000";

bool equal(const Text& a, const Text& b) { return !_wcsicmp(a.c_str(), b.c_str()); }
bool directory(const Path& p) {
    std::error_code ec;
    return !p.empty() && fs::is_directory(p, ec);
}
bool linked(const Path& p) {
    DWORD a = GetFileAttributesW(p.c_str());
    return a != INVALID_FILE_ATTRIBUTES && (a & FILE_ATTRIBUTE_REPARSE_POINT);
}
Path known(REFKNOWNFOLDERID id) {
    PWSTR s = nullptr;
    if (FAILED(SHGetKnownFolderPath(id, KF_FLAG_DONT_VERIFY, nullptr, &s))) return {};
    Path p(s);
    CoTaskMemFree(s);
    return p;
}
Text wide(const std::string& s) {
    int n = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, s.c_str(), -1, nullptr, 0);
    if (!n) return {};
    Text w(n, 0);
    MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, s.c_str(), -1, w.data(), n);
    w.pop_back();
    for (auto& c : w) if (c < 32) c = L' ';
    return w;
}
void unique(Paths& list, Path p) {
    if (p.empty() || !p.is_absolute()) return;
    p = p.lexically_normal().make_preferred();
    for (const auto& old : list) if (equal(old.native(), p.native())) return;
    list.push_back(p);
}
Path home, manual, backup, install;
Path defaultBackup() { return home / L"Backups"; }
std::string configText(const Path& path) {
    Bytes data;
    const wchar_t* why=nullptr;
    if (!readFileBytes(path.c_str(),data,why) || !data.len) return {};
    return {reinterpret_cast<const char*>(data.ptr),data.len};
}
Path setting(const wchar_t* key) {
    auto line = configText(home/key);
    Path p = wide(line.substr(0,line.find_first_of("\r\n")));
    return p.is_absolute() ? p : Path{};
}
void remember(const wchar_t* key, const Path& p) {
    fs::create_directories(home);
    Path path = home / key, tmp = path;
    tmp += L"." + std::to_wstring(GetCurrentProcessId()) + L".tmp";
    const auto value=p.u8string();
    FILE* f=nullptr;
    if (_wfopen_s(&f,tmp.c_str(),L"wb")) throw L"Unable to write Fieldbook settings.";
    const auto n=fwrite(value.data(),1,value.size(),f);
    if (fclose(f) || n!=value.size() || !MoveFileExW(tmp.c_str(), path.c_str(), MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)) {
        DeleteFileW(tmp.c_str());
        throw L"Unable to save Fieldbook settings.";
    }
}
Path chooseFolder(const wchar_t* caption) {
    IFileOpenDialog* d = nullptr;
    if (FAILED(CoCreateInstance(CLSID_FileOpenDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&d))))
        throw L"Could not open the folder picker.";
    d->SetTitle(caption);
    d->SetOptions(FOS_PICKFOLDERS | FOS_FORCEFILESYSTEM | FOS_PATHMUSTEXIST | FOS_DONTADDTORECENT);
    IShellItem* item = nullptr;
    PWSTR raw = nullptr;
    HRESULT hr = d->Show(gWindow);
    if (SUCCEEDED(hr)) hr = d->GetResult(&item);
    if (SUCCEEDED(hr)) hr = item->GetDisplayName(SIGDN_FILESYSPATH, &raw);
    Path path = raw ? raw : L"";
    CoTaskMemFree(raw);
    if (item) item->Release();
    d->Release();
    if (FAILED(hr) && hr != HRESULT_FROM_WIN32(ERROR_CANCELLED)) throw L"Cannot select this folder.";
    return path;
}

struct Emulator {
    Paths installs;
    std::vector<DWORD> processes;
    bool playing = false;
    Emulator() {
        Handle snap{CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)};
        PROCESSENTRY32W e{};
        e.dwSize = sizeof(e);
        if (!Process32FirstW(snap.h, &e)) throw L"Unable to check whether Lichii is running.";
        do {
            if (!equal(e.szExeFile, L"lichii.exe") && !equal(e.szExeFile, L"litchi.exe")) continue;
            processes.push_back(e.th32ProcessID);
            Handle proc{OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, e.th32ProcessID)};
            wchar_t path[4096];
            DWORD size = 4096;
            if (proc.h && QueryFullProcessImageNameW(proc.h, 0, path, &size)) unique(installs, Path(path).parent_path());
            if (!proc.h) proc.h = INVALID_HANDLE_VALUE;
        } while (Process32NextW(snap.h, &e));
        if (!processes.empty()) EnumWindows(inspect, reinterpret_cast<LPARAM>(this));
    }
    static BOOL CALLBACK inspect(HWND w, LPARAM param) {
        auto& app = *reinterpret_cast<Emulator*>(param);
        DWORD id = 0;
        GetWindowThreadProcessId(w, &id);
        if (std::find(app.processes.begin(), app.processes.end(), id) == app.processes.end()) return TRUE;
        wchar_t buf[1024]{};
        GetWindowTextW(w, buf, 1024);
        CharLowerBuffW(buf, lstrlenW(buf));
        if (wcsstr(buf, L"yoshi") || wcsstr(buf, L"0400245021d2c000") || wcsstr(buf, L"ヨッシー"))
            app.playing = true;
        return TRUE;
    }
};

bool executable(const Path& dir) {
    return !dir.empty() && (GetFileAttributesW((dir/L"lichii.exe").c_str()) != INVALID_FILE_ATTRIBUTES ||
                            GetFileAttributesW((dir/L"litchi.exe").c_str()) != INVALID_FILE_ATTRIBUTES);
}
// Check common game folders without recursively walking the user's drives.
void checkInstallFolder(Paths& dirs, const Path& root, int depth) {
    if (!directory(root)) return;
    if (executable(root)) unique(dirs,root);
    for (const auto* pattern : {L"lichii*", L"litchi*"}) {
        WIN32_FIND_DATAW f{};
        HANDLE h = FindFirstFileW((root/pattern).c_str(), &f);
        if (h == INVALID_HANDLE_VALUE) continue;
        do {
            auto p = root / f.cFileName;
            if ((f.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) && executable(p)) unique(dirs, p);
        } while (FindNextFileW(h, &f));
        FindClose(h);
    }
    if (depth>0) {
        for (auto name : {L"Games", L"Emulation", L"Emulators", L"Nintendo", L"Switch", L"Switch 2", L"Desktop"}) {
            auto p=root/name;
            if (directory(p) && !linked(p)) checkInstallFolder(dirs,p,depth-1);
        }
    }
}
void findInstalls(Paths& dirs) {
    Path last = setting(L"install.txt");
    if (executable(last)) unique(dirs, last);
    for (auto id : {FOLDERID_Desktop, FOLDERID_Downloads, FOLDERID_LocalAppData, FOLDERID_ProgramFiles, FOLDERID_UserProgramFiles})
        checkInstallFolder(dirs,known(id),4);
    auto profile=known(FOLDERID_Profile);
    if (!profile.empty()) {
        checkInstallFolder(dirs,profile/L"Games",3);
        checkInstallFolder(dirs,profile.root_path()/L"Games",3);
        checkInstallFolder(dirs,profile.root_path()/L"Emulators",3);
    }
}

bool userId(const Text& name) {
    return name.size() == 32 && name.find_first_not_of(L"0123456789abcdefABCDEF") == Text::npos &&
           name.find_first_not_of(L"0") != Text::npos;
}
struct Profile {
    Path folder;
    Text name;
    Path installation;
};
std::vector<Profile> profiles;
void addProfile(Path dir, Text name = {}) {
    dir = dir.lexically_normal().make_preferred();
    if (!dir.is_absolute() || !equal(dir.filename(), title) || !userId(dir.parent_path().filename().wstring())) return;
    for (auto& p : profiles) {
        if (equal(p.folder.native(), dir.native()) || sameFile(p.folder.c_str(), dir.c_str())) {
            if (!name.empty()) p.name = name;
            return;
        }
    }
    profiles.push_back({dir, name, install});
}

// Decode the emulator's fixed-size profile records so a first save can also
// be written for a known user who has never started this title.
std::map<Text, Text> accounts(const Path& nand) {
    std::map<Text, Text> names;
    Bytes data;
    const wchar_t* why=nullptr;
    if (!readFileBytes((nand/L"system/save/8000000000000010/su/avators/profiles.dat").c_str(),data,why)) return names;
    for (DWORD i=0; i<8 && 16+(i+1)*200<=data.len; ++i) {
        const BYTE* row=data.ptr+16+i*200;
        Text id;
        for (int j=15; j>=0; --j) {
            id += L"0123456789ABCDEF"[row[j] >> 4];
            id += L"0123456789ABCDEF"[row[j] & 15];
        }
        if (userId(id)) names[id] = wide(std::string(reinterpret_cast<const char*>(row+40), 32));
    }
    return names;
}
void scanRoot(const Path& root, const std::map<Text,Text>& names = {}) {
    if (!root.is_absolute()) return;
    std::error_code ec;
    for (const auto& e : fs::directory_iterator(root, ec)) {
        auto id = e.path().filename().wstring();
        if (!userId(id) || !directory(e.path()) || linked(e.path())) continue;
        CharUpperBuffW(id.data(), 32);
        if (directory(e.path()/title) || names.count(id)) addProfile(e.path()/title, names.count(id) ? names.at(id) : L"");
    }
    for (auto& pair : names) addProfile(root / pair.first / title, pair.second);
}

void scanData(const Path& data) {
    if (!directory(data)) return;
    const auto cfg=configText(data/L"config/qt-config.ini");
    std::map<std::string, std::string> opts;
    for (size_t i=0, end; i<cfg.size(); i=end+1) {
        end=cfg.find_first_of("\r\n",i);
        if (end==std::string::npos) end=cfg.size();
        auto line=cfg.substr(i,end-i);
        auto pos = line.find('=');
        if (pos == std::string::npos) continue;
        auto value = line.substr(pos+1);
        if (value.size()>=2 && value.front()=='"' && value.back()=='"') value = value.substr(1,value.size()-2);
        opts[line.substr(0,pos)] = value;
    }
    auto location = [&](std::string key, Path fallback) {
        if (opts[key+"\\default"]=="true" || opts[key].empty()) return fallback;
        Path p = wide(opts[key]);
        if (!p.is_absolute()) throw L"Choose the Lichii save folder manually in Settings.";
        return p;
    };
    Path nand = location("nand_directory", data/L"nand");
    Path saves = location("save_directory", nand/L"user/save");
    auto names = accounts(nand);
    if (equal(saves.filename(), volume) || directory(saves/volume)) {
        scanRoot(equal(saves.filename(),volume) ? saves : saves/volume, names);
    } else if (directory(saves/L"user/save"/volume)) {
        scanRoot(saves/L"user/save"/volume, names);
    } else if (directory(saves/L"save"/volume)) {
        scanRoot(saves/L"save"/volume, names);
    } else {
        scanRoot(saves, {});
        if (equal(saves.native(), (nand/L"user/save").native())) scanRoot(saves/volume, names);
    }
}
void discover(const Emulator& emu) {
    profiles.clear();
    auto dirs = emu.installs;
    findInstalls(dirs);
    install = dirs.empty() ? Path() : dirs.front();
    if (!manual.empty()) {
        if (!directory(manual)) return;
        if (executable(manual)) install = manual;
        if (equal(manual.filename(), title)) addProfile(manual);
        else if (userId(manual.filename().wstring())) addProfile(manual/title);
        else if (directory(manual/L"user/nand") || directory(manual/L"user/config")) scanData(manual/L"user");
        else if (directory(manual/L"nand") || directory(manual/L"config")) scanData(manual);
        else if (directory(manual/L"user/save")) scanRoot(manual/L"user/save"/volume, accounts(manual));
        else if (directory(manual/volume)) scanRoot(manual/volume);
        else if (executable(manual)) scanData(known(FOLDERID_RoamingAppData)/L"lichii");
        else scanRoot(manual);
        return;
    }
    Path preferred=install;
    for (auto& dir : dirs) {
        install=dir;
        scanData(dir/L"user");
    }
    install.clear();
    for (auto& dir : dirs) {
        if (!directory(dir/L"user")) { install=dir; break; }
    }
    for (auto id : {FOLDERID_RoamingAppData, FOLDERID_LocalAppData})
        for (auto name : {L"lichii", L"litchi"}) scanData(known(id)/name);
    auto hasSave = [](const Profile& p) {
        WIN32_FILE_ATTRIBUTE_DATA info{};
        return GetFileAttributesExW((p.folder/L"Slot00").c_str(),GetFileExInfoStandard,&info) && info.nFileSizeLow>0;
    };
    std::stable_partition(profiles.begin(),profiles.end(),hasSave);
    install=profiles.empty()?preferred:profiles.front().installation;
    if (!preferred.empty() && preferred != setting(L"install.txt")) remember(L"install.txt",preferred);
}


struct Snapshot {
    bool present = false;
    std::vector<BYTE> data;
    Text date;
    explicit Snapshot(const Path& file) {
        WIN32_FILE_ATTRIBUTE_DATA meta{};
        if (!GetFileAttributesExW(file.c_str(), GetFileExInfoStandard, &meta)) {
            auto error = GetLastError();
            if (error == ERROR_FILE_NOT_FOUND || error == ERROR_PATH_NOT_FOUND) return;
            throw L"Could not check the save on disk. Check folder permissions.";
        }
        if (meta.dwFileAttributes & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT))
            throw L"Fieldbook requires a regular save file.";
        Bytes raw;
        const wchar_t* error = nullptr;
        if (!readFileBytes(file.c_str(), raw, error)) throw error;
        present = true;
        data.assign(raw.ptr, raw.ptr + raw.len);
        FILETIME local{};
        SYSTEMTIME time{};
        FileTimeToLocalFileTime(&meta.ftLastWriteTime, &local);
        FileTimeToSystemTime(&local, &time);
        wchar_t stamp[48];
        wsprintfW(stamp, L"%04u-%02u-%02u  %02u:%02u", time.wYear,time.wMonth,time.wDay,time.wHour,time.wMinute);
        date = stamp;
    }
    bool operator==(const Snapshot& other) const { return present == other.present && data == other.data; }
    bool matches(const Bytes& bytes) const { return bytes.equals(data.data(), static_cast<DWORD>(data.size())); }
};

void writeVerified(const Path& path, const Bytes& data, const Snapshot& before) {
    fs::create_directories(path.parent_path());
    Bytes expected;
    auto n = static_cast<DWORD>(before.data.size());
    expected.reset(static_cast<BYTE*>(allocMem(n)), n);
    if (n) memcpy(expected.ptr, before.data.data(), n);
    const wchar_t* err = nullptr;
    wchar_t status[64]{};
    if (!saveFileVerified(path.c_str(), data, status, 64, err, &expected, before.present)) throw err;
}

bool inside(Path child, Path base) {
    auto a = fs::weakly_canonical(child).native() + L"\\";
    auto b = fs::weakly_canonical(base).native() + L"\\";
    return a.size() >= b.size() && !_wcsnicmp(a.c_str(), b.c_str(), b.size());
}
void checkBackupRoot(const Path& root) {
    if (!root.is_absolute()) throw L"Choose a backup folder in Settings.";
    for (auto& p : profiles)
        if (inside(root, p.folder.parent_path().parent_path()))
            throw L"Choose a backup folder outside the emulator’s save directory.";
}
Text user(const Profile& p) { return p.folder.parent_path().filename().wstring(); }
Path live(const Profile& p) { return p.folder/L"Slot00"; }

// Snapshots are immutable. Only reuse a previous backup after a byte comparison.
void protect(const Profile& p, const Path& file, const Snapshot& before, const Text& label) {
    if (!before.present) return;
    checkBackupRoot(backup);
    Path dir = backup / title / user(p) / label;
    checkBackupRoot(dir);
    fs::create_directories(dir);
    Path latest;
    for (auto& e : fs::directory_iterator(dir)) {
        const auto name = e.path().filename().wstring();
        if (name.find(L"Slot00-") == 0 && e.path().extension() == L".bak" && name > latest.filename().wstring())
            latest = e.path();
    }
    if (!latest.empty() && Snapshot(latest) == before) return;
    SYSTEMTIME t{};
    GetSystemTime(&t);
    wchar_t stamp[96];
    wsprintfW(stamp, L"Slot00-%04u%02u%02u-%02u%02u%02u-%03uZ-%lu-", t.wYear,t.wMonth,t.wDay,
              t.wHour,t.wMinute,t.wSecond,t.wMilliseconds,GetCurrentProcessId());
    for (int i=0; i<100; ++i) {
        Path dest = dir/(stamp + std::to_wstring(i) + L".bak");
        if (!CopyFileW(file.c_str(), dest.c_str(), TRUE)) {
            if (GetLastError() == ERROR_FILE_EXISTS) continue;
            throw L"Could not create a backup. Choose a writable backup folder in Settings.";
        }
        if (Snapshot(dest) == before && Snapshot(file) == before) return;
        throw L"Backup verification failed. Check the save and try again.";
    }
    throw L"Could not create a unique backup.";
}

void initialize() {
    auto local = known(FOLDERID_LocalAppData);
    if (local.empty()) throw L"Windows could not locate the local application data folder.";
    home = local/L"Fieldbook";
    manual = setting(L"location.txt");
    backup = setting(L"backups.txt");
    if (backup.empty()) backup = defaultBackup();
}
void configure(const Text& cmd) {
    if (cmd == L"backups" || cmd == L"default-backups") {
        Path dir = cmd == L"backups" ? chooseFolder(L"Choose a backup folder") : defaultBackup();
        if (dir.empty()) return;
        checkBackupRoot(dir);
        remember(L"backups.txt", dir == defaultBackup() ? Path{} : dir);
        backup = dir;
    } else if (cmd == L"locate" || cmd == L"auto") {
        Path dir;
        if (cmd == L"locate") {
            dir = chooseFolder(L"Choose the Lichii install, user data or Yoshi save folder");
            if (dir.empty()) return;
        }
        remember(L"location.txt", dir);
        manual = dir;
    }
}

// Never use a path supplied by the web view. Resolve a selection against the
// last scan, then retain that exact path and revision until it is released.
Text slotName(int slot) { return L"Slot " + std::to_wstring(slot); }

// A profile copied to a second installation gets its own independent slots.
Path slotFolder(const Profile& p) {
    Text path = p.folder.native();
    CharLowerBuffW(path.data(), static_cast<DWORD>(path.size()));
    unsigned long long hash = 14695981039346656037ull;
    for (auto c : path) hash = (hash ^ c) * 1099511628211ull;
    return home / L"Slots" / user(p) / std::to_wstring(hash);
}
Path stored(const Profile& p, int slot) { return slotFolder(p) / slotName(slot) / L"Slot00"; }
Path marker(const Profile& p) { return slotFolder(p) / L"active"; }

void putBytes(const Path& path, const std::vector<BYTE>& data, const Snapshot& before) {
    Bytes b;
    auto n = static_cast<DWORD>(data.size());
    b.reset(static_cast<BYTE*>(allocMem(n)), n);
    if (n) memcpy(b.ptr,data.data(),n);
    writeVerified(path,b,before);
}
int activeSlot(const Profile& p, const Snapshot& current) {
    Snapshot m(marker(p));
    if (!m.present) return 1;
    if (m.data.empty() || m.data.size()>2 || m.data[0]<1 || m.data[0]>3 ||
        (m.data.size()==2 && (m.data[1]<1 || m.data[1]>3))) throw L"Fieldbook’s active slot record is unreadable.";
    // A two-byte record means a switch was interrupted. The outgoing slot
    // was verified first, so a changed live file belongs to the new slot.
    if (m.data.size()==2 && !(Snapshot(stored(p,m.data[0]))==current)) return m.data[1];
    return m.data[0];
}

struct Target {
    Profile profile;
    Snapshot source;
    int active, slot;
    Snapshot chosen;
    explicit Target(const Profile& p, int n=0) : profile(p), source(live(p)),
        active(activeSlot(p,source)), slot(n ? n : active),
        chosen(slot==active ? source : Snapshot(stored(p,slot))) {}
    void verify() const {
        if (linked(profile.folder) || linked(profile.folder.parent_path()))
            throw L"Select a regular Lichii profile folder.";
        if (!(Snapshot(live(profile)) == source) || activeSlot(profile,source)!=active ||
            (slot!=active && !(Snapshot(stored(profile,slot))==chosen)))
            throw L"The save changed. Reopen the latest save or use Save as to keep your edits.";
    }
    void save(const Bytes& bytes) {
        verify();
        if (Emulator().playing) throw L"Stop Yoshi and the Mysterious Book in Lichii before saving.";
        protect(profile,live(profile),source,slotName(active));
        // Finish recording any earlier interrupted switch before a new edit.
        Snapshot state(marker(profile));
        if (state.data.size()==2) putBytes(marker(profile),{static_cast<BYTE>(active)},state);
        if (slot!=active) {
            protect(profile,stored(profile,slot),chosen,slotName(slot));
            Path old = stored(profile,active);
            Snapshot cached(old);
            if (source.present) putBytes(old,source.data,cached);
            else if (cached.present) {
                protect(profile,old,cached,slotName(active));
                if (!DeleteFileW(old.c_str())) throw L"Could not clear the empty slot.";
            }
            verify();
            putBytes(marker(profile),{static_cast<BYTE>(active),static_cast<BYTE>(slot)},Snapshot(marker(profile)));
        }
        try {
            writeVerified(live(profile), bytes, source);
        } catch (...) {
            if (slot!=active && Snapshot(live(profile))==source)
                putBytes(marker(profile),{static_cast<BYTE>(active)},Snapshot(marker(profile)));
            throw;
        }
        if (slot!=active) {
            putBytes(marker(profile),{static_cast<BYTE>(slot)},Snapshot(marker(profile)));
            active=slot;
        }
        source = Snapshot(live(profile));
        chosen = source;
        if (!source.matches(bytes)) throw L"Another program changed the new save. Check the game folder.";
    }
};
std::unique_ptr<Target> selected;
unsigned revision = 0;

Text describe(const Snapshot& file) {
    return std::to_wstring(file.data.size()) + L"\t" + file.date;
}
void scan(const Text& action) {
    Emulator emu;
    Text warning, rows;
    int count = 0;
    try {
        discover(emu);
    } catch (...) { warning = L"Couldn’t read a Lichii folder. Check the location in Settings."; }
    for (auto& p : profiles) {
        Text row = L"\n" + p.folder.wstring() + L"\t" + p.name + L"\t" + p.installation.native();
        try {
            Target t(p);
            t.verify();
            row += L"\t" + std::to_wstring(t.active);
            for (int i=1; i<=3; ++i) {
                auto path = i==t.active ? live(p) : stored(p,i);
                try {
                    Snapshot file(path);
                    row += L"\t" + describe(file);
                    if (file.present) {
                        try { protect(p,path,file,slotName(i)); ++count; }
                        catch (...) { warning = L"Couldn’t verify all backups. Check the backup folder in Settings."; }
                    }
                } catch (...) {
                    row += L"\t-\t";
                    warning = L"A slot couldn’t be read. Close the game and refresh.";
                }
            }
        } catch (const wchar_t* why) { warning = why; }
        catch (...) { warning = L"Automatic backup failed. Check the backup folder in Settings."; }
        rows += row;
    }
    Text result = L"manager\n" + action + L"\n" + install.native() + L"\t" + manual.native() + L"\t" +
        backup.native() + L"\t" + std::to_wstring(count) + L"\t" + (emu.playing ? L"1" : L"0") + L"\t" + warning + rows;
    sendMsg(result.c_str());
}

std::unique_ptr<Target> readTarget(const Text& command) {
    auto index = std::stoul(command);
    auto slot = std::stoi(command.substr(command.find(L' ')+1));
    if (slot<1 || slot>3) throw L"Select a slot from 1 to 3.";
    if (index >= profiles.size()) throw L"Refresh the list of Lichii profiles.";
    auto t = std::make_unique<Target>(profiles[index],slot);
    t->verify();
    return t;
}
void selectTarget(const Text& command, bool open) {
    auto t = readTarget(command);
    auto& data = t->chosen.data;
    WStr encoded;
    if (open && !encodeBase64(data.data(), static_cast<DWORD>(data.size()), encoded))
        throw L"Could not read this save.";
    selected = std::move(t);
    Text reply = (open ? L"managed\n" : L"bound\n") + std::to_wstring(++revision) + L"\n";
    if (open) reply += encoded.ptr;
    sendMsg(reply.c_str());
}

struct WriteLock {
    Handle lock;
    WriteLock() {
        fs::create_directories(home);
        lock.h = CreateFileW((home/L"save.lock").c_str(), GENERIC_WRITE, 0, nullptr, OPEN_ALWAYS,
                             FILE_ATTRIBUTE_TEMPORARY | FILE_FLAG_DELETE_ON_CLOSE, nullptr);
        if (lock.h == INVALID_HANDLE_VALUE) throw L"Could not lock the save manager. Check for another Fieldbook window.";
    }
};

// Use the configured backup policy even when the game file was chosen manually.
bool saveAs(const Path& path, const Bytes& bytes, wchar_t* status, DWORD cap, const wchar_t*& err) {
    try {
        for (auto& profile : profiles) {
            if (!equal(path.native(),live(profile).native()) && !sameFile(path.c_str(),live(profile).c_str())) continue;
            WriteLock lock;
            Target target(profile);
            if (selected && equal(selected->profile.folder.native(),profile.folder.native())) selected->verify();
            if (sameFile(gLastInput,path.c_str()) && (target.source.data.size()!=gLastLen ||
                (gLastLen && memcmp(target.source.data.data(),gLastBytes,gLastLen)))) throw L"The game save changed. Reopen it before saving.";
            target.save(bytes);
            if (selected && equal(selected->profile.folder.native(),profile.folder.native()))
                selected = std::make_unique<Target>(profile,selected->slot);
            lstrcpynW(status,L"Verified on disk",cap);
            return true;
        }
        return saveFileVerified(path.c_str(),bytes,status,cap,err);
    } catch (const wchar_t* why) { err=why; }
    catch (...) { err=L"Unable to verify the game save or its backup."; }
    return false;
}
void commit(const Text& request) {
    auto n = request.find(L'\n');
    if (!selected || n == Text::npos || request.substr(0,n) != std::to_wstring(revision))
        throw L"Select the destination again before saving.";
    Bytes bytes;
    const wchar_t* why = nullptr;
    if (!decodeBase64(request.c_str()+n+1, bytes, why)) throw why;
    WriteLock lock;
    bool hadData = selected->source.present || selected->chosen.present;
    selected->save(bytes);
    storeLastFile(live(selected->profile).c_str(),bytes.ptr,bytes.len);
    sendMsg(hadData ? L"installed\nBackup verified" : L"installed\nVerified on disk");
}

// Capture the exact slot before displaying confirmation. Keep the editor's
// selection intact when the user cancels or resets a different slot.
std::unique_ptr<Target> pendingReset;
unsigned resetRevision = 0;
void prepareReset(const Text& command) {
    pendingReset.reset();
    if (command.find(L"current ")==0) {
        if (!selected || command.substr(8)!=std::to_wstring(revision)) throw L"Reopen the slot before resetting.";
        selected->verify();
        pendingReset=std::make_unique<Target>(*selected);
    } else {
        pendingReset=readTarget(command);
        if (selected && equal(selected->profile.folder.native(),pendingReset->profile.folder.native()) &&
            selected->slot==pendingReset->slot) selected->verify();
    }
    Text reply=L"reset-ready\n"+std::to_wstring(++resetRevision)+L"\n"+std::to_wstring(pendingReset->active);
    sendMsg(reply.c_str());
}

void resetSlot(const Text& request) {
    const auto n=request.find(L'\n');
    if (!pendingReset || n==Text::npos || request.substr(0,n)!=std::to_wstring(resetRevision))
        throw L"Select the slot again before resetting.";
    auto target=std::move(pendingReset);
    Bytes fresh;
    const wchar_t* why=nullptr;
    if (!decodeBase64(request.c_str()+n+1,fresh,why)) throw why;
    WriteLock lock;
    auto& t=*target;
    const bool sameProfile=selected && equal(selected->profile.folder.native(),t.profile.folder.native());
    const bool current=sameProfile && selected->slot==t.slot;
    if (sameProfile) selected->verify();
    if (t.slot==t.active) {
        t.save(fresh);
        if (sameProfile) selected->source=t.source;
    } else {
        // Resetting an inactive slot must never activate it or touch Slot00.
        t.verify();
        const auto path=stored(t.profile,t.slot);
        protect(t.profile,path,t.chosen,slotName(t.slot));
        t.verify();
        writeVerified(path,fresh,t.chosen);
        t.chosen=Snapshot(path);
    }
    if (current) selected->chosen=t.chosen;
    const auto path=t.slot==t.active ? live(t.profile) : stored(t.profile,t.slot);
    if (sameFile(gLastInput,path.c_str())) storeLastFile(path.c_str(),fresh.ptr,fresh.len);
    sendMsg(current ? L"reset-done\ncurrent" : L"reset-done\nother");
}

void dispatch(const Text& msg) {
    try {
        if (msg == L"startup") initialize();
        if (msg == L"reveal") {
            checkBackupRoot(backup);
            fs::create_directories(backup);
            if (reinterpret_cast<INT_PTR>(ShellExecuteW(gWindow, L"open", backup.c_str(), nullptr, nullptr, SW_NORMAL)) <= 32)
                throw L"Windows couldn’t open the backup folder.";
            return sendMsg(L"cancel");
        }

        if (msg.find(L"prepare ") == 0) return prepareReset(msg.substr(8));
        if (msg.find(L"reset ") == 0) return resetSlot(msg.substr(6));
        if (msg.find(L"open ") == 0) return selectTarget(msg.substr(5), true);
        if (msg.find(L"bind ") == 0) return selectTarget(msg.substr(5), false);
        if (msg.find(L"write ") == 0) return commit(msg.substr(6));
        configure(msg);
        scan(msg);
    } catch (const wchar_t* why) { sendError(why); }
    catch (...) { sendError(L"Could not access Lichii or its backups. Check the folders in Settings."); }
}
} // namespace lichii
