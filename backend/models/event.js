const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
        starttime: {
            type: Date,
            required: true,
        },
        endtime: {
            type: Date,
            required: true,
        },
        timezone: {
            type: String,
            default: "UTC",
        },
        logs: [
            {
            updatedat: {type: Date, default: Date.now},
            changes: [String],
            },
        ],
        profiles: [
            {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Profile",
            required: true,
            },
        ],
})

module.exports = mongoose.model("Event", eventSchema);