import mongoose, {Schema, Document} from "mongoose";

export interface IUser extends Document {
    username: string,
    email: string,
    passwordHash: string,
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            minLength: 3,
            maxLength: 24
        },

        email: {
            type: String,
            required: true,
            unique: true,
            minLength:5,
            maxLength:50,
            lowercase: true,
            trim: true
        },

        passwordHash: {
            type: String,
            required: true,
            minLength:1,
            maxLength:72,
            select: false
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export default User;