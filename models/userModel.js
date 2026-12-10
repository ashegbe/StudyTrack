const { pool } = require('../database/db');


exports.create = async (username, email, hash) => (await pool.query('INSERT INTO users(username,email,password_hash) VALUES($1,$2,$3) RETURNING id,username,email', [username, email, hash])).rows[0];


exports.findByEmail = async email => (await pool.query('SELECT * FROM users WHERE email=$1', [email])).rows[0];
