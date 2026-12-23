#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, 'src', name), 'utf8');
const parts = [
  read('head.html'),
  '<script>\n',
  read('core.js'),
  '\n</script>\n<script>\n',
  read('ops-data.js'),
  '\n</script>\n<script>\n',
  read('app.js'),
  '\n</script>\n',
  read('tail.html')
];
const index = parts.join('');
const hash = crypto.createHash('sha256').update(index, 'utf8').digest('hex');
const expected = read('index.sha256').trim();
if (hash !== expected) {
  throw new Error('SHA-256 index inattendu : ' + hash + ' au lieu de ' + expected);
}
fs.writeFileSync(path.join(root, 'index.html'), index, 'utf8');
const scripts = (index.match(/<script>/g) || []).length;
const maxLine = Math.max(...index.split('\n').map((line) => line.length));
console.log('index.html généré : ' + Buffer.byteLength(index, 'utf8') + ' octets, ' + scripts + ' scripts, ligne max ' + maxLine);
console.log('SHA-256 vérifié : ' + hash);
