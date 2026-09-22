import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Contact API
export const submitContactMessage = async (contactData: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => {
  const response = await api.post('/contact', contactData);
  return response.data;
};

// Proposal API
export interface ProposalData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceId?: number | null;
  serviceName?: string;
  projectType?: string;
  budgetRange: string;
  timeline: string;
  description: string;
}

export const BUDGET_RANGES = ["Under $1k", "$1k–5k", "$5k–15k", "$15k+", "Not sure yet"];
export const TIMELINES = ["ASAP", "1–3 months", "3–6 months", "Flexible"];

export const submitProposal = async (data: ProposalData) => {
  const response = await api.post('/proposals', data);
  return response.data;
};

// Payment API — Stripe checkout (test mode with sk_test/pk_test keys)
export const getPaymentConfig = async () => {
  const response = await api.get("/payment/config");
  return response.data as { enabled: boolean; mode: "test" | "live" };
};

export const createPaymentIntent = async (data: {
  item: string;
  email: string;
  name: string;
}) => {
  const response = await api.post("/payment/create-payment-intent", data);
  return response.data as {
    clientSecret: string;
    amount: number; // cents
    label: string;
    paymentIntentId: string;
  };
};

export const confirmPayment = async (paymentIntentId: string) => {
  const response = await api.post("/payment/confirm", {
    payment_intent_id: paymentIntentId,
  });
  return response.data as {
    licenseKey: string;
    email: string;
    plan: string;
    expiresOn: string;
  };
};

export default api;
