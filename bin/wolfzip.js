#!/usr/bin/env node
// SPDX-License-Identifier: MIT OR Apache-2.0
// Runs the bundled native executable for this platform. No install scripts, no downloads.
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const target = `${process.platform}-${process.arch}`;
const exe = path.join(__dirname, '..', 'native', target, process.platform === 'win32' ? 'wolfzip.exe' : 'wolfzip');
if (!fs.existsSync(exe)) {
  console.error(`wolfzip: no native executable for ${target}.`);
  process.exit(1);
}
if (process.platform !== 'win32') {
  try {
    fs.accessSync(exe, fs.constants.X_OK);
  } catch {
    // some package managers drop the executable bit; if this fails too, spawn reports it
    try {
      fs.chmodSync(exe, 0o755);
    } catch {}
  }
}
const res = spawnSync(exe, process.argv.slice(2), { stdio: 'inherit' });
if (res.error) {
  console.error(`wolfzip: ${res.error.message}`);
  process.exit(1);
}
if (res.signal) process.kill(process.pid, res.signal);
process.exit(res.status ?? 1);
