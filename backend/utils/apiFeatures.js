

const { Op } = require('sequelize'); // Import Sequelize Operators

class APIFeatures {
    constructor(queryString) {
        this.queryString = queryString;
        this.options = {}; // This will build the options object for Sequelize's findAll or findAndCountAll
    }

    filter() {
        const queryObj = { ...this.queryString };
        const excludedFields = ['page', 'sort', 'limit', 'fields'];
        excludedFields.forEach(el => delete queryObj[el]);

        let whereClause = {};
        for (const key in queryObj) {
            if (Object.prototype.hasOwnProperty.call(queryObj, key)) {
                const value = queryObj[key];
                // Handle operators like gt, gte, lt, lte (e.g., price[gte]=100)
                if (typeof value === 'object' && !Array.isArray(value)) {
                    for (const op in value) {
                        if (Object.prototype.hasOwnProperty.call(value, op)) {
                            // Map common query operators to Sequelize's Op symbols
                            switch (op) {
                                case 'gte':
                                    whereClause[key] = { [Op.gte]: value[op] };
                                    break;
                                case 'gt':
                                    whereClause[key] = { [Op.gt]: value[op] };
                                    break;
                                case 'lte':
                                    whereClause[key] = { [Op.lte]: value[op] };
                                    break;
                                case 'lt':
                                    whereClause[key] = { [Op.lt]: value[op] };
                                    break;
                                case 'ne': // Not Equal
                                    whereClause[key] = { [Op.ne]: value[op] };
                                    break;
                                case 'like': // Case-sensitive LIKE
                                    whereClause[key] = { [Op.like]: `%${value[op]}%` };
                                    break;
                                case 'iLike': // Case-insensitive LIKE (PostgreSQL specific, might not work on MySQL without specific setup)
                                    whereClause[key] = { [Op.iLike]: `%${value[op]}%` };
                                    break;
                                // Add more operators as needed (e.g., in, notIn, between)
                                default:
                                    // Fallback for direct equality or unrecognized operators
                                    whereClause[key] = value[op];
                            }
                        }
                    }
                } else {
                    // Direct equality for simple key-value pairs
                    whereClause[key] = value;
                }
            }
        }
        if (Object.keys(whereClause).length > 0) {
            this.options.where = whereClause;
        }
        return this;
    }

    sort() {
        if (this.queryString.sort) {
            const sortBy = this.queryString.sort.split(',').map(field => {
                if (field.startsWith('-')) {
                    return [field.substring(1), 'DESC'];
                }
                return [field, 'ASC'];
            });
            this.options.order = sortBy;
        } else {
            this.options.order = [['created_at', 'ASC']]; // Default sort by created_at ascending
        }
        return this;
    }

    limitFields() {
        if (this.queryString.fields) {
            const fields = this.queryString.fields.split(',');
            this.options.attributes = fields;
        } else {
            // Exclude common timestamps by default if no specific fields are requested
            this.options.attributes = { exclude: ['createdAt', 'updatedAt'] };
        }
        return this;
    }

    paginate() {
        const page = parseInt(this.queryString.page, 10) || 1;
        const limit = parseInt(this.queryString.limit, 10) || 100;
        const offset = (page - 1) * limit;
        this.options.offset = offset;
        this.options.limit = limit;
        return this;
    }

    // Method to get the final Sequelize options object
    getOptions() {
        return this.options;
    }
}

module.exports = APIFeatures;
