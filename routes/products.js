const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/search/suggestions', productController.getSearchSuggestions);
router.get('/featured', productController.getFeatured);
router.get('/stats', authMiddleware, adminMiddleware, productController.getStats);
router.get('/init-demo', productController.initDemo);
router.get('/:id', productController.getProductById);
router.post('/', authMiddleware, adminMiddleware, upload.array('images', 5), productController.createProduct);
router.put('/:id', authMiddleware, adminMiddleware, upload.array('images', 5), productController.updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, productController.deleteProduct);

module.exports = router;