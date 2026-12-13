import { create } from "zustand";

export interface ContactInfo {
  fullName: string;
  email: string;
  phone: string;
  createAccount?: boolean;
  password?: string;
}

export interface address {
  id?: string;
  fullName: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  postalCode: string;
  saveAddress?: boolean;
}

export type CheckoutStep = "contact" | "shipping" | "payment" | "review";

interface CheckoutStore {
  currentStep: CheckoutStep;
  contact: ContactInfo;
  shipping: address;
  selectedAddressId: string | null;
  areaName: string;
  deliveryFee: number;
  paymentMethod: string;
  couponCode: string;
  discount: number;
  notes: string;
  setStep: (step: CheckoutStep) => void;
  setContact: (contact: ContactInfo) => void;
  setShipping: (shipping: address) => void;
  setSelectedAddressId: (id: string | null) => void;
  setAreaName: (areaName: string) => void;
  setDeliveryFee: (fee: number) => void;
  setPaymentMethod: (method: string) => void;
  setCouponCode: (code: string) => void;
  setDiscount: (amount: number) => void;
  setNotes: (notes: string) => void;
  reset: () => void;
}

const STEP_ORDER: CheckoutStep[] = ["contact", "shipping", "payment", "review"];

export const useCheckoutStore = create<CheckoutStore>((set) => ({
  currentStep: "contact",
  contact: { fullName: "", email: "", phone: "" },
  shipping: {
    fullName: "",
    phone: "",
    country: "Pakistan",
    city: "",
    address: "",
    postalCode: "",
  },
  selectedAddressId: null,
  areaName: "",
  deliveryFee: 0,
  paymentMethod: "CASH_ON_DELIVERY",
  couponCode: "",
  discount: 0,
  notes: "",
  setStep: (step) => set({ currentStep: step }),
  setContact: (contact) => set({ contact }),
  setShipping: (shipping) => set({ shipping }),
  setSelectedAddressId: (id) => set({ selectedAddressId: id }),
  setAreaName: (areaName) => set({ areaName }),
  setDeliveryFee: (fee) => set({ deliveryFee: fee }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  setCouponCode: (code) => set({ couponCode: code }),
  setDiscount: (amount) => set({ discount: amount }),
  setNotes: (notes) => set({ notes }),
  reset: () =>
    set({
      currentStep: "contact",
      contact: { fullName: "", email: "", phone: "" },
      shipping: {
        fullName: "",
        phone: "",
        country: "Pakistan",
        city: "",
        address: "",
        postalCode: "",
      },
      selectedAddressId: null,
      paymentMethod: "CASH_ON_DELIVERY",
      couponCode: "",
      discount: 0,
      notes: "",
    }),
}));

export { STEP_ORDER };
