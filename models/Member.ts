import mongoose, { Schema, Document } from 'mongoose';

// Interface for TypeScript
export interface IMember extends Document {
  name: string;
  member_id: string; // Unique membership number
  membership_start_date: Date;
  membership_end_date: Date;
}

// Mongoose Schema
const MemberSchema: Schema<IMember> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Member name is required.'],
      trim: true,
    },
    member_id: {
      type: String,
      required: [true, 'Membership ID is required.'],
      unique: true,
      trim: true,
    },
    membership_start_date: {
      type: Date,
      required: true,
      default: Date.now, // Defaults to the current date and time
    },
    membership_end_date: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Member =
  mongoose.models.Member || mongoose.model<IMember>('Member', MemberSchema);

export default Member;