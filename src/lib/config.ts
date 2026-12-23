import path from "node:path";

export function dataDir() {
  return process.env.DATA_DIR || path.join(process.cwd(), "data");
}

export function teslaRegion() {
  return (process.env.TESLA_REGION || "eu").toLowerCase();
}

export function fleetBaseUrl(region = teslaRegion()) {
  switch (region) {
    case "na":
      return "https://fleet-api.prd.na.vn.cloud.tesla.com";
    case "apac":
      return "https://fleet-api.prd.ap.vn.cloud.tesla.com";
    default:
      return "https://fleet-api.prd.eu.vn.cloud.tesla.com";
  }
}

export const TESLA_AUTH_URL = "https://fleet-auth.prd.vn.cloud.tesla.com/oauth2/v3/token";
export const TESLA_AUTHORIZE_URL = "https://auth.tesla.com/oauth2/v3/authorize";
