import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import Destination from "../models/Destination.js";
import Package from "../models/Package.js";
import Blog from "../models/Blog.js";
import Coupon from "../models/Coupon.js";
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Enquiry from "../models/Enquiry.js";
import Payment from "../models/Payment.js";

dotenv.config();

const destinationsData = [
  {
    name: "Santorini",
    slug: "santorini",
    country: "Greece",
    city: "Oia",
    region: "international",
    tagline: "Whitewashed cliffs & Aegean sunsets",
    description:
      "Perched above the volcanic caldera, Santorini blends Cycladic architecture, cliffside infinity pools, and timeless Mediterranean sunsets.",
    image:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
    ],
    startingPrice: 92000,
    popularity: 98,
    bestSeason: "Apr – Oct",
    highlights: ["Oia Sunset Walk", "Caldera Catamaran Cruise", "Wine Tasting"],
    featured: true,
    packagesCount: 2,
  },
  {
    name: "Bali",
    slug: "bali",
    country: "Indonesia",
    city: "Ubud",
    region: "international",
    tagline: "Emerald rice terraces & serene villas",
    description:
      "From misty jungle sanctuaries in Ubud to golden surf beaches in Uluwatu, Bali offers soul-stirring culture and barefoot luxury.",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
    ],
    startingPrice: 54000,
    popularity: 96,
    bestSeason: "May – Sep",
    highlights: ["Tegallalang Terraces", "Uluwatu Cliff Temple", "Private Villa"],
    featured: true,
    packagesCount: 2,
  },
  {
    name: "Kyoto",
    slug: "kyoto",
    country: "Japan",
    city: "Kyoto",
    region: "international",
    tagline: "Timeless temples & bamboo groves",
    description:
      "Discover Japan's cultural heart through lantern-lit alleys, serene Zen gardens, seasonal cherry blossoms, and kaiseki dining.",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80",
    ],
    startingPrice: 128000,
    popularity: 94,
    bestSeason: "Mar – May, Oct – Nov",
    highlights: ["Arashiyama Bamboo Grove", "Fushimi Inari", "Tea Ceremony"],
    featured: true,
    packagesCount: 1,
  },
  {
    name: "Swiss Alps",
    slug: "swiss-alps",
    country: "Switzerland",
    city: "Interlaken",
    region: "international",
    tagline: "Glacier peaks & scenic rail journeys",
    description:
      "Ride panoramic trains past mirror-like alpine lakes, charming chalet villages, and snow-dusted summits across Interlaken and Zermatt.",
    image:
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80",
    startingPrice: 145000,
    popularity: 95,
    bestSeason: "Jun – Sep, Dec – Mar",
    highlights: ["Jungfraujoch Peak", "Glacier Express", "Lake Brienz"],
    featured: true,
    packagesCount: 1,
  },
  {
    name: "Maldives",
    slug: "maldives",
    country: "Maldives",
    city: "Male",
    region: "international",
    tagline: "Overwater villas & turquoise lagoons",
    description:
      "Unwind in crystal-clear coral atolls with private plunge pools, reef snorkeling, candlelit beach dinners, and total privacy.",
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    startingPrice: 88000,
    popularity: 97,
    bestSeason: "Nov – Apr",
    highlights: ["Overwater Villa", "Coral Reef Diving", "Sunset Dhoni Cruise"],
    featured: false,
    packagesCount: 1,
  },
  {
    name: "Ladakh",
    slug: "ladakh",
    country: "India",
    city: "Leh",
    region: "domestic",
    tagline: "High-altitude passes & serene monasteries",
    description:
      "Journey across dramatic Himalayan landscapes, turquoise Pangong Lake, whitewashed monasteries, and star-studded desert skies.",
    image:
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
    startingPrice: 28500,
    popularity: 93,
    bestSeason: "May – Sep",
    highlights: ["Pangong Tso", "Khardung La Pass", "Nubra Valley"],
    featured: true,
    packagesCount: 1,
  },
  {
    name: "Kerala",
    slug: "kerala",
    country: "India",
    city: "Alleppey",
    region: "domestic",
    tagline: "Lush backwaters & misty tea hills",
    description:
      "Drift along palm-fringed canals on a heritage houseboat, explore Munnar's emerald estates, and unwind with Ayurvedic wellness.",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    startingPrice: 21500,
    popularity: 91,
    bestSeason: "Sep – Mar",
    highlights: ["Alleppey Houseboat", "Munnar Tea Gardens", "Kovalam Beach"],
    featured: true,
    packagesCount: 1,
  },
  {
    name: "Jaipur & Udaipur",
    slug: "rajasthan-royal",
    country: "India",
    city: "Udaipur",
    region: "domestic",
    tagline: "Palatial heritage & golden desert hues",
    description:
      "Experience royal Rajasthan across pink sandstone forts, shimmering lake palaces, curated heritage hotels, and vibrant bazaars.",
    image:
      "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
    startingPrice: 24000,
    popularity: 90,
    bestSeason: "Oct – Mar",
    highlights: ["Amber Fort", "Lake Pichola Cruise", "Heritage Palace Stay"],
    featured: false,
    packagesCount: 1,
  },
  {
    name: "Goa",
    slug: "goa",
    country: "India",
    city: "South Goa",
    region: "domestic",
    tagline: "Sunlit coves & Portuguese heritage",
    description:
      "Relax along serene South Goa beaches, wander pastel-hued Latin Quarters in Fontainhas, and savor coastal culinary gems.",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
    startingPrice: 16500,
    popularity: 89,
    bestSeason: "Nov – Feb",
    highlights: ["Boutique Beach Resort", "Fontainhas Walk", "Sunset Sail"],
    featured: false,
    packagesCount: 1,
  },
];

const blogsData = [
  {
    title: "The Slow Traveller's Guide to Kyoto in Autumn",
    slug: "slow-travellers-guide-kyoto-autumn",
    excerpt:
      "How to experience Kyoto's crimson maples, quiet temple mornings, and hidden teahouses beyond the crowds.",
    content:
      "Kyoto rewards those who wake early and linger long after the tour buses leave. Start your morning along the Philosopher's Path as soft light filters through maple canopies.\n\nReserve an afternoon for a traditional tea ceremony in Uji, followed by a quiet stroll through the stone alleys of Higashiyama at dusk when paper lanterns flicker to life.\n\nOur top tip: stay in a restored machiya townhouse to feel the true rhythm of the old capital.",
    coverImage:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    author: "Ananya Kapoor",
    category: "Culture",
    readTime: "6 min read",
    tags: ["Japan", "Autumn", "Slow Travel"],
  },
  {
    title: "First-Timer's Blueprint for Ladakh: Altitude, Routes & Packing",
    slug: "first-timers-blueprint-ladakh",
    excerpt:
      "Everything you need to know about acclimatizing smoothly in Leh and exploring Nubra and Pangong safely.",
    content:
      "Ladakh sits above 3,500 meters, so your itinerary should always begin with two gentle days of acclimatization in Leh. Hydrate generously, skip strenuous climbs on day one, and enjoy the cafes overlooking the Stok range.\n\nOnce acclimated, cross Khardung La into Nubra Valley for golden dunes and Bactrian camels before tracing the scenic Shyok route straight to Pangong Tso.",
    coverImage:
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
    author: "Rohan Mehta",
    category: "Adventure",
    readTime: "5 min read",
    tags: ["India", "Himalayas", "Road Trip"],
  },
  {
    title: "7 Boutique Overwater & Cliffside Stays for Honeymooners",
    slug: "boutique-stays-honeymooners",
    excerpt:
      "From private plunge pools in Bali to caldera-view suites in Santorini, these stays redefine romance.",
    content:
      "Modern honeymoons are less about checking off sights and more about slowing down in extraordinary spaces. Whether waking above coral reefs in the Maldives or watching twilight wash over Santorini's caldera, choosing the right boutique stay transforms a trip into a lifelong memory.",
    coverImage:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    author: "Meera Nair",
    category: "Luxury",
    readTime: "4 min read",
    tags: ["Honeymoon", "Luxury", "Hotels"],
  },
  {
    title: "Kerala Backwaters: Choosing the Right Houseboat Experience",
    slug: "kerala-backwaters-houseboat-guide",
    excerpt:
      "Private luxury kettuvallam vs. serene day cruises—how to pick the backwater escape that suits you best.",
    content:
      "Alleppey's backwaters are best explored unhurriedly. Opt for a premium one- or two-bedroom houseboat with an onboard chef serving fresh Karimeen Pollichathu, and ask your captain to moor along quieter stretches of Vembanad Lake at sunset.",
    coverImage:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    author: "Ananya Kapoor",
    category: "Guides",
    readTime: "5 min read",
    tags: ["Kerala", "India", "Wellness"],
  },
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI in server/.env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  await Promise.all([
    User.deleteMany({}),
    Destination.deleteMany({}),
    Package.deleteMany({}),
    Blog.deleteMany({}),
    Coupon.deleteMany({}),
    Review.deleteMany({}),
    Booking.deleteMany({}),
    Enquiry.deleteMany({}),
    Payment.deleteMany({}),
  ]);

  const admin = await User.create({
    name: "Trivago Admin",
    email: "admin@trivago.com",
    password: "Admin@123",
    role: "admin",
    phone: "+91 98200 11223",
    city: "Mumbai",
  });

  const customer = await User.create({
    name: "Aarav Sharma",
    email: "demo@trivago.com",
    password: "Demo@123",
    role: "user",
    phone: "+91 98111 22334",
    city: "Bengaluru",
  });

  const destDocs = await Destination.insertMany(destinationsData);
  const bySlug = Object.fromEntries(destDocs.map((d) => [d.slug, d]));

  const makeItinerary = (days) =>
    days.map((d, idx) => ({
      day: idx + 1,
      title: d.title,
      description: d.description,
      meals: d.meals || "Breakfast",
      stay: d.stay || "Boutique 4★ Resort",
    }));

  const packagesData = [
    {
      title: "Santorini Caldera Honeymoon Escape",
      slug: "santorini-caldera-honeymoon",
      destination: bySlug["santorini"]._id,
      locationLabel: "Oia & Fira, Greece",
      category: "honeymoon",
      region: "international",
      price: 118000,
      discountPrice: 98500,
      durationDays: 6,
      durationNights: 5,
      difficulty: "easy",
      maxGroupSize: 8,
      availableSpots: 6,
      rating: 4.9,
      reviewsCount: 2,
      coverImage:
        "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
      ],
      summary:
        "Five sun-drenched nights in a cliffside caldera suite with private catamaran sailing and wine tasting.",
      overview:
        "Crafted for couples seeking effortless Aegean romance. Enjoy private airport transfers, cliffside breakfasts overlooking the volcano, a sunset catamaran cruise past Red Beach, and guided tastings at historic Assyrtiko vineyards.",
      itinerary: makeItinerary([
        {
          title: "Arrival & Caldera Check-in",
          description: "Private transfer to your Oia cave suite and welcome Greek wine.",
        },
        {
          title: "Fira to Oia Scenic Walk",
          description: "Gentle morning walk along the cliff path with panoramic caldera views.",
        },
        {
          title: "Sunset Catamaran Cruise",
          description: "Swim in hot springs and savor an onboard BBQ at twilight.",
          meals: "Breakfast & Dinner",
        },
        {
          title: "Vineyard & Village Discovery",
          description: "Explore Pyrgos village and sample volcanic wines at two estates.",
        },
        {
          title: "Leisure & Private Dining",
          description: "Morning at leisure by the infinity pool, followed by cliffside dining.",
          meals: "Breakfast & Dinner",
        },
        {
          title: "Departure",
          description: "Relaxed breakfast before private transfer to Santorini Airport.",
        },
      ]),
      included: [
        "5 nights in a 5★ caldera-view suite",
        "Daily gourmet breakfast",
        "Private airport transfers",
        "Sunset catamaran cruise with dinner",
        "Local English-speaking concierge",
      ],
      excluded: [
        "International flights",
        "Schengen visa fees",
        "Personal travel insurance",
      ],
      hotelInfo: {
        name: "Aegean Horizon Cave Suites",
        stars: 5,
        description: "Minimalist whitewashed suites perched high above Amoudi Bay.",
      },
      departureDates: ["2027-04-12", "2027-05-08", "2027-06-14", "2027-09-20"],
      featured: true,
      bestSeller: true,
    },
    {
      title: "Bali Jungle & Beach Sanctuary",
      slug: "bali-jungle-beach-sanctuary",
      destination: bySlug["bali"]._id,
      locationLabel: "Ubud & Uluwatu, Indonesia",
      category: "luxury",
      region: "international",
      price: 68000,
      discountPrice: 54900,
      durationDays: 6,
      durationNights: 5,
      difficulty: "easy",
      maxGroupSize: 12,
      availableSpots: 9,
      rating: 4.8,
      reviewsCount: 1,
      coverImage:
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      ],
      summary:
        "Split your stay between a misty Ubud pool villa and serene coastal cliffs in Uluwatu.",
      overview:
        "Immerse yourself in Bali's spiritual heart before unwinding by the Indian Ocean. Includes Tegallalang rice terrace walks, a rejuvenating Balinese spa ritual, Uluwatu temple at sunset, and private chauffeured touring.",
      itinerary: makeItinerary([
        {
          title: "Welcome to Ubud",
          description: "Private pickup from Denpasar and check-in to your jungle pool villa.",
        },
        {
          title: "Rice Terraces & Water Temple",
          description: "Morning stroll through Tegallalang and Tirta Empul purification ritual.",
        },
        {
          title: "Balinese Cooking & Spa",
          description: "Market-to-table cooking class followed by a 90-minute spa ritual.",
          meals: "Breakfast & Lunch",
        },
        {
          title: "Transfer to Uluwatu",
          description: "Check into your cliffside resort and enjoy Kecak fire dance at sunset.",
        },
        {
          title: "Hidden Beaches Day",
          description: "Explore Padang Padang, Melasti Beach, and coastal cafes.",
        },
        {
          title: "Departure",
          description: "Leisurely morning and private transfer to Ngurah Rai Airport.",
        },
      ]),
      included: [
        "3 nights Ubud private pool villa + 2 nights Uluwatu resort",
        "Daily breakfast & one cooking class lunch",
        "90-minute Balinese spa session",
        "All private transfers & sightseeing",
      ],
      excluded: ["International airfare", "Visa on arrival fee", "Personal expenses"],
      hotelInfo: {
        name: "Soraia Jungle Villas & Cliff House",
        stars: 5,
        description: "Handcrafted teak villas tucked inside Ubud's verdant canopy.",
      },
      departureDates: ["2027-05-03", "2027-06-10", "2027-07-18", "2027-09-04"],
      featured: true,
      bestSeller: true,
    },
    {
      title: "Kyoto Heritage & Culinary Journey",
      slug: "kyoto-heritage-culinary-journey",
      destination: bySlug["kyoto"]._id,
      locationLabel: "Kyoto & Nara, Japan",
      category: "cultural",
      region: "international",
      price: 148000,
      discountPrice: 129000,
      durationDays: 7,
      durationNights: 6,
      difficulty: "easy",
      maxGroupSize: 10,
      availableSpots: 7,
      rating: 4.9,
      reviewsCount: 1,
      coverImage:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80",
      ],
      summary:
        "A refined cultural immersion across ancient temples, bamboo forests, and intimate kaiseki kitchens.",
      overview:
        "Experience Japan's graceful traditions with curated private guides. Wander through Fushimi Inari at dawn, sip ceremonial matcha in Uji, visit Nara's serene deer park, and stay in a boutique hotel near Gion.",
      itinerary: makeItinerary([
        { title: "Arrive in Kyoto", description: "Check into your boutique Gion hotel and evening lantern walk." },
        { title: "Arashiyama & Golden Pavilion", description: "Early bamboo grove visit and Kinkaku-ji temple." },
        { title: "Fushimi Inari & Tea Ceremony", description: "Thousand torii gates and private Uji matcha workshop." },
        { title: "Nara Day Excursion", description: "Todai-ji Temple and Nara Park stroll." },
        { title: "Nishiki Market & Kaiseki", description: "Guided food walk and multi-course dinner.", meals: "Breakfast & Dinner" },
        { title: "Leisure Day", description: "Optional Kurama forest walk or artisan shopping." },
        { title: "Departure", description: "Transfer to Kansai Airport or Kyoto Station." },
      ]),
      included: [
        "6 nights boutique hotel stay",
        "Daily breakfast & 1 kaiseki dinner",
        "Private cultural guide on 3 days",
        "ICOCA transit pass loaded with ¥3,000",
      ],
      excluded: ["International flights", "Japan visa fee", "Meals not specified"],
      hotelInfo: {
        name: "Higashiyama Machiya House",
        stars: 4,
        description: "Modern Japanese minimalism steps away from historic shrines.",
      },
      departureDates: ["2027-03-28", "2027-04-15", "2027-10-22", "2027-11-12"],
      featured: true,
      bestSeller: false,
    },
    {
      title: "Swiss Alps Panoramic Rail & Peaks",
      slug: "swiss-alps-panoramic-rail",
      destination: bySlug["swiss-alps"]._id,
      locationLabel: "Interlaken & Zermatt, Switzerland",
      category: "family",
      region: "international",
      price: 162000,
      discountPrice: 145000,
      durationDays: 7,
      durationNights: 6,
      difficulty: "moderate",
      maxGroupSize: 14,
      availableSpots: 10,
      rating: 4.9,
      reviewsCount: 0,
      coverImage:
        "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80",
      gallery: [],
      summary:
        "Ride iconic Swiss trains to Jungfraujoch and Zermatt with lake cruises and alpine chalets.",
      overview:
        "A seamless family-friendly alpine holiday powered by the Swiss Travel Pass. Enjoy effortless train connections, turquoise lake cruises, mountaintop panoramas, and cozy evenings in Interlaken and Zermatt.",
      itinerary: makeItinerary([
        { title: "Zurich to Interlaken", description: "Scenic rail arrival and evening lakeside promenade." },
        { title: "Jungfraujoch Top of Europe", description: "Cogwheel train to Europe's highest railway station." },
        { title: "Lake Brienz & Lauterbrunnen", description: "Boat cruise and valley of 72 waterfalls." },
        { title: "Scenic Transfer to Zermatt", description: "Car-free alpine village with Matterhorn views." },
        { title: "Gornergrat Railway", description: "Panoramic ridge views over 29 peaks." },
        { title: "Lucerne Stopover", description: "Chapel Bridge and Old Town stroll." },
        { title: "Departure from Zurich", description: "Airport rail transfer." },
      ]),
      included: [
        "6 nights 4★ alpine hotels",
        "Swiss Travel Pass (2nd Class)",
        "Jungfraujoch & Gornergrat excursions",
        "Daily buffet breakfast",
      ],
      excluded: ["Flights", "Schengen visa", "Lunches & dinners"],
      hotelInfo: {
        name: "Grand Chalet Victoria",
        stars: 4,
        description: "Warm timber hospitality overlooking snowy peaks.",
      },
      departureDates: ["2027-06-05", "2027-07-12", "2027-08-20", "2027-09-18"],
      featured: false,
      bestSeller: true,
    },
    {
      title: "Maldives Overwater Lagoon Retreat",
      slug: "maldives-overwater-retreat",
      destination: bySlug["maldives"]._id,
      locationLabel: "North Malé Atoll, Maldives",
      category: "beach",
      region: "international",
      price: 105000,
      discountPrice: 88000,
      durationDays: 5,
      durationNights: 4,
      difficulty: "easy",
      maxGroupSize: 6,
      availableSpots: 4,
      rating: 4.9,
      reviewsCount: 0,
      coverImage:
        "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
      gallery: [],
      summary:
        "Four all-inclusive nights in a sunrise overwater villa with speedboat transfers and snorkeling.",
      overview:
        "Step straight from your private deck into warm turquoise waters. Includes full-board dining, guided coral reef snorkeling, sunset dolphin cruise, and flexible resort credit.",
      itinerary: makeItinerary([
        { title: "Arrival & Speedboat Transfer", description: "Check into your overwater lagoon villa.", meals: "All Inclusive" },
        { title: "Guided Reef Snorkeling", description: "Discover vibrant corals and sea turtles.", meals: "All Inclusive" },
        { title: "Spa & Sunset Cruise", description: "Evening dhoni sail watching dolphins.", meals: "All Inclusive" },
        { title: "Leisure & Beach Dinner", description: "Candlelit dinner on the sand.", meals: "All Inclusive" },
        { title: "Departure", description: "Speedboat back to Malé airport.", meals: "Breakfast" },
      ]),
      included: [
        "4 nights overwater villa",
        "All-inclusive meals & select beverages",
        "Return speedboat transfers",
        "Sunset cruise & snorkeling gear",
      ],
      excluded: ["International flights", "Scuba certification courses"],
      hotelInfo: {
        name: "Azure Atoll Resort & Spa",
        stars: 5,
        description: "Contemporary lagoon villas with direct reef access.",
      },
      departureDates: ["2027-01-18", "2027-02-14", "2027-03-22", "2027-11-10"],
      featured: false,
      bestSeller: true,
    },
    {
      title: "Ladakh High-Pass Adventure",
      slug: "ladakh-high-pass-adventure",
      destination: bySlug["ladakh"]._id,
      locationLabel: "Leh, Nubra & Pangong, India",
      category: "adventure",
      region: "domestic",
      price: 34500,
      discountPrice: 28500,
      durationDays: 6,
      durationNights: 5,
      difficulty: "challenging",
      maxGroupSize: 12,
      availableSpots: 8,
      rating: 4.8,
      reviewsCount: 1,
      coverImage:
        "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
      gallery: [],
      summary:
        "Conquer Khardung La, camp under stars in Nubra Valley, and wake up beside cobalt Pangong Tso.",
      overview:
        "A thoughtfully paced Himalayan expedition combining dramatic landscapes with cozy boutique stays and local Ladakhi hospitality.",
      itinerary: makeItinerary([
        { title: "Arrive in Leh & Rest", description: "Acclimatization day with gentle evening market walk.", meals: "Breakfast & Dinner" },
        { title: "Leh Monasteries & Sangam", description: "Visit Thiksey, Hemis, and Indus–Zanskar confluence.", meals: "Breakfast & Dinner" },
        { title: "Drive to Nubra Valley", description: "Cross Khardung La (17,982 ft) to Hunder sand dunes.", meals: "Breakfast & Dinner" },
        { title: "Nubra to Pangong Tso", description: "Scenic Shyok route to Pangong Lake lakeside camp.", meals: "Breakfast & Dinner" },
        { title: "Return to Leh", description: "Sunrise at Pangong and drive via Chang La.", meals: "Breakfast & Dinner" },
        { title: "Departure", description: "Morning transfer to Leh Airport.", meals: "Breakfast" },
      ]),
      included: [
        "5 nights boutique hotels & luxury lakeside camp",
        "Breakfast & dinner daily",
        "Dedicated SUV with experienced mountain driver",
        "Inner line permits & oxygen cylinder on board",
      ],
      excluded: ["Flights to/from Leh", "Personal trekking gear", "Lunch"],
      hotelInfo: {
        name: "Solitude Leh Retreat",
        stars: 4,
        description: "Warm mud-brick architecture framed by Himalayan peaks.",
      },
      departureDates: ["2027-05-20", "2027-06-15", "2027-07-10", "2027-08-25"],
      featured: true,
      bestSeller: true,
    },
    {
      title: "Kerala Backwaters & Misty Hills",
      slug: "kerala-backwaters-misty-hills",
      destination: bySlug["kerala"]._id,
      locationLabel: "Munnar, Thekkady & Alleppey, India",
      category: "family",
      region: "domestic",
      price: 25900,
      discountPrice: 21500,
      durationDays: 5,
      durationNights: 4,
      difficulty: "easy",
      maxGroupSize: 14,
      availableSpots: 11,
      rating: 4.8,
      reviewsCount: 0,
      coverImage:
        "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      gallery: [],
      summary:
        "Tea plantations in Munnar, spice trails in Thekkady, and a private Alleppey houseboat night.",
      overview:
        "Unwind in God's Own Country with effortless private transfers, handpicked eco-resorts, and home-cooked Malabar meals onboard your private kettuvallam.",
      itinerary: makeItinerary([
        { title: "Kochi to Munnar", description: "Scenic drive past waterfalls into rolling tea estates." },
        { title: "Munnar Sightseeing", description: "Eravikulam National Park, tea museum & viewpoint." },
        { title: "Thekkady Spice Country", description: "Guided spice plantation walk & boat safari." },
        { title: "Alleppey Private Houseboat", description: "Float through serene canals with onboard chef.", meals: "All Meals" },
        { title: "Return to Kochi", description: "Disembark after breakfast and airport drop." },
      ]),
      included: [
        "3 nights hill resorts + 1 night private AC houseboat",
        "Daily breakfast & all houseboat meals",
        "Private AC cab throughout",
      ],
      excluded: ["Flights/Trains", "Monument entry tickets"],
      hotelInfo: {
        name: "Emerald Mist Estates & Houseboat",
        stars: 4,
        description: "Tranquil hillside suites and traditional teak houseboat.",
      },
      departureDates: ["2027-01-14", "2027-02-20", "2027-09-10", "2027-11-18"],
      featured: true,
      bestSeller: false,
    },
    {
      title: "Royal Rajasthan Palaces Trail",
      slug: "royal-rajasthan-palaces-trail",
      destination: bySlug["rajasthan-royal"]._id,
      locationLabel: "Jaipur & Udaipur, India",
      category: "cultural",
      region: "domestic",
      price: 29000,
      discountPrice: 24000,
      durationDays: 5,
      durationNights: 4,
      difficulty: "easy",
      maxGroupSize: 12,
      availableSpots: 9,
      rating: 4.7,
      reviewsCount: 0,
      coverImage:
        "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
      gallery: [],
      summary:
        "Step into Rajasthan's regal past with heritage havelis, private fort tours, and sunset boat rides.",
      overview:
        "Explore the architectural grandeur of Amber Fort, Hawa Mahal, and Udaipur's shimmering Lake Pichola while staying in restored boutique heritage properties.",
      itinerary: makeItinerary([
        { title: "Arrive in Jaipur", description: "Check into heritage haveli and rooftop dinner." },
        { title: "Forts & Old City", description: "Amber Fort, City Palace, and Hawa Mahal." },
        { title: "Drive to Udaipur", description: "Scenic journey to the City of Lakes." },
        { title: "Udaipur Palaces & Cruise", description: "City Palace tour and sunset Lake Pichola boat ride." },
        { title: "Departure", description: "Transfer to Udaipur Airport." },
      ]),
      included: [
        "4 nights heritage boutique hotels",
        "Daily breakfast",
        "Private chauffeur-driven sedan/SUV",
        "Lake Pichola boat ride",
      ],
      excluded: ["Airfare", "Camera & monument fees", "Lunches & dinners"],
      hotelInfo: {
        name: "Samode Courtyard & Lake Haveli",
        stars: 4,
        description: "Carved sandstone arches and tranquil inner courtyards.",
      },
      departureDates: ["2027-01-22", "2027-02-12", "2027-10-15", "2027-12-03"],
      featured: false,
      bestSeller: false,
    },
    {
      title: "South Goa Boutique Beach Break",
      slug: "south-goa-boutique-beach-break",
      destination: bySlug["goa"]._id,
      locationLabel: "Cavelossim & Fontainhas, India",
      category: "beach",
      region: "domestic",
      price: 19900,
      discountPrice: 16500,
      durationDays: 4,
      durationNights: 3,
      difficulty: "easy",
      maxGroupSize: 10,
      availableSpots: 10,
      rating: 4.7,
      reviewsCount: 0,
      coverImage:
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      gallery: [],
      summary:
        "A slow long-weekend getaway featuring serene South Goa sands, heritage walks, and coastal dining.",
      overview:
        "Skip the crowds and discover Goa's refined side: palm-lined beaches, Latin Quarter architecture, artisan cafés, and golden sunsets.",
      itinerary: makeItinerary([
        { title: "Check-in & Sunset", description: "Airport transfer to your beachside boutique resort." },
        { title: "Fontainhas Heritage Walk", description: "Guided stroll through colorful Portuguese lanes." },
        { title: "Leisure & Catamaran Sail", description: "Beach time and sunset river cruise." },
        { title: "Departure", description: "Relaxed breakfast and drop to Goa Airport." },
      ]),
      included: [
        "3 nights boutique beach resort",
        "Daily breakfast",
        "Return airport transfers",
        "Guided Fontainhas walk",
      ],
      excluded: ["Airfare", "Water sports", "Personal expenses"],
      hotelInfo: {
        name: "Casa Serena Beach Retreat",
        stars: 4,
        description: "Airy coastal suites nestled among coconut palms.",
      },
      departureDates: ["2027-01-16", "2027-02-06", "2027-11-05", "2027-12-18"],
      featured: false,
      bestSeller: false,
    },
  ];

  const pkgDocs = await Package.insertMany(packagesData);
  await Blog.insertMany(blogsData);

  await Coupon.insertMany([
    {
      code: "TRIVAGO10",
      description: "10% off on all domestic & international tours",
      discountType: "percent",
      discountValue: 10,
      minSpend: 15000,
      maxUses: 200,
      expiresAt: new Date("2028-12-31"),
      active: true,
    },
    {
      code: "HONEYMOON15",
      description: "15% off on bookings above ₹50,000",
      discountType: "percent",
      discountValue: 15,
      minSpend: 50000,
      maxUses: 100,
      expiresAt: new Date("2028-12-31"),
      active: true,
    },
    {
      code: "WELCOME500",
      description: "Flat ₹500 off your first trip",
      discountType: "fixed",
      discountValue: 500,
      minSpend: 10000,
      maxUses: 500,
      expiresAt: new Date("2028-12-31"),
      active: true,
    },
  ]);

  await Review.insertMany([
    {
      package: pkgDocs[0]._id,
      user: customer._id,
      userName: "Aarav Sharma",
      rating: 5,
      comment:
        "Everything felt effortless from airport pickup to the sunset catamaran. Easily the best trip we have taken.",
    },
    {
      package: pkgDocs[0]._id,
      user: admin._id,
      userName: "Priya & Dev",
      rating: 5,
      comment:
        "The caldera suite view was unreal. Trivago handled every tiny detail with warmth.",
    },
    {
      package: pkgDocs[1]._id,
      user: customer._id,
      userName: "Neha Kulkarni",
      rating: 5,
      comment:
        "Our Ubud pool villa was pure magic. Loved the pacing and private driver.",
    },
    {
      package: pkgDocs[2]._id,
      user: customer._id,
      userName: "Siddharth Rao",
      rating: 5,
      comment:
        "The early-morning Kyoto temple visits and tea ceremony made this journey unforgettable.",
    },
    {
      package: pkgDocs[5]._id,
      user: customer._id,
      userName: "Kabir Verma",
      rating: 5,
      comment:
        "Flawless logistics across Khardung La and Pangong Lake. Felt safe and well-cared for throughout.",
    },
  ]);

  const sampleBooking = await Booking.create({
    bookingRef: "TRV-84A2F1-1024",
    user: customer._id,
    package: pkgDocs[0]._id,
    departureDate: "2027-04-12",
    travellers: 2,
    guestDetails: {
      fullName: "Aarav Sharma",
      email: "demo@trivago.com",
      phone: "+91 98111 22334",
      city: "Bengaluru",
    },
    addOns: [{ label: "Airport Fast-Track & Lounge", price: 3500 }],
    subtotal: 200500,
    discountAmount: 20050,
    taxAmount: 9023,
    totalAmount: 189473,
    couponCode: "TRIVAGO10",
    status: "confirmed",
    paymentStatus: "paid",
  });

  await Payment.create({
    booking: sampleBooking._id,
    user: customer._id,
    amount: sampleBooking.totalAmount,
    method: "demo_razorpay",
    provider: "Razorpay (Demo)",
    transactionId: "TXN-SEED9012",
    status: "succeeded",
  });

  await Enquiry.insertMany([
    {
      name: "Riya Menon",
      email: "riya.menon@example.com",
      phone: "+91 98450 55443",
      subject: "Custom Honeymoon Itinerary for Amalfi",
      message:
        "Hi! We are planning a 9-day honeymoon in September and would love a tailored quote with boutique stays.",
      status: "new",
    },
    {
      name: "Vikram Joshi",
      email: "vikram.j@example.com",
      phone: "+91 98201 77889",
      subject: "Group booking for Ladakh (8 travellers)",
      message:
        "Looking for departures in late June for a group of friends from Mumbai.",
      status: "in_progress",
    },
  ]);

  console.log("Seed complete! Demo accounts:");
  console.log("  Admin:    admin@trivago.com / Admin@123");
  console.log("  Customer: demo@trivago.com / Demo@123");
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
