const sequelize = require('./config/connection');

// Script to delete all records from Community_Institutions table
const cleanupCommunityInstitutions = async () => {
    console.log('🚀 Starting Community_Institutions cleanup...');
    console.log('⚠️  This will delete ALL records from Community_Institutions table');
    
    // Start transaction
    const transaction = await sequelize.transaction();
    
    try {
        console.log('\n🔄 Starting cleanup process...');
        
        // Check if table exists
        const tableExists = await sequelize.query(
            `SELECT COUNT(*) as count FROM information_schema.tables 
             WHERE table_schema = DATABASE() AND table_name = 'Community_Institutions'`,
            { type: sequelize.QueryTypes.SELECT, transaction }
        );
        
        if (tableExists[0].count === 0) {
            console.log('❌ Table Community_Institutions does not exist');
            console.log('💡 Available tables with similar names:');
            
            // List tables that might be the one we're looking for
            const similarTables = await sequelize.query(
                `SELECT table_name FROM information_schema.tables 
                 WHERE table_schema = DATABASE() AND table_name LIKE '%community%' OR table_name LIKE '%institution%'`,
                { type: sequelize.QueryTypes.SELECT, transaction }
            );
            
            if (similarTables.length > 0) {
                similarTables.forEach(table => {
                    console.log(`  - ${table.table_name}`);
                });
            } else {
                console.log('  No similar tables found');
            }
            
            await transaction.rollback();
            return;
        }
        
        // Get record count before deletion
        const countResult = await sequelize.query(
            `SELECT COUNT(*) as count FROM \`Community_Institutions\``,
            { type: sequelize.QueryTypes.SELECT, transaction }
        );
        const recordCount = countResult[0].count;
        
        if (recordCount > 0) {
            // Delete all records from table
            await sequelize.query(`DELETE FROM \`Community_Institutions\``, { transaction });
            
            // Reset auto-increment counter
            await sequelize.query(`ALTER TABLE \`Community_Institutions\` AUTO_INCREMENT = 1`, { transaction });
            
            console.log(`✅ Community_Institutions: Deleted ${recordCount} records`);
            console.log('✅ Auto-increment counter reset');
        } else {
            console.log('ℹ️  Community_Institutions: No records to delete');
        }
        
        // Commit transaction
        await transaction.commit();
        
        console.log('\n🎉 Community_Institutions cleanup completed successfully!');
        console.log(`📊 Total records deleted: ${recordCount}`);
        
    } catch (error) {
        // Rollback transaction on error
        await transaction.rollback();
        console.error('❌ Community_Institutions cleanup failed:', error.message);
        throw error;
    }
};

// Run the cleanup if this script is executed directly
if (require.main === module) {
    cleanupCommunityInstitutions()
        .then(() => {
            console.log('\n✅ Cleanup script completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Cleanup script failed:', error.message);
            process.exit(1);
        });
}

module.exports = { cleanupCommunityInstitutions }; 