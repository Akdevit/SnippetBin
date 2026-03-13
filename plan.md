
# 1️⃣ High Level Architecture

```
Client (Web / API)
        │
        │ HTTP Request
        ▼
Express Server
        │
        ├── Routes Layer
        │
        ├── Controller Layer
        │
        ├── Service Layer
        │
        ├── Validation Layer
        │
        ├── Middleware
        │
        └── Database Layer (MongoDB)
```

Main concepts:

* **Snippet CRUD**
* **Search snippets**
* **Expiry system**
* **View limit**
* **Access control (public/private/unlisted)**
* **Pagination**
* **Password protection**

---

# 2️⃣ Project Folder Structure

```
pastebin-backend
│
├── src
│   │
│   ├── config
│   │     ├── db.js
│   │     ├── env.js
│   │
│   ├── models
│   │     └── snippet.model.js
│   │
│   ├── controllers
│   │     └── snippet.controller.js
│   │
│   ├── services
│   │     └── snippet.service.js
│   │
│   ├── routes
│   │     └── snippet.routes.js
│   │
│   ├── middlewares
│   │     ├── auth.middleware.js
│   │     ├── error.middleware.js
│   │     └── access.middleware.js
│   │
│   ├── utils
│   │     ├── slugGenerator.js
│   │     ├── passwordHash.js
│   │     └── pagination.js
│   │
│   ├── validators
│   │     └── snippet.validator.js
│   │
│   └── app.js
│
├── server.js
├── package.json
└── .env
```

---

# 3️⃣ Environment Config (.env)

```
PORT=5000
MONGO_URI=
JWT_SECRET=
DEFAULT_SNIPPET_EXPIRY=7d
MAX_VIEWS_DEFAULT=100
```

---

# 4️⃣ Database Schema Design

### Snippet Model

Fields:

```
title
slug
content
language
tags

visibility
    public
    private
    unlisted

passwordHash

views
maxViews

expiresAt

createdBy
createdAt
updatedAt
```

### Important Features

#### 1️ Slug

Generated using:

```
nanoid()
```

Example

```
/paste/ab12cd
```

---

#### 2️⃣ Visibility Types

| Type     | Behavior            |
| -------- | ------------------- |
| public   | search + accessible |
| unlisted | only with link      |
| private  | password required   |

---

#### 3️ Expiry System

Example:

```
expiresAt
```

If expired → return

```
410 Gone
```

---

#### 4️ View Limit

```
views >= maxViews
```

Then snippet becomes unavailable.

Return:

```
410 Gone
```

---

# 5️ MongoDB Indexes

Important optimization.

```
slug → unique index
$text → title + content
expiresAt → TTL index (optional)
```

Text search index:

```
title
content
tags
```

---

# 6️ API Design

## 1️ Create Snippet

```
POST /api/snippets
```

### Body

```
title
content
language
tags
visibility
password
maxViews
expiry
```

### Logic

```
validate request
generate slug
hash password if private
set default expiry
store snippet
return slug
```

Response

```
201 Created
```

---

# 7️ Get Snippet

```
GET /api/snippets/:slug
```

### Logic Flow

```
find snippet by slug

if not found
    return 404

if expired
    return 410

if views exceeded
    return 410

if private
    check password

increase view count

return snippet
```

---

# 8️ Verify Password (Private Snippet)

```
POST /api/snippets/:slug/unlock
```

Body:

```
password
```

Logic:

```
compare bcrypt hash

if wrong
    return 403
```

---

# 9️ Search Snippets

```
GET /api/snippets?q=react&page=1
```

Query params:

```
q
page
limit
```

Mongo Query:

```
$text: { $search: q }
visibility: public
```

Pagination logic:

```
skip
limit
totalPages
```

Response:

```
snippets
currentPage
totalPages
totalResults
```

---

#  List User Snippets

```
GET /api/my-snippets
```

Requires authentication.

Logic:

```
find snippets where createdBy = userId
pagination
```

---

# 1️1️ Delete Snippet

```
DELETE /api/snippets/:slug
```

Logic:

```
check ownership
delete snippet
```

Response

```
204 No Content
```

---

# 1️2️ Update Snippet

```
PUT /api/snippets/:slug
```

User can update:

```
title
content
language
tags
visibility
maxViews
expiry
```

---

# 7️ Auto Delete Logic

Two approaches.

### Option 1 (Simple)

Check on every request:

```
if expiresAt < now
return 410
```

---

### Option 2 (Advanced)

Use:

```
MongoDB TTL Index
```

Auto deletion.

---

# 8️ HTTP Status Codes

| Code | Meaning           |
| ---- | ----------------- |
| 200  | success           |
| 201  | created           |
| 204  | deleted           |
| 401  | not authenticated |
| 403  | forbidden         |
| 404  | not found         |
| 410  | expired           |

---

# 9️⃣ Security

### Password Protection

```
bcrypt.hash
bcrypt.compare
```

---

### Rate Limiting

Prevent spam:

```
express-rate-limit
```

---

### Content Length Limit

Prevent huge snippets.

---

# 🔟 Query Handling Example

```
/api/snippets?q=node&page=2&limit=10
```

Logic:

```
page = Number(req.query.page) || 1
limit = Number(req.query.limit) || 10
skip = (page - 1) * limit
```

---

# 1️⃣1️⃣ Conditional API Logic Example

```
if visibility === private
    require password

if visibility === unlisted
    hide from search

if visibility === public
    show in search
```

---

# 1️⃣2️⃣ Future Advanced Features

Later add:

### Syntax Highlight

```
PrismJS
```

### Code Fork

```
forkSnippetId
```

### Version History

```
versions array
```

### GitHub Gist Import

---

# 🚀 Final API List

```
POST    /api/snippets
GET     /api/snippets/:slug
POST    /api/snippets/:slug/unlock
GET     /api/snippets
GET     /api/my-snippets
PUT     /api/snippets/:slug
DELETE  /api/snippets/:slug
```

---

# 💡 Recommended Tech Stack

Backend

```
Node.js
Express
MongoDB
Mongoose
bcrypt
nanoid
```

Optional

```
Redis (view caching)
Cloudflare R2 (file pastes)
```

---

