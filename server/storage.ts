import { randomUUID } from "crypto";
import type { InsertOrder, Order, InsertCateringRequest, CateringRequest, InsertMocktailRequest, MocktailRequest, User, InsertUser, InsertGalleryItem, GalleryItem } from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createOrder(order: InsertOrder): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createCateringRequest(request: InsertCateringRequest): Promise<CateringRequest>;
  getCateringRequests(): Promise<CateringRequest[]>;
  getCateringRequest(id: string): Promise<CateringRequest | undefined>;
  createMocktailRequest(request: InsertMocktailRequest): Promise<MocktailRequest>;
  getMocktailRequests(): Promise<MocktailRequest[]>;
  getMocktailRequest(id: string): Promise<MocktailRequest | undefined>;
  createGalleryItem(item: InsertGalleryItem): Promise<GalleryItem>;
  getGalleryItems(): Promise<GalleryItem[]>;
  deleteGalleryItem(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private orders: Map<string, Order>;
  private cateringRequests: Map<string, CateringRequest>;
  private mocktailRequests: Map<string, MocktailRequest>;
  private galleryItems: Map<string, GalleryItem>;

  constructor() {
    this.users = new Map();
    this.orders = new Map();
    this.cateringRequests = new Map();
    this.mocktailRequests = new Map();
    this.galleryItems = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      deliveryNote: insertOrder.deliveryNote ?? null,
      preferredDateTime: insertOrder.preferredDateTime ?? null,
      orderNotes: insertOrder.orderNotes ?? null,
      status: insertOrder.status || "pending",
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createCateringRequest(insertRequest: InsertCateringRequest): Promise<CateringRequest> {
    const id = randomUUID();
    const request: CateringRequest = {
      ...insertRequest,
      id,
      mainDishOther: insertRequest.mainDishOther ?? null,
      sidesOther: insertRequest.sidesOther ?? null,
      saucesOther: insertRequest.saucesOther ?? null,
      appetizersOther: insertRequest.appetizersOther ?? null,
      dietaryRestrictions: insertRequest.dietaryRestrictions ?? null,
      additionalNotes: insertRequest.additionalNotes ?? null,
      kidsMeals: insertRequest.kidsMeals ?? null,
      isKidsParty: insertRequest.isKidsParty ?? false,
      status: insertRequest.status || "pending",
      createdAt: new Date(),
    };
    this.cateringRequests.set(id, request);
    return request;
  }

  async getCateringRequests(): Promise<CateringRequest[]> {
    return Array.from(this.cateringRequests.values()).sort(
      (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getCateringRequest(id: string): Promise<CateringRequest | undefined> {
    return this.cateringRequests.get(id);
  }

  async createMocktailRequest(insertRequest: InsertMocktailRequest): Promise<MocktailRequest> {
    const id = randomUUID();
    const request: MocktailRequest = {
      ...insertRequest,
      id,
      additionalNotes: insertRequest.additionalNotes ?? null,
      status: insertRequest.status || "pending",
      createdAt: new Date(),
    };
    this.mocktailRequests.set(id, request);
    return request;
  }

  async getMocktailRequests(): Promise<MocktailRequest[]> {
    return Array.from(this.mocktailRequests.values()).sort(
      (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getMocktailRequest(id: string): Promise<MocktailRequest | undefined> {
    return this.mocktailRequests.get(id);
  }

  async createGalleryItem(insertItem: InsertGalleryItem): Promise<GalleryItem> {
    const id = randomUUID();
    const item: GalleryItem = {
      ...insertItem,
      id,
      description: insertItem.description ?? null,
      eventType: insertItem.eventType ?? null,
      createdAt: new Date(),
    };
    this.galleryItems.set(id, item);
    return item;
  }

  async getGalleryItems(): Promise<GalleryItem[]> {
    return Array.from(this.galleryItems.values()).sort(
      (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async deleteGalleryItem(id: string): Promise<boolean> {
    return this.galleryItems.delete(id);
  }
}

export const storage = new MemStorage();
