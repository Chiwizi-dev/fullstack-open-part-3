const mongoose = require("mongoose");

if (process.argv.length < 3) {
  console.log("give password as argument");
  process.exit(1);
}

const password = process.argv[2];

const url = `mongodb+srv://meck92001_db_user:${password}@cluster0.pssliol.mongodb.net/phoneBookApp?retryWrites=true&w=majority&appName=Cluster0`;

mongoose.set("strictQuery", false);

mongoose
  .connect(url, { family: 4 })
  .then(() => {
    console.log("connected to MongoDB successfully!");

    // 1. Schema and Model definition
    const noteSchema = new mongoose.Schema({
      name: String,
      number: String,
    });

    const PhoneBook = mongoose.model("PhoneBook", noteSchema);

    // 2. Fetching/Appended query logic (e.g., finding all notes)
    return PhoneBook.find({}).then((result) => {
      result.forEach((phoneBook) => {
        console.log(phoneBook);
      });
      mongoose.connection.close();
    });
  })
  .catch((err) => {
    console.error("error:", err.message);
    mongoose.connection.close();
  });

// CREATING A NEW NODE!
//     const phoneBook = new PhoneBook({
//       name: "Bina",
//       number: 1234567,

//       name: process.argv[3],
//       number: process.argv[4],
//     });

//     return phoneBook.save().then((result) => {
//       console.log("phoneBook saved!");
//       mongoose.connection.close();
//     });
//   })
//   .catch((err) => {
//     console.error("error:", err.message);
//     mongoose.connection.close();
//   });
