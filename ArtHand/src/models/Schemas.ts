import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  displayName: { type: String },
  role: { type: String, enum: ['artist', 'buyer'], default: 'buyer' },
  disabilityType: { type: String, enum: ['sourd', 'aveugle', 'moteur', 'cognitif', 'autre', 'none'], default: 'none' },
  bio: { type: String },
  photoURL: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', userSchema);

const artworkSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artistName: { type: String, required: true },
  artistId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  artistDisability: { type: String },
  imageUrl: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  colors: { type: String },
  shapes: { type: String },
  room: { type: String, enum: ['painting', 'sculpture'], default: 'painting' },
  createdAt: { type: Date, default: Date.now }
});

export const Artwork = mongoose.model('Artwork', artworkSchema);

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{
    id: String,
    title: String,
    price: Number,
    quantity: Number,
    imageUrl: String
  }],
  updatedAt: { type: Date, default: Date.now }
});

export const Cart = mongoose.model('Cart', cartSchema);

const orderSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerEmail: { type: String, required: true },
  items: [{
    id: String,
    title: String,
    price: Number,
    quantity: Number,
    imageUrl: String
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  stripePaymentIntentId: { type: String }
});

export const Order = mongoose.model('Order', orderSchema);
