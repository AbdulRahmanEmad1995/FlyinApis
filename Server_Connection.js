
const { Pool } = require('pg');

const config = {
    user: process.env.DB_USER || 'survey_user',
    password: process.env.DB_PASSWORD || 'AGwnb!D3rcV%&54L',
    host: process.env.DB_HOST || '34.185.206.104',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'yeastar_reporting',
    ssl: process.env.DB_SSL !== 'false' ? { rejectUnauthorized: false } : false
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
            c.uid,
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
            (c.press_key <> '' AND c.press_key IS NOT NULL )
            AND cq.Dstname <> 'test' 
            AND (c.zohoid ='' OR c.zohoid IS NULL)
        LIMIT 50
    `);

    return result.rows;
}
async function UpdatedYastarDataCDR_Cleaned() {
    const db = await connectDB();
    const result = await db.query(`
        WITH rows_to_update AS (
            SELECT
                cc.ctid AS row_id,
                d."Staff ID",
                d.manager,
                d.distribution,
                d.lob,
                d."Team Leader"
            FROM public.cdr_cleaned cc
            JOIN public.distribution d
                ON (
                    (cc.dst IS NOT NULL AND cc.dst = d.ext::text)
                    OR
                    (cc.src IS NOT NULL AND cc.src = d.ext::text)
                )
            WHERE
                (
                    cc.manager IS NULL
                    OR cc.manager = ''
                )
                AND
                (
                    (
                        cc.group_cdrid IS NOT NULL
                        AND cc.group_cdrid <> ''
                    )
                    OR
                    cc.call_type = 'Outbound'
                )
        )
        UPDATE public.cdr_cleaned cc
        SET
            staffid = r."Staff ID",
            manager = r.manager,
            distribution = r.distribution,
            lob = r.lob,
            teamleader = r."Team Leader"
        FROM rows_to_update r
        WHERE cc.ctid = r.row_id;
    `);

    console.log('✅ Updated rows count in DB (UpdatedYastarDataCDR_Cleaned):', result.rowCount);
    return { rowCount: result.rowCount };
}
module.exports = {
    connectDB,
    getSurveyFromYastartAndSentToZoho,
    UpdatedYastarDataCDR_Cleaned
};
