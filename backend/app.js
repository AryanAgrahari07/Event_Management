const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const profilesroute = require("./routes/profiles.js");
const eventsroute = require("./routes/events.js");
require("dotenv").config();
const port = process.env.PORT || 4000;


app.use(cors(
    {
        origin: process.env.FRONTEND,
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
    }
));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//routes
app.use("/api/profiles", profilesroute);
app.use("/api/events", eventsroute);


// database connection
mongoose.connect(process.env.MONGO_URI)
.then(()=> {
    console.log("Database connected");
}).catch((e)=> {
    console.log(e);
});

app.listen(port,()=> {
    console.log(`Server running at port ${port}`);
})