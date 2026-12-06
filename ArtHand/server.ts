import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import nodemailer from "nodemailer";
import { User, Artwork, Cart, Order } from "./src/models/Schemas.js";
import { validateRegistration, computeSubtotal, canCancelOrder, buildSaleNotification } from "./src/lib/business.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/arthand";
const JWT_SECRET = process.env.JWT_SECRET || "arthand_secret_key_123";

// Swagger definition
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ArtHand API",
      version: "1.0.0",
      description: "API de la plateforme ArtHand - L'art sans barrières",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
  },
  apis: ["./server.ts"], 
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch(err => console.error("MongoDB connection error:", err));

let stripeClient: Stripe | null = null;
function getStripe() {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      console.warn("STRIPE_SECRET_KEY is missing. Stripe features will be disabled.");
    }
    stripeClient = new Stripe(key || "sk_test_mock", {
      apiVersion: "2024-06-20" as any,
    });
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // SWAGGER UI
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  /**
   * @openapi
   * /api/auth/login:
   *   post:
   *     description: Connexion utilisateur
   *     responses:
   *       200:
   *         description: Succès
   */
  const authMiddleware = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Non autorisé" });
    }
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({ error: "Token invalide" });
    }
  };

  // AUTH ROUTES
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, displayName, role, disabilityType } = req.body;
      
      // Règles du cahier des charges : rôle valide, type de handicap obligatoire pour un artiste
      const validationError = validateRegistration({ email, password, role, disabilityType });
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "Cet email est déjà utilisé" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new User({
        email,
        password: hashedPassword,
        displayName: displayName || email.split('@')[0],
        role: role || 'buyer',
        disabilityType: disabilityType || 'none'
      });

      await newUser.save();
      console.log(`[AUTH] User registered: ${email}`);
      
      res.status(201).json({ message: "Inscription réussie", userId: newUser._id });
    } catch (error: any) {
      console.error("Register error:", error);
      res.status(500).json({ error: error.message || "Erreur serveur" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user) {
        return res.status(401).json({ error: "Email ou mot de passe incorrect" });
      }

      if (!(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Email ou mot de passe incorrect" });
      }

      const token = jwt.sign(
        { uid: user._id, role: user.role, email: user.email },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      const userObj = user.toObject();
      delete userObj.password;
      res.json({ token, user: { ...userObj, uid: user._id } });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ error: error.message || "Erreur serveur" });
    }
  });

  app.get("/api/auth/me", authMiddleware, async (req: any, res) => {
    try {
      const user = await User.findById(req.user.uid).select("-password");
      if (!user) {
        return res.status(404).json({ error: "Utilisateur non trouvé" });
      }
      res.json({ ...user.toObject(), uid: user._id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch("/api/auth/profile", authMiddleware, async (req: any, res) => {
    try {
      const { disabilityType, displayName, bio } = req.body;
      const user = await User.findById(req.user.uid);
      if (!user) {
        return res.status(404).json({ error: "Utilisateur non trouvé" });
      }

      if (disabilityType) user.disabilityType = disabilityType;
      if (displayName) user.displayName = displayName;
      if (bio !== undefined) user.bio = bio;

      await user.save();
      
      const userObj = user.toObject();
      delete userObj.password;
      res.json({ ...userObj, uid: user._id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ARTWORKS
  app.delete("/api/artworks/:id", authMiddleware, async (req: any, res) => {
    try {
      const artwork = await Artwork.findById(req.params.id);
      if (!artwork) return res.status(404).json({ error: "Œuvre non trouvée" });
      
      // Check ownership
      if (artwork.artistId.toString() !== req.user.uid) {
        return res.status(403).json({ error: "Vous n'êtes pas autorisé à supprimer cette œuvre" });
      }

      await artwork.deleteOne();
      res.json({ message: "Œuvre supprimée avec succès" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch("/api/artworks/:id", authMiddleware, async (req: any, res) => {
    try {
      const artwork = await Artwork.findById(req.params.id);
      if (!artwork) return res.status(404).json({ error: "Œuvre non trouvée" });

      if (artwork.artistId.toString() !== req.user.uid) {
        return res.status(403).json({ error: "Vous n'êtes pas autorisé à modifier cette œuvre" });
      }

      const updates = req.body;
      Object.keys(updates).forEach(key => {
        (artwork as any)[key] = updates[key];
      });

      await artwork.save();
      res.json(artwork);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/artworks", async (req, res) => {
    try {
      const artworks = await Artwork.find();
      res.json(artworks);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/artworks/:id", async (req, res) => {
    try {
      const artwork = await Artwork.findById(req.params.id);
      if (!artwork) return res.status(404).json({ error: "Œuvre non trouvée" });
      res.json(artwork);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/artworks", authMiddleware, async (req: any, res) => {
    try {
      const { title, price, description, room, colors, shapes, imageUrl } = req.body;
      const user = await User.findById(req.user.uid);
      if (!user || user.role !== "artist") {
        return res.status(403).json({ error: "Seuls les artistes peuvent publier des œuvres" });
      }

      const artwork = new Artwork({
        title,
        artistName: user.displayName,
        artistId: user._id,
        artistDisability: user.disabilityType,
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800",
        price,
        description,
        room: room || "painting",
        colors,
        shapes
      });

      await artwork.save();
      res.status(201).json(artwork);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/artist/artworks", authMiddleware, async (req: any, res) => {
    try {
      const artworks = await Artwork.find({ artistId: req.user.uid });
      res.json(artworks);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/artist/orders", authMiddleware, async (req: any, res) => {
     try {
       // Find orders that contain artworks from this artist
       // In a real app we might want to split orders by artist, 
       // but here we just check if any item in the order has an artistId matching the current user's artwork.
       // For simplicity, we'll just return all orders for now or filter them.
       const orders = await Order.find({ "items.artistId": req.user.uid });
       res.json(orders);
     } catch (err: any) {
       res.status(500).json({ error: err.message });
     }
  });

  // API Route for Stripe
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, currency = "eur" } = req.body;
      const key = process.env.STRIPE_SECRET_KEY;
      
      if (!key || key.includes("mock") || key === "") {
        console.log("[STRIPE MOCK] Creating mock payment intent for:", amount);
        return res.json({ 
          clientSecret: "pi_mock_secret_" + Math.random().toString(36).substring(7),
          isMock: true
        });
      }

      const stripe = getStripe();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency,
        automatic_payment_methods: { enabled: true },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
       console.error("Stripe error:", error);
       res.status(500).json({ error: error.message || "Stripe error" });
    }
  });

  // CART ROUTES
  app.get("/api/cart", authMiddleware, async (req: any, res) => {
    try {
      const cart = await Cart.findOne({ userId: req.user.uid });
      if (!cart) {
        return res.json({ items: [] });
      }
      res.json(cart);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/cart", authMiddleware, async (req: any, res) => {
    try {
      const { items } = req.body;
      await Cart.findOneAndUpdate(
        { userId: req.user.uid },
        { items, updatedAt: new Date() },
        { upsert: true, new: true }
      );
      res.json({ status: "success" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ORDER ROUTES
  app.post("/api/orders", authMiddleware, async (req: any, res) => {
    try {
      const { items, stripePaymentIntentId } = req.body;
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Le panier est vide" });
      }
      // Le total est recalculé côté serveur (on ne fait pas confiance au montant envoyé par le navigateur)
      const total = computeSubtotal(items);
      const newOrder = new Order({
        buyerId: req.user.uid,
        buyerEmail: req.user.email,
        items,
        total,
        stripePaymentIntentId
      });
      await newOrder.save();
      // Notification de vente pour chaque artiste (affichée dans la console dans cette version)
      for (const item of items) {
        console.log(`[NOTIFICATION ARTISTE] ${buildSaleNotification(item.title)}`);
      }
      res.status(201).json(newOrder);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/orders", authMiddleware, async (req: any, res) => {
    try {
      const orders = await Order.find({ buyerId: req.user.uid }).sort({ createdAt: -1 });
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/orders/:id", authMiddleware, async (req: any, res) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ error: "Commande non trouvée" });
      
      if (order.buyerId.toString() !== req.user.uid) {
        return res.status(403).json({ error: "Accès refusé" });
      }

      if (!canCancelOrder(order.status)) {
        return res.status(400).json({ error: "Seules les commandes en attente peuvent être annulées" });
      }

      order.status = 'cancelled';
      await order.save();
      res.json({ message: "Commande annulée" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // NOTIFICATIONS PUSH (FCM) — simulées dans cette version : les routes existent,
  // l'envoi réel nécessite un projet Firebase et un compte de service (voir README).
  app.post("/api/push/register", authMiddleware, async (req: any, res) => {
    console.log(`[FCM MOCK] Registering token for user ${req.user.uid}`);
    res.json({ status: "ok" });
  });

  app.post("/api/push/send", async (req, res) => {
    const { userId, title, body } = req.body;
    console.log(`[FCM MOCK] Sending push to ${userId}: ${title} - ${body}`);
    res.json({ status: "ok" });
  });

  // EMAIL DE CONFIRMATION (Mailtrap)
  // Si MAILTRAP_USER et MAILTRAP_PASS sont définis dans .env, l'e-mail est réellement envoyé
  // dans la boîte de test Mailtrap. Sinon, l'envoi est simulé (affiché dans la console).
  const mailer = process.env.MAILTRAP_USER && process.env.MAILTRAP_PASS
    ? nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST || "sandbox.smtp.mailtrap.io",
        port: Number(process.env.MAILTRAP_PORT || 2525),
        auth: { user: process.env.MAILTRAP_USER, pass: process.env.MAILTRAP_PASS },
      })
    : null;

  app.post("/api/send-confirmation-email", async (req, res) => {
    const { email, orderId, amount } = req.body;
    if (!email) return res.status(400).json({ error: "Email manquant" });

    if (!mailer) {
      console.log(`[MAILTRAP SIMULÉ] Confirmation à ${email} pour la commande ${orderId} (Total : ${amount}€)`);
      return res.json({ status: "simulated" });
    }

    try {
      await mailer.sendMail({
        from: '"ArtHand" <no-reply@arthand.app>',
        to: email,
        subject: `Confirmation de votre commande ${orderId}`,
        text: `Merci pour votre achat sur ArtHand !\n\nCommande : ${orderId}\nMontant : ${amount} €\n\nVotre achat soutient directement un artiste en situation de handicap.`,
        html: `<h2>Merci pour votre achat sur ArtHand 🎨</h2>
               <p><strong>Commande :</strong> ${orderId}<br/><strong>Montant :</strong> ${amount} €</p>
               <p>Votre achat soutient directement un artiste en situation de handicap.</p>`,
      });
      res.json({ status: "sent" });
    } catch (err: any) {
      console.error("Erreur d'envoi Mailtrap :", err.message);
      res.status(500).json({ error: "L'e-mail n'a pas pu être envoyé" });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "ArtHand" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
