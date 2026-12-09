import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Artwork } from './src/models/Schemas.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/arthand";

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing data
    await User.deleteMany({});
    await Artwork.deleteMany({});
    console.log("Cleared existing data.");

    // Create Artist
    const artistPassword = await bcrypt.hash('artist123', 10);
    const artist = new User({
      email: 'artist@arthand.com',
      password: artistPassword,
      displayName: 'Marc l\'Artiste',
      role: 'artist',
      disabilityType: 'sourd',
      bio: 'Artiste peintre passionné par les textures et les couleurs vibrantes.'
    });
    await artist.save();

    // Create Buyer
    const buyerPassword = await bcrypt.hash('buyer123', 10);
    const buyer = new User({
      email: 'buyer@arthand.com',
      password: buyerPassword,
      displayName: 'Jean l\'Acheteur',
      role: 'buyer',
      disabilityType: 'none',
    });
    await buyer.save();

    console.log("Users created.");

    // Create Artworks
    const artworks = [
      {
        title: 'Éclats de Silence',
        artistName: artist.displayName,
        artistId: artist._id,
        artistDisability: 'sourd',
        imageUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=800&auto=format&fit=crop',
        price: 450,
        description: 'Une exploration visuelle des émotions intérieures à travers des contrastes de bleu et d\'or.',
        colors: 'Bleu, Or, Blanc',
        shapes: 'Abstrait, Géométrique',
        room: 'painting'
      },
      {
        title: 'Visions Intérieures',
        artistName: artist.displayName,
        artistId: artist._id,
        artistDisability: 'sourd',
        imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&auto=format&fit=crop',
        price: 320,
        description: 'Une œuvre qui capture la perception du monde sans le son.',
        colors: 'Rouge, Noir, Gris',
        shapes: 'Organique',
        room: 'painting'
      },
      {
        title: 'Sereinité',
        artistName: artist.displayName,
        artistId: artist._id,
        artistDisability: 'sourd',
        imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?w=800&auto=format&fit=crop',
        price: 500,
        description: 'Le calme absolu matérialisé par des coups de pinceaux amples.',
        colors: 'Vert, Beige',
        shapes: 'Paysage',
        room: 'painting'
      },
      {
        title: 'Lumière d\'Opale',
        artistName: artist.displayName,
        artistId: artist._id,
        artistDisability: 'sourd',
        imageUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=800&auto=format&fit=crop',
        price: 280,
        description: 'Jeu de lumière sur une surface texturée.',
        colors: 'Pastel',
        shapes: 'Minimaliste',
        room: 'painting'
      },
      {
        title: 'Rythme Visuel',
        artistName: artist.displayName,
        artistId: artist._id,
        artistDisability: 'sourd',
        imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&auto=format&fit=crop',
        price: 600,
        description: 'La musique des couleurs qui danse sur la toile.',
        colors: 'Multicolore',
        shapes: 'Dynamique',
        room: 'painting'
      }
    ];

    await Artwork.insertMany(artworks);
    console.log("Artworks created.");

    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seed();
