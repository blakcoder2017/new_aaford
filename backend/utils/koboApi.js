const axios = require('axios');
const AppError = require('./AppError');

const KOBO_API_BASE_URL = 'https://kf.kobotoolbox.org/api/v2'; // Adjust if using a different server
const KOBO_API_TOKEN = process.env.KOBO_API_TOKEN; // Store this securely in your config.env

/**
 * Fetches data from a specific KoboToolbox form.
 * KoboToolbox exports typically include repeat groups flattened or as separate CSVs.
 * For this ETL, we'll assume we need to fetch data and roster separately if they are distinct exports.
 * @param {string} formUid The UID of the KoboToolbox form/asset.
 * @returns {Promise<Array>} The raw data from KoboToolbox.
 */
exports.fetchKoboExport = async (formUid) => {
  if (!KOBO_API_TOKEN) {
    throw new AppError('KoboToolbox API token not configured.', 500);
  }

  try {
    // This endpoint typically gets the main data.
    // If you have repeat groups that export as separate files, you might need specific export URLs.
    // A common way to get *all* data including repeats is through an export API.
    // For simplicity, we'll use the /data/ endpoint, which flattens repeat groups
    // or just gives the main form data. You might need to adjust this URL based on your Kobo setup
    // and whether 'data' and 'roster' are separate forms or repeat groups within one form.

    // Example of fetching ALL submissions for a form
    // The KoboToolbox API for exports is more complex, typically requiring an export creation first.
    // For a simple fetch, you might target a specific "export" or a general data endpoint.
    // https://kf.kobotoolbox.org/api/v2/assets/{asset_uid}/exports/
    // https://kf.kobotoolbox.org/api/v2/assets/{asset_uid}/data.json

    const response = await axios.get(`${KOBO_API_BASE_URL}/assets/${formUid}/data.json`, {
      headers: {
        'Authorization': `Token ${KOBO_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      // You might need to handle pagination here for large datasets
      params: {
        format: 'json'
      }
    });
    return response.data; // This will be an array of submission objects
  } catch (error) {
    console.error(`Error fetching data from KoboToolbox form ${formUid}:`, error.message);
    if (error.response) {
        console.error('KoboToolbox API Response Error:', error.response.status, error.response.data);
        throw new AppError(`KoboToolbox API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`, error.response.status);
    }
    throw new AppError('Failed to fetch KoboToolbox data due to network or unknown error.', 500);
  }
};

/**
 * Fetches both "Data" and "Rooster" information from KoboToolbox.
 * IMPORTANT: This assumes your KoboToolbox setup allows fetching both types of data
 * from potentially one asset_uid that contains repeat groups, or you manage two separate form UIDs.
 * If your KoboToolbox exports are truly two distinct CSVs from different form assets,
 * you would call `fetchKoboExport` twice with different UIDs.
 *
 * For simplicity, we'll assume your KoboToolbox asset export, when flattened, contains
 * all the necessary fields for both "Data" and "Rooster" entities in each record.
 * If not, you will need to customize how data is fetched here to get both "sheets".
 *
 * For now, this function will pull data from a single Kobo form ID, assuming it contains
 * all the necessary fields from both Data and Rooster tables.
 *
 * @param {string} koboFormUid The main KoboToolbox form UID that contains both types of data.
 * @returns {Promise<Array>} A single array of combined raw data.
 */
exports.fetchCombinedKoboData = async (koboFormUid) => {
    // In a real scenario, if "Data" and "Rooster" are separate Kobo forms/exports,
    // you would fetch them separately:
    // const trainingSessionData = await this.fetchKoboExport(process.env.KOBO_TRAINING_FORM_UID);
    // const roosterData = await this.fetchKoboExport(process.env.KOBO_ROOSTER_FORM_UID);
    // return { trainingSessionData, roosterData };

    // For demonstration, assuming a single flattened export that contains all fields
    // from both the "Data Table" and "Rooster Table" in each record:
    console.log(`Fetching combined KoboToolbox data from UID: ${koboFormUid}`);
    const combinedData = await this.fetchKoboExport(koboFormUid);
    return combinedData;
};

