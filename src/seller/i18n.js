import { useEffect, useState } from 'react';

// Telugu for the seller web (founder, 24 Dec 2026). Keys are the English text, so a missing
// translation simply shows English. {n} style parts are filled in by t().
const TE = {
  // Login
  'Seller login': 'సెల్లర్ లాగిన్',
  'Manage orders and print order slips from your computer.': 'మీ కంప్యూటర్ నుండి ఆర్డర్లు చూసుకోండి, ఆర్డర్ స్లిప్ ప్రింట్ తీసుకోండి.',
  'Mobile number': 'మొబైల్ నంబర్',
  '10-digit number': '10 అంకెల నంబర్',
  'Send OTP': 'OTP పంపండి',
  'Sending…': 'పంపుతున్నాం…',
  'OTP sent to +91 {n}': '+91 {n} కి OTP పంపాం',
  'Log in': 'లాగిన్',
  'Checking…': 'చెక్ చేస్తున్నాం…',
  'Change number': 'నంబర్ మార్చండి',
  'Enter your 10-digit mobile number.': 'మీ 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి.',
  'Enter the 6-digit OTP.': '6 అంకెల OTP ఇవ్వండి.',
  'This number is not a restaurant account. Please use the number you use in the UNIVERIN seller app.': 'ఈ నంబర్ రెస్టారెంట్ అకౌంట్ కాదు. UNIVERIN సెల్లర్ యాప్‌లో వాడే నంబర్ ఇవ్వండి.',
  // Top bar and pages
  'Shop open': 'షాప్ ఓపెన్',
  'Shop closed': 'షాప్ క్లోజ్',
  'Turn on order sound': 'ఆర్డర్ సౌండ్ ఆన్ చేయండి',
  'Sound on': 'సౌండ్ ఆన్',
  'Printer': 'ప్రింటర్',
  'Log out': 'లాగ్ అవుట్',
  'Orders': 'ఆర్డర్లు',
  'Menu': 'మెనూ',
  'Shop & timings': 'షాప్ & టైమింగ్స్',
  'Earnings': 'సంపాదన',
  'Insights': 'ఇన్‌సైట్స్',
  'Offers': 'ఆఫర్లు',
  'Agreement': 'అగ్రిమెంట్',
  'Notifications': 'నోటిఫికేషన్లు',
  'Help': 'సహాయం',
  'Reports': 'రిపోర్ట్స్',
  'Close the shop? Buyers cannot order until you open it again.': 'షాప్ క్లోజ్ చేయాలా? మళ్ళీ ఓపెన్ చేసే వరకు కస్టమర్లు ఆర్డర్ చేయలేరు.',
  'Log out from this computer?': 'ఈ కంప్యూటర్ నుండి లాగ్ అవుట్ చేయాలా?',
  // Banners
  '{n} new order(s) waiting. Click to open.': '{n} కొత్త ఆర్డర్(లు) వేచి ఉన్నాయి. ఓపెన్ చేయడానికి క్లిక్ చేయండి.',
  'Click "Turn on order sound" once, so this page can ring for new orders. Keep this page open.': 'కొత్త ఆర్డర్లకు సౌండ్ రావాలంటే "ఆర్డర్ సౌండ్ ఆన్ చేయండి" ఒకసారి నొక్కండి. ఈ పేజీ ఓపెన్‌లో ఉంచండి.',
  'No connection to UNIVERIN. Trying again… New orders will appear when it connects.': 'UNIVERIN కి కనెక్షన్ లేదు. మళ్ళీ ప్రయత్నిస్తున్నాం… కనెక్ట్ అయ్యాక కొత్త ఆర్డర్లు వస్తాయి.',
  'NO INTERNET for {n} minute(s). You may be missing orders. Check the internet or use the seller app on your phone.': '{n} నిమిషాలుగా ఇంటర్నెట్ లేదు. ఆర్డర్లు మిస్ అవుతుండొచ్చు. ఇంటర్నెట్ చెక్ చేయండి లేదా ఫోన్‌లో సెల్లర్ యాప్ వాడండి.',
  'Internet is back.': 'ఇంటర్నెట్ వచ్చింది.',
  // Printer setup
  'Any printer connected to this computer works. Choose your paper, then try a test print.': 'ఈ కంప్యూటర్‌కి కనెక్ట్ అయిన ఏ ప్రింటర్ అయినా పనిచేస్తుంది. పేపర్ సైజ్ ఎంచుకుని టెస్ట్ ప్రింట్ చేయండి.',
  'Paper': 'పేపర్',
  'Test print': 'టెస్ట్ ప్రింట్',
  'Open the print window by itself when I accept an order': 'ఆర్డర్ యాక్సెప్ట్ చేయగానే ప్రింట్ విండో ఆటోమేటిక్‌గా ఓపెన్ అవ్వాలి',
  'Print without the print window (Chrome)': 'ప్రింట్ విండో లేకుండా ప్రింట్ (Chrome)',
  'Language': 'భాష',
  // Order tabs and cards
  'New': 'కొత్తవి',
  'Preparing': 'తయారవుతున్నవి',
  'On the way': 'దారిలో',
  'Delivered': 'డెలివరీ అయినవి',
  'Cancelled': 'క్యాన్సిల్',
  'Search order or item': 'ఆర్డర్ లేదా ఐటమ్ వెతకండి',
  'Loading orders…': 'ఆర్డర్లు లోడ్ అవుతున్నాయి…',
  'No new orders. This page rings when one comes.': 'కొత్త ఆర్డర్లు లేవు. ఆర్డర్ వస్తే ఈ పేజీ సౌండ్ చేస్తుంది.',
  'No orders here.': 'ఇక్కడ ఆర్డర్లు లేవు.',
  'Accept now, the buyer is waiting': 'ఇప్పుడే యాక్సెప్ట్ చేయండి, కస్టమర్ వేచి ఉన్నారు',
  'Accept within {n}': '{n} లోపు యాక్సెప్ట్ చేయండి',
  'Print': 'ప్రింట్',
  'Print the order slip': 'ఆర్డర్ స్లిప్ ప్రింట్',
  '{n} item(s)': '{n} ఐటమ్(లు)',
  'Paid online': 'ఆన్‌లైన్ పేమెంట్',
  'Cash on delivery': 'క్యాష్ ఆన్ డెలివరీ',
  'You earned {n}': 'మీ సంపాదన {n}',
  'Pickup code for the delivery partner:': 'డెలివరీ పార్ట్‌నర్ కోసం పికప్ కోడ్:',
  'Food is ready. Waiting for pickup': 'ఫుడ్ రెడీ. పికప్ కోసం వేచి ఉంది',
  'Food ready now': 'ఫుడ్ ఇప్పుడే రెడీ',
  'Food ready in {n} min': '{n} నిమిషాల్లో ఫుడ్ రెడీ',
  '+5 min': '+5 నిమి.',
  'Finding a delivery partner…': 'డెలివరీ పార్ట్‌నర్ కోసం చూస్తున్నాం…',
  'On the way with': 'తీసుకెళ్తున్నారు:',
  'Coming to pick up:': 'పికప్‌కి వస్తున్నారు:',
  'Ready in': 'రెడీ అయ్యే సమయం',
  '{n} min': '{n} నిమి.',
  'Accept and start cooking': 'యాక్సెప్ట్ చేసి వంట మొదలుపెట్టండి',
  'Please wait…': 'దయచేసి ఆగండి…',
  'Reject': 'రిజెక్ట్',
  'Why are you rejecting? The buyer sees this.': 'ఎందుకు రిజెక్ట్ చేస్తున్నారు? కస్టమర్‌కి కనిపిస్తుంది.',
  'Item out of stock': 'ఐటమ్ స్టాక్ లేదు',
  'Kitchen is too busy': 'కిచెన్ చాలా బిజీ',
  'Shop is closed': 'షాప్ క్లోజ్',
  'Cannot deliver to this area': 'ఈ ఏరియాకి డెలివరీ కుదరదు',
  'Keep the order': 'ఆర్డర్ ఉంచండి',
  'Food ready': 'ఫుడ్ రెడీ',
  'Is the food packed and ready for pickup?': 'ఫుడ్ ప్యాక్ చేసి పికప్‌కి రెడీగా ఉందా?',
  'Just now': 'ఇప్పుడే',
  '{n} min ago': '{n} నిమి. క్రితం',
  '{n} hr ago': '{n} గం. క్రితం',
  // Reports
  'Day report and order history': 'డే రిపోర్ట్ & ఆర్డర్ హిస్టరీ',
  'From': 'నుండి',
  'To': 'వరకు',
  'Today': 'ఈరోజు',
  'Yesterday': 'నిన్న',
  'Last 7 days': 'గత 7 రోజులు',
  'Print day report': 'డే రిపోర్ట్ ప్రింట్',
  'Download Excel': 'Excel డౌన్‌లోడ్',
  'Delivered orders': 'డెలివరీ అయిన ఆర్డర్లు',
  'Food sales': 'ఫుడ్ సేల్స్',
  'You earn': 'మీకు వచ్చేది',
  'Online': 'ఆన్‌లైన్',
  'Cash': 'క్యాష్',
  'Rejected or cancelled': 'రిజెక్ట్ / క్యాన్సిల్',
  'Top items': 'ఎక్కువ అమ్ముడైనవి',
  'All orders in these dates': 'ఈ తేదీల్లోని అన్ని ఆర్డర్లు',
  'No orders in these dates.': 'ఈ తేదీల్లో ఆర్డర్లు లేవు.',
  'Accepted': 'యాక్సెప్ట్ చేశారు',
  'Rejected': 'రిజెక్ట్',
  'Time': 'సమయం',
  'Order': 'ఆర్డర్',
  'Status': 'స్టేటస్',
  'Items': 'ఐటమ్స్',
  'Food': 'ఫుడ్',
  'Payment': 'పేమెంట్',
};

const KEY = 'univerin_seller_lang';
const listeners = new Set();
let lang = (() => { try { return localStorage.getItem(KEY) || 'en'; } catch { return 'en'; } })();

export function setLang(next) {
  lang = next;
  try { localStorage.setItem(KEY, next); } catch { /* fine */ }
  listeners.forEach((f) => f(next));
}

export function t(text, vars) {
  let out = (lang === 'te' && TE[text]) || text;
  if (vars) Object.entries(vars).forEach(([k, v]) => { out = out.split(`{${k}}`).join(String(v)); });
  return out;
}

// Re-draws the page when the seller switches the language.
export function useLang() {
  const [now, setNow] = useState(lang);
  useEffect(() => { listeners.add(setNow); return () => listeners.delete(setNow); }, []);
  return now;
}
