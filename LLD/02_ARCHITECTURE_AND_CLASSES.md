# Low-Level Design: Architecture & Class Diagrams

## 1. Core Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                        API Routes Layer                      │
│  (user.routes, vehicle.routes, parking.routes, index.routes)│
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    Middleware Layer                          │
│  (auth, errorMiddleware, roleMiddleware, validations)       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                  Controller Layer                            │
│  (UserController, VehicleController, ParkingControllers)    │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   Service Layer                              │
│  (Business Logic - UserService, VehicleService, etc.)       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    Model Layer                               │
│  (MongoDB Schemas - User, Vehicle, ParkingSpot, etc.)       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                  Database Layer                              │
│           (MongoDB Atlas Connection)                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Class Diagrams & Method Definitions

### 2.1 User Model Class

```
CLASS: User (Mongoose Schema)
├── PROPERTIES
│   ├── _id: ObjectId
│   ├── fullName: String
│   ├── email: String (unique, indexed)
│   ├── phone: String (unique, indexed)
│   ├── password: String (hashed, select: false)
│   ├── role: Enum["user", "admin", "attendant"]
│   ├── dateOfBirth: Date
│   ├── gender: String
│   ├── address: Object
│   ├── isActive: Boolean
│   ├── isEmailVerified: Boolean
│   ├── lastLogin: DateTime
│   ├── vehicles: Array[ObjectId]
│   ├── createdAt: DateTime
│   └── updatedAt: DateTime
│
├── INSTANCE METHODS
│   ├── comparePassword(candidatePassword): Promise<Boolean>
│   │   └─ Compares plain text password with hashed password using bcrypt
│   ├── updateLastLogin(): Promise<Document>
│   │   └─ Updates lastLogin timestamp
│   ├── toJSON(): Object
│   │   └─ Serializes user data (excludes sensitive fields)
│
└── STATIC METHODS
    ├── findByEmail(email): Promise<Document>
    │   └─ Finds user by email and includes password field
    └── findByPhone(phone): Promise<Document>
        └─ Finds user by phone number

PRE-HOOKS
├── pre('save'): Hash password if modified
└── pre('findByIdAndUpdate'): Hash password if updated

INDEXES
├── { email: 1 }
├── { phone: 1 }
├── { role: 1, isActive: 1 }
└── { createdAt: -1 }
```

---

### 2.2 Vehicle Model Class

```
CLASS: Vehicle (Mongoose Schema)
├── PROPERTIES
│   ├── _id: ObjectId
│   ├── registration: String (unique)
│   ├── vehicleType: Enum["motorcycle", "car", "suv", "bus"]
│   ├── make: String
│   ├── model: String
│   ├── year: Number
│   ├── color: String
│   ├── licensePlate: String (unique)
│   ├── owner: ObjectId (ref: User)
│   ├── isParkingActive: Boolean
│   ├── currentParkingSpotId: ObjectId
│   ├── isActive: Boolean
│   ├── lastParkedAt: DateTime
│   ├── totalParkingHours: Number
│   ├── createdAt: DateTime
│   └── updatedAt: DateTime
│
├── INSTANCE METHODS
│   ├── getVehicleStatus(): Object
│   │   └─ Returns current parking status
│   └── updateParkingStatus(spotId, status): Promise<Document>
│       └─ Updates parking information
│
└── STATIC METHODS
    └── findByRegistration(registration): Promise<Document>
        └─ Finds vehicle by registration number

INDEXES
├── { registration: 1 }
├── { owner: 1 }
├── { owner: 1, isActive: 1 }
└── { currentParkingSpotId: 1 }
```

---

### 2.3 ParkingSpot Model Class

```
CLASS: ParkingSpot (Mongoose Schema)
├── PROPERTIES
│   ├── _id: ObjectId
│   ├── spotNumber: String (unique)
│   ├── level: Number (0-4)
│   ├── zone: Enum["A", "B", "C", "D"]
│   ├── spotSize: Number (1-4)
│   ├── status: Enum["available", "occupied", "reserved", "maintenance"]
│   ├── currentVehicleRegistration: String
│   ├── lastOccupiedAt: DateTime
│   ├── occupiedCount: Number
│   ├── isAccessible: Boolean
│   ├── isCharging: Boolean
│   ├── metadata: Object
│   ├── createdAt: DateTime
│   └── updatedAt: DateTime
│
├── INSTANCE METHODS
│   ├── occupy(vehicleRegistration): void
│   │   └─ Marks spot as occupied and records vehicle
│   └── vacate(): void
│       └─ Marks spot as available and clears vehicle info
│
└── STATIC METHODS
    └── (MongoDB default methods)

INDEXES
├── { level: 1, zone: 1, status: 1 }
└── { status: 1, spotSize: 1, isAccessible: 1 }
```

---

### 2.4 ParkingTransaction Model Class

```
CLASS: ParkingTransaction (Mongoose Schema)
├── PROPERTIES
│   ├── _id: ObjectId
│   ├── userId: ObjectId (ref: User)
│   ├── vehicleId: ObjectId (ref: Vehicle)
│   ├── spotId: ObjectId (ref: ParkingSpot)
│   ├── checkInTime: DateTime
│   ├── checkOutTime: DateTime
│   ├── duration: Number (milliseconds)
│   ├── status: Enum["active", "completed", "cancelled"]
│   ├── cancellationReason: String
│   ├── cancelledAt: DateTime
│   ├── baseRate: Number
│   ├── surgeMultiplier: Number
│   ├── totalFee: Number
│   ├── discountApplied: Number
│   ├── netFee: Number
│   ├── paymentStatus: Enum["pending", "paid", "failed"]
│   ├── paymentMethod: String
│   ├── createdAt: DateTime
│   └── updatedAt: DateTime
│
├── INSTANCE METHODS
│   ├── calculateDuration(): Number
│   │   └─ Returns duration in milliseconds from checkIn to checkOut
│   ├── getFeeAmount(): Number
│   │   └─ Returns calculated net fee
│   └── markAsCancelled(reason): Promise<Document>
│       └─ Marks transaction as cancelled with reason
│
└── STATIC METHODS
    └── (MongoDB default methods)

INDEXES
├── { userId: 1, status: 1 }
├── { vehicleId: 1 }
├── { spotId: 1 }
├── { checkInTime: -1 }
└── { status: 1 }
```

---

### 2.5 PricingTier Model Class

```
CLASS: PricingTier (Mongoose Schema)
├── PROPERTIES
│   ├── _id: ObjectId
│   ├── name: String
│   ├── description: String
│   ├── rates: Object {
│   │   ├── motorcycle: { hourlyRate, maxDailyRate, minimumCharge }
│   │   ├── car: { hourlyRate, maxDailyRate, minimumCharge }
│   │   ├── suv: { hourlyRate, maxDailyRate, minimumCharge }
│   │   └── bus: { hourlyRate, maxDailyRate, minimumCharge }
│   │}
│   ├── surgeMultiplier: Object {
│   │   ├── peakHours: Number
│   │   └── weekends: Number
│   │}
│   ├── isActive: Boolean
│   ├── effectiveFrom: DateTime
│   ├── effectiveTo: DateTime
│   ├── createdAt: DateTime
│   └── updatedAt: DateTime
│
├── INSTANCE METHODS
│   ├── calculateFee(vehicleType, durationHours, isPeakHour, isWeekend): Number
│   │   └─ Calculates parking fee with surge pricing
│   └── getApplicableRate(vehicleType): Object
│       └─ Returns rate object for vehicle type
│
└── STATIC METHODS
    └── getActiveTier(): Promise<Document>
        └─ Returns currently active pricing tier

INDEXES
└── { isActive: 1, effectiveFrom: -1 }
```

---

## 3. Service Layer Classes

### 3.1 UserService Class

```
CLASS: UserService
├── STATIC METHODS
│   ├── createUser(userData): Promise<Document>
│   │   ├─ Input: { fullName, email, phone, password, role }
│   │   ├─ Validates input data
│   │   ├─ Checks email/phone uniqueness
│   │   ├─ Hashes password (pre-save hook)
│   │   └─ Returns created user document
│   │
│   ├── getUserById(userId): Promise<Document>
│   │   ├─ Input: userId
│   │   ├─ Populates vehicles reference
│   │   └─ Returns user with vehicles
│   │
│   ├── getUserByEmail(email): Promise<Document>
│   │   ├─ Input: email
│   │   ├─ Calls User.findByEmail()
│   │   └─ Returns user with password field selected
│   │
│   ├── updateUser(userId, updateData): Promise<Document>
│   │   ├─ Input: userId, { fullName, address, ... }
│   │   ├─ Validates update data
│   │   └─ Returns updated user
│   │
│   ├── changePassword(userId, currentPassword, newPassword): Promise<void>
│   │   ├─ Input: userId, currentPassword, newPassword
│   │   ├─ Fetches user with password selected
│   │   ├─ Verifies current password
│   │   ├─ Updates with new hashed password
│   │   └─ Returns success/error
│   │
│   ├── getAllUsers(filters, pagination): Promise<Array>
│   │   ├─ Input: { role, isActive }, { page, limit }
│   │   ├─ Applies filters
│   │   └─ Returns paginated user list
│   │
│   ├── getUserById(userId): Promise<Document>
│   │   └─ Returns user by ID (admin only)
│   │
│   └── deleteUser(userId): Promise<void>
│       └─ Soft delete or hard delete user

DEPENDENCIES
├── User Model
├── ApiError utility
├── Logger utility
└── bcrypt library
```

---

### 3.2 VehicleService Class

```
CLASS: VehicleService
├── STATIC METHODS
│   ├── registerVehicle(userId, vehicleData): Promise<Document>
│   │   ├─ Input: userId, { registration, vehicleType, make, model, ... }
│   │   ├─ Validates vehicle data
│   │   ├─ Checks registration uniqueness
│   │   └─ Returns created vehicle
│   │
│   ├── getVehicleById(vehicleId): Promise<Document>
│   │   └─ Returns vehicle with owner details
│   │
│   ├── getVehicleByRegistration(registration): Promise<Document>
│   │   └─ Returns vehicle by registration (public lookup)
│   │
│   ├── getUserVehicles(userId): Promise<Array>
│   │   └─ Returns all vehicles for user
│   │
│   ├── updateVehicle(vehicleId, updateData): Promise<Document>
│   │   ├─ Input: vehicleId, { color, make, ... }
│   │   └─ Returns updated vehicle
│   │
│   ├── deleteVehicle(vehicleId): Promise<void>
│   │   ├─ Checks for active parking
│   │   └─ Deletes or marks inactive
│   │
│   └── getAllVehicles(filters): Promise<Array>
│       └─ Returns all vehicles (admin only)

DEPENDENCIES
├── Vehicle Model
├── ApiError utility
└── Logger utility
```

---

### 3.3 ParkingAllocationService Class

```
CLASS: ParkingAllocationService
├── STATIC METHODS
│   ├── getAllAvailableSpots(filters): Promise<Array>
│   │   ├─ Input: { level, zone, spotSize, isAccessible }
│   │   ├─ Query: db.parkingSpots.find({ status: "available", ... })
│   │   └─ Returns matching available spots
│   │
│   ├── allocateSpot(vehicleType, preferences): Promise<Document>
│   │   ├─ Input: vehicleType, { preferredLevel, preferredZone }
│   │   ├─ Algorithm: Binary search on indexed level/zone
│   │   ├─ Priority: Closest available spot
│   │   └─ Returns allocated spot
│   │
│   ├── reserveSpot(spotId, vehicleId, reason): Promise<Document>
│   │   ├─ Input: spotId, vehicleId, reason
│   │   ├─ Sets status to "reserved"
│   │   └─ Returns reserved spot
│   │
│   ├── getParkingStatistics(): Promise<Object>
│   │   ├─ Aggregation pipeline
│   │   ├─ Groups by status, level
│   │   ├─ Calculates occupancy rates
│   │   └─ Returns { totalSpots, statusSummary, occupancyByLevel }
│   │
│   ├── getAvailableSpots(filters): Promise<Array>
│   │   └─ Returns available spots (paginated)
│   │
│   ├── getAllParkingSpots(): Promise<Array>
│   │   └─ Returns all spots with status (admin only)
│   │
│   └── getOccupancyByLevel(): Promise<Array>
│       ├─ Aggregation: $group by level
│       └─ Returns { level, total, occupied, available }

DEPENDENCIES
├── ParkingSpot Model
├── PricingTier Model
├── Logger utility
└── ApiError utility

ALGORITHMS
├── Binary Search: O(log n) for spot allocation
└── Aggregation Pipeline: Real-time statistics
```

---

### 3.4 ParkingCheckInOutService Class

```
CLASS: ParkingCheckInOutService
├── STATIC METHODS
│   ├── checkIn(vehicleId, spotId): Promise<Document>
│   │   ├─ Input: vehicleId, spotId
│   │   ├─ Atomic Transaction:
│   │   │   ├─ Verify vehicle exists
│   │   │   ├─ Verify spot available
│   │   │   ├─ Create ParkingTransaction (status: "active")
│   │   │   ├─ Update ParkingSpot (status: "occupied")
│   │   │   └─ Update Vehicle (isParkingActive: true)
│   │   └─ Returns transaction document
│   │
│   ├── checkOut(transactionId): Promise<Document>
│   │   ├─ Input: transactionId
│   │   ├─ Atomic Transaction:
│   │   │   ├─ Fetch transaction details
│   │   │   ├─ Calculate duration and fee
│   │   │   ├─ Update transaction (status: "completed")
│   │   │   ├─ Update parking spot (status: "available")
│   │   │   └─ Update vehicle (isParkingActive: false)
│   │   └─ Returns completed transaction with fee
│   │
│   ├── getActiveTransaction(vehicleId): Promise<Document>
│   │   └─ Returns active transaction for vehicle
│   │
│   ├── getTransactionHistory(userId, pagination): Promise<Array>
│   │   └─ Returns user's transaction history
│   │
│   ├── getTransactionDetails(transactionId): Promise<Document>
│   │   └─ Returns full transaction details
│   │
│   ├── cancelTransaction(transactionId, reason): Promise<Document>
│   │   ├─ Input: transactionId, cancellationReason
│   │   ├─ Updates status to "cancelled"
│   │   └─ Returns cancelled transaction
│   │
│   ├── getParkingStatus(userId): Promise<Object>
│   │   └─ Returns user's current parking status
│   │
│   └── getTransactionHistory(userId): Promise<Array>
│       └─ Returns all transactions for user

DEPENDENCIES
├── ParkingTransaction Model
├── ParkingSpot Model
├── Vehicle Model
├── FeeCalculationService
├── Logger utility
└── MongoDB Session (for transactions)

TRANSACTIONS (ACID)
├── Session: startSession()
├── Transaction: startTransaction()
├── Atomic Operations: All or nothing
└── Commit/Abort: Based on success/failure
```

---

### 3.5 FeeCalculationService Class

```
CLASS: FeeCalculationService
├── STATIC METHODS
│   ├── calculateFee(transactionData): Promise<Object>
│   │   ├─ Input: { durationMs, vehicleType, checkInTime, checkOutTime }
│   │   ├─ Fetches active pricing tier
│   │   ├─ Converts duration to hours
│   │   ├─ Applies base rate for vehicle type
│   │   ├─ Applies surge multiplier (peak hours, weekends)
│   │   ├─ Applies maximum daily rate cap
│   │   └─ Returns { baseRate, surgeMultiplier, totalFee, netFee }
│   │
│   ├── isPeakHour(datetime): Boolean
│   │   ├─ Input: datetime (check-in/check-out time)
│   │   ├─ Peak hours: 6 PM - 9 PM
│   │   └─ Returns true if within peak hours
│   │
│   ├── isWeekend(datetime): Boolean
│   │   ├─ Input: datetime
│   │   ├─ Weekends: Saturday (6), Sunday (0)
│   │   └─ Returns true if weekend
│   │
│   ├── getApplicableRate(vehicleType, isPeakHour, isWeekend): Object
│   │   ├─ Input: vehicleType, isPeakHour, isWeekend
│   │   ├─ Fetches pricing tier
│   │   ├─ Calculates multiplied rate
│   │   └─ Returns { baseRate, multiplier, finalRate }
│   │
│   ├── applyDiscount(fee, discountPercentage): Number
│   │   └─ Returns discounted fee
│   │
│   └── formatFeeDetails(feeData): Object
│       └─ Returns human-readable fee breakdown

DEPENDENCIES
├── PricingTier Model
├── Logger utility
└── DateTime utilities

FEE CALCULATION ALGORITHM
├── Duration Calculation: checkOutTime - checkInTime
├── Base Calculation: (duration / 3600000) * hourlyRate
├── Surge Application: baseCalculation * surgeMultiplier
├── Cap Application: Math.min(surgedFee, maxDailyRate)
└── Final Fee: cappedFee - discount
```

---

## 4. Controller Layer Classes

### 4.1 UserController Class

```
CLASS: UserController
├── STATIC METHODS (Express Route Handlers)
│   ├── register(req, res): void
│   │   ├─ Route: POST /api/users/register
│   │   ├─ Input: req.body { fullName, email, phone, password, ... }
│   │   ├─ Calls: UserService.createUser()
│   │   └─ Response: 201 Created { user, message }
│   │
│   ├── login(req, res): void
│   │   ├─ Route: POST /api/users/login
│   │   ├─ Input: req.body { email, password }
│   │   ├─ Logic:
│   │   │   ├─ Fetch user with password
│   │   │   ├─ Compare passwords
│   │   │   ├─ Generate JWT token
│   │   │   └─ Update lastLogin
│   │   └─ Response: 200 OK { user, token, message }
│   │
│   ├── getProfile(req, res): void
│   │   ├─ Route: GET /api/users/profile
│   │   ├─ Auth: Required
│   │   ├─ Calls: UserService.getUserById(req.userId)
│   │   └─ Response: 200 OK { user }
│   │
│   ├── updateProfile(req, res): void
│   │   ├─ Route: PUT /api/users/profile
│   │   ├─ Auth: Required
│   │   ├─ Calls: UserService.updateUser(req.userId, req.body)
│   │   └─ Response: 200 OK { user, message }
│   │
│   ├── changePassword(req, res): void
│   │   ├─ Route: POST /api/users/change-password
│   │   ├─ Auth: Required
│   │   ├─ Input: { currentPassword, newPassword }
│   │   ├─ Calls: UserService.changePassword()
│   │   └─ Response: 200 OK { message }
│   │
│   ├── getAllUsers(req, res): void
│   │   ├─ Route: GET /api/users
│   │   ├─ Auth: Admin only
│   │   ├─ Query: { page, limit, role, isActive }
│   │   └─ Response: 200 OK { users, pagination }
│   │
│   ├── getUserById(req, res): void
│   │   ├─ Route: GET /api/users/:userId
│   │   ├─ Auth: Admin only
│   │   └─ Response: 200 OK { user }
│   │
│   └── deleteUser(req, res): void
│       ├─ Route: DELETE /api/users/:userId
│       ├─ Auth: Admin only
│       └─ Response: 204 No Content

DEPENDENCIES
├── UserService
├── asyncHandler wrapper
├── sendSuccess/sendError utilities
├── HTTP_STATUS constants
└── Logger
```

---

### 4.2 VehicleController Class

```
CLASS: VehicleController
├── STATIC METHODS (Express Route Handlers)
│   ├── registerVehicle(req, res): void
│   │   ├─ Route: POST /api/vehicles/register
│   │   ├─ Auth: Required (user)
│   │   ├─ Calls: VehicleService.registerVehicle()
│   │   └─ Response: 201 Created { vehicle }
│   │
│   ├── getMyVehicles(req, res): void
│   │   ├─ Route: GET /api/vehicles/my-vehicles
│   │   ├─ Auth: Required
│   │   ├─ Calls: VehicleService.getUserVehicles(req.userId)
│   │   └─ Response: 200 OK { vehicles }
│   │
│   ├── getVehicleById(req, res): void
│   │   ├─ Route: GET /api/vehicles/:vehicleId
│   │   ├─ Auth: Required
│   │   └─ Response: 200 OK { vehicle }
│   │
│   ├── getVehicleByRegistration(req, res): void
│   │   ├─ Route: GET /api/vehicles/registration/:registration
│   │   ├─ Auth: None (public)
│   │   └─ Response: 200 OK { vehicle }
│   │
│   ├── updateVehicle(req, res): void
│   │   ├─ Route: PUT /api/vehicles/:vehicleId
│   │   ├─ Auth: Required (owner or admin)
│   │   └─ Response: 200 OK { vehicle }
│   │
│   ├── deleteVehicle(req, res): void
│   │   ├─ Route: DELETE /api/vehicles/:vehicleId
│   │   ├─ Auth: Required (owner or admin)
│   │   └─ Response: 204 No Content
│   │
│   └── getAllVehicles(req, res): void
│       ├─ Route: GET /api/vehicles/admin/all
│       ├─ Auth: Admin only
│       └─ Response: 200 OK { vehicles }

DEPENDENCIES
├── VehicleService
├── asyncHandler wrapper
├── sendSuccess/sendError utilities
└── Logger
```

---

### 4.3 ParkingAllocationController Class

```
CLASS: ParkingAllocationController
├── STATIC METHODS (Express Route Handlers)
│   ├── getAvailableSpots(req, res): void
│   │   ├─ Route: GET /api/parking/availability/spots
│   │   ├─ Auth: Required
│   │   ├─ Query: { level, zone, spotSize, page, limit }
│   │   ├─ Calls: ParkingAllocationService.getAllAvailableSpots()
│   │   └─ Response: 200 OK { spots, pagination }
│   │
│   ├── getParkingStatistics(req, res): void
│   │   ├─ Route: GET /api/parking/availability/statistics
│   │   ├─ Auth: None (public)
│   │   ├─ Calls: ParkingAllocationService.getParkingStatistics()
│   │   └─ Response: 200 OK { totalSpots, statusSummary, occupancyByLevel }
│   │
│   ├── reserveSpot(req, res): void
│   │   ├─ Route: POST /api/parking/reserve/:spotId
│   │   ├─ Auth: Attendant/Admin
│   │   ├─ Calls: ParkingAllocationService.reserveSpot()
│   │   └─ Response: 201 Created { spot }
│   │
│   └── getAllParkingSpots(req, res): void
│       ├─ Route: GET /api/parking/admin/all-spots
│       ├─ Auth: Admin only
│       └─ Response: 200 OK { spots }

DEPENDENCIES
├── ParkingAllocationService
├── asyncHandler wrapper
└── Logger
```

---

### 4.4 ParkingCheckInOutController Class

```
CLASS: ParkingCheckInOutController
├── STATIC METHODS (Express Route Handlers)
│   ├── checkIn(req, res): void
│   │   ├─ Route: POST /api/parking/check-in
│   │   ├─ Auth: Required
│   │   ├─ Input: { vehicleId, spotId }
│   │   ├─ Calls: ParkingCheckInOutService.checkIn()
│   │   └─ Response: 201 Created { transaction }
│   │
│   ├── checkOut(req, res): void
│   │   ├─ Route: POST /api/parking/check-out/:transactionId
│   │   ├─ Auth: Required
│   │   ├─ Calls: ParkingCheckInOutService.checkOut()
│   │   ├─ Logic: Calculates fee via FeeCalculationService
│   │   └─ Response: 200 OK { transaction, fee }
│   │
│   ├── getActiveTransaction(req, res): void
│   │   ├─ Route: GET /api/parking/active/:vehicleId
│   │   ├─ Auth: Required
│   │   └─ Response: 200 OK { transaction }
│   │
│   ├── getTransactionHistory(req, res): void
│   │   ├─ Route: GET /api/parking/history
│   │   ├─ Auth: Required
│   │   ├─ Query: { page, limit, status }
│   │   └─ Response: 200 OK { transactions, pagination }
│   │
│   ├── getTransactionDetails(req, res): void
│   │   ├─ Route: GET /api/parking/transaction/:transactionId
│   │   ├─ Auth: Required
│   │   └─ Response: 200 OK { transaction }
│   │
│   ├── getParkingStatus(req, res): void
│   │   ├─ Route: GET /api/parking/status
│   │   ├─ Auth: Required
│   │   └─ Response: 200 OK { status, activeTransaction }
│   │
│   └── cancelTransaction(req, res): void
│       ├─ Route: POST /api/parking/cancel/:transactionId
│       ├─ Auth: Attendant/Admin
│       ├─ Input: { reason }
│       └─ Response: 200 OK { transaction }

DEPENDENCIES
├── ParkingCheckInOutService
├── FeeCalculationService
├── asyncHandler wrapper
└── Logger
```

---

## 5. Middleware Layer

### 5.1 authMiddleware

```
FUNCTION: authMiddleware(req, res, next): void
├── Description: JWT authentication middleware
├── Input:
│   ├── Authorization header: "Bearer <token>"
│   └── OR Cookie: accessToken
├── Process:
│   ├── Extract token from header or cookie
│   ├── Verify token using JWT secret
│   ├── Extract userId from payload
│   ├── Attach userId to req.userId
│   └── Call next()
├── Error Handling:
│   ├── Missing token → 401 Unauthorized
│   ├── Invalid token → 401 Unauthorized
│   ├── Expired token → 401 Unauthorized
│   └── Pass error to next middleware
└── Dependencies: jsonwebtoken, config
```

---

### 5.2 role.middleware.js

```
FUNCTION: adminOnly(req, res, next): void
├── Description: Admin role verification
├── Check: req.user.role === "admin"
├── On Success: Call next()
└── On Failure: 403 Forbidden

FUNCTION: attendantOrAdmin(req, res, next): void
├── Description: Attendant or Admin verification
├── Check: req.user.role in ["attendant", "admin"]
├── On Success: Call next()
└── On Failure: 403 Forbidden
```

---

### 5.3 errorMiddleware

```
FUNCTION: errorMiddleware(err, req, res, next): void
├── Description: Global error handler
├── Input: Error object from previous middleware/route
├── Process:
│   ├── Identify error type
│   ├── Extract status code and message
│   ├── Log error details
│   ├── Send standardized error response
│   └── Track error metrics
├── Response Format:
│   └── { success: false, statusCode, message, error }
└── Dependencies: Logger utility
```

---

## 6. Utility Classes/Functions

### 6.1 apiError.js

```
CLASS: ApiError extends Error
├── CONSTRUCTOR(statusCode, message)
│   ├── this.statusCode = statusCode
│   ├── this.message = message
│   └── this.data = null
├── PROPERTIES
│   ├── statusCode: Number
│   ├── message: String
│   ├── data: Any
│   └── stack: String
└── USAGE
    └── throw new ApiError(400, "Invalid email")
```

---

### 6.2 asyncHandler.js

```
FUNCTION: asyncHandler(requestHandler): Function
├── Description: Wrapper to handle async errors
├── Input: Express route handler function
├── Process:
│   ├── Wraps handler in try-catch
│   ├── Catches errors and passes to next()
│   └── Prevents "Cannot set headers" errors
└── USAGE
    export const register = asyncHandler(async (req, res) => { ... })
```

---

### 6.3 response.js

```
FUNCTION: sendSuccess(res, statusCode, data, message)
├── Response Format:
│   └── { success: true, statusCode, data, message }
└── USAGE
    sendSuccess(res, 200, user, "User fetched")

FUNCTION: sendError(res, statusCode, message, errors)
├── Response Format:
│   └── { success: false, statusCode, message, errors }
└── USAGE
    sendError(res, 400, "Validation failed", errors)
```

---

### 6.4 logger.js

```
CLASS: Logger (Winston implementation)
├── METHODS
│   ├── info(message): void
│   ├── error(message): void
│   ├── warn(message): void
│   └── debug(message): void
├── LOG FORMAT
│   └── [TIMESTAMP] [LEVEL]: message
└── OUTPUT
    ├── Console (development)
    └── File (production)
```

---

## 7. Routes Structure

### 7.1 index.js (Route Aggregator)

```
FUNCTION: setupRoutes(app)
├── GET /health → Health check endpoint
├── POST /api/users/register → UserController.register
├── POST /api/users/login → UserController.login
├── GET /api/users/* → User routes
├── GET /api/vehicles/* → Vehicle routes
└── GET /api/parking/* → Parking routes
```

---

## 8. Request/Response Flow

```
CLIENT REQUEST
    ↓
[Express App] → app.js
    ↓
[Middleware Stack]
    ├─ bodyParser
    ├─ cors
    ├─ logger
    └─ errorMiddleware
    ↓
[Routes] → index.js
    ├─ /api/users
    ├─ /api/vehicles
    └─ /api/parking
    ↓
[Auth Middleware] → authMiddleware
    ├─ Verify JWT
    └─ Attach userId
    ↓
[Role Middleware] → role.middleware
    ├─ Check admin/attendant roles
    └─ Authorize
    ↓
[Controller] → XxxController.method()
    ├─ Parse request
    ├─ Validate data
    └─ Call service
    ↓
[Service] → XxxService.method()
    ├─ Business logic
    ├─ Database queries
    └─ Return result
    ↓
[Model] → XxxModel
    ├─ Database operations
    ├─ Mongoose methods
    └─ Return document
    ↓
[Response]
    └─ sendSuccess() or sendError()
    ↓
CLIENT RESPONSE
```

---

## 9. Data Flow Example: Check-In Operation

```
1. CLIENT
   POST /api/parking/check-in
   Body: { vehicleId, spotId }
   Header: Authorization: Bearer <token>

2. MIDDLEWARE
   authMiddleware: Verify JWT, extract userId

3. CONTROLLER
   ParkingCheckInOutController.checkIn()
   ├─ Parse req.body
   └─ Call ParkingCheckInOutService.checkIn()

4. SERVICE
   ParkingCheckInOutService.checkIn(vehicleId, spotId)
   ├─ Start MongoDB session
   ├─ Verify vehicle exists
   ├─ Verify spot available
   ├─ Create ParkingTransaction
   ├─ Update ParkingSpot (occupied)
   ├─ Update Vehicle (parking active)
   └─ Commit transaction

5. MODEL
   ├─ ParkingTransaction.create()
   ├─ ParkingSpot.updateOne()
   ├─ Vehicle.updateOne()
   └─ Database: MongoDB

6. RESPONSE
   sendSuccess(res, 201, transaction, "Checked in successfully")

7. CLIENT RECEIVES
   {
     success: true,
     statusCode: 201,
     data: { transactionId, checkInTime, spotId, ... },
     message: "Checked in successfully"
   }
```

---

## 10. Error Handling Flow

```
ERROR OCCURS
    ↓
[Service/Model throws ApiError]
    ├─ statusCode: 400/401/404/500
    └─ message: "Error description"
    ↓
[asyncHandler catches error]
    └─ Passes to next(error)
    ↓
[errorMiddleware]
    ├─ Extracts statusCode & message
    ├─ Logs error
    ├─ Calls sendError()
    ↓
CLIENT RECEIVES
    {
      success: false,
      statusCode: 400,
      message: "Invalid vehicle ID",
      errors: { ... }
    }
```

---

## Summary of Class Hierarchy

```
app.js (Express Server)
    ├── routes/
    │   ├── index.js (Route aggregator)
    │   ├── user.routes.js
    │   ├── vehicle.routes.js
    │   └── parking.routes.js
    │
    ├── middlewares/
    │   ├── auth.middleware.js
    │   ├── role.middleware.js
    │   └── error.middleware.js
    │
    ├── controllers/
    │   ├── UserController
    │   ├── VehicleController
    │   ├── ParkingAllocationController
    │   └── ParkingCheckInOutController
    │
    ├── services/
    │   ├── UserService
    │   ├── VehicleService
    │   ├── ParkingAllocationService
    │   ├── ParkingCheckInOutService
    │   └── FeeCalculationService
    │
    ├── models/
    │   ├── User
    │   ├── Vehicle
    │   ├── ParkingSpot
    │   ├── ParkingTransaction
    │   └── PricingTier
    │
    ├── utils/
    │   ├── apiError.js
    │   ├── asyncHandler.js
    │   ├── response.js
    │   └── logger.js
    │
    └── config/
        ├── config.js (Configuration)
        └── database.js (MongoDB connection)
```

This LLD document provides the complete architectural blueprint of your Smart Parking Lot system without implementation details.
