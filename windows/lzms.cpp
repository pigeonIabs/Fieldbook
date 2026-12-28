// SPDX-License-Identifier: AGPL-3.0-only
// Tiny build-time LZMS compressor using Windows native Cabinet.dll Compression API.
#include <windows.h>
#include <compressapi.h>
#include <stdio.h>

int wmain(int argc, wchar_t** argv) {
    if (argc != 3) return 2;
    HANDLE in = CreateFileW(argv[1], GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING, 0, nullptr);
    if (in == INVALID_HANDLE_VALUE) return 1;
    LARGE_INTEGER sz{};
    GetFileSizeEx(in, &sz);
    DWORD inLen = (DWORD)sz.QuadPart;
    BYTE* src = (BYTE*)HeapAlloc(GetProcessHeap(), 0, inLen ? inLen : 1);
    DWORD got = 0;
    if (inLen && (!ReadFile(in, src, inLen, &got, nullptr) || got != inLen)) return 1;
    CloseHandle(in);

    COMPRESSOR_HANDLE comp = nullptr;
    if (!CreateCompressor(COMPRESS_ALGORITHM_LZMS, nullptr, &comp)) return 1;
    DWORD blk = 1024 * 1024;
    SetCompressorInformation(comp, COMPRESS_INFORMATION_CLASS_BLOCK_SIZE, &blk, sizeof(blk));
    SIZE_T outCap = 0;
    Compress(comp, src, inLen, nullptr, 0, &outCap);
    BYTE* dst = (BYTE*)HeapAlloc(GetProcessHeap(), 0, outCap);
    SIZE_T outLen = 0;
    if (!Compress(comp, src, inLen, dst, outCap, &outLen)) return 1;
    CloseCompressor(comp);

    HANDLE out = CreateFileW(argv[2], GENERIC_WRITE, 0, nullptr, CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, nullptr);
    if (out == INVALID_HANDLE_VALUE) return 1;
    DWORD wrote = 0;
    if (!WriteFile(out, dst, (DWORD)outLen, &wrote, nullptr) || wrote != (DWORD)outLen) return 1;
    CloseHandle(out);
    wprintf(L"LZMS %s -> %s (%lu -> %lu bytes)\n", argv[1], argv[2], inLen, (DWORD)outLen);
    return 0;
}
