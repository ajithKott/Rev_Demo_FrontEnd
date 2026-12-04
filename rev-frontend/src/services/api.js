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
   * Expected Response: [ { type: "Map", fields: [ { source, target, transform }, ... ] } ]
   */
  getLcuFieldRules(auctionHouseName = 'IAA', ruleType = 'Map') {
    return apiClient.get(`/auctionhouse/by-name/${auctionHouseName}/lcu-configuration`, {
      params: { ruleType },
    });
  },
};