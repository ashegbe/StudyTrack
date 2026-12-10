const { pool } = require('../database/db');
const fields = "id,title,course,to_char(due_date,'YYYY-MM-DD') AS due_date,completed";



exports.list = async user => (await pool.query(`SELECT ${fields} FROM tasks WHERE user_id=$1 ORDER BY completed,due_date NULLS LAST,id`, [user])).rows;

exports.create = async (user, t) => (await pool.query(`INSERT INTO tasks(user_id,title,course,due_date,completed) VALUES($1,$2,$3,$4,$5) RETURNING ${fields}`, [user, t.title, t.course, t.due_date, t.completed])).rows[0];

exports.update = async (user, id, t) => (await pool.query(`UPDATE tasks SET title=$3,course=$4,due_date=$5,completed=$6 WHERE user_id=$1 AND id=$2 RETURNING ${fields}`, [user, id, t.title, t.course, t.due_date, t.completed])).rows[0];

exports.remove = async (user, id) => (await pool.query('DELETE FROM tasks WHERE user_id=$1 AND id=$2', [user, id])).rowCount;
