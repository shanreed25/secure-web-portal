# Secure Web Portal

## Models

### User

Fields:

| Field      | Type   | Rules                                                                          |
| ---------- | ------ | ------------------------------------------------------------------------------ |
| `username` | String | Required, unique, trimmed                                                      |
| `email`    | String | Required, unique, trimmed, stored in lowercase, must be a valid email address  |
| `password` | String | Required, 8 to 72 characters, hashed with bcrypt before saving, never returned |

#### Creating a user

Send a `POST` request to `/api/users/register` with this JSON body:

```json
{
  "username": "james",
  "email": "james@example.com",
  "password": "1234james1234"
}
```

Nothing else is needed. This route does not require a token. The response includes a JWT token and the new user (without the password):

```json
{
  "token": "<jwt>",
  "user": {
    "_id": "665f1c2e8b3a4d0012ab34cd",
    "username": "james",
    "email": "james@example.com",
    "__v": 0
  }
}
```

Only `username`, `email`, and `password` are read from the body. Any other fields are ignored.

### Bookmark

Fields:

| Field         | Type     | Rules                                                              |
| ------------- | -------- | ------------------------------------------------------------------ |
| `title`       | String   | Required, trimmed, 100 characters or less                          |
| `url`         | String   | Required, trimmed, must be a valid URL starting with `http://` or `https://` |
| `description` | String   | Optional, trimmed, 500 characters or less                          |
| `user`        | ObjectId | Required, references a `User`. Set by the server from the token    |

#### Creating a bookmark

Send a `POST` request to `/api/bookmarks` with this JSON body:

```json
{
  "title": "MDN Web Docs",
  "url": "https://developer.mozilla.org",
  "description": "Reference for HTML, CSS, and JavaScript"
}
```

This route also needs a logged in user. Add the token from `/register` or `/login` to the `Authorization` header:

```
Authorization: Bearer <jwt>
```

Do not send a `user` field in the body. The server sets `user` to the `_id` of the logged in user from the token, so a bookmark always belongs to the person who created it.

## Routes

All routes start with `/api`. "Token required" means the request must include the `Authorization: Bearer <jwt>` header.

### User routes

| Method | Route                 | Token required | What it does                                                                                       |
| ------ | --------------------- | -------------- | -------------------------------------------------------------------------------------------------- |
| GET    | `/api/users`          | Yes            | Returns all users (without passwords)                                                              |
| POST   | `/api/users/register` | No             | Creates a new user from `username`, `email`, and `password`, and returns a token and the user      |
| POST   | `/api/users/login`    | No             | Checks `email` and `password`, and returns a token and the user if they match, or `401` if not     |

Login body:

```json
{
  "email": "james@example.com",
  "password": "1234james1234"
}
```

### Bookmark routes

| Method | Route                | Token required | What it does                                                                                              |
| ------ | -------------------- | -------------- | --------------------------------------------------------------------------------------------------------- |
| GET    | `/api/bookmarks`     | Yes            | Returns only the logged in user's bookmarks                                                               |
| GET    | `/api/bookmarks/:id` | Yes            | Returns one bookmark by id. `404` if it does not exist, `403` if it belongs to another user               |
| POST   | `/api/bookmarks`     | Yes            | Creates a bookmark from `title`, `url`, and `description`, owned by the logged in user                    |
| PUT    | `/api/bookmarks/:id` | Yes            | Updates any of `title`, `url`, and `description` that are sent. `404` if not found, `403` if not the owner |
| DELETE | `/api/bookmarks/:id` | Yes            | Deletes the bookmark. `404` if not found, `403` if not the owner                                          |

For the `:id` routes, replace `:id` with the bookmark's `_id`, for example `/api/bookmarks/665f1d9a8b3a4d0012ab34ef`. An id that is not a valid ObjectId returns `400` with `"Invalid id"`.
