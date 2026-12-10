const test = require('node:test');
const assert = require('node:assert/strict');

test(
    'PostgreSQL-backed authentication, CRUD and ownership',
    { skip: !process.env.TEST_DATABASE_URL },
    async () => {
        process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;

        const { pool, initialize } = require('../database/db');
        const { createApp } = require('../server');

        await initialize();

        const server = createApp({
            secret: 'test-only-secret-not-for-deployment',
            production: false
        }).listen(0);

        await new Promise(r => server.once('listening', r));

        const base =
            'http://127.0.0.1:' + server.address().port + '/api';

        const emails = [];

        async function request(path, method = 'GET', body, cookie) {
            const r = await fetch(base + path, {
                method,
                headers: {
                    ...(method === 'GET'
                        ? {}
                        : { 'Content-Type': 'application/json' }),
                    ...(cookie ? { Cookie: cookie } : {})
                },
                ...(method === 'GET'
                    ? {}
                    : { body: JSON.stringify(body ?? {}) })
            });

            return {
                status: r.status,
                data: r.status === 204 ? null : await r.json(),
                cookie: r.headers.get('set-cookie')?.split(';')[0]
            };
        }

        try {
            assert.equal(
                (await request('/tasks')).status,
                401
            );

            for (let i = 0; i < 2; i++) {
                emails.push(`test-${crypto.randomUUID()}@example.com`);
            }

            const a = await request('/auth/register', 'POST', {
                username: 'Test A',
                email: emails[0],
                password: 'test-password'
            });

            assert.equal(a.status, 201);

            const b = await request('/auth/register', 'POST', {
                username: 'Test B',
                email: emails[1],
                password: 'test-password'
            });

            assert.equal(b.status, 201);

            assert.equal(
                (
                    await request(
                        '/tasks',
                        'POST',
                        { title: '' },
                        a.cookie
                    )
                ).status,
                400
            );

            const task = {
                title: 'Exam review',
                course: 'CSC 372',
                due_date: '2026-12-10',
                completed: false
            };

            const created = await request(
                '/tasks',
                'POST',
                task,
                a.cookie
            );

            assert.equal(created.status, 201);

            const id = created.data.id;

            assert.equal(
                (await request('/tasks', 'GET', null, a.cookie))
                    .data.length,
                1
            );

            assert.equal(
                (await request('/tasks', 'GET', null, b.cookie))
                    .data.length,
                0
            );

            assert.equal(
                (
                    await request(
                        '/tasks/' + id,
                        'DELETE',
                        {},
                        b.cookie
                    )
                ).status,
                404
            );

            assert.equal(
                (
                    await request(
                        '/tasks/' + id,
                        'PUT',
                        { ...task, completed: true },
                        b.cookie
                    )
                ).status,
                404
            );

            const updated = await request(
                '/tasks/' + id,
                'PUT',
                { ...task, completed: true },
                a.cookie
            );

            assert.equal(updated.status, 200);
            assert.equal(updated.data.completed, true);

            assert.equal(
                (
                    await request(
                        '/tasks/' + id,
                        'DELETE',
                        {},
                        a.cookie
                    )
                ).status,
                204
            );

            assert.equal(
                (await request('/tasks', 'GET', null, a.cookie))
                    .data.length,
                0
            );

            assert.equal(
                (
                    await request(
                        '/auth/logout',
                        'POST',
                        {},
                        a.cookie
                    )
                ).status,
                200
            );

            assert.equal(
                (await request('/tasks', 'GET', null, a.cookie))
                    .status,
                401
            );

            const login = await request('/auth/login', 'POST', {
                email: emails[0],
                password: 'test-password'
            });

            assert.equal(login.status, 200);

            assert.equal(
                (
                    await request(
                        '/auth/me',
                        'GET',
                        null,
                        login.cookie
                    )
                ).status,
                200
            );

            const q = await request('/quote');

            assert.equal(q.status, 200);
            assert.equal(typeof q.data.quote, 'string');

        } finally {
            await new Promise(r => server.close(r));

            await pool.query(
                'DELETE FROM users WHERE email=ANY($1::text[])',
                [emails]
            );

            await pool.end();
        }
    }
);