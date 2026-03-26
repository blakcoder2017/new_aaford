const Other_Participants = require('../models/OtherParticipants');
const catchAsync = require('../utils/catchAsync');
     // ADDED: For file system operations
const { Op } = require('sequelize');




const isValid = (val) => val && val.trim() !== '' && !['All', 'All Organizations', 'All Positions', 'All Genders'].includes(val);

exports.getFilteredOtherParticipants = catchAsync(async (req, res, next) => {
    const { searchTerm, community, page = 1, limit = 10, mode = 'paginated' } = req.query;

    let filters = {};
    const searchConditions = []

    if (isValid(community)) filters.community = community.trim();

    if (isValid(searchTerm)) {
       const keyword = `%${String(searchTerm).trim()}%`;
searchConditions.push(
  { name: { [Op.like]: keyword } },
  { organization: { [Op.like]: keyword } }
);
    }

      if (isValid(searchTerm)) {
            const keyword = `%${String(searchTerm).trim()}%`; // Ensure searchTerm is string
            searchConditions[Op.or] = [
                { name: { [Op.like]: keyword } },
                { organization: { [Op.like]: keyword } },
            ];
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


  const { count, rows } = await Other_Participants.findAndCountAll(options);
  //console.log(rows, count)

    res.status(200).json({
        status: 'success',
        results: rows.length,
        total: count,
        page: isNaN(parseInt(page)) ? 1 : parseInt(page),
        limit: isNaN(parseInt(limit)) ? 10 : parseInt(limit),
        totalPages: Math.ceil(count / (isNaN(parseInt(limit)) ? 10 : parseInt(limit))),
        totalParticipants: count,
        data: {
            participants: rows,
        }
    });
 
});
// Controller function to get all other participants with filters and search

