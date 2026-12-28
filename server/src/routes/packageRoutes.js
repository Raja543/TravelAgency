import express from "express";
import Package from "../models/Package.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const {
      q,
      region,
      category,
      difficulty,
      minPrice,
      maxPrice,
      maxDays,
      featured,
      bestSeller,
      destination,
      sort,
    } = req.query;

    const filter = {};
    if (region && region !== "all") filter.region = region;
    if (category && category !== "all") filter.category = category;
    if (difficulty && difficulty !== "all") filter.difficulty = difficulty;
    if (featured === "true") filter.featured = true;
    if (bestSeller === "true") filter.bestSeller = true;
    if (destination) filter.destination = destination;
    if (maxDays) filter.durationDays = { $lte: Number(maxDays) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { locationLabel: { $regex: q, $options: "i" } },
        { summary: { $regex: q, $options: "i" } },
      ];
    }

    let sortBy = { featured: -1, rating: -1 };
    if (sort === "price_asc") sortBy = { price: 1 };
    if (sort === "price_desc") sortBy = { price: -1 };
    if (sort === "duration") sortBy = { durationDays: 1 };
    if (sort === "rating") sortBy = { rating: -1 };

    const packages = await Package.find(filter)
      .populate("destination", "name slug country region")
      .sort(sortBy);
    res.json(packages);
  } catch (err) {
    next(err);
  }
});

router.get("/:slugOrId", async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const pkg =
      slugOrId.match(/^[0-9a-fA-F]{24}$/)
        ? await Package.findById(slugOrId).populate(
            "destination",
            "name slug country region bestSeason"
          )
        : await Package.findOne({ slug: slugOrId }).populate(
            "destination",
            "name slug country region bestSeason"
          );
    if (!pkg) return res.status(404).json({ message: "Package not found" });
    res.json(pkg);
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const pkg = await Package.create(req.body);
    res.status(201).json(pkg);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!pkg) return res.status(404).json({ message: "Package not found" });
    res.json(pkg);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) return res.status(404).json({ message: "Package not found" });
    res.json({ message: "Package deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
