const { dynamoDB } = require('../config/aws');

const TABLE_NAME = process.env.DYNAMODB_TABLE;

const ProductModel = {
    getAllProducts: async (searchName = '') => {
        const params = {
            TableName: TABLE_NAME,
        };

        try {
            const data = await dynamoDB.scan(params).promise();
            let items = data.Items;

            // Thực hiện lọc "gần đúng" nâng cao trong bộ nhớ (Case-insensitive, đa từ)
            if (searchName) {
                const searchLower = searchName.toLowerCase().trim();
                const searchWords = searchLower.split(/\s+/).filter(word => word.length > 0);

                items = items.filter(product => {
                    if (!product.name) return false;
                    const productNameLower = product.name.toLowerCase();
                    // Kiểm tra xem TẤT CẢ các từ trong từ khóa tìm kiếm có xuất hiện trong tên sản phẩm không
                    return searchWords.every(word => productNameLower.includes(word));
                });
            }

            return items;
        } catch (error) {
            console.error("Lỗi khi lấy danh sách sản phẩm:", error);
            throw error;
        }
    },
    getProductById: async (id) => {
        const params = {
            TableName: TABLE_NAME,
            Key: {
                ID: id
            }
        };
        try {
            const data = await dynamoDB.get(params).promise();
            return data.Item;
        } catch (error) {
            console.error("Lỗi khi lấy chi tiết sản phẩm:", error);
            throw error;
        }
    },

    addProduct: async (product) => {
        const params = {
            TableName: TABLE_NAME,
            Item: {
                ID: product.ID,
                name: product.name,
                image: product.image,
                price: parseFloat(product.price),
                quantity: parseInt(product.quantity, 10)
            }
        };
        try {
            await dynamoDB.put(params).promise();
            return true;
        } catch (error) {
            console.error("Lỗi khi thêm sản phẩm:", error);
            throw error;
        }
    },
    updateProduct: async (id, updatedData) => {
        let updateExpression = 'set ';
        let expressionAttributeNames = {};
        let expressionAttributeValues = {};
        let hasUpdate = false;

        if (updatedData.name) {
            updateExpression += '#name = :name, ';
            expressionAttributeNames['#name'] = 'name';
            expressionAttributeValues[':name'] = updatedData.name;
            hasUpdate = true;
        }

        if (updatedData.price) {
            updateExpression += 'price = :price, ';
            expressionAttributeValues[':price'] = parseFloat(updatedData.price);
            hasUpdate = true;
        }

        if (updatedData.quantity) {
            updateExpression += 'quantity = :quantity, ';
            expressionAttributeValues[':quantity'] = parseInt(updatedData.quantity, 10);
            hasUpdate = true;
        }

        if (updatedData.image) {
            updateExpression += 'image = :image, ';
            expressionAttributeValues[':image'] = updatedData.image;
            hasUpdate = true;
        }

        if (!hasUpdate) return false;

        updateExpression = updateExpression.slice(0, -2);

        const params = {
            TableName: TABLE_NAME,
            Key: { ID: id },
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: 'ALL_NEW'
        };

        if (Object.keys(expressionAttributeNames).length > 0) {
            params.ExpressionAttributeNames = expressionAttributeNames;
        }

        try {
            const data = await dynamoDB.update(params).promise();
            return data.Attributes;
        } catch (error) {
            console.error("Lỗi khi cập nhật sản phẩm:", error);
            throw error;
        }
    },

    deleteProduct: async (id) => {
        const params = {
            TableName: TABLE_NAME,
            Key: { ID: id }
        };
        try {
            await dynamoDB.delete(params).promise();
            return true;
        } catch (error) {
            console.error("Lỗi khi xóa sản phẩm:", error);
            throw error;
        }
    }
};

module.exports = ProductModel;