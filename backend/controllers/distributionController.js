const catchAsync = require('../utils/catchAsync');
const { Op } = require('sequelize');
const Distribution = require('../models/Distribution');

const isValidParam = (value) =>
  value && value.trim() !== '' && !['All', 'All Regions', 'All Districts', 'All Communities', 'All Genders'].includes(value.trim());




const isValid = (val) => val && val.trim() !== '' && !['All', 'All Regions', 'All Districts', 'All Communities', 'All Genders'].includes(val);



exports.getFilteredDistribution = catchAsync(async (req, res, next) => {
  const {
    region,
    district,
    community,
    sex,
    searchTerm,
    category,
    page = 1,
    limit = 10,
    mode = 'paginated',
  } = req.query;

  const filters = {};
  const searchConditions = [];

  // Apply filter fields
  if (isValid(region)) filters.Region = region.trim();
  if (isValid(district)) filters.District = district.trim();
  if (isValid(community)) filters.Community = community.trim();
  if (isValid(sex)) filters.sex = sex.trim();
  if (isValid(category)) filters.agric = category.trim();

  // Apply search term with OR logic
  if (isValid(searchTerm)) {
    const keyword = `%${searchTerm.trim()}%`;
    searchConditions.push(
      { ben_id: { [Op.like]: keyword } },
      { name: { [Op.like]: keyword } },
      { phone_number: { [Op.like]: keyword } }
    );
  }

  const where = {
    ...filters,
    ...(searchConditions.length > 0 ? { [Op.or]: searchConditions } : {})
  };

  const options = { where };

  if (mode === 'paginated') {
    const offset = (parseInt(page) - 1) * parseInt(limit);
    options.offset = offset;
    options.limit = parseInt(limit);
  }

  const { count, rows } = await Distribution.findAndCountAll(options);

  res.status(200).json({
    status: 'success',
    results: rows.length,
    total: count,
    page: mode === 'paginated' ? parseInt(page) : 1,
    limit: mode === 'paginated' ? parseInt(limit) : count,
    totalPages: mode === 'paginated' ? Math.ceil(count / limit) : 1,
    totalDistributionInFilteredSet: count,
    data: {
      distribution: rows,
    },
  });
});


// exports.getBeneficiary = catchAsync(async (req, res, next) => {
//     const beneficiary = await Beneficiary.findByPk(req.params.id);

//     if (!beneficiary) {
//         //return next(new AppError('No beneficiary found with that ID', 404));
//         res.status(404).json({
//             status: 'fail',
//             message: 'No beneficiary found with that ID',
//         });
//     }

//     res.status(200).json({
//         status: 'success',
//         data: {
//             beneficiary,
//         },
//     });
// });