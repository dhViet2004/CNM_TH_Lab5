const AWS = require('aws-sdk');
require('dotenv').config();

// Cấu hình thông tin xác thực (Credentials) và Region từ file .env
AWS.config.update({
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

// Khởi tạo đối tượng DocumentClient để thao tác CRUD với bảng DynamoDB dễ dàng hơn
const dynamoDB = new AWS.DynamoDB.DocumentClient();

// Khởi tạo đối tượng S3 để phục vụ việc upload và xóa ảnh
const s3 = new AWS.S3();

module.exports = { dynamoDB, s3 };