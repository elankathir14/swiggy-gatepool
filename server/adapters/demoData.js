// Fictional demonstration data. These are not real restaurants, ratings or prices.
export const restaurants = [
  { id: 'r1', name: 'Campus Biryani House (demo)', cuisine: 'Biryani · South Indian', rating: 4.3, emoji: '🍛' },
  { id: 'r2', name: 'Dosa Corner (demo)', cuisine: 'Tiffin · Vegetarian', rating: 4.5, emoji: '🥞' },
  { id: 'r3', name: 'Night Owl Rolls (demo)', cuisine: 'Rolls · Fast food', rating: 4.1, emoji: '🌯' },
  { id: 'r4', name: 'Karur Juice Stop (demo)', cuisine: 'Juices · Desserts', rating: 4.4, emoji: '🥤' },
];

const item = (id, restaurantId, name, price, emoji, description) => ({ id, restaurantId, name, price, emoji, description });

export const menu = [
  item('m1', 'r1', 'Chicken biryani', 140, '🍛', 'Single portion with raita'),
  item('m2', 'r1', 'Veg biryani', 100, '🍚', 'Seasonal vegetables and raita'),
  item('m3', 'r1', 'Chicken 65', 110, '🍗', 'Six spicy pieces'),
  item('m4', 'r2', 'Masala dosa', 70, '🥞', 'Potato filling, sambar and chutney'),
  item('m5', 'r2', 'Idli (4 pieces)', 45, '⚪', 'Soft idli with sambar'),
  item('m6', 'r2', 'Podi uttapam', 80, '🫓', 'Thick uttapam with podi'),
  item('m7', 'r3', 'Paneer roll', 90, '🌯', 'Paneer tikka in a paratha wrap'),
  item('m8', 'r3', 'Egg roll', 70, '🥚', 'Double egg with onions'),
  item('m9', 'r3', 'French fries', 75, '🍟', 'Salted, with dip'),
  item('m10', 'r4', 'Rose milk', 40, '🥛', 'Chilled'),
  item('m11', 'r4', 'Mango shake', 70, '🥭', 'Thick shake'),
  item('m12', 'r4', 'Fruit bowl', 60, '🍓', 'Mixed cut fruit'),
];
