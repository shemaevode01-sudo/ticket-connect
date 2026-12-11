import { MongoClient } from "mongodb";

const MONGO_URL = process.env.MONGO_URL;
const MONGO_DB = process.env.MONGO_DB || "ticket_connect";

if (!MONGO_URL) {
  throw new Error("Missing MONGO_URL environment variable for MongoDB client.");
}

let cachedClient: MongoClient | null = null;

function createClient() {
  return new MongoClient(MONGO_URL);
}

export async function getMongoClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const client = createClient();
  await client.connect();
  cachedClient = client;
  return client;
}

export async function getDb() {
  const client = await getMongoClient();
  return client.db(MONGO_DB);
}
