import express from "express";
import Destination from "../models/Destination.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { q, region, country, minPrice, maxPrice, featured, sort } = req.query;
    const filter = {};
    if (region && region !== "all") filter.region = region;
    if (country && country !== "all") filter.country = country;
    if (featured === "true") filter.featured = true;
    if (minPrice || maxPrice) {
      filter.startingPrice = {};
      if (minPrice) filter.startingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.startingPrice.$lte = Number(maxPrice);
    }
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { country: { $regex: q, $options: "i" } },
        { city: { $regex: q, $options: "i" } },
      ];
    }

    let sortBy = { popularity: -1 };
    if (sort === "price_asc") sortBy = { startingPrice: 1 };
    if (sort === "price_desc") sortBy = { startingPrice: -1 };
    if (sort === "name") sortBy = { name: 1 };

    const destinations = await Destination.find(filter).sort(sortBy);
    res.json(destinations);
  } catch (err) {
    next(err);
  }
});

router.get("/:slugOrId", async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const dest =
      slugOrId.match(/^[0-9a-fA-F]{24}$/)
        ? await Destination.findById(slugOrId)
        : await Destination.findOne({ slug: slugOrId });
    if (!dest) return res.status(404).json({ message: "Destination not found" });
    res.json(dest);
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const dest = await Destination.create(req.body);
    res.status(201).json(dest);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const dest = await Destination.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!dest) return res.status(404).json({ message: "Destination not found" });
    res.json(dest);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const dest = await Destination.findByIdAndDelete(req.params.id);
    if (!dest) return res.status(404).json({ message: "Destination not found" });
    res.json({ message: "Destination deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
