const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Import middleware upload đã viết ở file config/upload.js
const upload = require('../config/upload'); 

// Các route cho danh sách và tìm kiếm
router.get('/', productController.getAll);

// Các route cho Thêm sản phẩm
router.get('/add', productController.getAddForm);
// Sử dụng upload.single('image') để hứng file gửi lên từ form có name="image"
router.post('/add', upload, productController.postAdd);

// Các route cho Sửa sản phẩm
router.get('/edit/:id', productController.getEditForm);
router.post('/edit/:id', upload, productController.postEdit);

// Route cho Xóa sản phẩm
router.post('/delete/:id', productController.postDelete);

module.exports = router;