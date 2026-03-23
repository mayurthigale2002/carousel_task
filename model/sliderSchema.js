const mongoose = require('mongoose');

const sliderSchema = new mongoose.Schema({
    "image":String,
    "title": String,
    "caption": String,
    "createdAt": {
        type: Date,
        default: Date.now()
    }
})

module.exports = mongoose.model("slider", sliderSchema)