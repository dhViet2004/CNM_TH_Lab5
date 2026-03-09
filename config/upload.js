const multer = require('multer');
const multerS3 = require('multer-s3');
const { s3 } = require('./aws');
require('dotenv').config();

const uploadConfig = multer({
    storage: multerS3({
        s3: s3,
        bucket: process.env.S3_BUCKET_NAME,
        metadata: function (req, file, cb) {
            cb(null, { fieldName: file.fieldname });
        },
        key: function (req, file, cb) {
            cb(null, Date.now().toString() + '-' + file.originalname);
        }
    }),
    // Thêm ràng buộc: Dung lượng file tối đa là 5MB
    limits: { fileSize: 5 * 1024 * 1024 }, 
    
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Chỉ cho phép tải lên file định dạng hình ảnh!'), false);
        }
    }
});


const uploadMiddleware = (req, res, next) => {
    const uploadSingle = uploadConfig.single('image');
    uploadSingle(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            req.uploadError = `Lỗi file: ${err.message}`;
        } else if (err) {
            req.uploadError = `Upload thất bại: ${err.message}`;
        }
        next();
    });
};

module.exports = uploadMiddleware;