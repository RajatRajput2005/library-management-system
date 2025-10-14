import mongoose, { Schema, Document } from 'mongoose';

// Interface for TypeScript to understand what a Book document looks like
export interface IBook extends Document {
  title: string;
  author: string;
  serial_no: string;
  type: 'Book' | 'Movie';
  is_available: boolean;
}

// The actual Mongoose Schema
const BookSchema: Schema<IBook> = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required.'],
      trim: true,
    },
    serial_no: {
      type: String,
      required: [true, 'Serial number is required.'],
      unique: true, // Each book copy must have a unique serial number
      trim: true,
    },
    type: {
      type: String,
      enum: ['Book', 'Movie'],
      default: 'Book',
    },
    is_available: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

// This line prevents the model from being re-compiled if it already exists.
// This is important for Next.js's hot-reloading feature.
const Book = mongoose.models.Book || mongoose.model<IBook>('Book', BookSchema);

export default Book;