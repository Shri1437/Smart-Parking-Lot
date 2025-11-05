export const VEHICLE_TYPES = {
  MOTORCYCLE: "motorcycle",
  CAR: "car",
  SUV: "suv",
  BUS: "bus",
};

export const VEHICLE_SIZE = {
  [VEHICLE_TYPES.MOTORCYCLE]: 1,
  [VEHICLE_TYPES.CAR]: 2,
  [VEHICLE_TYPES.SUV]: 3,
  [VEHICLE_TYPES.BUS]: 4,
};

export const PARKING_SPOT_STATUS = {
  AVAILABLE: "available",
  OCCUPIED: "occupied",
  RESERVED: "reserved",
  MAINTENANCE: "maintenance",
};

export const PARKING_TRANSACTION_STATUS = {
  ACTIVE: "active",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export const USER_ROLES = {
  ADMIN: "admin",
  USER: "user",
  ATTENDANT: "attendant",
};

export const PARKING_SPOT_LEVELS = {
  GROUND: 0,
  LEVEL_1: 1,
  LEVEL_2: 2,
  LEVEL_3: 3,
  LEVEL_4: 4,
  LEVEL_5: 5,
};

export const PRICE_TIERS = {
  HOURLY: "hourly",
  DAILY: "daily",
  MONTHLY: "monthly",
};

export const ERROR_CODES = {
  INVALID_INPUT: "INVALID_INPUT",
  NOT_FOUND: "NOT_FOUND",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  CONFLICT: "CONFLICT",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  NO_AVAILABLE_SPOTS: "NO_AVAILABLE_SPOTS",
  INVALID_VEHICLE_TYPE: "INVALID_VEHICLE_TYPE",
  PAYMENT_FAILED: "PAYMENT_FAILED",
};

export const SUCCESS_CODES = {
  CREATED: 201,
  OK: 200,
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};
