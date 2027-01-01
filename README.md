<p align="center">
  <img src="https://unpkg.com/@bycdigitalgroup/wolfzip-cli@1/logo.png" alt="WolfZip" width="160">
</p>

<h1 align="center">@bycdigitalgroup/wolfzip-cli</h1>

<p align="center">
  <b>A fast, parallel compressor and archiver for your terminal.</b><br>
  Encryption · Repair · Split volumes · Opens ZIP, 7z, TAR and more<br>
  Linux, macOS and Windows on x64 and ARM64. Everything is in the package.
</p>

## Quick Start

```sh
npm i -g @bycdigitalgroup/wolfzip-cli
```

```sh
wolfzip pack backup.wzip my-folder
wolfzip l backup.wzip
wolfzip x backup.wzip restored
```

Replace `my-folder` with any file or folder. Without installing:
`npx @bycdigitalgroup/wolfzip-cli pack backup.wzip my-folder`.

The native program is bundled. There is no compiler, post-install script or extra download.

## Commands

```sh
wolfzip pack backup.wzip project notes.txt      # archive files and folders
wolfzip x backup.wzip restored                  # extract
wolfzip test backup.wzip                        # verify without writing

wolfzip compress big.csv big.csv.wzip           # single file
wolfzip decompress big.csv.wzip big.csv

wolfzip pack safe.wzip project -e --recovery 5  # encrypt, add a 5% recovery record
wolfzip pack parts.wzip project --split 100M    # parts.wzip.001, .002, ...
wolfzip repair damaged.wzip fixed.wzip

wolfzip x anything.7z out                       # open other formats
wolfzip zip out.zip project                     # create a ZIP
```

| Option | Meaning |
|---|---|
| `--profile fast\|default\|high\|max\|auto` | speed against size |
| `--threads N` | number of threads |
| `--verify` | check the archive after writing it |
| `-e`, `--password-file F` | encrypt; the password can also come from `WOLFZIP_PASSWORD` |
| `--recovery N` | recovery record, percent |
| `--split SIZE` | split into volumes |
| `--only PATH`, `--force` | extract selectively, overwrite |
| `--max-output SIZE`, `--no-limits` | extraction limits |

Passwords are never read from the command line. A lost password cannot be recovered. A recovery
record repairs overwritten bytes, not inserted or removed ones, up to its stated share of damage in
each part of the archive.

## Supported formats

| Format | Extensions | Extract | Create |
|---|---|:-:|:-:|
| WolfZip | `.wzip` | ✓ | ✓ |
| ZIP and ZIP-based files | `.zip` `.jar` `.docx` `.xlsx` `.odt` `.xpi` | ✓ | ✓ |
| 7-Zip | `.7z` | ✓ | |
| RAR | `.rar` | ✓ | |
| TAR | `.tar` | ✓ | |
| GZIP | `.gz` `.tgz` | ✓ | |
| BZIP2 | `.bz2` `.tbz2` | ✓ | |
| XZ / LZMA | `.xz` `.txz` `.lzma` | ✓ | |
| Unix compress | `.Z` `.taz` | ✓ | |
| Cabinet | `.cab` | ✓ | |
| ARJ | `.arj` | ✓ | |
| LZH / LHA | `.lzh` `.lha` | ✓ | |
| ISO 9660 (Joliet, Rock Ridge) | `.iso` | ✓ | |
| Apple disk image | `.dmg` | raw `.img` only | |

Not supported: encrypted ZIP, RAR, 7z and other foreign archives, raw disk images (`.img`), UDF-only ISO.

## Algorithms

| Format | Method | Model |
|---|---|---|
| `.wzip` | LZ77 + 4-way interleaved rANS (`fast`, `default`), LZ77 + adaptive binary arithmetic coding (`high`, `max`) | independent blocks, compressed in parallel |
| ZIP | Deflate: LZ77 with a 32 KiB window + Huffman coding | every file compressed on its own |
| RAR | proprietary LZ-based method by Alexander Roshal | only the RAR program can create it |
| 7z | LZMA2: LZ77 with a large dictionary + range coding (default method) | solid archive |

Inside `.wzip`:

| Profile | Parsing | Window | Entropy coder |
|---|---|---:|---|
| `fast` | greedy | 4 MiB | rANS |
| `default` | lazy | 8 MiB | rANS |
| `high` | lazy | 8 MiB | arithmetic |
| `max` | cost-based optimal | 16 MiB | arithmetic |

Reversible filters for numeric data (delta) and for x86 and ARM64 executables (BCJ) are applied when
they help. Every block has a CRC32. Optional layers: Argon2id + XChaCha20-Poly1305 encryption and
Reed-Solomon recovery records.

## Comparison: WZIP, ZIP, RAR, 7z

[Silesia corpus](https://sun.aei.polsl.pl/~sdeor/index.php?page=silesia): 12 files, 211.9 MB.
Linux x86-64, Intel Xeon 2.3 GHz, 2 cores, files in RAM. Median of 3 runs. Every archive was extracted
and compared with the originals. Speeds are in MB of original data per second.

| Tool and setting | Archive size (MB) | % of original | Compress MB/s | Extract MB/s |
|---|---:|---:|---:|---:|
| **wzip** `fast` | 65.4 | 30.88 | **102** | 527 |
| **wzip** `default` | 62.2 | 29.35 | 70 | **619** |
| **wzip** `high` | 57.4 | 27.09 | 40 | 85 |
| **wzip** `max` | 54.2 | 25.58 | 1.3 | 88 |
| zip `-6` (default) | 68.2 | 32.19 | 31 | 175 |
| zip `-9` | 67.6 | 31.91 | 13 | 179 |
| rar `-m3` (default) | 54.2 | 25.58 | 12 | 243 |
| rar `-m5` | 53.1 | 25.07 | 6.7 | 204 |
| 7z `-mx=5` (default) | 49.7 | 23.46 | 3.6 | 85 |
| 7z `-mx=9` | 48.7 | **22.99** | 2.7 | 85 |

Versions: WolfZip 1.0.0, Zip 3.0, RAR 7.00, 7-Zip 23.01. Zip uses one core; the others used both.

- **Speed first:** `wzip fast` and `default` compress and extract fastest, with smaller archives than ZIP.
- **Smallest archive:** 7z wins. RAR `-m5` is also smaller than `wzip max`.
- **`wzip max`** is much slower to create for the size it reaches; `high` is usually the better choice.

Your data, processor and core count will give different numbers.

## Platforms

| | x64 | ARM64 |
|---|:-:|:-:|
| Linux (static, any distribution) | ✓ | ✓ |
| macOS 11 or newer | ✓ | ✓ |
| Windows 10 or newer | ✓ | ✓ |

Node.js 18 or newer is needed for the npm launcher.

## License

Wrapper code and command line tool: **MIT OR Apache-2.0**. The WolfZip core engine, shipped in
compiled form, is free to use and redistribute but not to be modified (`LICENSE-CORE`).

RAR extraction uses the UnRAR library by Alexander Roshal. Its license allows extracting RAR
archives only; it must not be used to re-create the RAR compression algorithm. The full text is in
`THIRD-PARTY-NOTICES.txt`.

## Support

Bugs and questions: <https://github.com/bycdigitalgroup/wolfzip-cli/issues> · bycdigitalgroup@gmail.com
Security reports: see [SECURITY.md](https://github.com/bycdigitalgroup/wolfzip-cli/blob/main/SECURITY.md).
