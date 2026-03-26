
// const Location = require('../models/Locations');
// const catchAsync = require('../utils/catchAsync');
// const { Op } = require('sequelize'); // Destructure Op from sequelize
// const sequelize = require('../config/connection'); // Assuming this exports the sequelize instance

// exports.getAllLocations = catchAsync(async (req, res, next) => {
//     const data = await Location.findAll();
//     res.status(200).json({
//         status: 'success',
//         results: data.length,
//         data:{
//             location: data,
//         },
//     });
// });

// exports.getRegions = catchAsync(async (req, res, next) => {
//     const regions = await Location.findAll({
//         attributes: [[sequelize.fn('DISTINCT', sequelize.col('region')), 'region']],
//     });



//     const regionNames = regions.map(item => item.get('region'));
//     res.status(200).json({
//         status: 'success',
//         results: regionNames.length, // Corrected to use regionNames.length
//         data: {
//             regions: regionNames, // Return the mapped array
//         },
//     });
// });

// exports.getDistricts = catchAsync(async (req, res, next) => {
//     const districts = await Location.findAll({
//         attributes: [[sequelize.fn('DISTINCT', sequelize.col('district')), 'district']],
//     });

//     const districtNames = districts.map(item => item.get('district'));

//     res.status(200).json({
//         status: 'success',
//         results: districtNames.length,
//         data: {
//             districts: districtNames,
//         },
//     });
// });

// exports.getOperationalAreas = catchAsync(async (req, res, next) => {
//     const areas = await Location.findAll({
//         // Fix: Use Op.fn and sequelize.col, not Sequelize.fn
//         attributes: [[sequelize.fn('DISTINCT', sequelize.col('operational_area')), 'operational_area']],
//     });

//     const areaNames = areas.map(item => item.get('operational_area'));

//     res.status(200).json({
//         status: 'success',
//         results: areaNames.length,
//         data: {
//             operationalAreas: areaNames,
//         },
//     });
// });

// exports.getCommunities = catchAsync(async (req, res, next) => {
//     const communities = await Location.findAll({
//         attributes: [[sequelize.fn('DISTINCT', sequelize.col('community')), 'community']],
//     });

//     const communityNames = communities.map(item => item.get('community'));

//     res.status(200).json({
//         status: 'success',
//         results: communityNames.length,
//         data: {
//             communities: communityNames,
//         },
//     });
// });

const { Op, fn, col } = require('sequelize');
const sequelize = require('../config/connection');
const Location = require('../models/Locations');
const catchAsync = require('../utils/catchAsync');

// Get all locations
exports.getAllLocations = catchAsync(async (req, res, next) => {
  const locations = await Location.findAll();

  res.status(200).json({
    status: 'success',
    results: locations.length,
    data: {
      locations,
    },
  });
});

// Get unique regions
exports.getRegions = catchAsync(async (req, res, next) => {
  const regions = await Location.findAll({
    attributes: [[fn('DISTINCT', col('region')), 'region']],
  });

  const regionList = regions.map(r => r.get('region'));
  res.status(200).json({
    status: 'success',
    results: regionList.length,
    data: {
      regions: regionList,
    },
  });
});

// Get unique districts
exports.getDistricts = catchAsync(async (req, res, next) => {
  const districts = await Location.findAll({
    attributes: [[fn('DISTINCT', col('district')), 'district']],
  });

  const districtList = districts.map(d => d.get('district'));
  res.status(200).json({
    status: 'success',
    results: districtList.length,
    data: {
      districts: districtList,
    },
  });
});

// Get unique operational areas
exports.getOperationalAreas = catchAsync(async (req, res, next) => {
  const areas = await Location.findAll({
    attributes: [[fn('DISTINCT', col('operational_area')), 'operational_area']],
  });

  const areaList = areas.map(a => a.get('operational_area'));
  res.status(200).json({
    status: 'success',
    results: areaList.length,
    data: {
      operational_areas: areaList,
    },
  });
});

// Get unique communities
exports.getCommunities = catchAsync(async (req, res, next) => {
  const communities = await Location.findAll({
    attributes: [[fn('DISTINCT', col('community')), 'community']],
  });

  const communityList = communities.map(c => c.get('community'));
  res.status(200).json({
    status: 'success',
    results: communityList.length,
    data: {
      communities: communityList,
    },
  });
});
