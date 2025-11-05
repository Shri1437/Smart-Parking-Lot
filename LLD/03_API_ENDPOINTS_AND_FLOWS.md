# Low-Level Design: API Endpoints & Interaction Flows

## 1. API Endpoints Summary

### 1.1 Authentication Endpoints

```
╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: User Registration                                    ║
╠════════════════════════════════════════════════════════════════╣
║ POST /api/users/register                                       ║
║ Auth: None                                                     ║
║ Role: Any                                                      ║
╠════════════════════════════════════════════════════════════════╣
║ REQUEST:                                                       ║
║ {                                                              ║
║   "fullName": "John Doe",                                      ║
║   "email": "john@example.com",                                 ║
║   "phone": "9876543210",                                       ║
║   "password": "SecurePass123!",                                ║
║   "dateOfBirth": "1995-05-15",                                 ║
║   "gender": "male",                                            ║
║   "address": {                                                 ║
║     "street": "123 Main St",                                   ║
║     "city": "New York",                                        ║
║     "state": "NY",                                             ║
║     "zipCode": "10001",                                        ║
║     "country": "USA"                                           ║
║   }                                                            ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 201 Created                                          ║
║ {                                                              ║
║   "success": true,                                             ║
║   "statusCode": 201,                                           ║
║   "data": { user object },                                     ║
║   "message": "User registered successfully"                    ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ VALIDATION:                                                    ║
║   ✓ fullName: required, min 3 chars                            ║
║   ✓ email: required, valid format, unique                      ║
║   ✓ phone: required, 10 digits, unique                         ║
║   ✓ password: required, min 6 chars                            ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: User Login                                           ║
╠════════════════════════════════════════════════════════════════╣
║ POST /api/users/login                                          ║
║ Auth: None                                                     ║
║ Role: Any                                                      ║
╠════════════════════════════════════════════════════════════════╣
║ REQUEST:                                                       ║
║ {                                                              ║
║   "email": "john@example.com",                                 ║
║   "password": "SecurePass123!"                                 ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 200 OK                                               ║
║ {                                                              ║
║   "success": true,                                             ║
║   "statusCode": 200,                                           ║
║   "data": {                                                    ║
║     "user": { user object },                                   ║
║     "token": "eyJhbGciOiJIUzI1NiIs..."                        ║
║   },                                                           ║
║   "message": "Login successful"                                ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ ERRORS:                                                        ║
║   ✗ Invalid credentials (401)                                  ║
║   ✗ User not found (404)                                       ║
║   ✗ User inactive (401)                                        ║
╚════════════════════════════════════════════════════════════════╝
```

---

### 1.2 Vehicle Management Endpoints

```
╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Register Vehicle                                     ║
╠════════════════════════════════════════════════════════════════╣
║ POST /api/vehicles/register                                    ║
║ Auth: Required (Bearer token)                                  ║
║ Role: User, Admin, Attendant                                   ║
╠════════════════════════════════════════════════════════════════╣
║ REQUEST:                                                       ║
║ {                                                              ║
║   "registration": "DL01AB1234",                                ║
║   "vehicleType": "car",                                        ║
║   "make": "Toyota",                                            ║
║   "model": "Camry",                                            ║
║   "year": 2022,                                                ║
║   "color": "White",                                            ║
║   "licensePlate": "DL01AB1234"                                 ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 201 Created                                          ║
║ {                                                              ║
║   "success": true,                                             ║
║   "statusCode": 201,                                           ║
║   "data": { vehicle object },                                  ║
║   "message": "Vehicle registered successfully"                 ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ VALIDATION:                                                    ║
║   ✓ registration: required, unique                             ║
║   ✓ vehicleType: required, enum [motorcycle,car,suv,bus]       ║
║   ✓ make, model: required                                      ║
║   ✓ licensePlate: unique                                       ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Get My Vehicles                                      ║
╠════════════════════════════════════════════════════════════════╣
║ GET /api/vehicles/my-vehicles                                  ║
║ Auth: Required                                                 ║
║ Role: User, Admin, Attendant                                   ║
╠════════════════════════════════════════════════════════════════╣
║ QUERY PARAMS:                                                  ║
║   page: Number (default: 1)                                    ║
║   limit: Number (default: 10)                                  ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 200 OK                                               ║
║ {                                                              ║
║   "success": true,                                             ║
║   "statusCode": 200,                                           ║
║   "data": [{ vehicle }, { vehicle }],                          ║
║   "pagination": {                                              ║
║     "page": 1,                                                 ║
║     "limit": 10,                                               ║
║     "total": 5                                                 ║
║   }                                                            ║
║ }                                                              ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Get Vehicle by Registration                          ║
╠════════════════════════════════════════════════════════════════╣
║ GET /api/vehicles/registration/:registration                   ║
║ Auth: None (Public)                                            ║
║ Role: Any                                                      ║
╠════════════════════════════════════════════════════════════════╣
║ PATH PARAMS:                                                   ║
║   registration: String (e.g., "DL01AB1234")                    ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 200 OK or 404 Not Found                              ║
╚════════════════════════════════════════════════════════════════╝
```

---

### 1.3 Parking Operations Endpoints

```
╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Check-In Vehicle                                     ║
╠════════════════════════════════════════════════════════════════╣
║ POST /api/parking/check-in                                     ║
║ Auth: Required                                                 ║
║ Role: User, Admin, Attendant                                   ║
╠════════════════════════════════════════════════════════════════╣
║ REQUEST:                                                       ║
║ {                                                              ║
║   "vehicleId": "ObjectId",                                     ║
║   "spotId": "ObjectId"                                         ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ TRANSACTION LOGIC (ACID):                                      ║
║   1. Start MongoDB session                                     ║
║   2. Verify vehicle exists and belongs to user                 ║
║   3. Verify spot is available                                  ║
║   4. Create ParkingTransaction { status: "active" }            ║
║   5. Update ParkingSpot { status: "occupied" }                 ║
║   6. Update Vehicle { isParkingActive: true }                  ║
║   7. Commit or rollback on error                               ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 201 Created                                          ║
║ {                                                              ║
║   "success": true,                                             ║
║   "data": {                                                    ║
║     "transactionId": "ObjectId",                               ║
║     "vehicleId": "ObjectId",                                   ║
║     "spotId": "ObjectId",                                      ║
║     "checkInTime": "2025-11-05T12:00:00Z",                     ║
║     "status": "active"                                         ║
║   },                                                           ║
║   "message": "Vehicle checked in successfully"                 ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ ERRORS:                                                        ║
║   ✗ Vehicle not found (404)                                    ║
║   ✗ Spot not available (409)                                   ║
║   ✗ Invalid vehicle type for spot size (400)                   ║
║   ✗ Vehicle already parked (409)                               ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Check-Out Vehicle                                    ║
╠════════════════════════════════════════════════════════════════╣
║ POST /api/parking/check-out/:transactionId                     ║
║ Auth: Required                                                 ║
║ Role: User, Admin, Attendant                                   ║
╠════════════════════════════════════════════════════════════════╣
║ PATH PARAMS:                                                   ║
║   transactionId: ObjectId                                      ║
╠════════════════════════════════════════════════════════════════╣
║ CHECKOUT LOGIC:                                                ║
║   1. Fetch active transaction                                  ║
║   2. Calculate duration: checkOutTime - checkInTime            ║
║   3. Call FeeCalculationService:                               ║
║      - Get applicable pricing tier                             ║
║      - Check if peak hour (6PM-9PM) → 1.5x multiplier          ║
║      - Check if weekend → 1.2x multiplier                      ║
║      - Calculate fee: (duration/3600) * hourlyRate * multiplier║
║      - Apply daily cap limit                                   ║
║   4. Update transaction { status: "completed", fee }           ║
║   5. Update parking spot { status: "available" }               ║
║   6. Update vehicle { isParkingActive: false }                 ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 200 OK                                               ║
║ {                                                              ║
║   "success": true,                                             ║
║   "data": {                                                    ║
║     "transactionId": "ObjectId",                               ║
║     "checkOutTime": "2025-11-05T14:30:00Z",                    ║
║     "duration": "02:30:00",                                    ║
║     "fee": {                                                   ║
║       "baseRate": 100,                                         ║
║       "duration": 2.5,                                         ║
║       "subtotal": 250,                                         ║
║       "surgeMultiplier": 1.0,                                  ║
║       "totalFee": 250,                                         ║
║       "discount": 0,                                           ║
║       "netFee": 250                                            ║
║     },                                                         ║
║     "status": "completed"                                      ║
║   },                                                           ║
║   "message": "Vehicle checked out successfully"                ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ FEE CALCULATION ALGORITHM:                                     ║
║   baseRate = PricingTier.rates[vehicleType].hourlyRate         ║
║   durationHours = (checkOut - checkIn) / 3600000               ║
║   baseFee = durationHours * baseRate                           ║
║                                                                ║
║   IF isPeakHour(checkOutTime):                                 ║
║     surgeMultiplier = 1.5                                      ║
║   IF isWeekend(checkOutTime):                                  ║
║     surgeMultiplier = Math.max(surgeMultiplier, 1.2)           ║
║                                                                ║
║   surgedFee = baseFee * surgeMultiplier                        ║
║   cappedFee = Math.min(surgedFee, maxDailyRate)                ║
║   netFee = cappedFee - discount                                ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Get Parking Statistics                               ║
╠════════════════════════════════════════════════════════════════╣
║ GET /api/parking/availability/statistics                       ║
║ Auth: None (Public)                                            ║
║ Role: Any                                                      ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 200 OK                                               ║
║ {                                                              ║
║   "success": true,                                             ║
║   "data": {                                                    ║
║     "totalSpots": 100,                                         ║
║     "statusSummary": [                                         ║
║       { "status": "available", "count": 45 },                  ║
║       { "status": "occupied", "count": 50 },                   ║
║       { "status": "reserved", "count": 5 }                     ║
║     ],                                                         ║
║     "occupancyByLevel": [                                      ║
║       { "_id": 0, "total": 25, "occupied": 10 },               ║
║       { "_id": 1, "total": 25, "occupied": 12 },               ║
║       { "_id": 2, "total": 25, "occupied": 15 },               ║
║       { "_id": 3, "total": 25, "occupied": 13 }                ║
║     ]                                                          ║
║   }                                                            ║
║ }                                                              ║
╠════════════════════════════════════════════════════════════════╣
║ AGGREGATION PIPELINE:                                          ║
║   Stage 1: $group by status and level                          ║
║   Stage 2: Calculate counts and percentages                    ║
║   Stage 3: Sort by level                                       ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ ENDPOINT: Get Available Spots                                  ║
╠════════════════════════════════════════════════════════════════╣
║ GET /api/parking/availability/spots                            ║
║ Auth: Required                                                 ║
║ Role: User, Admin, Attendant                                   ║
╠════════════════════════════════════════════════════════════════╣
║ QUERY PARAMS:                                                  ║
║   level: Number (0-4) - Optional                               ║
║   zone: String (A-D) - Optional                                ║
║   spotSize: Number (1-4) - Optional                            ║
║   isAccessible: Boolean - Optional                             ║
║   page: Number (default: 1)                                    ║
║   limit: Number (default: 20)                                  ║
╠════════════════════════════════════════════════════════════════╣
║ QUERY OPTIMIZATION:                                            ║
║   ✓ Uses compound index: { level: 1, zone: 1, status: 1 }      ║
║   ✓ O(log n) binary search on indexed fields                   ║
║   ✓ Limits results to prevent memory overflow                  ║
╠════════════════════════════════════════════════════════════════╣
║ RESPONSE: 200 OK                                               ║
║ {                                                              ║
║   "success": true,                                             ║
║   "data": [{ spot object }, { spot object }],                  ║
║   "pagination": { "page": 1, "limit": 20, "total": 45 }        ║
║ }                                                              ║
╚════════════════════════════════════════════════════════════════╝
```

---

## 2. Authentication Flow Diagram

```
CLIENT                          SERVER
  │                               │
  ├─► POST /login ──────────────► │
  │   { email, password }         │
  │                        ┌──────┤
  │                        │ 1. Hash password
  │                        │ 2. Compare hashes
  │                        │ 3. If valid, generate JWT
  │                        │ 4. Update lastLogin
  │                        └──────┤
  │ ◄────────────────────────── │
  │   { token, user }            │
  │                               │
  ├─► GET /api/users/profile ──► │
  │   Header: Bearer token       │ 5. Verify token
  │                              │ 6. Extract userId
  │                              │ 7. Fetch user data
  │                        ◄──────│
  │ ◄────────────────────────── │
  │   { user object }            │
```

---

## 3. Check-In/Check-Out Transaction Flow

```
PARKING CHECK-IN TRANSACTION (ACID - All or Nothing)
═══════════════════════════════════════════════════════════════

CLIENT REQUEST
  │
  ├─► POST /parking/check-in
  │   { vehicleId, spotId }
  │
  └─► SERVER
      │
      ├─► Start MongoDB Session
      │
      ├─► START TRANSACTION
      │   │
      │   ├─ Step 1: Verify Vehicle
      │   │  └─ Query: Vehicle.findById(vehicleId)
      │   │  └─ Check: isParkingActive === false
      │   │
      │   ├─ Step 2: Verify Spot Available
      │   │  └─ Query: ParkingSpot.findById(spotId)
      │   │  └─ Check: status === "available"
      │   │
      │   ├─ Step 3: Create Transaction
      │   │  └─ Insert: ParkingTransaction
      │   │     { userId, vehicleId, spotId, checkInTime, status: "active" }
      │   │
      │   ├─ Step 4: Update Spot
      │   │  └─ Update: ParkingSpot
      │   │     { status: "occupied", currentVehicleRegistration }
      │   │
      │   ├─ Step 5: Update Vehicle
      │   │  └─ Update: Vehicle
      │   │     { isParkingActive: true, currentParkingSpotId }
      │   │
      │   └─ COMMIT TRANSACTION
      │      If all steps successful, commit
      │      If any step fails, ROLLBACK
      │
      └─► Return { transactionId, status: "active" }


PARKING CHECK-OUT TRANSACTION (Fee Calculation)
═══════════════════════════════════════════════════════════════

CLIENT REQUEST
  │
  ├─► POST /parking/check-out/:transactionId
  │
  └─► SERVER
      │
      ├─► Start MongoDB Session
      │
      ├─► START TRANSACTION
      │   │
      │   ├─ Step 1: Fetch Transaction
      │   │  └─ Query: ParkingTransaction.findById(transactionId)
      │   │  └─ Get: checkInTime
      │   │
      │   ├─ Step 2: Calculate Fee
      │   │  └─ Call: FeeCalculationService.calculateFee()
      │   │     ├─ durationMs = now - checkInTime
      │   │     ├─ isPeakHour = check time (6PM-9PM)
      │   │     ├─ isWeekend = check day (Sat/Sun)
      │   │     ├─ baseRate = PricingTier.rates[vehicleType].hourlyRate
      │   │     ├─ surgeMultiplier = 1.5 (peak) or 1.2 (weekend)
      │   │     ├─ baseFee = (durationMs / 3600000) * baseRate
      │   │     ├─ surgedFee = baseFee * surgeMultiplier
      │   │     ├─ cappedFee = Math.min(surgedFee, maxDailyRate)
      │   │     └─ netFee = cappedFee - discount
      │   │
      │   ├─ Step 3: Update Transaction
      │   │  └─ Update: ParkingTransaction
      │   │     { checkOutTime: now, status: "completed", totalFee }
      │   │
      │   ├─ Step 4: Update Spot
      │   │  └─ Update: ParkingSpot
      │   │     { status: "available", currentVehicleRegistration: null }
      │   │
      │   ├─ Step 5: Update Vehicle
      │   │  └─ Update: Vehicle
      │   │     { isParkingActive: false, currentParkingSpotId: null }
      │   │
      │   └─ COMMIT TRANSACTION
      │
      └─► Return { transactionId, fee, status: "completed" }
```

---

## 4. Spot Allocation Algorithm

```
SPOT ALLOCATION LOGIC (O(log n) - Binary Search)
═══════════════════════════════════════════════════════════════

INPUT: vehicleType, preferences
OUTPUT: Allocated ParkingSpot

ALGORITHM:
─────────

1. DETERMINE SPOT SIZE REQUIREMENT
   vehicleType "motorcycle" → spotSize >= 1
   vehicleType "car"        → spotSize >= 2
   vehicleType "suv"        → spotSize >= 3
   vehicleType "bus"        → spotSize >= 4

2. PRIORITY SEARCH (with indexes)

   LEVEL 1: Available Spots Query (Using Index)
   ┌─────────────────────────────────────┐
   │ db.parkingSpots.find({              │
   │   status: "available",              │
   │   spotSize: { $gte: requiredSize }, │
   │   isAccessible: preferences.accessible
   │ }).sort({                           │
   │   level: 1,          (Ascending)    │
   │   zone: 1,           (Ascending)    │
   │ }).limit(1)          (First match)  │
   └─────────────────────────────────────┘
   Index Used: { level: 1, zone: 1, status: 1 }

   LEVEL 2: Zone Priority
   ├─ Zone A (Preferred)
   ├─ Zone B
   ├─ Zone C
   └─ Zone D

   LEVEL 3: Floor Preference
   ├─ Ground Floor (0) - Easy access
   ├─ Level 1-3 - Standard
   └─ Top Level (4) - Last resort

3. RETURN RESULT
   ├─ Found: Return spot with all details
   └─ Not Found: Return error "No spots available"

PERFORMANCE:
───────────
✓ O(log n) due to compound index on level + zone + status
✓ Prevents full table scan
✓ Scales efficiently with more spots
✓ Binary search on indexed sorted level/zone
```

---

## 5. Error Handling & Response Codes

```
SUCCESS RESPONSES
═════════════════

200 OK
├─ GET requests
├─ Successful updates/modifications
└─ Example: GET /api/users/profile

201 Created
├─ Successful resource creation
├─ POST /api/vehicles/register
└─ POST /api/parking/check-in

204 No Content
├─ Successful deletion
└─ DELETE /api/vehicles/:vehicleId


ERROR RESPONSES
═══════════════

400 Bad Request
├─ Invalid input data
├─ Validation errors
├─ Example: Missing required fields
└─ Response: { errors: { field: "error message" } }

401 Unauthorized
├─ Missing or invalid token
├─ Expired JWT
├─ Example: "Invalid credentials"
└─ Must provide Bearer token

403 Forbidden
├─ User lacks permission
├─ Example: User trying to access admin endpoint
├─ Response: { message: "Insufficient permissions" }
└─ Only admin/attendant can access

404 Not Found
├─ Resource doesn't exist
├─ Example: Vehicle ID not found
└─ Response: { message: "Vehicle not found" }

409 Conflict
├─ Resource state conflict
├─ Example: Spot already occupied
├─ Example: Vehicle already parked
└─ Response: { message: "Resource conflict" }

500 Internal Server Error
├─ Unexpected server error
├─ Database connection error
├─ Logging enabled for debugging
└─ Response: { message: "Internal server error" }


ERROR RESPONSE FORMAT
════════════════════

{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": {
    "email": "Invalid email format",
    "password": "Password must be at least 6 characters"
  }
}
```

---

## 6. Concurrent Request Handling

```
RACE CONDITION: Multiple users trying to park in same spot

SCENARIO:
─────────
User A ─► Check-In Request (spotId: 123) ──────┐
                                                ├─► SERVER
User B ─► Check-In Request (spotId: 123) ──────┤
                                                │
                                        ┌───────┘
                                        │
                                        ▼
                    PROBLEM: Both requests see "available"

SOLUTION: MongoDB Transactions (ACID)
──────────────────────────────────────

Session.startTransaction()
  │
  ├─ Query 1: Find spot with status="available"
  │           (with row-level lock)
  │
  ├─ Query 2: If available, update to "occupied"
  │           (atomic operation)
  │
  └─ Commit or Rollback

RESULT:
───────
User A: ✓ Successfully parked (got lock first)
User B: ✗ Rollback (spot became occupied)
         → Return error "Spot no longer available"
         → Suggest alternative spot


MONGODB WRITE CONCERN
═════════════════════

{
  "w": 1,              // Wait for acknowledgment
  "j": true,           // Wait for journal flush
  "wtimeout": 5000     // 5 second timeout
}

This ensures durability before response sent to client
```

---

## 7. Pagination Pattern

```
ENDPOINT: GET /api/parking/availability/spots?page=2&limit=20

QUERY PARSING:
──────────────
page = 2 (defaults to 1 if not provided)
limit = 20 (defaults to 10, max 100)

CALCULATION:
────────────
skip = (page - 1) * limit
skip = (2 - 1) * 20 = 20

DATABASE QUERY:
───────────────
db.parkingSpots.find({ status: "available" })
  .skip(20)      // Skip first 20
  .limit(20)     // Take next 20
  .sort({ _id: -1 })

RESPONSE:
─────────
{
  "data": [{ spot1 }, { spot2 }, ... { spot20 }],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 87,           // Total available spots
    "pages": 5,            // Math.ceil(87/20) = 5
    "hasNext": true,
    "hasPrev": true
  }
}

OPTIMIZATION:
──────────────
✓ Always use limit to prevent memory overflow
✓ Index on queries used for sorting
✓ Avoid skip on large datasets (use cursor pagination for real-time)
```

---

## 8. Database Indexes for Performance

```
CRITICAL INDEXES FOR QUERY OPTIMIZATION
═════════════════════════════════════════

User Collection:
────────────────
Index 1: { email: 1 }
├─ Usage: User.findByEmail(email)
├─ Query type: Equality
└─ Cardinality: High (unique)

Index 2: { phone: 1 }
├─ Usage: User.findByPhone(phone)
├─ Query type: Equality
└─ Cardinality: High (unique)

Index 3: { role: 1, isActive: 1 }
├─ Usage: db.users.find({ role: "admin", isActive: true })
├─ Query type: Compound
└─ Purpose: Admin filtering


ParkingSpot Collection:
───────────────────────
Index 1: { level: 1, zone: 1, status: 1 }
├─ Usage: Find available spots by level/zone
├─ Query type: Compound (3 fields)
├─ Query Optimization: Indexes support range query on status
└─ Performance: O(log n) instead of O(n)

Index 2: { status: 1, spotSize: 1, isAccessible: 1 }
├─ Usage: Find spots matching vehicle type and accessibility
├─ Query type: Compound
└─ Performance: Quick filtering before allocation


ParkingTransaction Collection:
──────────────────────────────
Index 1: { userId: 1, status: 1 }
├─ Usage: Get user's active/completed transactions
├─ Query type: Compound
└─ Purpose: Fast user transaction history lookup

Index 2: { vehicleId: 1 }
├─ Usage: Get vehicle's parking history
├─ Query type: Equality
└─ Purpose: Vehicle history queries

Index 3: { checkInTime: -1 }
├─ Usage: Sort transactions by check-in time
├─ Query type: Sort
└─ Purpose: Reverse chronological ordering


AVOIDING N+1 QUERIES
═════════════════════
PROBLEM: ┌─ Query 1: Get all users
         │ For each user {
         │   Query 2: Get user's vehicles
         │ }
         └─ Total: 1 + n queries

SOLUTION: Use Mongoose .populate()
──────────
db.users.find({})
  .populate("vehicles")
  .exec()

Result: 1 query (using $lookup aggregation)
```

This LLD document provides the complete blueprint of your API design and interactions without implementation details.
