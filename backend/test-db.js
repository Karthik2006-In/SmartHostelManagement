const { MongoClient } = require('mongodb');

async function main() {
    const uri = "mongodb+srv://karthik:karthik@smarthostel.kye5afk.mongodb.net/smart-hostel?retryWrites=true&w=majority&appName=smarthostel";
    const client = new MongoClient(uri);

    try {
        console.log("Connecting to MongoDB...");
        await client.connect();
        console.log("Connected successfully!");
        const databasesList = await client.db().admin().listDatabases();
        console.log("Databases:");
        databasesList.databases.forEach(db => console.log(` - ${db.name}`));
    } catch (e) {
        console.error("Connection failed:");
        console.error(e);
    } finally {
        await client.close();
    }
}

main().catch(console.error);
