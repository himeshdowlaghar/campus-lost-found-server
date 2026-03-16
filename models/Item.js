const mongoose = require('mongoose')

const itemSchema = new mongoose.Schema({
  type:         { type: String, enum: ['lost', 'found'], required: true },
  title:        { type: String, required: true },
  description:  { type: String },
  location:     { type: String },
  imageUrl:     { type: String },
  isResolved:   { type: Boolean, default: false },
  contactEmail: { type: String },
  postedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })

module.exports = mongoose.model('Item', itemSchema)