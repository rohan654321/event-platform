import express from "express";
import { Event, EventStatus } from "shared";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
app.use(express.json());

export class EventService {
  private client!: MongoClient;
  private db: any;

  constructor() {
    this.connect();
  }

  private async connect() {
    this.client = new MongoClient(process.env.MONGODB_URI!);
    await this.client.connect();
    this.db = this.client.db("event-platform");
  }

  async createEvent(eventData: Partial<Event>): Promise<Event> {
    const events = this.db.collection("events");

    const event: Event = {
      id: new ObjectId().toString(),
      title: eventData.title!,
      description: eventData.description!,
      organizerId: eventData.organizerId!,
      status: EventStatus.DRAFT,
      startDate: new Date(eventData.startDate!),
      endDate: new Date(eventData.endDate!),
      createdAt: new Date(),
      updatedAt: new Date(),
      slug: eventData.slug || "",
      tags: eventData.tags || [],
      eventType: eventData.eventType || [],
      isFeatured: eventData.isFeatured ?? false,
      isVIP: eventData.isVIP ?? false,
        registrationStart: eventData.registrationStart
      ? new Date(eventData.registrationStart)
      : (undefined as unknown as Date),

    registrationEnd: eventData.registrationEnd
      ? new Date(eventData.registrationEnd)
      : (undefined as unknown as Date),
      timezone: eventData.timezone || "UTC",
      isVirtual: eventData.isVirtual ?? false,
      currentAttendees: 0,
      currency: eventData.currency || "USD",
      images: eventData.images || [],
      isPublic: eventData.isPublic ?? true,
      requiresApproval: eventData.requiresApproval ?? false,
      averageRating: 0,
      totalReviews: 0,
    };

    await events.insertOne(event);
    return event;
  }

  async getEventById(id: string): Promise<Event | null> {
    const events = this.db.collection("events");
    return await events.findOne({ id });
  }

  async getEvents(filters: any): Promise<Event[]> {
    const events = this.db.collection("events");
    return await events.find(filters).toArray();
  }
}

const eventService = new EventService();

// Routes
app.post("/events", async (req, res) => {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/events/:id", async (req, res) => {
  try {
    const event = await eventService.getEventById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(event);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/events", async (req, res) => {
  try {
    const events = await eventService.getEvents(req.query);
    res.json(events);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default app;
