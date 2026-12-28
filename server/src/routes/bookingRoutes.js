import express from "express";
import crypto from "crypto";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Package from "../models/Package.js";
import Coupon from "../models/Coupon.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

const makeRef = () =>
  `TRV-${crypto.randomBytes(3).toString("hex").toUpperCase()}-${Date.now()
    .toString()
    .slice(-4)}`;

router.post("/", protect, async (req, res, next) => {
  try {
    const {
      packageId,
      departureDate,
      travellers,
      guestDetails,
      addOns = [],
      specialRequests = "",
      couponCode = "",
      paymentMethod = "demo_razorpay",
    } = req.body;

    const pkg = await Package.findById(packageId);
    if (!pkg) return res.status(404).json({ message: "Package not found" });

    const count = Number(travellers) || 1;
    const unitPrice = pkg.discountPrice || pkg.price;
    const addOnTotal = addOns.reduce((sum, a) => sum + Number(a.price || 0), 0);
    const subtotal = unitPrice * count + addOnTotal;

    let discountAmount = 0;
    let appliedCode = "";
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
        appliedCode = coupon.code;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round(taxable * 0.05);
    const totalAmount = taxable + taxAmount;

    const booking = await Booking.create({
      bookingRef: makeRef(),
      user: req.user._id,
      package: pkg._id,
      departureDate,
      travellers: count,
      guestDetails,
      addOns,
      specialRequests,
      couponCode: appliedCode,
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
      method: paymentMethod,
      provider: "Razorpay (Demo)",
      transactionId: `TXN-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      status: "succeeded",
    });

    const populated = await Booking.findById(booking._id).populate(
      "package",
      "title slug locationLabel coverImage durationDays durationNights"
    );

    res.status(201).json({ booking: populated, payment });
  } catch (err) {
    next(err);
  }
});

router.get("/mine", protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("package", "title slug locationLabel coverImage durationDays durationNights")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

router.get("/", protect, adminOnly, async (_req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("package", "title slug locationLabel")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/cancel", protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (
      booking.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }
    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    await booking.save();
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", protect, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

export default router;
