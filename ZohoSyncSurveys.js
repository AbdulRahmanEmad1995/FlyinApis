<<<<<<< HEAD
const axios = require('axios');
const { connectDB } = require('./Server_Connection');

=======
const sql = require('mssql');
const connectDB = require('./Server_Connection');
const axios = require('axios');
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
const SurveyAPI_URL = 'https://www.zohoapis.com/crm/v7/functions/receive_surveys/actions/execute?auth_type=apikey&zapikey=1003.0006d5095e6ed585b499067e421f261f.2ebf396ebcf8ce81437ad9d64a6704c4';

async function ZohoSyncSurveys() {
  try {
<<<<<<< HEAD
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

=======
    (async () => {
      const db = await connectDB();
      const result = await db.request().query('SELECT * FROM dbo.SurveyResults WHERE Zohoid = \'\'OR Zohoid IS NULL');
      // Example query
      console.log(result.recordset);
      if(result.recordset.length > 0){
      const payload = {
            "Data":result.recordset
        };
      const Send_Survey = await axios.post(SurveyAPI_URL, payload, {
        headers: {
          'Content-Type': 'application/jnson'
        }

      });
      Survey_list = Send_Survey.data.Creation_list;
      console.log(Survey_list.length)
      for (let index = 0; index < Survey_list.length; index++) {
        console.log()
        // const element = array[index];
        Survey_data = Survey_list[index];
        zoho_id = Survey_data.zoho_id ;
        Feedback_ID = Survey_data.Feedback_ID;
        console.log(zoho_id);
        console.log(Feedback_ID);
        console.log( {"Survey_list":Survey_list[index]});
        const Update_zoho_id = await db.request()
          .input('Zohoid', zoho_id)
          .query('UPDATE dbo.SurveyResults SET Zohoid = @Zohoid WHERE LogId = '+Feedback_ID);
        console.log({"Update_zoho_id":Update_zoho_id.rowsAffected});
      }
      console.log(Survey_list);
      }else{
        console.log("without data");
      }

    })();
  } catch (err) {
    console.error(`❌ Error at ${new Date().toISOString()}`, err.response?.data || err.message);
  }
}
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
module.exports = ZohoSyncSurveys;
