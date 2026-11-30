import { MongoClient } from 'mongodb';

const options = {};

type GlobalWithMongo = typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

let cachedClientPromise: Promise<MongoClient> | undefined;

function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(
      new Error('Invalid/Missing environment variable: "MONGODB_URI"')
    );
  }

  if (cachedClientPromise) {
    return cachedClientPromise;
  }

  const globalWithMongo = global as GlobalWithMongo;

  if (process.env.NODE_ENV === 'development') {
    if (!globalWithMongo._mongoClientPromise) {
      globalWithMongo._mongoClientPromise = new MongoClient(uri, options).connect();
    }
    cachedClientPromise = globalWithMongo._mongoClientPromise;
    return cachedClientPromise;
  }

  cachedClientPromise = new MongoClient(uri, options).connect();
  return cachedClientPromise;
}

const clientPromise = {
  then<TResult1 = MongoClient, TResult2 = never>(
    onfulfilled?: ((value: MongoClient) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return connect().then(onfulfilled, onrejected);
  },
};

export default clientPromise;
