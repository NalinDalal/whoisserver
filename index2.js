"use strict";

import net from "node:net";

const normalizeKey = (key) =>
  key.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, chr) => chr.toUpperCase()); // snake → camelCase

const parseWhoisResponse = (rawData) => {
  const lines = rawData.split("\n");
  const result = {};

  for (const line of lines) {
    if (!line.includes(":")) continue;

    const [rawKey, ...rest] = line.split(":");
    const value = rest.join(":").trim();
    const key = normalizeKey(rawKey.trim());

    // Skip boilerplate/disclaimer keys
    if (/whois database|agreement|disclaimer|by submitting/i.test(rawKey)) {
      continue;
    }

    if (result[key]) {
      if (Array.isArray(result[key])) {
        result[key].push(value);
      } else {
        result[key] = [result[key], value];
      }
    } else {
      result[key] = value;
    }
  }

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

    client.on("error", (err) => {
      reject(err);
      client.destroy();
    });

    client.setTimeout(6000, () => {
      reject(new Error("Timeout..."));
      client.destroy();
    });
  });
};

const queryOptions = {
  host: "whois.iana.org",
  domain: "usetranzt.co",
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
    console.error("Error:", error);
  }
})();
