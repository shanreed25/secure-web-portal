import { Schema, model } from 'mongoose';
import validator from 'validator';


const bookmarkSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title must be 100 characters or less'],
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      validate: {
        validator: (value) =>
          validator.isURL(value, {
            protocols: ['http', 'https'],
            require_protocol: true,//only allows links that start with http:// or https://
          }),
        message: 'The URL must use a valid http or https format',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must be 500 characters or less'],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  }
);

const Bookmark = model('Bookmark', bookmarkSchema);

export default Bookmark;
