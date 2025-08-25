"use strict";

import net from "node:net";
const parseWhoisResponse = (rawData) => {
  const lines = rawData.split("\n");
  const result = {};

  lines.forEach((line) => {
    // Trim whitespace and skip empty lines or lines without colon
    if (line.trim() && line.includes(":")) {
      const separatorIndex = line.indexOf(":");
      const key = line.substring(0, separatorIndex).trim();
      const value = line.substring(separatorIndex + 1).trim();

      // Store key-value in result object
      if (result[key]) {
        // If key already exists, convert value to array to hold multiple values
        if (Array.isArray(result[key])) {
          result[key].push(value);
        } else {
          result[key] = [result[key], value];
        }
      } else {
        result[key] = value;
      }
    }
  });

  return result;
};
const PORT = 43;

const queryWhoIs = ({ host, domain }) => {
  const client = new net.Socket();

  let dataBuffer = "";

  return new Promise((resolve, reject) => {
    client.connect({ port: PORT, host }, () => {
      client.write(domain + "\r\n");
    });

    client.on("data", (data) => {
      dataBuffer += data.toString();
      client.end();
    });

    client.on("end", () => {
      resolve(dataBuffer);
      client.destroy();
    });

    client.on("err", (err) => {
      reject(err);
      client.destroy();
    });

    // Set 6 seconds timeout to prevent indefinite hanging
    client.setTimeout(6000, () => {
      reject(new Error("Timeout..."));
      client.destroy();
    });
  });
};

// Define your arguments here
const queryOptions = {
  host: "whois.iana.org",
  domain: "usetranzt.co", // or an IP address 149.72.235.118,
};

(async () => {
  try {
    let whoIsResponse = await queryWhoIs(queryOptions).then(parseWhoisResponse);

    if (whoIsResponse.refer && whoIsResponse.refer !== queryOptions.host) {
      whoIsResponse = await queryWhoIs({
        host: whoIsResponse.refer,
        domain: queryOptions.domain,
      }).then(parseWhoisResponse);
    }

    console.log(whoIsResponse);
  } catch (error) {
    console.log("Error: ", error);
  }
})();
