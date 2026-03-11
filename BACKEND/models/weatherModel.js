const mongoose = require('mongoose');

const weatherSchema = mongoose.Schema(
    {
        city: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        date: {
            type: Date,
            required: true
        },
        temperature: {
            type: Number,
            required: true
        },
        humidity: {
            type: Number,
            required: true
        },
        windSpeed: {
            type: Number,
            required: true
        },
        condition: {
            type: String, // e.g., 'Cloudy', 'Sunny', 'Rain'
            required: true
        },
        type: {
            type: String,
            enum: ['history', 'forecast', 'current'],
            required: true
        },
        user_ip: {
            type: String,
            required: false,
            default: 'Unknown'
        }
    },
    {
        timestamps: true
    }
);

weatherSchema.index({ city: 1, type: 1, date: -1 });

const Weather = mongoose.model('Weather', weatherSchema);

module.exports = Weather;
