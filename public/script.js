'use strict';


// ========================================
// 1. GLOBAL VARIABLES
// ========================================

const $ = id => document.getElementById(id);

let tasks = [];
let editing = null;
let registering = false;


// ========================================
// 2. API REQUEST HANDLER
// ========================================

async function api(path, method = 'GET', body) {
    const options = {
        method,
        credentials: 'same-origin'
    };

    if (method !== 'GET') {
        options.headers = {
            'Content-Type': 'application/json'
        };

        options.body = JSON.stringify(body ?? {});
    }

    const response = await fetch('/api' + path, options);

    const data = response.status === 204
        ? null
        : await response.json();

    if (!response.ok) {
        const error = new Error(
            data?.error || 'Request failed.'
        );

        error.status = response.status;

        throw error;
    }

    return data;
}


// ========================================
// 3. NOTIFICATION MESSAGES
// ========================================

function notice(message = '', error = false) {
    $('notice').textContent = message;

    $('notice').classList.toggle('error', error);
}


// ========================================
// 4. AUTHENTICATION DISPLAY
// ========================================

function showAuth() {
    tasks = [];
    editing = null;

    $('editor').hidden = true;
    $('dashboard').hidden = true;
    $('auth').hidden = false;
    $('logout').hidden = true;

    $('greeting').textContent = '';
    $('password').value = '';
}


function showDashboard(user) {
    $('auth').hidden = true;
    $('dashboard').hidden = false;
    $('logout').hidden = false;

    $('greeting').textContent = 'Hi, ' + user.username;

    $('password').value = '';
}


// ========================================
// 5. ERROR HANDLING
// ========================================

async function run(fn) {
    try {
        await fn();

    } catch (err) {
        if (
            err.status === 401 &&
            !$('dashboard').hidden
        ) {
            showAuth();
        }

        notice(err.message, true);
    }
}


// ========================================
// 6. DYNAMIC BUTTON CREATION
// ========================================

function button(label, fn, css) {
    const b = document.createElement('button');

    b.type = 'button';
    b.textContent = label;

    if (css) {
        b.className = css;
    }

    b.addEventListener('click', () =>
        run(async () => {
            b.disabled = true;

            try {
                await fn();

            } finally {
                b.disabled = false;
            }
        })
    );

    return b;
}


// ========================================
// 7. RENDER ASSIGNMENTS
// ========================================

function render() {

    // Calculate dashboard statistics

    const count = tasks.filter(
        t => t.completed
    ).length;

    $('total').textContent = tasks.length;
    $('completed').textContent = count;
    $('pending').textContent = tasks.length - count;


    // Filter assignments

    const filter = $('filter').value;

    const visible = tasks.filter(
        t =>
            filter === 'all' ||
            t.completed === (filter === 'completed')
    );


    // Clear existing assignment list

    const list = $('tasks');

    list.replaceChildren();


    // Display message when no assignments exist

    if (!visible.length) {
        const li = document.createElement('li');

        li.textContent = 'No assignments here yet.';

        list.append(li);

        return;
    }


    // Create an element for each assignment

    for (const t of visible) {

        const li = document.createElement('li');

        li.className =
            'task' + (t.completed ? ' complete' : '');


        // Assignment information

        const info = document.createElement('div');

        info.className = 'task-info';


        const title = document.createElement('strong');

        title.textContent = t.title;


        const meta = document.createElement('small');

        meta.textContent = [
            t.course,

            t.due_date
                ? 'Due ' + t.due_date
                : 'No due date',

            t.completed
                ? 'Completed'
                : 'Pending'

        ].filter(Boolean).join(' · ');


        info.append(title, meta);


        // Assignment action buttons

        const actions = document.createElement('div');

        actions.className = 'task-actions';


        actions.append(

            // UPDATE: Complete or undo assignment

            button(
                t.completed ? 'Undo' : 'Complete',

                async () => {
                    await api(
                        '/tasks/' + t.id,
                        'PUT',
                        {
                            ...t,
                            completed: !t.completed
                        }
                    );

                    await loadTasks();

                    notice('Assignment updated.');
                }
            ),


            // Open assignment editor

            button(
                'Edit',
                () => openEditor(t)
            ),


            // DELETE: Remove assignment

            button(
                'Delete',

                async () => {
                    if (!confirm('Delete this assignment?')) {
                        return;
                    }

                    await api(
                        '/tasks/' + t.id,
                        'DELETE'
                    );

                    if (editing === t.id) {
                        closeEditor();
                    }

                    await loadTasks();

                    notice('Assignment deleted.');
                },

                'delete'
            )
        );


        // Add assignment to the page

        li.append(info, actions);

        list.append(li);
    }
}


// ========================================
// 8. READ ASSIGNMENTS (GET)
// ========================================

async function loadTasks() {
    tasks = await api('/tasks');

    render();
}


// ========================================
// 9. OPEN ASSIGNMENT EDITOR
// ========================================

function openEditor(t = null) {
    editing = t?.id ?? null;

    $('editor-title').textContent = t
        ? 'Edit assignment'
        : 'Add assignment';

    $('title').value = t?.title ?? '';

    $('course').value = t?.course ?? '';

    $('due-date').value = t?.due_date ?? '';

    $('done').checked = t?.completed ?? false;

    $('editor').hidden = false;

    $('title').focus();
}


// ========================================
// 10. CLOSE ASSIGNMENT EDITOR
// ========================================

function closeEditor() {
    editing = null;

    $('task-form').reset();

    $('editor').hidden = true;

    $('add-task').focus();
}


// ========================================
// 11. MOTIVATIONAL QUOTES
// ========================================

async function loadQuote() {
    const b = $('refresh-quote');

    b.disabled = true;

    try {
        const q = await api('/quote');

        $('quote').textContent =
            '“' + q.quote + '” — ' + q.author;

        $('quote-source').textContent =
            'Source: ' + q.source + ' external API';

    } catch (err) {
        $('quote').textContent =
            'Quote temporarily unavailable.';

        $('quote-source').textContent = '';

    } finally {
        b.disabled = false;
    }
}

// ========================================
// 12. SWITCH LOGIN AND REGISTRATION
// ========================================

$('toggle-auth').addEventListener('click', () => {

    registering = !registering;

    $('name-field').hidden = !registering;

    $('username').required = registering;

    $('password').minLength = registering ? 8 : 0;

    $('password').autocomplete = registering
        ? 'new-password'
        : 'current-password';

    $('auth-title').textContent = registering
        ? 'Create your account'
        : 'Welcome back';

    $('auth-submit').textContent = registering
        ? 'Register'
        : 'Log in';

    $('toggle-auth').textContent = registering
        ? 'Already have an account? Log in'
        : 'Create an account';

    notice();
});


// ========================================
// 13. LOGIN AND REGISTRATION FORM
// ========================================

$('auth-form').addEventListener('submit', e => {

    e.preventDefault();

    run(async () => {

        const b = $('auth-submit');

        b.disabled = true;

        try {
            const user = await api(

                '/auth/' +
                (registering ? 'register' : 'login'),

                'POST',

                {
                    username: $('username').value,
                    email: $('email').value,
                    password: $('password').value
                }
            );

            showDashboard(user);

            await loadTasks();

            loadQuote();

            notice('You are signed in.');

        } finally {
            b.disabled = false;
        }
    });
});


// ========================================
// 14. LOGOUT
// ========================================

$('logout').addEventListener('click', () =>

    run(async () => {

        await api('/auth/logout', 'POST');

        showAuth();

        notice('You are logged out.');
    })
);


// ========================================
// 15. DASHBOARD EVENT LISTENERS
// ========================================

$('add-task').addEventListener(
    'click',
    () => openEditor()
);

$('cancel').addEventListener(
    'click',
    closeEditor
);

$('filter').addEventListener(
    'change',
    render
);

$('refresh-quote').addEventListener(
    'click',
    loadQuote
);


// ========================================
// 16. CREATE AND UPDATE ASSIGNMENTS
// ========================================

$('task-form').addEventListener('submit', e => {

    e.preventDefault();

    run(async () => {

        const b = e.target.querySelector(
            'button[type=submit],button:not([type])'
        );

        b.disabled = true;

        try {

            // Collect assignment form data

            const t = {
                title: $('title').value,
                course: $('course').value,
                due_date: $('due-date').value,
                completed: $('done').checked
            };


            // Determine whether to create or update

            const wasEditing = editing !== null;


            // POST: Create a new assignment
            // PUT: Update an existing assignment

            await api(

                wasEditing
                    ? '/tasks/' + editing
                    : '/tasks',

                wasEditing
                    ? 'PUT'
                    : 'POST',

                t
            );


            // Refresh the dashboard

            closeEditor();

            await loadTasks();

            notice(
                wasEditing
                    ? 'Assignment updated.'
                    : 'Assignment created.'
            );

        } finally {
            b.disabled = false;
        }
    });
});


// ========================================
// 17. INITIALIZE APPLICATION
// ========================================

(async () => {

    try {
        const user = await api('/auth/me');

        showDashboard(user);

        await loadTasks();

        loadQuote();

    } catch (err) {
        showAuth();

        if (err.status !== 401) {
            notice(err.message, true);
        }
    }

})();