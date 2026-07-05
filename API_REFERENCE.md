# API Reference

Dokumentasi API yang akan digunakan oleh Library App.

## Base URL

```
https://api.library.com/v1
```

## Authentication

Semua request yang membutuhkan auth harus include header:

```
Authorization: Bearer {token}
```

## Endpoints

### Auth

#### POST /auth/login

Login user

```json
Request:
{
  "email": "user@email.com",
  "password": "password"
}

Response:
{
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "email": "user@email.com",
    "name": "User Name"
  }
}
```

#### POST /auth/register

Register user baru

```json
Request:
{
  "email": "user@email.com",
  "password": "password",
  "name": "User Name"
}

Response:
{
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "email": "user@email.com",
    "name": "User Name"
  }
}
```

### Books

#### GET /books

List semua buku dengan pagination

```
Query Params:
- page: number (default: 1)
- limit: number (default: 20)
- category: string (optional)
- search: string (optional)

Response:
{
  "data": [...books],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

#### GET /books/:id

Detail buku + reviews

```
Response:
{
  "id": "book-id",
  "title": "Book Title",
  "author": "Author",
  "description": "...",
  "category": "Fiction",
  "cover": "url",
  "stock": 5,
  "rating": 4.5,
  "reviews": [...]
}
```

### Loans

#### GET /loans (Auth required)

List pinjaman user

```
Response:
[
  {
    "id": "loan-id",
    "bookId": "book-id",
    "book": {...},
    "borrowDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "returnDate": null,
    "status": "BORROWED"
  }
]
```

#### POST /loans (Auth required)

Pinjam buku

```json
Request:
{
  "bookId": "book-id"
}

Response:
{
  "id": "loan-id",
  "bookId": "book-id",
  "borrowDate": "2024-01-01",
  "dueDate": "2024-01-15",
  "status": "BORROWED"
}
```

#### POST /loans/:id/return (Auth required)

Kembalikan buku

```
Response:
{
  "id": "loan-id",
  "returnDate": "2024-01-10",
  "status": "RETURNED"
}
```

### Reviews

#### POST /reviews (Auth required)

Tambah review

```json
Request:
{
  "bookId": "book-id",
  "rating": 5,
  "comment": "Great book!"
}

Response:
{
  "id": "review-id",
  "bookId": "book-id",
  "userId": "user-id",
  "rating": 5,
  "comment": "Great book!",
  "createdAt": "2024-01-01"
}
```

#### DELETE /reviews/:id (Auth required)

Hapus review

```
Response: 204 No Content
```

### Profile

#### GET /profile (Auth required)

Data user + statistik

```
Response:
{
  "id": "user-id",
  "name": "User Name",
  "email": "user@email.com",
  "phone": "123456789",
  "address": "...",
  "avatar": "url",
  "stats": {
    "totalBorrowed": 10,
    "currentLoans": 3,
    "totalReviews": 5,
    "overdueBooks": 0
  }
}
```

#### PUT /profile (Auth required)

Update profile

```json
Request:
{
  "name": "New Name",
  "phone": "123456789",
  "address": "..."
}

Response: Updated user object
```
