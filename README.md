# TODO API

A small Express REST API that stores TODO items in `data/todos.json`.

Run the API with:

```sh
npm start
```

The server listens on port `3000` by default. Set the `PORT` environment variable to use a different port.

Each TODO has an `id`, a non-empty `title`, and a boolean `completed` value.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/todos` | List all TODOs |
| `GET` | `/todos/:id` | Get one TODO |
| `POST` | `/todos` | Create a TODO (`title` required, `completed` defaults to `false`) |
| `PUT` | `/todos/:id` | Replace a TODO (`title` required, `completed` defaults to `false`) |
| `PATCH` | `/todos/:id` | Update either or both TODO fields |
| `DELETE` | `/todos/:id` | Delete a TODO |

Example:

```sh
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Write tests\"}"
```

Invalid request data returns `400`; missing TODOs and routes return `404`.
