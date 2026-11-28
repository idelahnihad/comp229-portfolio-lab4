import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    firstname: { type: String, required: true, trim: true, maxlength: 60 },
    lastname: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, lowercase: true, trim: true },
    completion: { type: Date, required: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);

export const Education = mongoose.model('Education', educationSchema);
