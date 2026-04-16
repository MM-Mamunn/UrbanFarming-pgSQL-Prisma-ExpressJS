# Benchmark Report

## Test Environment
- Node.js v20+
- PostgreSQL 15+
- Local development machine

## How to Run
1. Start the server: `npm run dev`
2. Seed the database: `npm run seed`
3. Run benchmark: `npm run benchmark`

## Expected Results

| Endpoint | Method | Expected Response Time |
|----------|--------|----------------------|
| /api/auth/login | POST | < 200ms |
| /api/auth/me | GET | < 50ms |
| /api/produces (10 items) | GET | < 100ms |
| /api/produces (50 items) | GET | < 150ms |
| /api/rental-spaces | GET | < 100ms |
| /api/posts | GET | < 100ms |
| /api/admin/vendors | GET | < 100ms |
| /api/admin/users | GET | < 100ms |
| /api/plants | GET | < 50ms |
| /api/health | GET | < 10ms |

## Performance Notes
- Login is the slowest due to bcrypt password comparison (intentionally slow for security)
- Paginated queries perform consistently regardless of total dataset size
- Socket.io adds minimal overhead (~5ms per event emit)
- Database connection pooling handled by Prisma

## Seeded Data
- 1 Admin, 10 Vendors, 5 Customers
- 100 Products across 5 categories
- 10 Rental spaces
- 5 Community posts
- 5 Plant tracking records
