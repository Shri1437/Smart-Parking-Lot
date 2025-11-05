# Test Suite

This directory contains all tests for the smart parking lot system.

## Structure

```
tests/
├── setup.js                  # Test setup and database configuration
├── unit/
│   ├── models/              # Database model tests
│   │   ├── user.model.test.js
│   │   ├── vehicle.model.test.js
│   │   ├── parkingSpot.model.test.js
│   │   └── parkingTransaction.model.test.js
│   ├── services/            # Business logic tests
│   │   ├── user.service.test.js
│   │   ├── vehicle.service.test.js
│   │   └── parkingAllocation.service.test.js
│   ├── controllers/         # HTTP handler tests
│   │   └── user.controller.test.js
│   └── middlewares/         # Middleware tests
│       └── auth.middleware.test.js
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Test Categories

### Models

Tests for MongoDB schemas and model methods:

- User creation, password hashing, static methods
- Vehicle registration and validation
- Parking spot attributes and status
- Transaction creation and fee calculation

### Services

Tests for business logic layer:

- User CRUD operations and authentication
- Vehicle management
- Parking spot allocation algorithm
- Fee calculations

### Controllers

Tests for HTTP request/response handling:

- User registration and login
- Profile management
- Error handling and response formatting

### Middlewares

Tests for request processing:

- JWT token verification
- Token expiration handling
- Bearer token parsing

## Coverage

Run coverage reports to see test coverage:

```bash
npm run test:coverage
```

Coverage includes:

- Statement coverage
- Branch coverage
- Function coverage
- Line coverage

## Adding New Tests

When adding new features:

1. Create a new test file in the appropriate subdirectory
2. Follow the existing test structure
3. Use descriptive test names
4. Mock external dependencies
5. Include both success and error cases

## Test Environment

- Test database: MongoDB (separate instance or in-memory)
- Framework: Jest
- Node environment: test
