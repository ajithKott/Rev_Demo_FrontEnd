import axios from 'axios';

// Pre-configured Axios client pointing to the Rev_Demo .NET 10 Web API
const apiClient = axios.create({
  baseURL: 'http://localhost:5132/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default {
  /**
   * Fetches LCUConfiguration FieldRules for an Auction House.
   * Endpoint: GET /api/auctionhouse/by-name/{name}/lcu-configuration?ruleType=Map
   * Expected transform: [ { from: "string", to: "int" }, ... ]
   */
  getLcuFieldRules(auctionHouseName = 'IAA', ruleType = 'Map') {
    return apiClient.get(`/auctionhouse/by-name/${auctionHouseName}/lcu-configuration`, {
      params: { ruleType },
    });
  },

  updateLcuFieldRules(auctionHouseName, ruleType, fields) {
    return apiClient.put(
      `/auctionhouse/by-name/${encodeURIComponent(auctionHouseName)}/lcu-configuration/${encodeURIComponent(ruleType)}`,
      fields
    );
  },

  deleteLcuFieldRule(auctionHouseName, ruleType, source) {
    return apiClient.delete(
      `/auctionhouse/by-name/${encodeURIComponent(auctionHouseName)}/lcu-configuration/${encodeURIComponent(ruleType)}/field/${encodeURIComponent(source)}`
    );
  },
};