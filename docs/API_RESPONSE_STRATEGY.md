# API Response Control & Performance Strategy

## Consistent Response Format

All API endpoints return a standardized JSON structure:

### Success Response
```json
{
  "success": true,
  "message": "Description of result",
  "data": { ... }
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Description",
  "data": [ ... ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": { ... }
}
```

## HTTP Status Codes Used
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

## Performance Strategies

### 1. Rate Limiting
- Auth routes: 20 requests per 15 minutes
- General API: 100 requests per 15 minutes
- Implemented using `express-rate-limit`

### 2. Pagination
- Default page size: 10
- Configurable via `?page=1&limit=20`
- Applied to: products, orders, vendors, users, posts

### 3. Database Optimization
- Prisma ORM with selective field queries
- Indexed fields: email (unique), foreign keys
- Concurrent queries with `Promise.all`

### 4. Security
- JWT authentication with configurable expiry
- Role-based access control (ADMIN, VENDOR, CUSTOMER)
- Helmet.js for HTTP security headers
- CORS enabled
- Password hashing with bcrypt (10 salt rounds)

### 5. Real-time Updates
- Socket.io for plant tracking live updates
- Events emitted on plant health/growth changes
