# Secure Web Portal

## Models

### User

Fields:

| Field      | Type   | Rules                                                                          |
| ---------- | ------ | ------------------------------------------------------------------------------ |
| `username` | String | Required, unique, trimmed                                                      |
| `email`    | String | Required, unique, trimmed, stored in lowercase, must be a valid email address  |
| `githubId` | String | Optional, unique, only set for users who have logged in with GitHub           |
| `password` | String | Required unless the user has a `githubId`, 8 to 72 characters, hashed with bcrypt before saving, never returned |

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
| GET    | `/api/users/auth/github` | No          | Starts the GitHub login by redirecting the browser to GitHub                                       |
| GET    | `/api/users/auth/github/callback` | No | GitHub sends the browser back here after login. Returns a token and the user, or `401` if the login is refused |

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

### GitHub login

> Users can log in with GitHub instead of an email and password, uses:
- `config/passport.js`
- two GitHub routes in `routes/api/userRoutes.js`

> Both login methods return the same kind of JWT, and the token works on every protected route

#### Logging in with GitHub
> Cannot be tested in Thunder Client, because the login moves between the browser, GitHub and this API

- open `GET /api/users/auth/github` in a browser
- approve the app on GitHub, the browser is sent to the callback route and shows the token and the user:

```json
{
  "token": "<jwt>",
  "user": {
    "_id": "665f1c2e8b3a4d0012ab34cd",
    "username": "james",
    "email": "james@example.com",
    "githubId": "1234567",
    "__v": 0
  }
}
```

> Use the token in the `Authorization: Bearer <jwt>` header, the same as a token from `/login`.

#### How the user is found or created

After GitHub confirms who the person is, the verify callback in `config/passport.js` checks these in order:

| Order | Check                                                  | Result                                                                          |
| ----- | ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 1     | A user already has this `githubId`                     | That user is logged in                                                          |
| 2     | A user has the same email as the GitHub account        | The `githubId` is saved on that user, so they can use either login method       |
| 3     | Neither                                                | A new user is created from the GitHub username and email, with no password      |

- only a verified GitHub email is used. If the account has none, the login is refused with `401`
- if the GitHub username is already taken, the new username becomes `<username>-<githubId>`
- a user created through GitHub has no password, so they cannot use `/api/users/login` so they need to log in with GitHub instead
- the routes use `session: false`, so there are no sessions and the JWT is what identifies the user




