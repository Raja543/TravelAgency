import express from "express";
import Review from "../models/Review.js";
import Package from "../models/Package.js";
import Enquiry from "../models/Enquiry.js";
import Coupon from "../models/Coupon.js";
import Blog from "../models/Blog.js";
import Wishlist from "../models/Wishlist.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import Destination from "../models/Destination.js";
import { protect, adminOnly } from "../middleware/auth.js";

export const reviewRouter = express.Router();

reviewRouter.get("/package/:packageId", async (req, res, next) => {
  try {
    const reviews = await Review.find({ package: req.params.packageId }).sort({
      createdAt: -1,
    });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

reviewRouter.get("/", protect, adminOnly, async (_req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate("package", "title")
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

reviewRouter.post("/", protect, async (req, res, next) => {
  try {
    const { packageId, rating, comment } = req.body;
    const review = await Review.create({
      package: packageId,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
    });
    const all = await Review.find({ package: packageId });
    const avg =
      all.reduce((acc, r) => acc + r.rating, 0) / Math.max(all.length, 1);
    await Package.findByIdAndUpdate(packageId, {
      rating: Number(avg.toFixed(1)),
      reviewsCount: all.length,
    });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

reviewRouter.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: "Review deleted" });
  } catch (err) {
    next(err);
  }
});

export const enquiryRouter = express.Router();

enquiryRouter.post("/", async (req, res, next) => {
  try {
    const enquiry = await Enquiry.create(req.body);
    res.status(201).json(enquiry);
  } catch (err) {
    next(err);
  }
});

enquiryRouter.get("/", protect, adminOnly, async (_req, res, next) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.json(enquiries);
  } catch (err) {
    next(err);
  }
});

enquiryRouter.patch("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(enquiry);
  } catch (err) {
    next(err);
  }
});

export const couponRouter = express.Router();

couponRouter.post("/validate", async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({
      code: (code || "").toUpperCase().trim(),
      active: true,
    });
    if (!coupon) return res.status(404).json({ message: "Invalid coupon code" });
    if (coupon.expiresAt < new Date()) {
      return res.status(400).json({ message: "Coupon has expired" });
    }
    if (coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ message: "Coupon usage limit reached" });
    }
    if (Number(subtotal) < coupon.minSpend) {
      return res
        .status(400)
        .json({ message: `Minimum order value is ₹${coupon.minSpend.toLocaleString("en-IN")}` });
    }
    const discountAmount =
      coupon.discountType === "percent"
        ? Math.round((Number(subtotal) * coupon.discountValue) / 100)
        : coupon.discountValue;
    res.json({ coupon, discountAmount });
  } catch (err) {
    next(err);
  }
});

couponRouter.get("/", protect, adminOnly, async (_req, res, next) => {
  try {
    res.json(await Coupon.find().sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

couponRouter.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    res.status(201).json(await Coupon.create(req.body));
  } catch (err) {
    next(err);
  }
});

couponRouter.patch("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true })
    );
  } catch (err) {
    next(err);
  }
});

couponRouter.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: "Coupon deleted" });
  } catch (err) {
    next(err);
  }
});

export const blogRouter = express.Router();

blogRouter.get("/", async (_req, res, next) => {
  try {
    res.json(await Blog.find({ published: true }).sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

blogRouter.get("/:slug", async (req, res, next) => {
  try {
    const post = await Blog.findOne({ slug: req.params.slug });
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (err) {
    next(err);
  }
});

blogRouter.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    res.status(201).json(await Blog.create(req.body));
  } catch (err) {
    next(err);
  }
});

blogRouter.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: "Post deleted" });
  } catch (err) {
    next(err);
  }
});

export const wishlistRouter = express.Router();

wishlistRouter.get("/", protect, async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id }).populate("package");
    res.json(items.map((i) => i.package).filter(Boolean));
  } catch (err) {
    next(err);
  }
});

wishlistRouter.post("/toggle", protect, async (req, res, next) => {
  try {
    const { packageId } = req.body;
    const existing = await Wishlist.findOne({
      user: req.user._id,
      package: packageId,
    });
    if (existing) {
      await existing.deleteOne();
      return res.json({ saved: false });
    }
    await Wishlist.create({ user: req.user._id, package: packageId });
    res.json({ saved: true });
  } catch (err) {
    next(err);
  }
});

export const adminRouter = express.Router();

adminRouter.get("/stats", protect, adminOnly, async (_req, res, next) => {
  try {
    const [
      totalBookings,
      totalCustomers,
      totalPackages,
      totalDestinations,
      openEnquiries,
      bookings,
    ] = await Promise.all([
      Booking.countDocuments(),
      User.countDocuments({ role: "user" }),
      Package.countDocuments(),
      Destination.countDocuments(),
      Enquiry.countDocuments({ status: { $ne: "resolved" } }),
      Booking.find().populate("package", "title category").sort({ createdAt: -1 }),
    ]);

    const totalRevenue = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const categoryMap = {};
    bookings.forEach((b) => {
      const cat = b.package?.category || "other";
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });

    const bookingsByCategory = Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value,
    }));

    const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenueTrend = months.map((month, idx) => ({
      month,
      revenue: Math.round(totalRevenue * (0.12 + idx * 0.03) + 45000),
      bookings: Math.max(2, Math.round(totalBookings * (0.1 + idx * 0.04))),
    }));

    res.json({
      kpis: {
        totalRevenue,
        totalBookings,
        totalCustomers,
        totalPackages,
        totalDestinations,
        openEnquiries,
      },
      bookingsByCategory,
      revenueTrend,
      recentBookings: bookings.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
});
