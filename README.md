# 🌱 Interactive Urban Farming Platform - Backend API

A complete backend for an Interactive Urban Farming Platform with authentication, RBAC, marketplace, farm space rental, community forum, and real-time plant tracking.

## Tech Stack
- **Runtime**: Node.js + Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: JWT + bcrypt
- **Real-time**: Socket.io
- **API Docs**: Swagger/OpenAPI
- **Rate Limiting**: express-rate-limit

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Setup

1. **Clone and install dependencies**
```bash
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection string
```

3. **Setup database**
```bash
npx prisma migrate dev --name init
npx prisma generate
```

4. **Seed database** (3 roles, 10 vendors, 100 products)
```bash
npm run seed
```

5. **Start development server**
```bash
npm run dev
```

6. **Open API documentation**
```
http://localhost:3000/api-docs
```

## Default Login Credentials
All passwords: `password123`

| Role | Email |
|------|-------|
| Admin | admin@urbanfarm.com |
| Vendor | vendor1@urbanfarm.com ... vendor10@urbanfarm.com |
| Customer | customer1@urbanfarm.com ... customer5@urbanfarm.com |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Admin (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/users | List all users |
| GET | /api/admin/vendors | List all vendors |
| PATCH | /api/admin/vendors/:id/approve | Approve/reject vendor |
| PATCH | /api/admin/certifications/:id/verify | Verify certification |

### Vendor (Vendor only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/vendor/profile | Create vendor profile |
| GET | /api/vendor/profile | Get own profile |
| POST | /api/vendor/certifications | Upload certification |

### Marketplace
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/produces | List products (paginated) |
| GET | /api/produces/:id | Get product details |
| POST | /api/produces | Create product (Vendor) |
| PUT | /api/produces/:id | Update product (Vendor) |
| DELETE | /api/produces/:id | Delete product |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/orders | Place order (Customer) |
| GET | /api/orders | Get my orders |
| PATCH | /api/orders/:id/status | Update status (Vendor/Admin) |

### Rental Spaces
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rental-spaces | List available spaces |
| POST | /api/rental-spaces | Create space (Vendor) |
| POST | /api/rental-spaces/:id/book | Book space (Customer) |

### Community Forum
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/posts | List posts (paginated) |
| POST | /api/posts | Create post |
| DELETE | /api/posts/:id | Delete post |

### Plant Tracking (Real-time via Socket.io)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/plants | Get my plants |
| GET | /api/plants/:id | Get plant details |
| POST | /api/plants | Create plant |
| PATCH | /api/plants/:id | Update plant (emits real-time event) |
| DELETE | /api/plants/:id | Delete plant |

## Running Benchmark
```bash
npm run benchmark
```

## Project Structure
```
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seeder script
├── src/
│   ├── config/            # App config, Prisma client, Swagger
│   ├── controllers/       # Route handlers
│   ├── middlewares/        # Auth, rate limiting, validation
│   ├── routes/            # Express routes with Swagger docs
│   ├── utils/             # Response helpers
│   ├── index.ts           # Entry point
│   └── benchmark.ts       # Performance benchmark
├── docs/
│   ├── API_RESPONSE_STRATEGY.md
│   └── BENCHMARK_REPORT.md
└── .env.example
```
