require("dotenv").config();

const PhoneBook = require("./models/phoneBook");
const errorHandler = require("./middleware/errorHandler");

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const app = express();

app.use(express.json());
app.use(morgan("tiny"));
app.use(cors());

app.use(express.static("dist"));

app.use(errorHandler);

morgan.token("body", (req) => {
  return req.method === "POST" ? JSON.stringify(req.body) : "";
});

app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms :body"),
);

// app.use(errorHandler);

// let phoneBook = [
//   {
//     id: "1",
//     name: "Arto Hellas",
//     number: "040-123456",
//   },
//   {
//     id: "2",
//     name: "Ada Lovelace",
//     number: "39-44-5323523",
//   },
//   {
//     id: "3",
//     name: "Dan Abramov",
//     number: "12-43-234345",
//   },
//   {
//     id: "4",
//     name: "Mary Poppendieck",
//     number: "39-23-6423122",
//   },
//   {
//     id: "5",
//     name: "mtn",
//     number: "310",
//   },
// ];

// ***********LIST*************
app.get("/api/persons", (request, response, next) => {
  PhoneBook.find({})
    .then((persons) => {
      if (persons) {
        response.json(persons);
      } else response.status(404).end();
    })
    .catch((error) => {
      next(error);
      // console.log(error);

      // response.status(400).send({ error: "error occured" });
    });
});

// **********OLD INFO************
// app.get("/info", (request, response) => {
//   // return response.json(phoneBook);
//   const numberOfContact = PhoneBook.length;
//   const date = new Date();

//   return response.send(`
//     <h2>Phone has info for ${numberOfContact} people</h2>
//     <p>${date}</p>
//     `);
// });

// **********INFO************
app.get("/info", (request, response, next) => {
  PhoneBook.find({})
    .then((persons) => {
      if (persons) {
        const numberOfContact = persons.length;
        const date = new Date();

        return response.send(`
    <h2>Phone has info for ${numberOfContact} people</h2>
    <p>${date}</p>
    `);
      } else {
        response
          .status(404)
          .json({ data: "The requested info is unavailable currently" });
      }
    })
    .catch((error) => next(error));
});

// *************OLD DETAIL***************
// app.get("/api/persons/:id", (request, response) => {
//   const id = request.params.id;
//   const person = phoneBook.find((n) => {
//     return n.id === id;
//   });

//   if (!person) {
//     return response.status(400).json({ error: "invalid id" });
//   }
//   return response.json(person);
// });

// ***************DETAIL VIEW**************
app.get("/api/persons/:id", (request, response, next) => {
  PhoneBook.findById(request.params.id)
    .then((person) => {
      if (!person) {
        return response.status(404).end();
      }
      response.json(person);
      // response.json({chi: "chi said no!"})
    })
    .catch((error) => {
      next(error);
      // response.status(400).json({ error: "bad id" });
    });
});

const lastId = () => {
  const maxId =
    phoneBook.length > 0 ? Math.max(...phoneBook.map((n) => Number(n.id))) : 0;
  return String(maxId + 1);
};

const randomId = () => {
  const alphnum = "abcdefghijklmnopqrstuvwxyz0123456789";
  const len = 8;
  let idVal = "";

  for (let i = 0; i < len; i++) {
    // console.log(i);
    idVal += alphnum[Math.floor(Math.random() * alphnum.length)];
  }
  return idVal;
};

// console.log("the last id is", lastId());

// // ************OLD CREATE************
// app.post("/api/persons", (request, response) => {
//   const person = request.body;

//   if (!person.name || !person.number) {
//     return response
//       .status(400)
//       .json({ error: "Name and number field is required" });
//   }

//   if (person) {
//     phoneBook.map((n) => {
//       const notUnique = n.name.toLowerCase() === person.name.toLowerCase();

//       if (notUnique) response.json({ error: "name must be unique" });
//     });
//   }

//   const contactInfo = {
//     name: person.name,
//     number: person.number || null,
//     id: randomId(),
//     // id: lastId(),
//   };

//   phoneBook = phoneBook.concat(contactInfo);
//   response.json(contactInfo);
//   // console.log("returned data", contactInfo);
// });

// *******************CREATE********************
app.post("/api/persons", (request, response, next) => {
  const { name, number } = request.body;

  if (!name || !number) {
    return response
      .status(400)
      .json({ error: "Name and number field is required" });
  }

  return PhoneBook.find({})
    .then((existingContacts) => {
      const isDuplicate = existingContacts.some(
        (person) => person.name.toLowerCase() === name.toLowerCase(),
      );

      if (isDuplicate) {
        return response.status(400).json({ error: "name must be unique" });
      }

      const phoneBook = new PhoneBook({ name, number });
      return phoneBook.save();
    })
    .then((savedContact) => {
      if (!savedContact) return;
      response.status(201).json(savedContact);
    })
    .catch((error) => next(error));
});

// ****************OLD UPDATE******************
// app.put("/api/persons/:id", (request, response) => {
//   const id = request.params.id;
//   const body = request.body;

//   const contact = phoneBook.find((n) => n.id === id);

//   if (!contact)
//     return response.status(404).json({ error: "User does not exist" });

//   const updatedContact = { ...contact, ...body };

//   const updatedPhoneBook = phoneBook.map((n) =>
//     n.id === id ? updatedContact : n,
//   );

//   response.json(updatedContact);
// });

// ****************UPDATE******************
app.put("/api/persons/:id", (request, response, next) => {
  const { name, number } = request.body;

  PhoneBook.findById(request.params.id)
    .then((contact) => {
      if (contact) {
        ((contact.name = name), (contact.number = number));
        contact.save().then((updatedContact) => {
          response.json(updatedContact);
        });
      } else {
        response.json({ Attention: "contact does not exist" });
      }
    })
    .catch((error) => {
      next(error);
    });
});

// ***********OLD DELETE******************
// app.delete("/api/persons/:id", (request, response) => {
//   const id = request.params.id;
//   const contactInfo = phoneBook.filter((n) => n.id !== id);
//   response.status(200).end();
// });

// ***********DELETE******************
app.delete("/api/persons/:id", (request, response, next) => {
  PhoneBook.findByIdAndDelete(request.params.id)
    .then((person) => {
      if (person) {
        response.status(200).end();
      } else {
        response.status(404).end();
      }
    })
    .catch((error) => {
      next(error);
    });
});

app.use(errorHandler);

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`);
});

// FOR CLOUD
