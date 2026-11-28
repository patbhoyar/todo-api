import express from 'express';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const router = express.Router();
const dataFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'todos.json');
let writeQueue = Promise.resolve();

async function readTodos() {
  return JSON.parse(await readFile(dataFile, 'utf8'));
}

function updateTodos(update) {
  const operation = writeQueue.then(async () => {
    const todos = await readTodos();
    const result = update(todos);

    if (result !== null) {
      await writeFile(dataFile, `${JSON.stringify(todos, null, 2)}\n`);
    }

    return result;
  });

  writeQueue = operation.then(() => undefined, () => undefined);
  return operation;
}

function validateTodo(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  const fields = Object.keys(body);
  if (fields.some((field) => !['title', 'completed'].includes(field))) {
    return 'Only title and completed fields are allowed.';
  }
  if (partial && fields.length === 0) {
    return 'At least one field is required.';
  }
  if ((!partial || Object.hasOwn(body, 'title')) &&
      (typeof body.title !== 'string' || !body.title.trim())) {
    return 'Title must be a non-empty string.';
  }
  if (Object.hasOwn(body, 'completed') && typeof body.completed !== 'boolean') {
    return 'Completed must be a boolean.';
  }

  return null;
}

function findTodo(todos, id) {
  return todos.find((todo) => todo.id === id);
}

function sendValidationError(res, body, options) {
  const error = validateTodo(body, options);
  return error ? res.status(400).json({ error }) : null;
}

async function updateTodo(id, body, partial) {
  return updateTodos((todos) => {
    const todo = findTodo(todos, id);
    if (!todo) {
      return null;
    }

    if (!partial || Object.hasOwn(body, 'title')) {
      todo.title = body.title.trim();
    }
    if (!partial || Object.hasOwn(body, 'completed')) {
      todo.completed = body.completed ?? false;
    }

    return todo;
  });
}

async function handleTodoUpdate(req, res, partial) {
  if (sendValidationError(res, req.body, { partial })) {
    return;
  }

  const todo = await updateTodo(req.params.id, req.body, partial);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found.' });
  }

  res.json(todo);
}

router.get('/', async (_req, res) => {
  res.json(await readTodos());
});

router.get('/:id', async (req, res) => {
  const todo = findTodo(await readTodos(), req.params.id);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found.' });
  }

  res.json(todo);
});

router.post('/', async (req, res) => {
  if (sendValidationError(res, req.body)) {
    return;
  }

  const todo = await updateTodos((todos) => {
    const created = {
      id: randomUUID(),
      title: req.body.title.trim(),
      completed: req.body.completed ?? false,
    };
    todos.push(created);
    return created;
  });

  res.location(`/todos/${todo.id}`).status(201).json(todo);
});

router.put('/:id', (req, res) => handleTodoUpdate(req, res, false));
router.patch('/:id', (req, res) => handleTodoUpdate(req, res, true));

router.delete('/:id', async (req, res) => {
  const deleted = await updateTodos((todos) => {
    const index = todos.findIndex((todo) => todo.id === req.params.id);
    if (index === -1) {
      return null;
    }

    todos.splice(index, 1);
    return true;
  });

  if (!deleted) {
    return res.status(404).json({ error: 'Todo not found.' });
  }

  res.status(204).end();
});

export default router;
