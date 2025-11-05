# Low-Level Design: Database Schema

## Overview

The Smart Parking Lot system uses MongoDB as the NoSQL database with Mongoose as the ODM (Object Document Mapper).

---

## 1. User Collection

### Schema Structure

```
{
  _id: ObjectId (Primary Key)
  fullName: String (required, trimmed)
  email: String (required, unique, lowercase, indexed)
  phone: String (required, unique, indexed)
  password: String (required, hashed with bcrypt, select: false)
  role: Enum ["user", "admin", "attendant"] (default: "user", indexed)

  // Profile Information
  dateOfBirth: Date (optional)
  gender: Enum ["male", "female", "other"] (optional)
  address: {
    street: String
    city: String
    state: String
    zipCode: String
    country: String
  }

  // Account Status
  isActive: Boolean (default: true, indexed)
  isEmailVerified: Boolean (default: false)
  lastLogin: Date

  // References
  vehicles: [ObjectId] (ref: "Vehicle")

  // Timestamps
  createdAt: DateTime (auto)
  updatedAt: DateTime (auto)
}
```

### Indexes

- `{ email: 1 }` - Email lookup
- `{ phone: 1 }` - Phone lookup
- `{ role: 1, isActive: 1 }` - Role-based queries
- `{ createdAt: -1 }` - Recent users

### Methods

- `comparePassword(candidatePassword)` - bcrypt password comparison
- `updateLastLogin()` - Update login timestamp
- Static: `findByEmail(email)` - Find user by email with password selected
- Static: `findByPhone(phone)` - Find user by phone

---

## 2. Vehicle Collection

### Schema Structure

```
{
  _id: ObjectId (Primary Key)
  registration: String (required, unique)
  vehicleType: Enum ["motorcycle", "car", "suv", "bus"] (required)
  make: String (required)
  model: String (required)
  year: Number (optional)
  color: String (optional)
  licensePlate: String (unique)

  // Owner Reference
  owner: ObjectId (ref: "User", required)

  // Parking Status
  isParkingActive: Boolean (default: false)
  currentParkingSpotId: ObjectId (ref: "ParkingSpot")

  // Metadata
  isActive: Boolean (default: true, indexed)
  lastParkedAt: Date
  totalParkingHours: Number (default: 0)

  // Timestamps
  createdAt: DateTime (auto)
  updatedAt: DateTime (auto)
}
```

### Indexes

- `{ registration: 1 }` - Registration lookup
- `{ owner: 1 }` - User's vehicles
- `{ owner: 1, isActive: 1 }` - Active vehicles per user
- `{ currentParkingSpotId: 1 }` - Vehicle location

### Methods

- `getVehicleStatus()` - Get current parking status
- `updateParkingStatus(spotId, status)` - Update parking information

---

## 3. ParkingSpot Collection

### Schema Structure

```
{
  _id: ObjectId (Primary Key)
  spotNumber: String (required, unique)
  level: Number (required, enum: [0, 1, 2, 3, 4])
  zone: Enum ["A", "B", "C", "D"] (required)
  spotSize: Number (required, enum: [1, 2, 3, 4])
    // 1: motorcycle, 2: car, 3: SUV, 4: bus

  // Status
  status: Enum ["available", "occupied", "reserved", "maintenance"]
         (default: "available", indexed)
  currentVehicleRegistration: String (nullable)
  lastOccupiedAt: Date
  occupiedCount: Number (default: 0)

  // Features
  isAccessible: Boolean (default: false) // For disabled parking
  isCharging: Boolean (default: false)   // For EV charging

  // Metadata
  metadata: {
    coordinates: {
      latitude: Number
      longitude: Number
    }
    notes: String
  }

  // Timestamps
  createdAt: DateTime (auto)
  updatedAt: DateTime (auto)
}
```

### Indexes

- `{ spotNumber: 1 }` - Unique index via unique: true
- `{ level: 1, zone: 1, status: 1 }` - Availability queries
- `{ status: 1, spotSize: 1, isAccessible: 1 }` - Spot allocation

### Methods

- `occupy(vehicleRegistration)` - Mark spot as occupied
- `vacate()` - Mark spot as available

---

## 4. ParkingTransaction Collection

### Schema Structure

```
{
  _id: ObjectId (Primary Key)

  // References
  userId: ObjectId (ref: "User", required)
  vehicleId: ObjectId (ref: "Vehicle", required)
  spotId: ObjectId (ref: "ParkingSpot", required)

  // Transaction Details
  checkInTime: DateTime (required)
  checkOutTime: DateTime (nullable)
  duration: Number (null until checkout) // Duration in milliseconds

  // Status
  status: Enum ["active", "completed", "cancelled"]
         (default: "active", indexed)
  cancellationReason: String (nullable)
  cancelledAt: DateTime (nullable)

  // Fee Calculation
  baseRate: Number (required)
  surgeMultiplier: Number (default: 1.0)
  totalFee: Number (nullable)
  discountApplied: Number (default: 0)
  netFee: Number (nullable)

  // Payment Status
  paymentStatus: Enum ["pending", "paid", "failed"]
                (default: "pending")
  paymentMethod: String (optional)

  // Timestamps
  createdAt: DateTime (auto)
  updatedAt: DateTime (auto)
}
```

### Indexes

- `{ userId: 1, status: 1 }` - User's active/completed transactions
- `{ vehicleId: 1 }` - Vehicle's transaction history
- `{ spotId: 1 }` - Spot occupancy history
- `{ checkInTime: -1 }` - Recent check-ins
- `{ status: 1 }` - Transaction status queries

### Methods

- `calculateDuration()` - Calculate parking duration
- `getFeeAmount()` - Get calculated fee
- `markAsCancelled(reason)` - Cancel transaction

---

## 5. PricingTier Collection

### Schema Structure

```
{
  _id: ObjectId (Primary Key)

  // Pricing Configuration
  name: String (required) // e.g., "Standard", "VIP", "Peak Hours"
  description: String (optional)

  // Rate per vehicle type
  rates: {
    motorcycle: {
      hourlyRate: Number (required) // ₹/hour
      maxDailyRate: Number (optional) // Daily cap
      minimumCharge: Number (default: 10)
    }
    car: {
      hourlyRate: Number
      maxDailyRate: Number
      minimumCharge: Number
    }
    suv: {
      hourlyRate: Number
      maxDailyRate: Number
      minimumCharge: Number
    }
    bus: {
      hourlyRate: Number
      maxDailyRate: Number
      minimumCharge: Number
    }
  }

  // Surge Pricing
  surgeMultiplier: {
    peakHours: Number (default: 1.5) // 6 PM - 9 PM
    weekends: Number (default: 1.2)   // Saturday-Sunday
  }

  // Status
  isActive: Boolean (default: true, indexed)
  effectiveFrom: DateTime
  effectiveTo: DateTime (nullable)

  // Timestamps
  createdAt: DateTime (auto)
  updatedAt: DateTime (auto)
}
```

### Methods

- `calculateFee(vehicleType, durationHours, isPeakHour, isWeekend)` - Calculate parking fee
- `getApplicableRate(vehicleType)` - Get rate for vehicle type

---

## Database Relationships

```
User (1) ──── (Many) Vehicle
  |
  └─── (Many) ParkingTransaction

Vehicle (1) ──── (Many) ParkingTransaction

ParkingSpot (1) ──── (Many) ParkingTransaction

PricingTier (1) ──── (Many) ParkingTransaction
```

---

## Query Performance Optimization

### Frequently Used Queries

1. **Find available spots by level and zone**

   ```
   Index: { level: 1, zone: 1, status: 1 }
   Query: db.parkingSpots.find({
     level: 2,
     zone: "A",
     status: "available",
     spotSize: { $gte: 2 }
   })
   ```

2. **User's active transactions**

   ```
   Index: { userId: 1, status: 1 }
   Query: db.parkingTransactions.find({
     userId: ObjectId,
     status: "active"
   })
   ```

3. **Vehicle parking history**

   ```
   Index: { vehicleId: 1 }
   Query: db.parkingTransactions.find({
     vehicleId: ObjectId
   }).sort({ checkInTime: -1 })
   ```

4. **Spot occupancy statistics**
   ```
   Aggregation pipeline for occupancy by level/zone
   $group stage with level, zone
   ```

---

## Data Consistency & Transactions

### ACID Transactions (MongoDB 4.0+)

- Used in `parkingCheckInOut.service.js`
- Ensures atomic check-in/check-out operations
- Prevents race conditions on spot allocation

### Example Transaction Flow:

```javascript
session = db.startSession();
session.startTransaction();
try {
  1. Verify vehicle exists
  2. Verify spot availability
  3. Create ParkingTransaction
  4. Update ParkingSpot status
  5. Update Vehicle currentSpotId
  session.commitTransaction();
} catch (error) {
  session.abortTransaction();
  throw error;
}
```

---

## Backup & Recovery Strategy

- **Backup frequency**: Daily automated backups
- **Retention period**: 30 days
- **Recovery Point Objective (RPO)**: 1 hour
- **Recovery Time Objective (RTO)**: 4 hours
