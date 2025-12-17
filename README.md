# Data Lake 🐟

A marketplace for AI training data where **Requesters** post data bounties and **Fishers** fulfill them by uploading data.

![Data Lake](https://img.shields.io/badge/Stack-Next.js%20%7C%20tRPC%20%7C%20Drizzle-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## Overview

Data Lake connects data requesters with data providers (fishers) in a marketplace model:

- **Requesters** post "Wants" (e.g., "1,000 images of people dancing") with bounties
- **Fishers** browse the marketplace and upload data to fulfill requests
- **Platform** facilitates transactions with a 10% commission

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Tailwind CSS 4, Wouter |
| Backend | Express 4, tRPC 11 |
| Database | MySQL/TiDB via Drizzle ORM |
| Auth | Manus OAuth |
| Storage | S3-compatible object storage |
| Runtime | Node.js 22 |

## Project Structure

```
data-lake/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/            # Utilities and tRPC client
│   │   └── App.tsx         # Main app with routing
│   └── public/             # Static assets
├── server/                 # Backend Express + tRPC
│   ├── _core/              # Framework internals (auth, context, etc.)
│   ├── routers.ts          # tRPC procedures
│   ├── db.ts               # Database queries
│   ├── storage.ts          # S3 storage helpers
│   └── uploadRouter.ts     # File upload endpoints
├── drizzle/                # Database schema and migrations
│   └── schema.ts           # Drizzle ORM schema definitions
├── shared/                 # Shared constants and types
└── storage/                # S3 helper utilities
```

## Local Development Setup

### Prerequisites

- Node.js 22+
- pnpm 10+
- MySQL 8+ or TiDB database
- S3-compatible storage (optional for file uploads)

### 1. Clone the Repository

```bash
git clone https://github.com/rayanecommonW/Data-Lake.git
cd Data-Lake
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
# Database Connection
DATABASE_URL=mysql://user:password@localhost:3306/datalake

# Authentication
JWT_SECRET=your-jwt-secret-key-here
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/login

# Owner Info (for admin access)
OWNER_OPEN_ID=your-open-id
OWNER_NAME=Your Name

# S3 Storage (optional - for file uploads)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
S3_BUCKET=your-bucket-name
S3_ENDPOINT=https://s3.amazonaws.com

# Built-in APIs (optional)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
```

### 4. Database Setup

Push the schema to your database:

```bash
pnpm db:push
```

This runs Drizzle migrations to create all required tables.

### 5. Start Development Server

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## Database Schema

### Tables Overview

| Table | Purpose |
|-------|---------|
| `users` | User accounts with roles (requester/fisher/both) |
| `requests` | Data bounty requests posted by requesters |
| `uploads` | Data submissions from fishers |
| `transactions` | Payment records between requesters and fishers |

### Key Relationships

```
users (1) ──────< requests (many)     # User posts requests
users (1) ──────< uploads (many)      # User submits uploads
requests (1) ───< uploads (many)      # Request receives uploads
requests (1) ───< transactions (many) # Request generates transactions
```

### Schema Details

#### Users Table
```typescript
{
  id: number,              // Primary key
  openId: string,          // OAuth identifier
  name: string,
  email: string,
  userType: 'requester' | 'fisher' | 'both',
  role: 'user' | 'admin',
  totalEarnings: decimal,  // Fisher earnings
  totalSpent: decimal,     // Requester spending
  verificationStatus: 'pending' | 'verified' | 'rejected'
}
```

#### Requests Table
```typescript
{
  id: number,
  requesterId: number,     // FK to users
  title: string,
  description: string,
  dataType: 'video' | 'photo' | 'audio' | 'text',
  quantityNeeded: number,
  quantityFulfilled: number,
  bountyPerItem: decimal,
  totalBounty: decimal,
  status: 'open' | 'in_progress' | 'fulfilled' | 'cancelled',
  formatRequirements: string,
  tags: JSON,
  deadline: timestamp
}
```

#### Uploads Table
```typescript
{
  id: number,
  requestId: number,       // FK to requests
  fisherId: number,        // FK to users
  fileUrl: string,         // S3 URL
  fileKey: string,         // S3 key
  quantity: number,
  status: 'pending' | 'approved' | 'rejected' | 'revision_needed',
  reviewNotes: string
}
```

#### Transactions Table
```typescript
{
  id: number,
  requestId: number,
  uploadId: number,
  requesterId: number,
  fisherId: number,
  grossAmount: decimal,
  commissionRate: decimal, // 0.10 (10%)
  commissionAmount: decimal,
  netAmount: decimal,      // Amount fisher receives
  status: 'pending' | 'completed' | 'failed' | 'refunded'
}
```

## API Endpoints (tRPC)

All API calls go through tRPC at `/api/trpc`. Key procedures:

### Requests
- `requests.list` - List all requests with filters
- `requests.getById` - Get single request details
- `requests.create` - Create new request (protected)
- `requests.myRequests` - Get user's own requests (protected)

### Uploads
- `uploads.list` - List uploads for a request
- `uploads.create` - Submit new upload (protected)
- `uploads.myCatches` - Get user's submissions (protected)
- `uploads.review` - Approve/reject upload (protected)

### Transactions
- `transactions.list` - List user's transactions (protected)
- `transactions.calculate` - Calculate commission breakdown

### Dashboard
- `dashboard.overview` - Get fisher/requester stats (protected)

## Connectors & Integrations

### Database Connector (Drizzle ORM)

The database connection is managed in `server/db.ts`:

```typescript
import { drizzle } from "drizzle-orm/mysql2";

// Lazy initialization - connects on first query
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    _db = drizzle(process.env.DATABASE_URL);
  }
  return _db;
}
```

**Connection String Format:**
```
mysql://username:password@host:port/database
```

For TiDB Cloud, enable SSL:
```
mysql://user:pass@host:4000/db?ssl={"rejectUnauthorized":true}
```

### S3 Storage Connector

File uploads use S3-compatible storage via `server/storage.ts`:

```typescript
import { storagePut, storageGet } from "./storage";

// Upload file
const { url, key } = await storagePut(
  "uploads/user-123/file.png",
  fileBuffer,
  "image/png"
);

// Get signed URL for viewing
const { url } = await storageGet("uploads/user-123/file.png");
```

**Supported Providers:**
- AWS S3
- DigitalOcean Spaces
- MinIO
- Cloudflare R2

### Authentication Connector (Manus OAuth)

Authentication is handled via Manus OAuth in `server/_core/auth.ts`:

1. User clicks "Sign In" → redirected to Manus login portal
2. After login → callback to `/api/oauth/callback`
3. Session cookie set → user authenticated

**Protected Routes:**
```typescript
// In routers.ts
import { protectedProcedure } from "./_core/trpc";

// This procedure requires authentication
myProtectedRoute: protectedProcedure.query(({ ctx }) => {
  // ctx.user is guaranteed to exist
  return ctx.user;
})
```

## Transaction Logic

The marketplace takes a **10% commission** on all transactions:

```
Fisher Payout = Total Bounty - (Total Bounty × 0.10)
```

Example:
- Bounty per item: $0.50
- Items approved: 100
- Gross amount: $50.00
- Commission (10%): $5.00
- **Fisher receives: $45.00**

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Run production build |
| `pnpm test` | Run Vitest tests |
| `pnpm db:push` | Push schema to database |
| `pnpm check` | TypeScript type checking |

## Testing

Run the test suite:

```bash
pnpm test
```

Tests cover:
- Transaction calculation logic
- Authentication procedures
- Request filtering and listing

## Deployment

### Build for Production

```bash
pnpm build
pnpm start
```

### Environment Variables for Production

Ensure all environment variables are set in your hosting platform:
- Database URL with SSL enabled
- JWT secret (use a strong random string)
- OAuth credentials
- S3 storage credentials

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

---

Built with ❤️ for the AI training data community.
