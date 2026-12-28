import express from "express";
import crypto from "crypto";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Package from "../models/Package.js";
import Coupon from "../models/Coupon.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const makeRef = () =>
  `TRV-${crypto.randomBytes(3).toString("hex").toUpperCase()}-${Date.now()
    .toString()
    .slice(-4)}`;

const calculatePricing = async ({ packageId, travellers, addOns = [], couponCode = "" }) => {
  const pkg = await Package.findById(packageId);
  if (!pkg) {
    const err = new Error("Package not found");
    err.status = 404;
    throw err;
  }

  const count = Math.max(1, Number(travellers) || 1);
  const unitPrice = pkg.discountPrice || pkg.price;
  const addOnTotal = addOns.reduce((sum, a) => sum + Number(a.price || 0), 0);
  const subtotal = unitPrice * count + addOnTotal;

  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase().trim(),
      active: true,
      expiresAt: { $gt: new Date() },
    });
    if (coupon && subtotal >= coupon.minSpend && coupon.usedCount < coupon.maxUses) {
      discountAmount =
        coupon.discountType === "percent"
          ? Math.round((subtotal * coupon.discountValue) / 100)
          : coupon.discountValue;
      appliedCoupon = coupon;
    }
  }

  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxable * 0.05);
  const totalAmount = taxable + taxAmount;

  return { pkg, count, subtotal, discountAmount, taxAmount, totalAmount, appliedCoupon };
};

router.post("/create-order", protect, async (req, res, next) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({
        message: "Razorpay keys are not configured on the server.",
      });
    }

    const { packageId, travellers, addOns = [], couponCode = "" } = req.body;
    const pricing = await calculatePricing({ packageId, travellers, addOns, couponCode });

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(pricing.totalAmount * 100),
        currency: "INR",
        receipt: makeRef(),
        notes: {
          packageTitle: pricing.pkg.title,
          userId: req.user._id.toString(),
        },
      }),
    });

    const order = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !order.id) {
      return res.status(502).json({
        message: order?.error?.description || "Failed to create Razorpay order",
      });
    }

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      totalAmount: pricing.totalAmount,
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
});

router.post("/verify", protect, async (req, res, next) => {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(503).json({ message: "Razorpay secret not configured." });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      packageId,
      departureDate,
      travellers,
      guestDetails,
      addOns = [],
      specialRequests = "",
      couponCode = "",
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing Razorpay payment fields" });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(razorpay_signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({ message: "Payment signature verification failed" });
    }

    const { pkg, count, subtotal, discountAmount, taxAmount, totalAmount, appliedCoupon } =
      await calculatePricing({ packageId, travellers, addOns, couponCode });

    if (appliedCoupon) {
      appliedCoupon.usedCount += 1;
      await appliedCoupon.save();
    }

    const booking = await Booking.create({
      bookingRef: makeRef(),
      user: req.user._id,
      package: pkg._id,
      departureDate,
      travellers: count,
      guestDetails,
      addOns,
      specialRequests,
      couponCode: appliedCoupon ? appliedCoupon.code : "",
      subtotal,
      discountAmount,
      taxAmount,
      totalAmount,
      status: "confirmed",
      paymentStatus: "paid",
    });

    const payment = await Payment.create({
      booking: booking._id,
      user: req.user._id,
      amount: totalAmount,
      currency: "INR",
      method: "demo_razorpay",
      provider: "Razorpay",
      transactionId: razorpay_payment_id,
      status: "succeeded",
    });

    const populated = await Booking.findById(booking._id).populate(
      "package",
      "title slug locationLabel coverImage durationDays durationNights"
    );

    res.status(201).json({ booking: populated, payment });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
});

export default router;
