import Joi from "joi";
import { VEHICLE_TYPES, USER_ROLES } from "../constants/index.js";

/**
 * Validation Schemas
 */

/**
 * User Validations
 */
export const userValidationSchemas = {
  register: Joi.object({
    fullName: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string()
      .pattern(/^[0-9]{10,}$/)
      .required(),
    password: Joi.string().min(6).max(50).required(),
    role: Joi.string().valid(...Object.values(USER_ROLES)),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  updateProfile: Joi.object({
    fullName: Joi.string().min(2).max(100),
    phone: Joi.string().pattern(/^[0-9]{10,}$/),
    dateOfBirth: Joi.date(),
    gender: Joi.string().valid("male", "female", "other"),
    address: Joi.object({
      street: Joi.string(),
      city: Joi.string(),
      state: Joi.string(),
      zipCode: Joi.string(),
      country: Joi.string(),
    }),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).max(50).required(),
  }),
};

/**
 * Vehicle Validations
 */
export const vehicleValidationSchemas = {
  register: Joi.object({
    registration: Joi.string().uppercase().required(),
    vehicleType: Joi.string()
      .valid(...Object.values(VEHICLE_TYPES))
      .required(),
    make: Joi.string().required(),
    model: Joi.string().required(),
    color: Joi.string(),
    vin: Joi.string(),
  }),

  update: Joi.object({
    make: Joi.string(),
    model: Joi.string(),
    color: Joi.string(),
  }),
};

/**
 * Parking Validations
 */
export const parkingValidationSchemas = {
  checkIn: Joi.object({
    vehicleId: Joi.string().required(),
    entryGate: Joi.string().default("Gate-1"),
    isAccessible: Joi.boolean().default(false),
    isCharging: Joi.boolean().default(false),
  }),

  checkOut: Joi.object({
    paymentMethod: Joi.string().valid(
      "cash",
      "card",
      "digital_wallet",
      "subscription"
    ),
    exitGate: Joi.string().default("Gate-1"),
  }),

  getAvailableSpots: Joi.object({
    level: Joi.number().min(0).max(5),
    zone: Joi.string().valid("A", "B", "C", "D"),
    minSpotSize: Joi.number().min(1).max(4),
    maxSpotSize: Joi.number().min(1).max(4),
    isAccessible: Joi.boolean(),
    isCharging: Joi.boolean(),
  }),
};

/**
 * Validation Middleware Factory
 */
export const validateRequest = (schema, source = "body") => {
  return (req, res, next) => {
    const dataToValidate = source === "body" ? req.body : req.query;
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        statusCode: 400,
        message: "Validation Error",
        errors,
        success: false,
        timestamp: new Date().toISOString(),
      });
    }

    // Replace with validated data
    if (source === "body") {
      req.body = value;
    } else {
      req.query = value;
    }

    next();
  };
};

export default {
  userValidationSchemas,
  vehicleValidationSchemas,
  parkingValidationSchemas,
  validateRequest,
};
