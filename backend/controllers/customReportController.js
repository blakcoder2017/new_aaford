const { Sequelize, QueryTypes } = require('sequelize');
const sequelize = require('../config/connection');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// Whitelist of allowed SQL keywords and operations for security
const ALLOWED_SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT',
  'JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'UNION', 'UNION ALL',
  'AS', 'AND', 'OR', 'NOT', 'IN', 'EXISTS', 'BETWEEN', 'LIKE', 'ILIKE',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END'
];

// Blacklisted keywords that should never be allowed
const BLACKLISTED_KEYWORDS = [
  'DROP', 'DELETE', 'INSERT', 'UPDATE', 'ALTER', 'CREATE', 'TRUNCATE',
  'GRANT', 'REVOKE', 'EXEC', 'EXECUTE', 'CALL', 'PROCEDURE', 'FUNCTION',
  'TRIGGER', 'INDEX', 'VIEW', 'SCHEMA', 'DATABASE', 'USER', 'ROLE'
];

// Available tables with their display names
const AVAILABLE_TABLES = {
  'Beneficiaries': 'Beneficiaries',
  'Households': 'Households', 
  'Training_Sessions': 'Training Sessions',
  'Attendance': 'Attendance Records',
  'Community_Institutions': 'Community Institutions',
  'Distribution': 'Distribution Records',
  'Other_Participants': 'Other Participants',
  'Location': 'Locations',
  'Users': 'System Users',
  'System_Settings': 'System Settings'
};

/**
 * Validate SQL query for security
 */
const validateSQLQuery = (sqlQuery) => {
  const upperQuery = sqlQuery.toUpperCase().trim();
  
  // Check if query starts with SELECT
  if (!upperQuery.startsWith('SELECT')) {
    throw new AppError('Only SELECT queries are allowed', 400);
  }
  
  // Check for blacklisted keywords
  for (const keyword of BLACKLISTED_KEYWORDS) {
    if (upperQuery.includes(keyword)) {
      throw new AppError(`Keyword '${keyword}' is not allowed for security reasons`, 400);
    }
  }
  
  // Basic SQL injection checks
  const dangerousPatterns = [
    /;\s*(DROP|DELETE|INSERT|UPDATE|ALTER|CREATE)/i,
    /--/,
    /\/\*/,
    /\*\//,
    /xp_/i,
    /sp_/i
  ];
  
  for (const pattern of dangerousPatterns) {
    if (pattern.test(sqlQuery)) {
      throw new AppError('Query contains potentially dangerous patterns', 400);
    }
  }
  
  return true;
};

/**
 * Get database schema information
 */
exports.getDatabaseSchema = catchAsync(async (req, res, next) => {
  try {
    const schema = {};
    
    // Get table information for each allowed table
    for (const [tableName, displayName] of Object.entries(AVAILABLE_TABLES)) {
      try {
        const columns = await sequelize.query(
          `DESCRIBE \`${tableName}\``,
          { type: QueryTypes.SELECT }
        );
        
        schema[tableName] = {
          displayName,
          columns: columns.map(col => ({
            name: col.Field,
            type: col.Type,
            nullable: col.Null === 'YES',
            key: col.Key,
            default: col.Default,
            extra: col.Extra
          }))
        };
      } catch (error) {
        console.warn(`Could not get schema for table ${tableName}:`, error.message);
      }
    }
    
    res.status(200).json({
      status: 'success',
      data: {
        schema,
        allowedTables: Object.keys(AVAILABLE_TABLES),
        sampleQueries: [
          'SELECT COUNT(*) as total_beneficiaries FROM Beneficiaries;',
          'SELECT Region, COUNT(*) as count FROM Beneficiaries GROUP BY Region ORDER BY count DESC;',
          'SELECT ts.module_name, COUNT(DISTINCT a.beneficiary_id) as participants FROM Training_Sessions ts LEFT JOIN Attendance a ON ts.training_session_id = a.training_session_id GROUP BY ts.module_name;',
          'SELECT b.sex, AVG(CAST(b.Age as UNSIGNED)) as avg_age FROM Beneficiaries b GROUP BY b.sex;'
        ]
      }
    });
  } catch (error) {
    return next(new AppError('Failed to retrieve database schema', 500));
  }
});

/**
 * Execute SQL query with validation and security checks
 */
exports.executeSQLQuery = catchAsync(async (req, res, next) => {
  const { query, limit = 1000 } = req.body;
  
  if (!query || typeof query !== 'string') {
    return next(new AppError('SQL query is required', 400));
  }
  
  // Validate the query
  try {
    validateSQLQuery(query);
  } catch (error) {
    return next(error);
  }
  
  // Apply limit if not specified in query
  let finalQuery = query.trim();
  if (!finalQuery.toUpperCase().includes('LIMIT')) {
    // Remove trailing semicolon if present before adding LIMIT
    finalQuery = finalQuery.replace(/;$/, '');
    finalQuery += ` LIMIT ${Math.min(limit, 5000)}`;
  }
  
  try {
    const startTime = Date.now();
    const results = await sequelize.query(finalQuery, { 
      type: QueryTypes.SELECT,
      timeout: 30000 // 30 second timeout
    });
    const executionTime = Date.now() - startTime;
    
    // Get column information from the first row
    const columns = results.length > 0 ? Object.keys(results[0]) : [];
    
    // Generate summary statistics
    const summary = {
      rowCount: results.length,
      columnCount: columns.length,
      executionTime: `${executionTime}ms`
    };
    
    res.status(200).json({
      status: 'success',
      data: {
        results,
        columns,
        summary,
        query: finalQuery
      }
    });
    
  } catch (error) {
    console.error('SQL Execution Error:', error);
    
    // Enhanced error handling with more specific error types
    let errorMessage = 'Failed to execute SQL query';
    let errorType = 'GENERAL_ERROR';
    let suggestions = [];
    
    // Database connection errors
    if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
      errorMessage = 'Database connection failed';
      errorType = 'CONNECTION_ERROR';
      suggestions = ['Check database connection', 'Contact system administrator'];
    }
    // Table/Schema errors
    else if (error.message.includes('ER_NO_SUCH_TABLE') || error.message.includes("doesn't exist")) {
      errorMessage = 'Table does not exist';
      errorType = 'TABLE_ERROR';
      suggestions = [
        'Check available tables in the schema panel',
        'Verify table name spelling',
        `Available tables: ${Object.keys(AVAILABLE_TABLES).join(', ')}`
      ];
    }
    // Column errors
    else if (error.message.includes('ER_BAD_FIELD_ERROR') || error.message.includes('Unknown column')) {
      errorMessage = 'Column does not exist';
      errorType = 'COLUMN_ERROR';
      suggestions = [
        'Check column names in the schema panel',
        'Verify column spelling and case sensitivity',
        'Use table.column_name format for ambiguous columns'
      ];
    }
    // Syntax errors
    else if (error.message.includes('ER_PARSE_ERROR') || error.message.includes('syntax error') || error.message.includes('You have an error in your SQL syntax')) {
      errorMessage = 'SQL syntax error';
      errorType = 'SYNTAX_ERROR';
      suggestions = [
        'Check SQL syntax and keywords',
        'Ensure proper comma placement',
        'Verify parentheses are balanced',
        'Use single quotes for string values'
      ];
    }
    // Permission/Security errors
    else if (error.message.includes('ER_TABLEACCESS_DENIED_ERROR') || error.message.includes('Access denied')) {
      errorMessage = 'Access denied to table or operation';
      errorType = 'PERMISSION_ERROR';
      suggestions = [
        'Only SELECT queries are allowed',
        'Contact administrator for additional permissions'
      ];
    }
    // Timeout errors
    else if (error.message.includes('timeout') || error.message.includes('Query execution was interrupted')) {
      errorMessage = 'Query timeout - execution took too long';
      errorType = 'TIMEOUT_ERROR';
      suggestions = [
        'Add LIMIT clause to reduce result size',
        'Optimize your query with proper WHERE conditions',
        'Consider using indexes on filtered columns',
        'Break complex queries into smaller parts'
      ];
    }
    // Data type errors
    else if (error.message.includes('ER_TRUNCATED_WRONG_VALUE') || error.message.includes('Incorrect') || error.message.includes('Invalid')) {
      errorMessage = 'Data type or value error';
      errorType = 'DATA_ERROR';
      suggestions = [
        'Check data types in WHERE conditions',
        'Use proper date format: YYYY-MM-DD',
        'Quote string values properly',
        'Verify numeric values are not quoted'
      ];
    }
    // Aggregation errors
    else if (error.message.includes('ER_MIX_OF_GROUP_FUNC_AND_FIELDS')) {
      errorMessage = 'Invalid use of GROUP BY with aggregate functions';
      errorType = 'GROUP_BY_ERROR';
      suggestions = [
        'Include non-aggregate columns in GROUP BY clause',
        'Use aggregate functions (COUNT, SUM, AVG) properly',
        'Example: SELECT region, COUNT(*) FROM table GROUP BY region'
      ];
    }
    // Memory/Resource errors
    else if (error.message.includes('ER_OUTOFMEMORY') || error.message.includes('out of memory')) {
      errorMessage = 'Query requires too much memory';
      errorType = 'MEMORY_ERROR';
      suggestions = [
        'Add LIMIT clause to reduce result size',
        'Use more specific WHERE conditions',
        'Avoid large JOIN operations without proper filtering'
      ];
    }
    
    // Create comprehensive error response
    const errorResponse = {
      message: errorMessage,
      type: errorType,
      originalError: error.message,
      suggestions: suggestions,
      timestamp: new Date().toISOString(),
      query: finalQuery
    };
    
    return next(new AppError(JSON.stringify(errorResponse), 400));
  }
});

/**
 * Export query results to CSV format
 */
exports.exportQueryResults = catchAsync(async (req, res, next) => {
  const { query, format = 'csv' } = req.body;
  
  if (!query || typeof query !== 'string') {
    return next(new AppError('SQL query is required', 400));
  }
  
  // Validate the query
  try {
    validateSQLQuery(query);
  } catch (error) {
    return next(error);
  }
  
  try {
    const results = await sequelize.query(query, { 
      type: QueryTypes.SELECT,
      timeout: 60000 // 60 second timeout for exports
    });
    
    if (format === 'csv') {
      if (results.length === 0) {
        return res.status(200).send('No data found');
      }
      
      const columns = Object.keys(results[0]);
      const csvHeader = columns.join(',');
      const csvRows = results.map(row => 
        columns.map(col => {
          const value = row[col];
          // Escape commas and quotes in CSV
          if (value === null || value === undefined) return '';
          const stringValue = String(value);
          return stringValue.includes(',') || stringValue.includes('"') 
            ? `"${stringValue.replace(/"/g, '""')}"` 
            : stringValue;
        }).join(',')
      );
      
      const csvContent = [csvHeader, ...csvRows].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=query_results.csv');
      res.send(csvContent);
    } else {
      return next(new AppError('Unsupported export format', 400));
    }
    
  } catch (error) {
    console.error('Export Error:', error);
    return next(new AppError('Failed to export query results', 500));
  }
});

/**
 * Get query execution plan (for optimization insights)
 */
exports.getQueryPlan = catchAsync(async (req, res, next) => {
  const { query } = req.body;
  
  if (!query || typeof query !== 'string') {
    return next(new AppError('SQL query is required', 400));
  }
  
  // Validate the query
  try {
    validateSQLQuery(query);
  } catch (error) {
    return next(error);
  }
  
  try {
    const explainQuery = `EXPLAIN ${query}`;
    const plan = await sequelize.query(explainQuery, { 
      type: QueryTypes.SELECT 
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        executionPlan: plan,
        query
      }
    });
    
  } catch (error) {
    console.error('Query Plan Error:', error);
    return next(new AppError('Failed to get query execution plan', 400));
  }
});
