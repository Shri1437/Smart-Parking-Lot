# Smart Parking Lot Management System

A Node.js backend for managing parking lot operations. Handles vehicle check-in/check-out, spot allocation, and fee calculation.

## Setup

### Requirements

- Node.js v18+
- MongoDB v4.4+

### Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Server runs on `http://localhost:3000`

## API Endpoints

### Users

- `POST /users/register` - Register
- `POST /users/login` - Login
- `GET /users/profile` - Get profile (auth)
- `PUT /users/profile` - Update profile (auth)
- `POST /users/change-password` - Change password (auth)

### Vehicles

- `POST /vehicles/register` - Register vehicle (auth)
- `GET /vehicles/my-vehicles` - List vehicles (auth)
- `GET /vehicles/:vehicleId` - Get details (auth)
- `PUT /vehicles/:vehicleId` - Update (auth)
- `DELETE /vehicles/:vehicleId` - Delete (auth)

### Parking

- `POST /parking/check-in` - Check in (auth)
- `POST /parking/check-out/:id` - Check out (auth)
- `GET /parking/active/:vehicleId` - Active session (auth)
- `GET /parking/history` - History (auth)
- `GET /parking/availability/statistics` - Stats
- `GET /parking/availability/spots` - Available spots (auth)

## Environment

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://shrikant:<db_password>@parking-lot.vjev4uu.mongodb.net/?appName=parking-lot
JWT_SECRET=my_secret_key
```

## Project Structure

```
src/
├── config/      # Configuration
├── models/      # MongoDB schemas
├── controllers/ # Route handlers
├── services/    # Business logic
├── routes/      # API endpoints
├── middlewares/ # Auth, errors
├── utils/       # Helpers
└── validations/ # Input validation
```

## Development

```bash
npm run dev      # Run dev server
npm test         # Run all tests
npm run test:watch   # Watch mode
npm run test:coverage # Coverage report
npm run lint     # Run ESLint
```

## Testing

Unit tests are located in the `tests/` directory. See [tests/README.md](tests/README.md) for details.

## License

ISC
