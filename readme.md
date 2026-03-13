
<div align="center">

# SnippetBin

### **A Modern Code Snippet Sharing API**

_Create, share, and manage code snippets with password protection, auto-expiry, view limits, and more._

[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br/>

[Getting Started](#getting-started) •
[API Docs](#api-documentation) •
[Features](#features) •
[Contributing](#contributing)

</div>

---

## Features

<table>
<tr>
<td>

🔹 **Create & Share** — Share code with title, language, and tags

🔹 **Password Protection** — Lock sensitive snippets with bcrypt

🔹 **Auto Expiry** — Snippets expire after `1h`, `1d`, or `7d`

🔹 **View Limits** — Auto-disable snippet after max views reached

</td>
<td>

🔹 **Slug-based URLs** — Clean, shareable snippet links

🔹 **Search & Filter** — Find snippets by title or language

🔹 **Pagination** — Efficient paginated data retrieval

🔹 **MVC Architecture** — Clean, scalable codebase

</td>
</tr>
</table>

---

## Tech Stack

<div align="center">

|     Layer     |                                                Technology                                                 |
| :-----------: | :-------------------------------------------------------------------------------------------------------: |
|  **Runtime**  |  ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)   |
| **Framework** | ![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white) |
| **Database**  |  ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)   |
|    **ODM**    | ![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=flat-square&logo=mongoose&logoColor=white) |
| **Security**  | ![bcrypt](https://img.shields.io/badge/bcrypt-003A70?style=flat-square&logo=letsencrypt&logoColor=white)  |

</div>

---

## Project Structure

```
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── snippet.controller.js
│   ├── middleware/
│   │   ├── access.middleware.js
│   │   ├── auth.middleware.js
│   │   └── error.middleware.js
│   ├── models/
│   │   └── snippet.model.js
│   ├── routes/
│   │   └── snippet.route.js
│   └── utility/
│       ├── passwordHash.js
│       └── slugGenerator.js
├── .gitignore
├── app.js
├── package.json
├── plan.md
├── readme.md
└── server.js
```

---

## Getting Started

### Prerequisites

- **Node.js** `v16+` installed
- **MongoDB** running locally or MongoDB Atlas URI
- **npm** or **yarn** package manager

### Clone the Repository

```bash
git clone https://github.com/Akdevit/SnippetBin.git
cd SnippetBin
```

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/snippetbin
```

### Start the Server

```bash
npm start
```

### Server Running

```
 Server running on http://localhost:5000
 MongoDB connected successfully
```

---

## API Base URL

```
http://localhost:5000/v1/api
```

---

## API Endpoints Overview

|  Method  | Endpoint                 | Description                  |
| :------: | ------------------------ | ---------------------------- |
|  `POST`  | `/v1/api/create`         | Create a new snippet         |
|  `GET`   | `/v1/api/snippets/:slug` | Get snippet by slug          |
|  `POST`  | `/v1/api/verify/:slug`   | Unlock private snippet       |
|  `GET`   | `/v1/api/snippets`       | Get all snippets (paginated) |
|  `PUT`   | `/v1/api/snippets/:id`   | Update a snippet             |
| `DELETE` | `/v1/api/delete/:id`     | Delete a snippet             |

---

## API Documentation

---

### 1. Create Snippet

```http
POST /v1/api/create
Content-Type: application/json
```

**Request Body — Public Snippet:**

```json
{
  "title": "Hello World Script",
  "content": "console.log('Hello World');",
  "language": "javascript",
  "tags": ["js", "beginner"],
  "visibility": "public",
  "maxViews": 100,
  "expiresAt": "7d"
}
```

**Request Body — Private Snippet:**

```json
{
  "title": "Secret API Keys",
  "content": "const API_KEY = 'xxx-xxx';",
  "language": "javascript",
  "tags": ["api", "secret"],
  "visibility": "private",
  "password": "mypassword123",
  "maxViews": 50,
  "expiresAt": "1d"
}
```

** Success Response** `201 Created`

```json
{
  "success": true,
  "message": "Snippet created successfully",
  "data": {
    "id": "669ad88491ca46f3ad4d02dfb",
    "slug": "9RKv060l",
    "url": "/v1/api/snippets/9RKv060l"
  }
}
```

---

### 2. Get Snippet by Slug

```http
GET /v1/api/snippets/:slug
```

** Success Response** `200 OK`

```json
{
  "success": true,
  "data": {
    "_id": "669ad88491ca46f3ad4d02dfb",
    "title": "Hello World Script",
    "content": "console.log('Hello World');",
    "language": "javascript",
    "slug": "9RKv060l",
    "views": 5
  }
}
```

---

### 3. Unlock Private Snippet

```http
POST /v1/api/verify/:slug
Content-Type: application/json
```

**Request Body:**

```json
{
  "password": "mypassword123"
}
```

** Success Response** `200 OK`

```json
{
  "success": true,
  "message": "Snippet unlocked"
}
```

---

### 4. Get All Snippets (Paginated)

```http
GET /v1/api/snippets?page=1&limit=10&search=javascript
```

**Query Parameters:**

| Parameter | Default | Description                 |
| --------- | :-----: | --------------------------- |
| `page`    |   `1`   | Page number                 |
| `limit`   |  `10`   | Results per page            |
| `search`  |  `""`   | Search by title or language |

---

### 5. Update Snippet

```http
PUT /v1/api/snippets/:id
Content-Type: application/json
```

**Request Body:**

```json
{
  "title": "Updated Snippet Title",
  "content": "console.log('Updated');",
  "language": "javascript"
}
```

** Success Response** `200 OK`

```json
{
  "success": true,
  "message": "Snippet updated successfully"
}
```

---

### 6. Delete Snippet

```http
DELETE /v1/api/delete/:id
```

** Success Response** `200 OK`

```json
{
  "success": true,
  "message": "Snippet deleted successfully"
}
```

---

## Request Flow

```
Client Request
      │
      ▼
  server.js (Entry Point)
      │
      ▼
  snippet.route.js (Route Matching)
      │
      ▼
  middleware (Access / Auth Check)
      │
      ▼
  snippet.controller.js (Business Logic)
      │
      ▼
  snippet.model.js (Database Query)
      │
      ▼
  MongoDB (Data Storage)
      │
      ▼
  JSON Response → Client
```

---

## Error Handling

| Status Code | Meaning                                        |
| :---------: | ---------------------------------------------- |
|    `400`    | Validation Error — Missing or invalid fields   |
|    `401`    | Unauthorized — Wrong password                  |
|    `403`    | Forbidden — Private snippet, password required |
|    `404`    | Not Found — Snippet doesn't exist              |
|    `410`    | Gone — Snippet expired or max views exceeded   |
|    `500`    | Internal Server Error                          |

**Error Response Format:**

```json
{
  "success": false,
  "message": "Snippet not found"
}
```

---

## Security Measures

| Feature            | Implementation                                 |
| ------------------ | ---------------------------------------------- |
| Password Hashing   | **bcrypt** with salt rounds                    |
| Private Snippets   | Require password verification before access    |
| Password Exclusion | Password field never returned in API responses |
| Auto Cleanup       | Expired snippets removed on access             |

---

## Testing with Postman

1. Import the Postman collection from the project
2. Set the environment variable:

```
baseURL = http://localhost:5000
```

3. **Test in this order:**

```
 Create Public Snippet
 Get Snippet by Slug
 Create Private Snippet
 Unlock Private Snippet
 Fetch All Snippets
 Update Snippet
 Delete Snippet
```

---

## Environment Variables

| Variable      | Description               | Example                                |
| ------------- | ------------------------- | -------------------------------------- |
| `PORT`        | Server port number        | `5000`                                 |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/snippetbin` |

---

## Contributing

Contributions are welcome!

```bash
# 1. Fork the repository

# 2. Create a feature branch
git checkout -b feature/amazing-feature

# 3. Commit your changes
git commit -m "Add amazing feature"

# 4. Push to your branch
git push origin feature/amazing-feature

# 5. Open a Pull Request
```

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## Author

**Abhishek Kumar**

[![GitHub](https://img.shields.io/badge/GitHub-Akdevit-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Akdevit)
[![SnippetBin](https://img.shields.io/badge/Repo-SnippetBin-47A248?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Akdevit/SnippetBin)

---

<div align="center">

###  Star this repository if you found it helpful!

Built with ❤️ using **Node.js** & **MongoDB**

</div>
```
