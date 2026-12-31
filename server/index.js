import app, { connectDB } from "./app.js";

const PORT = process.env.PORT || 9000;

const startServer = async () => {
  try {
    connectDB();
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  } catch (error) {
    console.error(error);
  }
};

startServer();
