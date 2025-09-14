import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "./prisma";

const app = express();

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.sendStatus(401);
  }

  try {
    const user = jwt.verify(token, JWT_SECRET) as any;
    req.userId = user.userId;
    next();
  } catch (error) {
    res.sendStatus(403);
  }
};

// Auth Routes
app.post("/api/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error) {
    res.status(400).json({ error: "User already exists" });
  }
});

app.post("/api/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Workflow Routes
app.post("/api/workflow", authenticateToken, async (req, res) => {
  try {
    const { title, nodes, connections } = req.body;
    const workflow = await prisma.workflow.create({
      data: {
        title,
        nodes: JSON.stringify(nodes),
        connections: JSON.stringify(connections),
        enabled: true,
        userId: req.userId,
      },
    });
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ error: "Failed to create workflow" });
  }
});

app.get("/api/workflow", authenticateToken, async (req, res) => {
  try {
    const workflows = await prisma.workflow.findMany({
      where: { userId: req.userId },
    });
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch workflows" });
  }
});

app.get("/api/workflow/:id", authenticateToken, async (req, res) => {
  try {
    const workflow = await prisma.workflow.findFirst({
      where: { id: parseInt(req.params.id), userId: req.userId },
    });
    if (!workflow) {
      return res.status(404).json({ error: "Workflow not found" });
    }
    res.json({
      ...workflow,
      nodes: JSON.parse(workflow.nodes as string),
      connections: JSON.parse(workflow.connections as string),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch workflow" });
  }
});

app.put("/api/workflow/:id", authenticateToken, async (req, res) => {
  try {
    const { title, nodes, connections } = req.body;
    const workflow = await prisma.workflow.updateMany({
      where: { id: parseInt(req.params.id), userId: req.userId },
      data: {
        title,
        nodes: JSON.stringify(nodes),
        connections: JSON.stringify(connections),
      },
    });
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ error: "Failed to update workflow" });
  }
});

// Credentials Routes
app.post("/api/credential", authenticateToken, async (req, res) => {
  try {
    const { title, platform, data } = req.body;
    const credential = await prisma.credential.create({
      data: {
        title,
        platform,
        data: JSON.stringify(data),
        userId: req.userId,
      },
    });
    res.json(credential);
  } catch (error) {
    res.status(500).json({ error: "Failed to create credential" });
  }
});

app.get("/api/credential", authenticateToken, async (req, res) => {
  try {
    const credentials = await prisma.credential.findMany({
      where: { userId: req.userId },
      select: { id: true, title: true, platform: true, createdAt: true },
    });
    res.json(credentials);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch credentials" });
  }
});

app.delete("/api/credential/:id", authenticateToken, async (req, res) => {
  try {
    await prisma.credential.deleteMany({
      where: { id: parseInt(req.params.id), userId: req.userId },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete credential" });
  }
});

// Webhook handler
app.all("/webhook/:handler/:id", async (req, res) => {
  try {
    const { handler, id } = req.params;
    console.log(`Webhook received: ${handler}/${id}`, req.body);

    // Here you would implement the actual webhook logic
    // For now, just log and return success
    res.json({ success: true, message: "Webhook received" });
  } catch (error) {
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
