const axios = require('axios');
const { connectDB } = require('./Server_Connection');

const SurveyAPI_URL = 'https://www.zohoapis.com/crm/v7/functions/receive_surveys/actions/execute?auth_type=apikey&zapikey=1003.0006d5095e6ed585b499067e421f261f.2ebf396ebcf8ce81437ad9d64a6704c4';

async function ZohoSyncSurveys() {
  try {
    const db = await connectDB();
    const result = await db.query('SELECT * FROM cdr_cleaned WHERE zohoid IS NULL LIMIT 10');

    console.log('📋 Survey rows selected for Zoho sync count:', result.rows.length);
    console.log('📋 Survey rows selected for Zoho sync payload:', JSON.stringify(result.rows, null, 2));

    if (!result.rows.length) {
      console.log('ℹ️ No survey records available to sync.');
      return [];
    }

    const payload = {
      Data: result.rows
    };

    console.log('📦 Zoho survey sync request payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(SurveyAPI_URL, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('📥 Zoho survey sync response status:', response.status);
    console.log('📥 Zoho survey sync response body:', JSON.stringify(response.data, null, 2));

    const surveyList = response.data?.Creation_list || [];

    for (const surveyData of surveyList) {
      const zohoId = surveyData.zoho_id;
      const feedbackId = surveyData.Feedback_ID;

      await db.query(
        'UPDATE cdr_cleaned SET zohoid = $1 WHERE id = $2',
        [String(zohoId), String(feedbackId)]
      );
    }

    return surveyList;
  } catch (err) {
    console.error('❌ Zoho survey sync failure:', {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message
    });
    throw err;
  }
}

module.exports = ZohoSyncSurveys;
