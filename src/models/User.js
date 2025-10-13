const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  category: { type: String, enum: ['Student', 'Admin'], required: true },
  regNumber: {
    type: String,
    required: function () { return this.category === "Student"; },
  },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  username: {
    type: String,
    sparse: true,
    unique: true,
    default: function () { return this.email; }
  },
});

// Define partial unique index: unique regNumber only for category === "Student"
userSchema.index(
  { regNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { category: { $eq: "Student" } }
  }
);

// Debug: Log document state before saving
userSchema.pre('save', function (next) {
  console.log('Pre-save hook:', {
    _id: this._id,
    category: this.category,
    regNumber: this.regNumber,
    isNew: this.isNew,
    fullDocument: JSON.stringify(this.toObject(), null, 2)
  });
  if (this.category === 'Admin') {
    this.regNumber = undefined;
    console.log('Pre-save: Set regNumber to undefined for Admin');
  }
  next();
});

// Debug: Log document after saving
userSchema.post('save', function (doc) {
  console.log('Post-save hook:', {
    _id: doc._id,
    category: doc.category,
    regNumber: doc.regNumber,
    fullDocument: JSON.stringify(doc.toObject(), null, 2)
  });
});

module.exports = mongoose.model('User', userSchema);