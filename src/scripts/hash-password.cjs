// Membuat hash bcrypt (bcryptjs)

const bcrypt = require('bcryptjs');

const ROUNDS = 10; // samakan dengan BCRYPT_ROUNDS di src/lib/password.js
const [pw, email] = process.argv.slice(2);
if (!pw) {
  console.error('Pemakaian: node src/scripts/hash-password.cjs "password-baru" [email]');
  process.exit(1);
}
const hash = bcrypt.hashSync(pw, ROUNDS);
console.log('Hash:', hash);
if (email) {
  console.log('\nContoh SQL:');
  console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = '${email.replace(/'/g, "''")}';`);
}
