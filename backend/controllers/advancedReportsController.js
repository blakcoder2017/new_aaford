const { Op, Sequelize } = require('sequelize');
const sequelize = require('../config/connection');
const Beneficiary = require('../models/Beneficiary');
const Household = require('../models/Household');
const CommunityInstitution = require('../models/CommunityInstitution');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

/**
 * Get all members of a particular Community Institution
 */
exports.getCIMembers = catchAsync(async (req, res, next) => {
  const { ci_id } = req.params;
  const { page = 1, limit = 50, searchTerm = '' } = req.query;
  
  if (!ci_id) {
    return next(new AppError('CI ID is required', 400));
  }

  const offset = (page - 1) * limit;
  
  // Build where clause
  const whereClause = {
    ci_id: ci_id
  };

  // Add search functionality
  if (searchTerm) {
    whereClause[Op.or] = [
      { name: { [Op.like]: `%${searchTerm}%` } },
      { beneficiary_id: { [Op.like]: `%${searchTerm}%` } },
      { phone_number: { [Op.like]: `%${searchTerm}%` } }
    ];
  }

  try {
    const { count, rows: members } = await Beneficiary.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Household,
          attributes: ['household_id', 'Name_of_Household_head', 'vc'],
          required: false
        },
        {
          model: CommunityInstitution,
          attributes: ['ci_id', 'Name', 'Type_of_CI', 'Community'],
          required: false
        }
      ],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset: offset,
      distinct: true
    });

    // Get CI information
    const ciInfo = await CommunityInstitution.findByPk(ci_id);
    
    if (!ciInfo) {
      return next(new AppError('Community Institution not found', 404));
    }

    res.status(200).json({
      status: 'success',
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
      results: members.length,
      data: {
        ci_info: ciInfo,
        members: members,
        summary: {
          total_members: count,
          ci_name: ciInfo.Name,
          ci_type: ciInfo.Type_of_CI,
          location: ciInfo.Community
        }
      }
    });
  } catch (error) {
    console.error('Error fetching CI members:', error);
    return next(new AppError('Failed to fetch CI members', 500));
  }
});

/**
 * Get all members of a particular household
 */
exports.getHouseholdMembers = catchAsync(async (req, res, next) => {
  const { household_id } = req.params;
  const { page = 1, limit = 50, searchTerm = '' } = req.query;
  
  if (!household_id) {
    return next(new AppError('Household ID is required', 400));
  }

  const offset = (page - 1) * limit;
  
  // Build where clause
  const whereClause = {
    household_id: household_id
  };

  // Add search functionality
  if (searchTerm) {
    whereClause[Op.or] = [
      { name: { [Op.like]: `%${searchTerm}%` } },
      { beneficiary_id: { [Op.like]: `%${searchTerm}%` } },
      { phone_number: { [Op.like]: `%${searchTerm}%` } }
    ];
  }

  try {
    const { count, rows: members } = await Beneficiary.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Household,
          attributes: ['household_id', 'Name_of_Household_head', 'Sex', 'Household_size', 'vc'],
          required: false
        },
        {
          model: CommunityInstitution,
          attributes: ['ci_id', 'Name', 'Type_of_CI'],
          required: false
        }
      ],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset: offset,
      distinct: true
    });

    // Get household information
    const householdInfo = await Household.findByPk(household_id);
    
    if (!householdInfo) {
      return next(new AppError('Household not found', 404));
    }

    res.status(200).json({
      status: 'success',
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
      results: members.length,
      data: {
        household_info: householdInfo,
        members: members,
        summary: {
          total_members: count,
          household_head: householdInfo.Name_of_Household_head,
          household_size: householdInfo.Household_size,
          value_chain: householdInfo.vc
        }
      }
    });
  } catch (error) {
    console.error('Error fetching household members:', error);
    return next(new AppError('Failed to fetch household members', 500));
  }
});

/**
 * Get all members cultivating a particular value chain
 */
exports.getVCMembers = catchAsync(async (req, res, next) => {
  const { vc } = req.params;
  const { page = 1, limit = 50, searchTerm = '', source = 'both' } = req.query;
  
  if (!vc) {
    return next(new AppError('Value Chain is required', 400));
  }

  const offset = (page - 1) * limit;
  
  try {
    let members = [];
    let totalCount = 0;

    if (source === 'beneficiary' || source === 'both') {
      // Search in Beneficiary table (agric and nutrition fields)
      const beneficiaryWhere = {
        [Op.or]: [
          { agric: { [Op.like]: `%${vc}%` } },
          { nutrition: { [Op.like]: `%${vc}%` } }
        ]
      };

      if (searchTerm) {
        beneficiaryWhere[Op.and] = [
          beneficiaryWhere[Op.or],
          {
            [Op.or]: [
              { name: { [Op.like]: `%${searchTerm}%` } },
              { beneficiary_id: { [Op.like]: `%${searchTerm}%` } },
              { phone_number: { [Op.like]: `%${searchTerm}%` } }
            ]
          }
        ];
      }

      const beneficiaryResult = await Beneficiary.findAndCountAll({
        where: beneficiaryWhere,
        include: [
          {
            model: Household,
            attributes: ['household_id', 'Name_of_Household_head', 'vc'],
            required: false
          },
          {
            model: CommunityInstitution,
            attributes: ['ci_id', 'Name', 'Type_of_CI'],
            required: false
          }
        ],
        order: [['name', 'ASC']],
        limit: source === 'beneficiary' ? parseInt(limit) : undefined,
        offset: source === 'beneficiary' ? offset : undefined,
        distinct: true
      });

      members = beneficiaryResult.rows.map(member => ({
        ...member.toJSON(),
        source: 'beneficiary',
        vc_fields: {
          agric: member.agric,
          nutrition: member.nutrition
        }
      }));
      totalCount = beneficiaryResult.count;
    }

    if (source === 'household' || source === 'both') {
      // Search through households and get their members
      const householdWhere = {
        vc: { [Op.like]: `%${vc}%` }
      };

      const households = await Household.findAll({
        where: householdWhere,
        attributes: ['household_id']
      });

      const householdIds = households.map(h => h.household_id);

      if (householdIds.length > 0) {
        const householdMemberWhere = {
          household_id: { [Op.in]: householdIds }
        };

        if (searchTerm) {
          householdMemberWhere[Op.and] = [
            householdMemberWhere,
            {
              [Op.or]: [
                { name: { [Op.like]: `%${searchTerm}%` } },
                { beneficiary_id: { [Op.like]: `%${searchTerm}%` } },
                { phone_number: { [Op.like]: `%${searchTerm}%` } }
              ]
            }
          ];
        }

        const householdMemberResult = await Beneficiary.findAndCountAll({
          where: householdMemberWhere,
          include: [
            {
              model: Household,
              attributes: ['household_id', 'Name_of_Household_head', 'vc'],
              required: false
            },
            {
              model: CommunityInstitution,
              attributes: ['ci_id', 'Name', 'Type_of_CI'],
              required: false
            }
          ],
          order: [['name', 'ASC']],
          limit: source === 'household' ? parseInt(limit) : undefined,
          offset: source === 'household' ? offset : undefined,
          distinct: true
        });

        if (source === 'household') {
          members = householdMemberResult.rows.map(member => ({
            ...member.toJSON(),
            source: 'household',
            vc_fields: {
              household_vc: member.Household?.vc
            }
          }));
          totalCount = householdMemberResult.count;
        } else if (source === 'both') {
          // Merge and deduplicate results
          const householdMembers = householdMemberResult.rows.map(member => ({
            ...member.toJSON(),
            source: 'household',
            vc_fields: {
              household_vc: member.Household?.vc
            }
          }));
          
          // Combine and remove duplicates based on beneficiary_id
          const allMembers = [...members, ...householdMembers];
          const uniqueMembers = allMembers.filter((member, index, self) => 
            index === self.findIndex(m => m.beneficiary_id === member.beneficiary_id)
          );
          
          members = uniqueMembers.slice(offset, offset + parseInt(limit));
          totalCount = uniqueMembers.length;
        }
      }
    }

    res.status(200).json({
      status: 'success',
      total: totalCount,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(totalCount / limit),
      results: members.length,
      data: {
        value_chain: vc,
        source: source,
        members: members,
        summary: {
          total_members: totalCount,
          value_chain: vc,
          search_source: source
        }
      }
    });
  } catch (error) {
    console.error('Error fetching VC members:', error);
    return next(new AppError('Failed to fetch value chain members', 500));
  }
});

/**
 * Get beneficiaries statistics by geographic location
 */
exports.getBeneficiariesStats = catchAsync(async (req, res, next) => {
  const { groupBy = 'region', filters = {} } = req.query;
  
  const validGroupBy = ['region', 'district', 'community'];
  if (!validGroupBy.includes(groupBy.toLowerCase())) {
    return next(new AppError('Invalid groupBy parameter. Use: region, district, or community', 400));
  }

  try {
    // Build base where clause from filters
    const whereClause = {};
    
    if (filters.region && filters.region !== 'all') {
      whereClause.Region = filters.region;
    }
    if (filters.district && filters.district !== 'all') {
      whereClause.District = filters.district;
    }
    if (filters.community && filters.community !== 'all') {
      whereClause.community = filters.community;
    }
    if (filters.sex && filters.sex !== 'all') {
      whereClause.sex = filters.sex;
    }

    // Determine grouping column
    const groupColumn = groupBy.toLowerCase() === 'region' ? 'Region' : 
                       groupBy.toLowerCase() === 'district' ? 'District' : 'community';

    // Get statistics
    const stats = await Beneficiary.findAll({
      attributes: [
        [Sequelize.col(groupColumn), 'location'],
        [Sequelize.fn('COUNT', Sequelize.col('beneficiary_id')), 'total_beneficiaries'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN sex = "Male" THEN 1 END')), 'male_count'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN sex = "Female" THEN 1 END')), 'female_count'],
        [Sequelize.fn('AVG', Sequelize.cast(Sequelize.col('Age'), 'DECIMAL')), 'avg_age'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN agric IS NOT NULL AND agric != "" THEN 1 END')), 'agric_participants'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN nutrition IS NOT NULL AND nutrition != "" THEN 1 END')), 'nutrition_participants']
      ],
      where: whereClause,
      group: [groupColumn],
      order: [[Sequelize.fn('COUNT', Sequelize.col('beneficiary_id')), 'DESC']],
      raw: true
    });

    // Get total statistics
    const totalStats = await Beneficiary.findOne({
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('beneficiary_id')), 'total_beneficiaries'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN sex = "Male" THEN 1 END')), 'total_male'],
        [Sequelize.fn('COUNT', Sequelize.literal('CASE WHEN sex = "Female" THEN 1 END')), 'total_female'],
        [Sequelize.fn('AVG', Sequelize.cast(Sequelize.col('Age'), 'DECIMAL')), 'overall_avg_age']
      ],
      where: whereClause,
      raw: true
    });

    res.status(200).json({
      status: 'success',
      groupBy: groupBy,
      filters: filters,
      data: {
        statistics: stats,
        summary: {
          total_locations: stats.length,
          total_beneficiaries: parseInt(totalStats.total_beneficiaries) || 0,
          total_male: parseInt(totalStats.total_male) || 0,
          total_female: parseInt(totalStats.total_female) || 0,
          overall_avg_age: parseFloat(totalStats.overall_avg_age) || 0,
          grouping_level: groupBy
        }
      }
    });
  } catch (error) {
    console.error('Error fetching beneficiaries statistics:', error);
    return next(new AppError('Failed to fetch beneficiaries statistics', 500));
  }
});

/**
 * Get available options for filters (CIs, Households, VCs)
 */
exports.getFilterOptions = catchAsync(async (req, res, next) => {
  try {
    // Get all CIs
    const cis = await CommunityInstitution.findAll({
      attributes: ['ci_id', 'Name', 'Type_of_CI', 'Community', 'Region', 'District'],
      order: [['Name', 'ASC']]
    });

    // Get all households (sample for performance)
    const households = await Household.findAll({
      attributes: ['household_id', 'Name_of_Household_head', 'vc'],
      order: [['Name_of_Household_head', 'ASC']],
      limit: 500 // Limit for performance
    });

    // Get unique value chains from both sources
    const beneficiaryVCs = await Beneficiary.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('agric')), 'vc']
      ],
      where: {
        agric: { [Op.ne]: null, [Op.ne]: '' }
      },
      raw: true
    });

    const beneficiaryNutritionVCs = await Beneficiary.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('nutrition')), 'vc']
      ],
      where: {
        nutrition: { [Op.ne]: null, [Op.ne]: '' }
      },
      raw: true
    });

    const householdVCs = await Household.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('vc')), 'vc']
      ],
      where: {
        vc: { [Op.ne]: null, [Op.ne]: '' }
      },
      raw: true
    });

    // Combine and deduplicate VCs
    const allVCs = [
      ...beneficiaryVCs.map(v => v.vc),
      ...beneficiaryNutritionVCs.map(v => v.vc),
      ...householdVCs.map(v => v.vc)
    ].filter(vc => vc && vc.trim() !== '');
    
    const uniqueVCs = [...new Set(allVCs)].sort();

    // Get geographic options
    const regions = await Beneficiary.findAll({
      attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('Region')), 'region']],
      raw: true
    });

    const districts = await Beneficiary.findAll({
      attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('District')), 'district']],
      raw: true
    });

    const communities = await Beneficiary.findAll({
      attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('community')), 'community']],
      raw: true
    });

    res.status(200).json({
      status: 'success',
      data: {
        community_institutions: cis,
        households: households,
        value_chains: uniqueVCs,
        geographic_options: {
          regions: regions.map(r => r.region).filter(r => r).sort(),
          districts: districts.map(d => d.district).filter(d => d).sort(),
          communities: communities.map(c => c.community).filter(c => c).sort()
        }
      }
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    return next(new AppError('Failed to fetch filter options', 500));
  }
}); 

/**
 * Generate comprehensive CI reports with comparison capabilities
 */
exports.generateCIReport = catchAsync(async (req, res, next) => {
  const { 
    ciIds = [], 
    comparisonMode = false, 
    groupBy = 'region',
    filters = {},
    includeMembers = false,
    includeStatistics = true 
  } = req.body;

  try {
    let queryOptions = {
      include: []
    };

    // Add member information if requested
    if (includeMembers) {
      queryOptions.include.push({
        model: Beneficiary,
        as: 'Members',
        attributes: ['beneficiary_id', 'name', 'sex', 'Age', 'Region', 'District', 'Community'],
        required: false
      });
    }

    // Build where clause for CI filtering
    const whereClause = {};
    if (ciIds.length > 0) {
      whereClause.ci_id = { [Op.in]: ciIds };
    }

    // Apply additional filters
    if (filters.region) whereClause.Region = filters.region;
    if (filters.district) whereClause.District = filters.district;
    if (filters.community) whereClause.Community = filters.community;
    if (filters.type) whereClause.Type_of_CI = filters.type;

    queryOptions.where = whereClause;

    // Fetch CIs with their basic information
    const cis = await CommunityInstitution.findAll(queryOptions);

    if (cis.length === 0) {
      return res.status(404).json({
        status: 'fail',
        message: 'No Community Institutions found matching the criteria'
      });
    }

    // Prepare response data
    const reportData = {
      summary: {
        total_cis: cis.length,
        total_members: 0,
        average_members_per_ci: 0,
        regions_covered: new Set(),
        districts_covered: new Set(),
        ci_types: new Set()
      },
      cis: [],
      statistics: {},
      comparison: null
    };

    // Process each CI and gather statistics
    for (const ci of cis) {
      const ciData = {
        ci_id: ci.ci_id,
        name: ci.Name,
        type: ci.Type_of_CI,
        region: ci.Region,
        district: ci.District,
        community: ci.Community,
        operational_area: ci.Operational_area,
        main_language: ci.Main_language,
        member_count: 0,
        male_count: 0,
        female_count: 0,
        average_age: 0,
        age_distribution: {},
        program_participation: {
          agric_only: 0,
          nutrition_only: 0,
          both_programs: 0,
          neither_program: 0
        }
      };

      // Get member statistics for this CI
      const members = await Beneficiary.findAll({
        where: { ci_id: ci.ci_id },
        attributes: [
          'beneficiary_id', 'name', 'sex', 'Age', 'Region', 'District', 'Community',
          'agric', 'nutrition'
        ]
      });

      ciData.member_count = members.length;
      ciData.male_count = members.filter(m => m.sex === 'Male').length;
      ciData.female_count = members.filter(m => m.sex === 'Female').length;

      // Calculate age statistics
      const ages = members.map(m => m.Age).filter(age => age && !isNaN(age));
      if (ages.length > 0) {
        ciData.average_age = Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length);
        
        // Age distribution
        ages.forEach(age => {
          const ageGroup = age <= 17 ? 'Under 18' : 
                          age <= 25 ? '18-25' : 
                          age <= 35 ? '26-35' : 
                          age <= 50 ? '36-50' : '51+';
          ciData.age_distribution[ageGroup] = (ciData.age_distribution[ageGroup] || 0) + 1;
        });
      }

      // Program participation analysis
      members.forEach(member => {
        const hasAgric = member.agric === 'yes';
        const hasNutrition = member.nutrition === 'yes';
        
        if (hasAgric && hasNutrition) {
          ciData.program_participation.both_programs++;
        } else if (hasAgric && !hasNutrition) {
          ciData.program_participation.agric_only++;
        } else if (!hasAgric && hasNutrition) {
          ciData.program_participation.nutrition_only++;
        } else {
          ciData.program_participation.neither_program++;
        }
      });

      // Update summary statistics
      reportData.summary.total_members += ciData.member_count;
      reportData.summary.regions_covered.add(ci.Region);
      reportData.summary.districts_covered.add(ci.District);
      reportData.summary.ci_types.add(ci.Type_of_CI);

      reportData.cis.push(ciData);
    }

    // Calculate summary averages
    reportData.summary.average_members_per_ci = Math.round(reportData.summary.total_members / reportData.summary.total_cis);
    reportData.summary.regions_covered = Array.from(reportData.summary.regions_covered);
    reportData.summary.districts_covered = Array.from(reportData.summary.districts_covered);
    reportData.summary.ci_types = Array.from(reportData.summary.ci_types);

    // Generate comparison data if requested
    if (comparisonMode && cis.length > 1) {
      reportData.comparison = {
        member_count_comparison: reportData.cis.map(ci => ({
          name: ci.name,
          member_count: ci.member_count
        })),
        gender_distribution: reportData.cis.map(ci => ({
          name: ci.name,
          male_percentage: ci.member_count > 0 ? Math.round((ci.male_count / ci.member_count) * 100) : 0,
          female_percentage: ci.member_count > 0 ? Math.round((ci.female_count / ci.member_count) * 100) : 0
        })),
        program_participation_comparison: reportData.cis.map(ci => ({
          name: ci.name,
          both_programs_percentage: ci.member_count > 0 ? Math.round((ci.program_participation.both_programs / ci.member_count) * 100) : 0,
          agric_only_percentage: ci.member_count > 0 ? Math.round((ci.program_participation.agric_only / ci.member_count) * 100) : 0,
          nutrition_only_percentage: ci.member_count > 0 ? Math.round((ci.program_participation.nutrition_only / ci.member_count) * 100) : 0
        }))
      };
    }

    // Generate additional statistics if requested
    if (includeStatistics) {
      reportData.statistics = {
        top_performing_cis: reportData.cis
          .sort((a, b) => b.member_count - a.member_count)
          .slice(0, 5)
          .map(ci => ({ name: ci.name, member_count: ci.member_count })),
        gender_balance: {
          total_male: reportData.cis.reduce((sum, ci) => sum + ci.male_count, 0),
          total_female: reportData.cis.reduce((sum, ci) => sum + ci.female_count, 0),
          overall_male_percentage: reportData.summary.total_members > 0 ? 
            Math.round((reportData.cis.reduce((sum, ci) => sum + ci.male_count, 0) / reportData.summary.total_members) * 100) : 0
        },
        program_effectiveness: {
          total_both_programs: reportData.cis.reduce((sum, ci) => sum + ci.program_participation.both_programs, 0),
          total_agric_only: reportData.cis.reduce((sum, ci) => sum + ci.program_participation.agric_only, 0),
          total_nutrition_only: reportData.cis.reduce((sum, ci) => sum + ci.program_participation.nutrition_only, 0),
          total_neither_program: reportData.cis.reduce((sum, ci) => sum + ci.program_participation.neither_program, 0)
        }
      };
    }

    res.status(200).json({
      status: 'success',
      results: cis.length,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating CI report:', error);
    return next(new AppError('Failed to generate CI report', 500));
  }
}); 