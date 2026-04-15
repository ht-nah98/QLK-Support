#!/usr/bin/env node
/**
 * Hash admin password bằng bcrypt.
 * Usage: node scripts/hash-password.js <password>
 * Output: bcrypt hash to paste vào INSERT admin_accounts.
 */
const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.js <password>');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Password phải có ít nhất 8 ký tự');
  process.exit(1);
}

bcrypt.hash(password, 12).then((hash) => {
  console.log('\nHash:');
  console.log(hash);
  console.log('\nSQL:');
  console.log(
    `INSERT INTO admin_accounts (username, password_hash) VALUES ('admin', '${hash}');`
  );
});
