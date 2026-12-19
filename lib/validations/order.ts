import { z } from "zod";

export const orderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      variantId: z.string().optional(),
      quantity: z.number().positive(),
      price: z.number().positive(),
    })
  ),
  address: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(10),
    country: z.string().default("Pakistan"),
    city: z.string().min(2),
    address: z.string().min(5),
    postalCode: z.string().optional(),
  }),
  paymentMethod: z.enum([
    "CASH_ON_DELIVERY",
    "STRIPE",
    "PAYPAL",
    "EASYPAISA",
    "JAZZCASH",
    "BANK_TRANSFER",
  ]),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

export const couponSchema = z.object({
  code: z.string().min(3).toUpperCase(),
  type: z.enum(["PERCENTAGE", "FIXED", "FREE_SHIPPING"]),
  value: z.number().positive(),
  minOrderAmount: z.number().positive().optional(),
  maxUses: z.number().positive().optional(),
  expiresAt: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const checkoutContactSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number format"),
  createAccount: z.boolean().optional(),
  password: z.string().optional(),
}).refine(
  (data) => {
    if (data.createAccount) {
      return data.password && data.password.length >= 6;
    }
    return true;
  },
  { message: "Password must be at least 6 characters", path: ["password"] }
);

export const checkoutShippingSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number format"),
  country: z.string().min(2, "Country is required"),
  city: z.string().min(2, "City is required"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  postalCode: z.string().min(3, "Postal code is required"),
  saveAddress: z.boolean().optional(),
});

export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      variantId: z.string().optional().nullable(),
      quantity: z.number().min(1),
    })
  ).min(1, "Cart cannot be empty"),
  contact: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(10),
  }),
  shipping: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(10),
    country: z.string().min(2),
    city: z.string().min(2),
    address: z.string().min(5),
    postalCode: z.string().min(3),
    saveAddress: z.boolean().optional(),
  }),
  areaName: z.string().optional(),
  deliveryFee: z.number().optional(),
  mapLocation: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      mapAddress: z.string().max(500),
    })
    .optional()
    .nullable(),
  paymentMethod: z.string(),
  couponCode: z.string().optional().nullable(),
  notes: z.string().optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;
export type CouponInput = z.infer<typeof couponSchema>;
