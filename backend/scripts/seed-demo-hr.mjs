import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { hash, argon2id } from 'argon2';
import mysql from 'mysql2/promise';

const email = 'hr@example.test';
const password = randomBytes(18).toString('base64url');
const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  serverPublicKey: readFileSync(
    new URL('../mysql-public-key.pem', import.meta.url),
    'utf8',
  ),
});

try {
  const passwordHash = await hash(password, { type: argon2id });
  await connection.execute(
    'INSERT INTO employees (fullName, email, role, passwordHash) VALUES (?, ?, ?, ?)',
    ['Demo HR', email, 'hr', passwordHash],
  );
  console.log(`Demo HR email: ${email}`);
  console.log(`Demo HR password: ${password}`);
} catch (error) {
  if (error.code !== 'ER_DUP_ENTRY') {
    throw error;
  }
  console.error(`An account already uses ${email}. Its password was kept.`);
  process.exitCode = 1;
} finally {
  await connection.end();
}
