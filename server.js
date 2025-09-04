// server.js - Humara Head Chef

// Chef apne saare tools nikal raha hai
require('dotenv').config(); // Tijori kholi jisme keys hain
const express = require('express'); // Chulha aur counter set kiya
const { createClient } = require('@supabase/supabase-js'); // Manager se baat karne wala phone nikala
const cors = require('cors'); // Permission slip nikali

const app = express();
app.use(cors()); // Darwaze pe permission slip laga di taaki Waiter (frontend) aa sake
app.use(express.json()); // Chef ne bola, 'Main JSON bhasha me order samjhunga'

// Manager ke office ka number dial kiya (tijori se nikal ke)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("FATAL ERROR: Supabase URL or Key is missing.");
  console.error("Please make sure you have a .env file in the 'anabflix-backend' folder with your SUPABASE_URL and SUPABASE_ANON_KEY.");
  process.exit(1); // Stop the server if config is missing
}

const supabase = createClient(supabaseUrl, supabaseKey);

// --- CHEF KI RECIPE BOOK ---

// Middleware to protect routes and verify the ID Card (JWT)
const authMiddleware = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = user;
    next();
};


// Recipe 1: Naya Customer Aaya (Sign Up)
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body; // Waiter se order liya
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }
    const { data, error } = await supabase.auth.signUp({ email, password }); // Phone karke Manager ko bataya
    if (error) throw error; // Agar Manager ne mana kiya, toh error
    res.status(200).json({ user: data.user, session: data.session }); // Sab theek hai, Waiter ko customer ka ID Card (JWT) de diya
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Recipe 2: Purana Customer Aaya (Sign In)
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body; // Waiter se order liya
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password }); // Phone karke Manager se pucha
    if (error) throw error; // Agar Manager ne bola 'nahi jaanta isko', toh error
    res.status(200).json({ user: data.user, session: data.session }); // Sab theek hai, Waiter ko customer ka ID Card (JWT) de diya
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Recipe 3: Google wala Customer Aaya (Google Sign In)
app.post('/api/auth/google-signin', async (req, res) => {
  try {
    const { id_token } = req.body; // Waiter se Google ka special token liya
    if (!id_token) {
        return res.status(400).json({ error: 'Google ID Token is required.' });
    }
    const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: id_token }); // Manager se verify karwaya
    if (error) throw error;
    res.status(200).json({ user: data.user, session: data.session }); // Sab theek hai, Waiter ko customer ka ID Card (JWT) de diya
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Recipe 4: ID Card Check Karna (Verify Token for session persistence)
app.get('/api/auth/me', authMiddleware, (req, res) => {
    // If authMiddleware passes, the user is valid.
    res.status(200).json(req.user);
});


// Kitchen kholne ka time
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`ANABflix Kitchen is OPEN and ready for orders on port ${PORT}`);
});