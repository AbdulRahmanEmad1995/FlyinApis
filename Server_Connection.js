
const { Pool } = require('pg');

const config = {
    user: process.env.DB_USER || 'survey_user',
    password: process.env.DB_PASSWORD || '2T7SzCb+FmrI',
    host: process.env.DB_HOST || '34.185.206.104',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'yeastar_reporting',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
};

let pool;

async function connectDB() {
    if (pool) {
        return pool;
    }

    try {
        pool = new Pool(config);
        await pool.query('SELECT 1');
        console.log('✅ Connected to PostgreSQL');
        return pool;
    } catch (err) {
        console.error('❌ Database connection failed:', err);
        throw err;
    }
}

async function getSurveyFromYastartAndSentToZoho() {
    const db = await connectDB();
    const result = await db.query(`
        SELECT 
            c.id,
            c.cdrid,
            c.satisfaction,
            c.flag,
            c.press_key,
            c.zohoid,
            c.timestamp AS Start_time,
            c."timestamp" + b.call_duration AS End_time,
            c.dst AS EXT,
            c.src AS Customer_Number,
            cq.Dstname AS Queue_Name
            
        FROM cdr_cleaned c
        LEFT JOIN cdr_cleaned cq ON c.group_cdrid = cq.cdrid
        LEFT JOIN cdr_basic b ON c.uid = b.uid
        WHERE 
            c.flag = 'satisfaction' AND
            c.press_key IS NOT NULL AND
            c.satisfaction > 0 AND
            cq.Dstname  <> 'test' AND
            c.zohoid IS NULL
        LIMIT 10
    `);

    return result.rows;
}

module.exports = {
    connectDB,
    getSurveyFromYastartAndSentToZoho
};
