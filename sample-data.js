// Sample vessel cargo data for demonstration
// Run this script to populate the database with sample data
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Sample data from your vessel cargo system
const vesselCargoData = [
    // Vessel 1: M.V. FULVIA V.SN2501 - ETA: 16.09.2025, AGENT: ELITE
    {
        vesselName: 'M.V. FULVIA V.SN2501',
        eta: '2025-09-16',
        doc: '', 
        agent: 'ELITE',
        importerName: 'Hyundai Steel',
        blNo: 'SNSTKWCN25083003',
        blDate: '2025-08-31',
        pol: 'Kwangyang',
        noPkgs: 15,
        grossWeight: 127.724,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. FULVIA V.SN2501',
        eta: '2025-09-16',
        doc: '',
        agent: 'ELITE',
        importerName: 'Hyundai Steel',
        blNo: 'SNSTKWCN25083006',
        blDate: '2025-08-31',
        pol: 'Kwangyang',
        noPkgs: 248,
        grossWeight: 2919.259,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. FULVIA V.SN2501',
        eta: '2025-09-16',
        doc: '',
        agent: 'ELITE',
        importerName: 'Hyundai Steel',
        blNo: 'SNSTKWCN25083007',
        blDate: '2025-08-31',
        pol: 'Kwangyang',
        noPkgs: 16,
        grossWeight: 165.589,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. FULVIA V.SN2501',
        eta: '2025-09-16',
        doc: '',
        agent: 'ELITE',
        importerName: 'Hyundai Steel',
        blNo: 'SNSTDJCN25082705',
        blDate: '2025-08-28',
        pol: 'Dangjin',
        noPkgs: 34,
        grossWeight: 353.526,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. FULVIA V.SN2501',
        eta: '2025-09-16',
        doc: '',
        agent: 'ELITE',
        importerName: 'Hyundai Steel',
        blNo: 'SNSTDJCN25082706',
        blDate: '2025-08-28',
        pol: 'Dangjin',
        noPkgs: 16,
        grossWeight: 160.576,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. WOOHYUN GREEN V.2508',
        eta: '2025-09-20',
        doc: '',
        agent: 'SAMSARA',
        importerName: 'Hyundai Steel',
        blNo: 'WHKWCN25083104',
        blDate: '2025-09-02',
        pol: 'Kwangyang',
        noPkgs: 18,
        grossWeight: 265.276,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. PHC HOUSTON V.2509W',
        eta: '2025-09-28',
        doc: '',
        agent: 'PAREKH',
        importerName: 'Hyundai Steel',
        blNo: 'ASANKWCN25012003',
        blDate: '2025-09-15',
        pol: 'Kwangyang',
        noPkgs: 43,
        grossWeight: 376.701,
        cha: 'Acumen',
        remarks: 'CR Coils'
    },
    {
        vesselName: 'M.V. KM SHANGHAI V.2509',
        eta: '2025-09-30',
        doc: '',
        agent: 'GATEWAY',
        importerName: 'Hyundai Steel',
        blNo: 'KMLVDJCN25082101',
        blDate: '2025-08-25',
        pol: 'Dangjin',
        noPkgs: 187,
        grossWeight: 1876.500,
        cha: 'Acumen',
        remarks: 'CR Coils'
    }
];

async function addSampleData() {
    try {
        console.log('🚀 Starting sample data import...');
        
        // Create demo users
        const users = [
            { username: 'demo', password: 'demo123' },
            { username: 'admin', password: 'admin123' },
            { username: 'user1', password: 'user123' }
        ];
        
        const userIds = [];
        
        for (const userData of users) {
            const passwordHash = await bcrypt.hash(userData.password, 10);
            
            const userResult = await pool.query(
                'INSERT INTO users (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO UPDATE SET password_hash = $2 RETURNING id',
                [userData.username, passwordHash]
            );
            
            userIds.push(userResult.rows[0].id);
            console.log(`✅ Created user: ${userData.username} (ID: ${userResult.rows[0].id})`);
        }
        
        // Add sample cargo data for each user
        for (let i = 0; i < userIds.length; i++) {
            const userId = userIds[i];
            const username = users[i].username;
            
            // Clear existing data for this user
            await pool.query('DELETE FROM cargo_entries WHERE user_id = $1', [userId]);
            
            // Add sample entries
            for (const entry of vesselCargoData) {
                await pool.query(`
                    INSERT INTO cargo_entries (
                        user_id, vessel_name, eta, doc, agent, importer_name, 
                        bl_no, bl_date, pol, no_pkgs, gross_weight, cha, remarks, added_by
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
                `, [
                    userId, entry.vesselName, entry.eta || null, entry.doc || null, entry.agent,
                    entry.importerName, entry.blNo, entry.blDate, entry.pol, entry.noPkgs, 
                    entry.grossWeight, entry.cha, entry.remarks, username
                ]);
            }
            
            console.log(`✅ Added ${vesselCargoData.length} cargo entries for user: ${username}`);
        }
        
        console.log('🎉 Sample data imported successfully!');
        console.log('\n📋 Demo Login Credentials:');
        console.log('Username: demo | Password: demo123');
        console.log('Username: admin | Password: admin123');
        console.log('Username: user1 | Password: user123');
        
    } catch (error) {
        console.error('❌ Error adding sample data:', error);
    } finally {
        await pool.end();
    }
}

// Run the script if called directly
if (require.main === module) {
    addSampleData();
}

module.exports = { addSampleData, vesselCargoData };