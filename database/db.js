const { Pool } = require('pg');
const fs = require('node:fs/promises');
const path = require('node:path');
const pool = new Pool({connectionString: process.env.DATABASE_URL});
pool.on('error', err => console.error('Database pool error:', err.message));
async function initialize() {
 await pool.query(await fs.readFile(path.join(__dirname,'schema.sql'),'utf8'));
}
module.exports = {pool, initialize};
