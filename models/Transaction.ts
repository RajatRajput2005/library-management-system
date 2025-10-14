import mongoose, { Schema, Document } from 'mongoose';

// Interface for TypeScript
export interface ITransaction extends Document {
  book: mongoose.Schema.Types.ObjectId;
  member: mongoose.Schema.Types.ObjectId;
  issue_date: Date;
  due_date: Date;
  return_date?: Date; // Optional: will be set when the book is returned
  status: 'Issued' | 'Returned';
  fine_amount: number;
  fine_paid: boolean;
}

// Mongoose Schema
const TransactionSchema: Schema<ITransaction> = new Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book', // This creates a reference to the Book model
      required: true,
    },
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member', // This creates a reference to the Member model
      required: true,
    },
    issue_date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    due_date: {
      type: Date,
      required: true,
    },
    return_date: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Issued', 'Returned'],
      default: 'Issued',
    },
    fine_amount: {
      type: Number,
      default: 0,
    },
    fine_paid: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Transaction =
  mongoose.models.Transaction ||
  mongoose.model<ITransaction>('Transaction', TransactionSchema);

export default Transaction;