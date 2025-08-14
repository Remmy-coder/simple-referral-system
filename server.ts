import path from "path"
import express, { type Request, type Response } from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
app.use(express.static('public'));

type User = {
  id: number;
  name: string;
  email: string;
  referralCode: string;
  points: number;
};

type RegisterRequestBody = {
  name: string;
  email: string;
  referralCode?: string;
};

let users: User[] = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', referralCode: 'ALI123', points: 20 },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', referralCode: 'BOB456', points: 30 },
  { id: 3, name: 'Carol Davis', email: 'carol@example.com', referralCode: 'CAR789', points: 10 },
];

let nextId = 4;

app.get('/api/users', (_req: Request, res: Response<User[]>) => {
  res.json(users);
});

app.post('/api/register', (req: Request<{}, {}, RegisterRequestBody>, res: Response) => {
  const { name, email, referralCode } = req.body;

  const validationErrors = validateInput(name, email);
  if (validationErrors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: validationErrors });
  }

  const existingUser = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (existingUser) return res.status(400).json({ error: 'Email already registered' });

  const newUser: User = {
    id: nextId++,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    referralCode: generateReferralCode(),
    points: 0,
  };

  let referrerMessage = '';
  if (referralCode?.trim()) {
    const referrer = users.find(u => u.referralCode === referralCode.trim().toUpperCase());
    if (referrer) {
      referrer.points += 10;
      referrerMessage = ` Referrer ${referrer.name} earned 10 points!`;
    } else {
      return res.status(400).json({ error: 'Invalid referral code provided' });
    }
  }

  users.push(newUser);
  res.status(201).json({ message: `User registered successfully!${referrerMessage}`, user: newUser });
});

app.get('/api/users/:referralCode', (req: Request<{ referralCode: string }>, res: Response<User | { error: string }>) => {
  const { referralCode } = req.params;

  if (!referralCode?.trim()) return res.status(400).json({ error: 'Referral code is required' });

  const user = users.find(u => u.referralCode === referralCode.trim().toUpperCase());
  if (!user) return res.status(404).json({ error: 'User not found with this referral code' });

  res.json(user);
});

app.get(
  '/',
  (req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
);

app.listen(PORT, () => {
  console.log(`🚀 Referral System server running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard available at http://localhost:${PORT}`);
});

function generateReferralCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return users.some(u => u.referralCode === result) ? generateReferralCode() : result;
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateInput(name: string, email: string): string[] {
  const errors: string[] = [];
  if (!name?.trim()) errors.push('Name is required and must be a non-empty string');
  if (!email?.trim()) errors.push('Email is required and must be a non-empty string');
  else if (!validateEmail(email.trim())) errors.push('Email must be a valid email address');
  return errors;
}

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

