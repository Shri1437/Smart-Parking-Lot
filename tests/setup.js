import mongoose from "mongoose";

beforeAll(async () => {
  const mongoUri =
    process.env.MONGODB_TEST_URI ||
    "mongodb+srv://shrikant:Shrikant%401994@parking-lot.vjev4uu.mongodb.net/?appName=parking-lot";
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});
