import express from 'express';
import { User, UserRole, CreateUserDto } from 'shared';
import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcrypt';

const app = express();
app.use(express.json());

export class UserService {
  private client!: MongoClient;
  private db: any;

  constructor() {
    this.connect();
  }

  private async connect() {
    this.client = new MongoClient(process.env.MONGODB_URI!);
    await this.client.connect();
    this.db = this.client.db('event-platform');
  }

  // ✅ Accept CreateUserDto instead of Partial<User>
 async createUser(userData: CreateUserDto): Promise<User> {
    if (!userData.password) throw new Error("Password is required");
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const user: User = new User({
        id: new ObjectId().toString(),
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        password: hashedPassword, // ✅ TypeScript now recognizes this
        role: userData.role,
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    await this.db.collection('users').insertOne(user);
    return user;
}



  async getUserById(id: string): Promise<User | null> {
    const users = this.db.collection('users');
    return await users.findOne({ id });
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const users = this.db.collection('users');
    updates.updatedAt = new Date();

    await users.updateOne({ id }, { $set: updates });

    const user = await this.getUserById(id);
    if (!user) throw new Error('User not found');
    return user;
  }
}

const userService = new UserService();

// Routes
app.post('/users', async (req, res) => {
  try {
    const dto = new CreateUserDto(req.body);
    const user = await userService.createUser(dto);
    res.status(201).json(user);
  } catch (error: unknown) {
    if (error instanceof Error) res.status(400).json({ error: error.message });
    else res.status(400).json({ error: 'Unknown error' });
  }
});

app.get('/users/:id', async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error: unknown) {
    if (error instanceof Error) res.status(400).json({ error: error.message });
    else res.status(400).json({ error: 'Unknown error' });
  }
});

app.put('/users/:id', async (req, res) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    res.json(user);
  } catch (error: unknown) {
    if (error instanceof Error) res.status(400).json({ error: error.message });
    else res.status(400).json({ error: 'Unknown error' });
  }
});

export default app;
