require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

const productRoutes = require('./routes/productRoutes');

// Cấu hình EJS làm template engine theo yêu cầu
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Cấu hình thư mục chứa tài nguyên tĩnh
app.use(express.static(path.join(__dirname, 'public')));

// Cấu hình để Express có thể đọc dữ liệu từ form HTML (req.body)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Khởi động server
app.listen(port, () => {
    console.log(`Server đang chạy tại http://localhost:${port}`);
});

app.use('/', productRoutes);