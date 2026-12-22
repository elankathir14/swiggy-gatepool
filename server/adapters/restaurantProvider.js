// Integration layer for restaurant and menu data.
// Only the demo provider is implemented. No Swiggy MCP access was available while
// building, so no MCP tool names or schemas are assumed here.
import { restaurants, menu } from './demoData.js';

const demoProvider = {
  info: { id: 'demo', live: false, label: 'Demo data · Swiggy MCP not connected' },
  async listRestaurants() {
    return restaurants;
  },
  async getMenu(restaurantId) {
    return menu.filter((item) => item.restaurantId === restaurantId);
  },
};

// To connect Swiggy MCP: inspect the real tool schemas, then implement
// listRestaurants() and getMenu() here, mapping results to the demo data shape.
const swiggyMcpProvider = {
  info: { id: 'swiggy-mcp', live: false, label: 'Swiggy MCP adapter not implemented' },
  async listRestaurants() {
    throw new Error('Swiggy MCP adapter is not implemented. Set DATA_PROVIDER=demo.');
  },
  async getMenu() {
    throw new Error('Swiggy MCP adapter is not implemented. Set DATA_PROVIDER=demo.');
  },
};

export const provider = process.env.DATA_PROVIDER === 'swiggy-mcp' ? swiggyMcpProvider : demoProvider;
