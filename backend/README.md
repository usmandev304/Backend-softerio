# Softerio Solutions - Backend API

Express.js + MongoDB backend server for Softerio Solutions.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Language:** TypeScript
- **Email:** Nodemailer

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
# Copy env.example.txt to .env
copy env.example.txt .env
```

4. Update `.env` with your values (MongoDB URI, email credentials, etc.)

5. Start development server:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.ts   # MongoDB connection
│   │   └── email.ts      # Email config
│   ├── controllers/      # Request handlers
│   │   └── contact.controller.ts
│   ├── models/           # Mongoose models
│   │   ├── Contact.model.ts
│   │   ├── User.model.ts
│   │   └── index.ts
│   ├── routes/           # API routes
│   │   ├── contact.routes.ts
│   │   └── health.routes.ts
│   ├── services/         # Business logic
│   │   └── email.service.ts
│   └── server.ts         # Entry point
├── package.json
├── tsconfig.json
└── env.example.txt
```

## API Endpoints

### Contact Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| GET | `/api/contact` | Get all contacts |
| GET | `/api/contact/stats` | Get contact statistics |
| GET | `/api/contact/:id` | Get single contact |
| PATCH | `/api/contact/:id/status` | Update contact status |
| DELETE | `/api/contact/:id` | Delete contact |

### Health Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check server health |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/softerio` |
| `EMAIL_SERVICE` | Email service | `gmail` |
| `EMAIL_USER` | Email username | - |
| `EMAIL_PASS` | Email password | - |
| `CONTACT_EMAIL` | Contact form recipient | `softerio.org@gmail.com` |
| `COMPANY_NAME` | Company name | `Softerio Solutions` |

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## MongoDB Setup

### Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Use default URI: `mongodb://localhost:27017/softerio`

### MongoDB Atlas (Cloud)
1. Create account at mongodb.com
2. Create cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

## Email Setup (Gmail)

1. Enable 2-Factor Authentication on Gmail
2. Generate App Password: Google Account → Security → App passwords
3. Use the app password in `EMAIL_PASS`
