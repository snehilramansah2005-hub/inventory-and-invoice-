import { InventoryItem } from "./types";

export const APP_NAME = "HardwarePro";

export const CATEGORIES = [
  "Fasteners",
  "Hand Tools",
  "Power Tools",
  "Plumbing",
  "Electrical",
  "Safety Gear",
  "Adhesives",
  "Other"
];

export const MOCK_INVENTORY: InventoryItem[] = [
  {
    id: "1",
    name: "Hex Bolt M6 x 20mm",
    sku: "HB-M6-20",
    category: "Fasteners",
    quantity: 1500,
    price: 0.15,
    minStockLevel: 200,
    description: "High tensile steel hex bolt, zinc plated.",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "2",
    name: "Adjustable Wrench 8-inch",
    sku: "WR-ADJ-8",
    category: "Hand Tools",
    quantity: 45,
    price: 12.50,
    minStockLevel: 10,
    description: "Drop forged carbon steel with chrome finish.",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "3",
    name: "Stainless Steel Washer M6",
    sku: "WA-SS-M6",
    category: "Fasteners",
    quantity: 5000,
    price: 0.05,
    minStockLevel: 1000,
    description: "Marine grade stainless steel washer.",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "4",
    name: "Claw Hammer 16oz",
    sku: "HM-CL-16",
    category: "Hand Tools",
    quantity: 20,
    price: 18.99,
    minStockLevel: 5,
    description: "Fiberglass handle with anti-slip grip.",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "5",
    name: "Cordless Drill 18V",
    sku: "PT-DR-18",
    category: "Power Tools",
    quantity: 8,
    price: 89.00,
    minStockLevel: 3,
    description: "Compact driver with 2 batteries included.",
    lastUpdated: new Date().toISOString()
  }
];