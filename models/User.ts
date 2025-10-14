import mongoose, { Schema, Document } from 'mongoose';

// Interface for TypeScript
export interface IUser extends Document {
  username: string;
  password: string; // We will hash this password before saving
  role: 'Admin' | 'User';
}

// Mongoose Schema
const UserSchema: Schema<IUser> = new Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required.'],
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
    },
    role: {
      type: String,
      enum: ['Admin', 'User'],
      default: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;