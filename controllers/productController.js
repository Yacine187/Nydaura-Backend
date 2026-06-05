const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.priceNumeric = {};
      if (minPrice) query.priceNumeric.$gte = Number(minPrice);
      if (maxPrice) query.priceNumeric.$lte = Number(maxPrice);
    }

    query.isActive = true;

    let sortOption = {};
    switch (sort) {
      case 'price-asc':  sortOption = { priceNumeric: 1 };  break;
      case 'price-desc': sortOption = { priceNumeric: -1 }; break;
      case 'rating':     sortOption = { rating: -1 };       break;
      case 'newest':     sortOption = { createdAt: -1 };    break;
      default:           sortOption = { createdAt: -1 };
    }

    const products = await Product.find(query)
      .sort(sortOption)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const data = {
      ...req.body,
      priceNumeric: Number(req.body.priceNumeric || req.body.price),
      stock: Number(req.body.stock) || 0,
    };
    if (req.files && req.files.length > 0) {
      data.images = req.files.map(f => `/uploads/${f.filename}`);
    }
    const product = new Product(data);
    await product.save();
    res.status(201).json({ message: 'Produit créé', product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const data = {
      ...req.body,
      priceNumeric: Number(req.body.priceNumeric || req.body.price),
      stock: Number(req.body.stock),
    };
    if (req.files && req.files.length > 0) {
      data.images = req.files.map(f => `/uploads/${f.filename}`);
    }
    const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!product) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json({ message: 'Produit modifié', product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json({ message: 'Produit supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSearchSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const suggestions = await Product.find({
      isActive: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } }
      ]
    }).limit(5).select('name brand');
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFeatured = async (req, res) => {
  try {
    const products = await Product.find({ featured: true, isActive: true }).limit(6);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const demoProducts = [
  {
    name: "Essence Royale",
    brand: "Nydaura Collection",
    price: "89.99€",
    priceNumeric: 89.99,
    description: "Un parfum élégant aux notes florales et boisées. Notes de tête : bergamote, poire. Notes de cœur : jasmin, rose de Damas. Notes de fond : cèdre, musc blanc.",
    category: "Parfums Femme",
    stock: 25, rating: 4.8, isNew: true, featured: true,
    images: ["https://images.unsplash.com/photo-1541643600914-78b084683702?w=500&q=80&fm=jpg"]
  },
  {
    name: "Midnight Luxury",
    brand: "Nydaura Exclusive",
    price: "129.99€",
    priceNumeric: 129.99,
    description: "Une fragrance masculine sophistiquée avec des notes de cuir et d'épices orientales.",
    category: "Parfums Homme",
    stock: 15, rating: 4.9, isNew: false, featured: true,
    images: ["https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500&q=80&fm=jpg"]
  },
  {
    name: "Rose Élégante",
    brand: "Nydaura Signature",
    price: "75.99€",
    priceNumeric: 75.99,
    description: "Un bouquet de roses fraîches avec une touche de vanille et de poudre douce.",
    category: "Parfums Femme",
    stock: 30, rating: 4.7, isNew: true, featured: false,
    images: ["https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500&q=80&fm=jpg"]
  },
  {
    name: "Ocean Breeze",
    brand: "Nydaura Fresh",
    price: "65.99€",
    priceNumeric: 65.99,
    description: "Une fragrance marine et fraîche aux notes d'embruns et de citron givré.",
    category: "Parfums Unisexe",
    stock: 40, rating: 4.5, isNew: false, featured: false,
    images: ["https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=500&q=80&fm=jpg"]
  },
  {
    name: "Amber Dreams",
    brand: "Nydaura Oriental",
    price: "110.99€",
    priceNumeric: 110.99,
    description: "Un parfum oriental envoûtant aux notes d'ambre chaud et de patchouli.",
    category: "Parfums Femme",
    stock: 20, rating: 4.6, isNew: false, featured: true,
    images: ["https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80&fm=jpg"]
  },
  {
    name: "Black Oud",
    brand: "Nydaura Prestige",
    price: "189.99€",
    priceNumeric: 189.99,
    description: "Le summum du luxe oriental. Oud noir, rose de Taïf et épices précieuses.",
    category: "Parfums Homme",
    stock: 10, rating: 5.0, isNew: true, featured: true,
    images: ["https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?w=500&q=80&fm=jpg"]
  },
  {
    name: "Velvet Iris",
    brand: "Nydaura Signature",
    price: "95.99€",
    priceNumeric: 95.99,
    description: "Une iris poudrée et veloutée accompagnée de notes de violette et bois de cachemire.",
    category: "Parfums Femme",
    stock: 18, rating: 4.7, isNew: false, featured: false,
    images: ["https://images.unsplash.com/photo-1601295452898-58b7b59b4ef2?w=500&q=80&fm=jpg"]
  },
  {
    name: "Citrus Splash",
    brand: "Nydaura Fresh",
    price: "55.99€",
    priceNumeric: 55.99,
    description: "Une explosion d'agrumes frais — bergamote, pamplemousse rose et mandarine.",
    category: "Parfums Unisexe",
    stock: 35, rating: 4.4, isNew: true, featured: false,
    images: ["https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&q=80&fm=jpg"]
  },
  {
    name: "Santal Mystique",
    brand: "Nydaura Oriental",
    price: "145.99€",
    priceNumeric: 145.99,
    description: "Santal de Mysore, vanille de Madagascar et fève tonka. Chaleureux et enveloppant.",
    category: "Parfums Unisexe",
    stock: 12, rating: 4.8, isNew: false, featured: true,
    images: ["https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=500&q=80&fm=jpg"]
  }
];
exports.getStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const topProducts = await Product.find().sort({ rating: -1 }).limit(5).select('name rating price');
    res.json({ totalProducts, topProducts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};