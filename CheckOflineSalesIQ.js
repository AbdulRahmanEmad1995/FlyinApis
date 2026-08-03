const axios = require('axios');
<<<<<<< HEAD

=======
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
const AutoDispatierAPI_URL = 'https://www.zohoapis.com/crm/v7/functions/checkofflnestatus/actions/execute?auth_type=apikey&zapikey=1003.866c01ce870b054cfafa8b240a5cdf33.0bc3735048f836a43066795f402bd2f4';

const payload = {
  arguments: {
<<<<<<< HEAD
    message: 'Triggered from Render every 20s'
=======
    // Replace or adjust this structure if Zoho requires something specific
    message: "Triggered from Render every 20s"
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
  }
};

async function CheckOflineSalesIQ() {
<<<<<<< HEAD
=======
  
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
  try {
    const res = await axios.post(AutoDispatierAPI_URL, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
<<<<<<< HEAD

=======
    console.log(`✅ Success CheckOflineSalesIQ at ${new Date().toISOString()}`, res.data);

    
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
    console.log(`✅ Success CheckOflineSalesIQ at ${new Date().toISOString()}`, res.data);
  } catch (err) {
    console.error(`❌ Error CheckOflineSalesIQ at ${new Date().toISOString()}`, err.response?.data || err.message);
  }
<<<<<<< HEAD
=======
  console.log("⏳ Starting 120s loop to call Zoho API CheckOflineSalesIQ");
>>>>>>> ad4cc529abb94e670cc61cb1e397cd0e751ecf15
}

module.exports = CheckOflineSalesIQ;
