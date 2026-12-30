const errorHandler = (error, request, response, next) => {
  console.error(error.message);
  console.error(error.name, "-", error.message);

  if (error.name === "CastError") {
    return response.status(400).send({ error: "malformatted id" });
  }

  next(error);
};

// this has to be the last loaded middleware, also all the routes should be registered before this!
// app.use(errorHandler);

module.exports = errorHandler;
