import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    method: {
      type: String,
      enum: ["card", "upi", "netbanking", "demo_razorpay"],
      default: "demo_razorpay",
    },
    provider: { type: String, default: "Razorpay (Demo)" },
    transactionId: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["pending", "succeeded", "failed", "refunded"],
      default: "succeeded",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
