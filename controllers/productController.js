const ProductModel = require('../models/productModel');
const { s3 } = require('../config/aws');

const deleteS3Object = async (imageUrl) => {
    if (!imageUrl) return;
    try {

        const urlParts = imageUrl.split('/');
        const key = urlParts[urlParts.length - 1];

        const params = {
            Bucket: process.env.S3_BUCKET_NAME,
            Key: key
        };

        await s3.deleteObject(params).promise();
        console.log(`Đã xóa ảnh cũ trên S3: ${key}`);
    } catch (error) {
        console.error("Lỗi khi xóa ảnh trên S3:", error);
    }
};

const productController = {
    getAll: async (req, res) => {
        try {
            const searchName = req.query.searchName || '';
            const products = await ProductModel.getAllProducts(searchName);


            const page = parseInt(req.query.page) || 1;
            const limit = 5;
            const startIndex = (page - 1) * limit;
            const endIndex = page * limit;

            const totalProducts = products.length;
            const totalPages = Math.ceil(totalProducts / limit);
            const paginatedProducts = products.slice(startIndex, endIndex);

            res.render('index', {
                products: paginatedProducts,
                searchName,
                currentPage: page,
                totalPages,
                totalProducts,
                error: null
            });
        } catch (error) {
            res.render('index', {
                products: [],
                searchName: '',
                currentPage: 1,
                totalPages: 0,
                totalProducts: 0,
                error: 'Không thể tải danh sách sản phẩm.'
            });
        }
    },


    getAddForm: (req, res) => {
        res.render('add', { error: null });
    },
    postAdd: async (req, res) => {

        const { name, price, quantity } = req.body;
        const file = req.file;

        const generatedID = 'SP' + Date.now().toString();

        if (!name || !price || !quantity) {
            return res.render('add', { error: 'Vui lòng nhập đầy đủ thông tin (tên, giá, số lượng).' });
        }
        if (parseFloat(price) <= 0) {
            return res.render('add', { error: 'Giá sản phẩm phải lớn hơn 0.' });
        }
        if (parseInt(quantity) < 0) {
            return res.render('add', { error: 'Số lượng không được âm.' });
        }
        if (!file) {
            return res.render('add', { error: 'Vui lòng chọn hình ảnh để upload.' });
        }

        const product = {
            ID: generatedID,
            name,
            price,
            quantity,
            image: file.location
        };

        try {
            await ProductModel.addProduct(product);
            res.redirect('/');
        } catch (error) {
            res.render('add', { error: 'Thêm sản phẩm thất bại.' });
        }
    },


    getEditForm: async (req, res) => {
        try {
            const product = await ProductModel.getProductById(req.params.id);
            if (!product) {
                return res.send('Không tìm thấy sản phẩm.');
            }
            res.render('edit', { product, error: null });
        } catch (error) {
            res.send('Lỗi hệ thống.');
        }
    },

    postEdit: async (req, res) => {
        const id = req.params.id;
        const { name, price, quantity, oldImage } = req.body;
        const file = req.file;

        if (!name || !price || !quantity) {
            return res.render('edit', { product: { ID: id, name, price, quantity, image: oldImage }, error: 'Vui lòng nhập đầy đủ tên, giá và số lượng.' });
        }
        if (parseFloat(price) <= 0 || parseInt(quantity) < 0) {
            return res.render('edit', { product: { ID: id, name, price, quantity, image: oldImage }, error: 'Giá phải > 0 và số lượng phải >= 0.' });
        }

        const updatedData = { name, price, quantity };

        if (file) {
            updatedData.image = file.location;
            if (oldImage && oldImage.includes('amazonaws.com')) {
                await deleteS3Object(oldImage);
            }
        } else {
            updatedData.image = oldImage;
        }

        try {
            await ProductModel.updateProduct(id, updatedData);
            res.redirect('/');
        } catch (error) {
            res.render('edit', { product: { ID: id, ...updatedData }, error: 'Sửa sản phẩm thất bại.' });
        }
    },

    // 6. Xử lý xóa sản phẩm
    postDelete: async (req, res) => {
        try {
            const id = req.params.id;
            // Lấy thông tin sản phẩm để lấy URL ảnh trước khi xóa
            const product = await ProductModel.getProductById(id);
            if (product && product.image && product.image.includes('amazonaws.com')) {
                await deleteS3Object(product.image);
            }
            await ProductModel.deleteProduct(id);
            res.redirect('/');
        } catch (error) {
            res.send('Xóa sản phẩm thất bại.');
        }
    }
};

module.exports = productController;