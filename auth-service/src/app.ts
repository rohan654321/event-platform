// auth-service/src/app.ts
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, BaseEntity } from 'shared';


const app = express();
app.use(express.json());

// In-memory store (replace with Redis in production)
const sessions = new Map();

interface AuthResponse {
  token: string;
  user: User;
}

export class AuthService {
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Validate user against user service
      const userResponse = await fetch(`${process.env.USER_SERVICE_URL}/users/email/${email}`);
      if (!userResponse.ok) throw new Error('Invalid credentials');
      
      const userData = await userResponse.json();
      
      // Create User instance from response
      const user: User = new User(userData);
      
      // Verify password
      const isValid = await bcrypt.compare(password, userData.password);
      if (!isValid) throw new Error('Invalid credentials');
      
      // Generate JWT
      const token = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET!,
        { expiresIn: '24h' }
      );
      
      // Store session
      sessions.set(user.id, { token, lastActivity: new Date() });
      
      return { token, user };
    } catch (error) {
      throw new Error(`Login failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return jwt.verify(token, process.env.JWT_SECRET!);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async logout(userId: string): Promise<void> {
    sessions.delete(userId);
  }
}

const authService = new AuthService();

// Routes
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

app.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    const decoded = await authService.verifyToken(token);
    res.json({ valid: true, user: decoded });
  } catch (error: any) {
    res.status(401).json({ valid: false, error: error.message });
  }
});

app.post('/logout', async (req, res) => {
  try {
    const { userId } = req.body;
    await authService.logout(userId);
    res.json({ message: 'Logged out successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'auth-service',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Auth service running on port ${PORT}`);
});

export default app;