const express = require('express');
<<<<<<< HEAD
const cors = require('cors');
const axios = require('axios');
const { connectDB, getSurveyFromYastartAndSentToZoho } = require('./Server_Connection');
const CheckOflineSalesIQ = require('./CheckOflineSalesIQ');

const app = express();
const PORT = process.env.PORT || 3000;

=======
const connectDB = require('./Server_Connection');
const ZohoSyncSurveys = require('./ZohoSyncSurveys');
const CheckOflineSalesIQ = require('./CheckOflineSalesIQ');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const axios = require('axios');
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
app.use(cors());
app.use(express.json());

app.get('/daley', (req, res) => {
  const delay = parseInt(req.query.delay) || 0;
  console.log(`Received request, delaying by ${delay}ms`);
  setTimeout(() => {
    res.json({ message: `Response delayed by ${delay} ms` });
  }, delay);
});

<<<<<<< HEAD
=======
app.listen(PORT, () => {
  console.log(`API is running ons port ${PORT}`);
});

>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
app.get('/', (req, res) => res.send('Flyin API Worker Running...'));
app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));

// === Zoho API Task ===

<<<<<<< HEAD
const ZOHO_CONFIG = {
  surveyUrl: 'https://www.zohoapis.com/crm/v7/functions/voicesurveyyaster/actions/execute?auth_type=apikey&zapikey=1003.866c01ce870b054cfafa8b240a5cdf33.0bc3735048f836a43066795f402bd2f4',
  autoDispatcherUrl: 'https://www.zohoapis.com/crm/v7/functions/repair_availability_new_v/actions/execute?auth_type=apikey&zapikey=1003.866c01ce870b054cfafa8b240a5cdf33.0bc3735048f836a43066795f402bd2f4'
};

const ACTIVE_TASK_NAME = (process.env.ACTIVE_ZOHO_TASK || '').trim().toLowerCase();

const TASK_REGISTRY = [
  {
    name: 'callZohoFunction',
    key: 'callzohofunction',
    intervalMs: Number(process.env.CALL_ZOHO_INTERVAL_MS || 20 * 1000),
    task: null
  },
  {
    name: 'getSurveyFromYastartAndSentToZoho',
    key: 'getsurveyfromyastartandsenttozoho',
    intervalMs: Number(process.env.ZOHO_SYNC_INTERVAL_MS || 20 * 1000),
    task: null
  },
  {
    name: 'CheckOflineSalesIQ',
    key: 'checkofflinesalesiq',
    intervalMs: Number(process.env.CHECK_OFFLINE_INTERVAL_MS || 120 * 1000),
    task: null
  }
];

function getEnabledTaskConfigs() {
  if (!ACTIVE_TASK_NAME) {
    return TASK_REGISTRY;
  }

  return TASK_REGISTRY.filter((taskConfig) => taskConfig.key === ACTIVE_TASK_NAME);
}

const payload = {
  arguments: {
    message: 'Triggered from Render every 20s'
=======
const AutoDispatierAPI_URL = 'https://www.zohoapis.com/crm/v7/functions/repair_availability_new_v/actions/execute?auth_type=apikey&zapikey=1003.866c01ce870b054cfafa8b240a5cdf33.0bc3735048f836a43066795f402bd2f4';

const payload = {
  arguments: {
    // Replace or adjust this structure if Zoho requires something specific
    message: "Triggered from Render every 20s"
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
  }
};

async function callZohoFunction() {
<<<<<<< HEAD
  try {
    const res = await axios.post(ZOHO_CONFIG.autoDispatcherUrl, payload, {
=======
  
  try {
    const res = await axios.post(AutoDispatierAPI_URL, payload, {
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
      headers: {
        'Content-Type': 'application/json'
      }
    });
<<<<<<< HEAD

=======
    console.log(`✅ Success at ${new Date().toISOString()}`, res.data);

    
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
    console.log(`✅ Success at ${new Date().toISOString()}`, res.data);
  } catch (err) {
    console.error(`❌ Error at ${new Date().toISOString()}`, err.response?.data || err.message);
  }
<<<<<<< HEAD
}

function normalizeZohoRecords(zohoResponseData) {
  if (Array.isArray(zohoResponseData)) {
    return zohoResponseData;
  }

  if (Array.isArray(zohoResponseData?.data)) {
    return zohoResponseData.data;
  }

  if (typeof zohoResponseData === 'object' && zohoResponseData && !Array.isArray(zohoResponseData)) {
    return [zohoResponseData];
  }

  if (typeof zohoResponseData === 'string') {
    const trimmed = zohoResponseData.trim();

    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      if (parsed && typeof parsed === 'object') {
        return [parsed];
      }
    } catch {
      // fallback for concatenated JSON objects like {..}{..}{..}
    }

    const objectMatches = trimmed.match(/\{[^{}]*\}/g) || [];
    if (objectMatches.length) {
      return objectMatches.map((item) => JSON.parse(item));
    }
  }

  return [];
}

async function updateZohoIdsInDatabase(zohoResponseData) {
  const records = normalizeZohoRecords(zohoResponseData);

  if (!records.length) {
    console.log('ℹ️ No Zoho response records returned to update.');
    return [];
  }

  const validRecords = records.filter((record) => record?.id && record?.zohoid);

  if (!validRecords.length) {
    console.log('ℹ️ No valid Zoho response records returned to update.');
    return [];
  }

  const db = await connectDB();
  const valuesClause = validRecords
    .map((_, index) => `($${index * 2 + 1}::text, $${index * 2 + 2}::text)`)
    .join(', ');

  const params = validRecords.flatMap((record) => [String(record.zohoid), String(record.id)]);

  const result = await db.query(
    `
      UPDATE cdr_cleaned AS t
      SET zohoid = v.zohoid
      FROM (VALUES ${valuesClause}) AS v(zohoid, id)
      WHERE t.id::text = v.id
    `,
    params
  );

  console.log('✅ Updated Zoho IDs in DB in bulk:', {
    updatedRows: result.rowCount,
    processedRecords: validRecords.length
  });

  return validRecords.map((record) => ({
    id: record.id,
    zohoid: record.zohoid,
    rowCount: result.rowCount
  }));
}

async function sendSurveyRowsToZoho(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    console.log('ℹ️ No survey rows available to send to Zoho.');
    return null;
  }

  const formattedRows = rows.map((row) => ({
    id: row.id ?? null,
    cdrid: row.cdrid ?? '',
    satisfaction: row.satisfaction ?? 0,
    flag: row.flag ?? '',
    press_key: row.press_key ?? '',
    zohoid: row.zohoid ?? null,
    start_time: row.start_time ?? row.start_time ?? null,
    end_time: row.end_time ?? row.end_time ?? null,
    ext: row.ext ?? row.ext ?? '',
    customer_number: row.customer_number ?? row.customer_number ?? '',
    queue_name: row.queue_name ?? row.queue_name ?? ''
  }));

  const zohoPayload = {
    arguments: {
      Data: formattedRows
    }
  };

  console.log('📦 Zoho payload being sent:', JSON.stringify(zohoPayload, null, 2));

  try {
    const response = await axios.post(ZOHO_CONFIG.surveyUrl, zohoPayload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Zoho survey response:', response.data);
    await updateZohoIdsInDatabase(response.data);
    return response.data;
  } catch (err) {
    console.error('❌ Zoho survey POST failed:', {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message
    });
    throw err;
  }
}

async function fetchDatabaseTables() {
  try {
    const rows = await getSurveyFromYastartAndSentToZoho();
    console.log(`📋 Database rows at ${new Date().toISOString()}:`, rows);

    if (rows.length > 0) {
      await sendSurveyRowsToZoho(rows);
    }
  } catch (err) {
    console.error(`❌ Failed to fetch database rows at ${new Date().toISOString()}:`, {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message
    });
  }
}

let dbPollTimer = null;

function startDatabasePolling() {
  if (dbPollTimer) {
    return;
  }

  const runFetch = () => {
    fetchDatabaseTables().catch((err) => {
      console.error(`❌ Unhandled DB polling error at ${new Date().toISOString()}:`, err.message);
    });
  };

  runFetch();
  dbPollTimer = setInterval(runFetch, 20 * 1000);
}

TASK_REGISTRY[0].task = callZohoFunction;
TASK_REGISTRY[1].task = fetchDatabaseTables;
TASK_REGISTRY[2].task = CheckOflineSalesIQ;

function startBackgroundTasks() {
  const enabledTasks = getEnabledTaskConfigs();

  if (!enabledTasks.length) {
    console.log('ℹ️ No active Zoho task selected. Set ACTIVE_ZOHO_TASK=callzohofunction|getsurveyfromyastartandsenttozoho|checkofflinesalesiq');
    return;
  }

  enabledTasks.forEach((taskConfig) => {
    if (typeof taskConfig.task !== 'function') {
      return;
    }

    const runTask = () => {
      Promise.resolve(taskConfig.task()).catch((err) => {
        console.error(`❌ Unhandled ${taskConfig.name} error at ${new Date().toISOString()}:`, err.message);
      });
    };

    runTask();
    setInterval(runTask, taskConfig.intervalMs);
    console.log(`🕒 Started ${taskConfig.name} every ${taskConfig.intervalMs / 1000}s`);
  });
}

function startServices() {
  startBackgroundTasks();

  if (ACTIVE_TASK_NAME) {
    console.log(`🎯 Single-task override active: ${ACTIVE_TASK_NAME}`);
  } else {
    console.log('🎯 All configured Zoho tasks are active');
  }
}

startServices();
=======
  console.log("⏳ Starting 20s loop to call Zoho API...");
}

async function runZohoSyncSurveys() { 
  const zohosync = await ZohoSyncSurveys();
}
// callZohoFunction();
setInterval(callZohoFunction, 20 * 1000);
//setInterval(runZohoSyncSurveys, 20 * 1000);

setInterval(CheckOflineSalesIQ, 120 * 1000);
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15



// Add this route to your index.js
app.get('/myip', async (req, res) => {
  try {
    const response = await axios.get('https://api.ipify.org?format=json');
    res.json({ ip: response.data.ip });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch IP' });
  }
});
