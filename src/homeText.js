// Words on the home page. Only say what the app really does.
export const PLAY = 'https://play.google.com/store/apps/details?id=com.univerin.app';

export const chapters = [
  { title: 'How your order reaches you', text: 'Scroll down and follow one order across the town: from the restaurant to your door.' },
  { title: 'The kitchen gets to work', text: 'The restaurant accepts your order and tells you how long cooking will take.', card: ['Order progress', 'Preparing your food'] },
  { title: 'Watch it cross the town', text: 'Your delivery partner picks up the food and you follow the ride on the map.', card: ['Estimated delivery', null] },
  { title: 'Safe at your door, with your own OTP', text: 'Share your six-digit OTP when the food is in your hands. That closes the order.', card: ['Your delivery OTP', '482716'] },
];

export const foods = [
  ['biryani', 'Biryani', '#ffd9b5'], ['fast_food', 'Burgers', '#ffe59c'], ['cakes', 'Cakes', '#ffc9d8'],
  ['meals', 'Meals', '#ffe0c2'], ['coffee', 'Coffee', '#d9d0ff'], ['juices', 'Juices', '#c9efbd'],
];

export const shopPoints = [
  ['Orders are read aloud', 'The app speaks each new order, so the kitchen can keep cooking.'],
  ['Receipts print by Bluetooth', 'Connect a receipt printer and print every order as it comes.'],
  ['Offers you control', 'Make an offer for delivery or dine-in and end it whenever you like.'],
  ['Clear earnings', 'See what you will receive on each order, not only the total.'],
];

export const ridePoints = ['You choose the days and hours you work', 'You can call the shop or the customer from the order', 'Your earnings are listed delivery by delivery'];

// "What's waiting for you on the app" (founder, 25 Dec 2026). Only what the app really does; `soon` is shown as Coming soon.
export const features = [
  ['repeat', 'Order again in one tap', 'Your last orders are on the home screen. Tap once and they are back in the cart.'],
  ['search', 'Search inside every shop', 'Find the dish you want in a big menu in seconds, by name or category.'],
  ['map', 'Follow the ride live', 'See your delivery partner on the map, with the minutes left.'],
  ['shield', 'Your own delivery code', 'The order closes only when you share your six-digit code at the door.'],
  ['tag', 'Offers from your town', 'Restaurant offers and coupons, with “You saved” shown on every bill.'],
  ['language', 'Telugu or English', 'Use the whole app in the language you are most comfortable with.'],
  ['shops', 'Many shops, one payment', 'Biryani from one shop and a cake from another, paid together.', true],
  ['gift', 'Rewards and birthday treats', 'Rewards for regular orders, a birthday offer and a gift for inviting friends.', true],
];

// Why UNIVERIN (founder, 28 Dec 2026): our USPs, in place of the feature list. [big word, title, text, colour]
export const usps = [
  ['₹0', 'Free delivery', 'No delivery charge on orders in your town, within 6 km.', '#ffe9d6'],
  ['₹0', 'Zero platform fee', 'No extra fee on your bill. You pay only for the food and its taxes.', '#e3f0ff'],
  ['Low', 'Low commission', 'Restaurants pay a small commission, so the shops of your town keep fair prices.', '#e6f7ea'],
];

// Our products (founder, 28 Dec 2026): UNIVERIN, HospiJunction and software solutions, with the founder's words.
export const products = [
  { key: 'univerin', name: 'UNIVERIN', text: 'Food and shops from your own town, delivered by a partner from your town.', link: PLAY, cta: 'Get the app' },
  { key: 'hospi', name: 'HospiJunction', text: 'UNIVERIN’s healthcare platform for easy hospital appointments, doctor consultations and hassle-free healthcare access. Book your doctor in 30 seconds.', link: 'https://hospijunction.com', cta: 'Visit HospiJunction' },
  { key: 'software', name: 'Software solutions', text: 'We build custom mobile apps, websites and software tailored to each business’s needs, helping it grow through technology and innovation.', link: 'mailto:support@univerin.in?subject=Software%20solutions', cta: 'Talk to us' },
];

// Social media pages: add a [name, url] when the founder gives the link; an empty list shows nothing.
export const socials = [];
