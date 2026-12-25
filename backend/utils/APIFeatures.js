const searchRegex = require('./searchRegex');

class APIFeatures {
  constructor(query, queryString, config = {}) {
    this.query = query;
    this.queryString = queryString;
    this.config = config;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields'];
    excludedFields.forEach((el) => delete queryObj[el]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = JSON.parse(
      queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`),
    );

    if (this.queryString.search) {
      this.search(queryStr);
    } else {
      this.query.find(queryStr);
    }
    return this;
  }

  search(queryStr) {
    const regex = searchRegex(this.queryString.search);
    const isNumeric = !isNaN(this.queryString.search);

    // optional: the user-linked fields, and the users matching the search
    const { userFields = [], userIds = [] } = this.config;

    // Build search conditions
    const searchConditions = [
      { name: regex },
      { email: regex },
      { equipmentName: regex },
      { serialNumber: regex },
      { brandName: regex },
      { model: regex },
    ];

    userFields.forEach((field) => {
      searchConditions.push({ [field]: { $in: userIds } });
    });

    if (isNumeric) {
      searchConditions.push({ phoneNumber: Number(this.queryString.search) });
    }

    const searchQuery = { ...queryStr, $or: searchConditions };

    delete searchQuery['search'];
    this.query.find(searchQuery);
  }

  sort(timeStr) {
    this.query = this.query.sort(timeStr || '-createdAt');
    return this;
  }

  paginate() {
    const page = Math.max(1, parseInt(this.queryString.page, 10) || 1);
    const limit = 10;
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}

module.exports = APIFeatures;
