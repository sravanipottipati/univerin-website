// Telugu for the website ordering pages (25 Dec 2026). The key is the English text; missing ones stay English.
import { useEffect, useState } from 'react';

const TE = {
  'Order food from your town': 'మీ ఊరి ఫుడ్ ఆర్డర్ చేయండి',
  'Restaurants, bakeries, cafés and juice shops near you, delivered by a partner from your town.': 'మీ దగ్గరలోని రెస్టారెంట్లు, బేకరీలు, కేఫ్‌లు, జ్యూస్ షాపులు. మీ ఊరి డెలివరీ పార్ట్‌నర్ ఇంటికి తెస్తారు.',
  'Use my location': 'నా లొకేషన్ వాడండి', 'Or type your town': 'లేదా మీ ఊరి పేరు టైప్ చేయండి', 'Show': 'చూపించు', 'Town': 'ఊరు',
  'Your current location': 'మీ ప్రస్తుత లొకేషన్', 'Shops in {town}': '{town} లో షాపులు', 'Finding you…': 'మీ లొకేషన్ చూస్తున్నాం…',
  'This browser cannot share location. Please type your town.': 'ఈ బ్రౌజర్ లొకేషన్ ఇవ్వలేదు. మీ ఊరి పేరు టైప్ చేయండి.',
  'Location is blocked. Allow location for univerin.in in the browser settings, or type your town.': 'లొకేషన్ బ్లాక్ అయింది. బ్రౌజర్ సెట్టింగ్స్‌లో univerin.in కి లొకేషన్ అనుమతి ఇవ్వండి, లేదా మీ ఊరి పేరు టైప్ చేయండి.',
  'Could not find your location. Please try again or type your town.': 'మీ లొకేషన్ దొరకలేదు. మళ్ళీ ప్రయత్నించండి లేదా ఊరి పేరు టైప్ చేయండి.',
  'Search for biryani, cake, a shop…': 'బిర్యానీ, కేక్, షాప్ కోసం వెతకండి…', 'Search': 'వెతకండి',
  'All': 'అన్నీ', 'Restaurants': 'రెస్టారెంట్లు', 'Bakeries': 'బేకరీలు', 'Cafés': 'కేఫ్‌లు', 'Juices': 'జ్యూస్‌లు',
  'Loading shops…': 'షాపులు లోడ్ అవుతున్నాయి…', 'Closed right now': 'ఇప్పుడు మూసి ఉన్నాయి', 'Closed now': 'ఇప్పుడు మూసి ఉంది', 'Opens {time}': '{time} కి తెరుస్తారు',
  'No shops deliver here yet. UNIVERIN is coming to more towns soon.': 'ఇక్కడికి ఇంకా ఏ షాప్ డెలివరీ చేయదు. UNIVERIN త్వరలో మరిన్ని ఊర్లకు వస్తోంది.',
  'Share your location or type your town to see the shops that deliver to you.': 'మీకు డెలివరీ చేసే షాపులు చూడటానికి లొకేషన్ ఇవ్వండి లేదా ఊరి పేరు టైప్ చేయండి.',
  'Nothing found for “{q}”.': '“{q}” కి ఏమీ దొరకలేదు.', 'Free delivery above {amount}': '{amount} పైన ఫ్రీ డెలివరీ',
  'Order again': 'మళ్ళీ ఆర్డర్ చేయండి', 'Add to cart': 'కార్ట్‌లో వేయండి',
  'Cart': 'కార్ట్', 'My orders': 'నా ఆర్డర్లు', 'Log out': 'లాగ్ అవుట్', 'Log out from this browser?': 'ఈ బ్రౌజర్ నుండి లాగ్ అవుట్ అవ్వాలా?', 'Log out of this browser': 'ఈ బ్రౌజర్ నుండి లాగ్ అవుట్',
  'Terms': 'నిబంధనలు', 'Refunds': 'రీఫండ్‌లు', 'Help': 'సహాయం',
  '← All shops': '← అన్ని షాపులు', 'Back to shops': 'షాపులకు వెనక్కి', 'Loading menu…': 'మెనూ లోడ్ అవుతోంది…', 'Menu': 'మెనూ', 'Veg only': 'వెజ్ మాత్రమే', 'Veg': 'వెజ్', 'Non-veg': 'నాన్-వెజ్',
  'You can look at the menu, and order when it opens.': 'మెనూ చూడొచ్చు, షాప్ తెరిచాక ఆర్డర్ చేయండి.', 'Free delivery on orders above {amount}': '{amount} పైన ఆర్డర్లకు ఫ్రీ డెలివరీ',
  'Combo:': 'కాంబో:', 'Ready in about {n} min': 'సుమారు {n} నిమిషాల్లో రెడీ', 'Not available': 'అందుబాటులో లేదు', 'ADD': 'యాడ్', 'options': 'ఆప్షన్లు',
  'This shop has no items yet.': 'ఈ షాప్‌లో ఇంకా ఐటమ్స్ లేవు.', '{n} items added': '{n} ఐటమ్స్ యాడ్ అయ్యాయి', '1 item added': '1 ఐటమ్ యాడ్ అయింది', 'View cart →': 'కార్ట్ చూడండి →',
  'Your cart has food from {a}. Start a new cart with {b}?': 'మీ కార్ట్‌లో {a} ఫుడ్ ఉంది. {b} తో కొత్త కార్ట్ మొదలుపెట్టాలా?',
  'Size': 'సైజ్', '· required': '· తప్పనిసరి', 'Type here': 'ఇక్కడ టైప్ చేయండి', 'Cancel': 'వద్దు', 'Add · {amount}': 'యాడ్ · {amount}',
  'Please choose {name}.': 'దయచేసి {name} ఎంచుకోండి.', 'Please fill {name}.': 'దయచేసి {name} నింపండి.', 'One less': 'ఒకటి తగ్గించు', 'One more': 'ఒకటి పెంచు',
  'Log in to place your order': 'ఆర్డర్ చేయడానికి లాగిన్ అవ్వండి', 'Log in to see your orders': 'మీ ఆర్డర్లు చూడటానికి లాగిన్ అవ్వండి',
  'Use the same number as the UNIVERIN app. New here? You can sign up in a few seconds.': 'UNIVERIN యాప్ లో వాడే నంబర్ వాడండి. కొత్తవారా? కొన్ని సెకన్లలో సైన్ అప్ అవ్వొచ్చు.',
  'Mobile number': 'మొబైల్ నంబర్', 'Get OTP': 'OTP పొందండి', 'Sending…': 'పంపుతున్నాం…', 'Enter your 10-digit mobile number.': 'మీ 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి.',
  'Welcome!': 'స్వాగతం!', 'is new to UNIVERIN.': 'UNIVERIN కి కొత్త నంబర్.', 'Your name': 'మీ పేరు', 'Please enter your name.': 'దయచేసి మీ పేరు ఇవ్వండి.', 'Sign up and get OTP': 'సైన్ అప్ చేసి OTP పొందండి',
  'Change number': 'నంబర్ మార్చండి', 'We sent an OTP to': 'OTP పంపాము:', 'OTP': 'OTP', 'Checking…': 'చెక్ చేస్తున్నాం…', 'Verify and continue': 'వెరిఫై చేసి కొనసాగండి', 'Send OTP again': 'OTP మళ్ళీ పంపండి',
  'This number is a seller or delivery partner account. Please use your customer number.': 'ఈ నంబర్ సెల్లర్ లేదా డెలివరీ పార్ట్‌నర్ అకౌంట్. దయచేసి మీ కస్టమర్ నంబర్ వాడండి.',
  'Your cart is empty': 'మీ కార్ట్ ఖాళీగా ఉంది', 'Add food from a shop near you.': 'దగ్గరలోని షాప్ నుండి ఫుడ్ యాడ్ చేయండి.', 'See shops': 'షాపులు చూడండి', '+ Add more items': '+ మరిన్ని ఐటమ్స్',
  'Deliver to': 'డెలివరీ చిరునామా', 'Drag the pin to your door, or tap the map. The delivery partner comes to this point.': 'పిన్‌ను మీ ఇంటి దగ్గరకు జరపండి లేదా మ్యాప్ మీద తట్టండి. డెలివరీ పార్ట్‌నర్ ఈ చోటుకు వస్తారు.',
  'Pin placed. The delivery partner comes to this point.': 'పిన్ పెట్టారు. డెలివరీ పార్ట్‌నర్ ఈ చోటుకు వస్తారు.', 'Pin on the map': 'మ్యాప్ మీద పిన్',
  '◎ Use my current location': '◎ నా ప్రస్తుత లొకేషన్ వాడండి', 'Within about {n} m': 'సుమారు {n} మీటర్ల లోపు',
  'Place the pin on your home to see the delivery fee and pay.': 'డెలివరీ ఫీ చూసి పే చేయడానికి పిన్‌ను మీ ఇంటి మీద పెట్టండి.',
  'Your location looks rough. Please drag the pin to your exact home.': 'మీ లొకేషన్ సరిగ్గా లేనట్టుంది. పిన్‌ను మీ ఇంటి దగ్గరకు జరపండి.',
  'Your saved addresses:': 'మీ సేవ్ చేసిన చిరునామాలు:', 'Address': 'చిరునామా',
  'House / flat number': 'ఇంటి / ఫ్లాట్ నంబర్', 'Street / area': 'వీధి / ఏరియా', 'Landmark (optional)': 'ల్యాండ్‌మార్క్ (అవసరమైతే)',
  'Someone else receiving? Their number (optional)': 'వేరే వాళ్ళు తీసుకుంటారా? వాళ్ళ నంబర్ (అవసరమైతే)', 'Note for the restaurant (optional)': 'రెస్టారెంట్‌కు నోట్ (అవసరమైతే)', 'Less spicy, no onion…': 'కారం తక్కువ, ఉల్లిపాయ వద్దు…',
  'Offers': 'ఆఫర్లు', 'Remove': 'తీసేయండి', 'Apply': 'అప్లై', 'Coupon code': 'కూపన్ కోడ్', 'You save {amount}': '{amount} ఆదా',
  'e.g. near Rama temple, blue gate': 'ఉదా: రామాలయం దగ్గర, నీలం గేటు', 'Landmark (near your house)': 'ఇంటి దగ్గర గుర్తు (landmark)', 'Bill': 'బిల్', 'Items total': 'ఐటమ్స్ మొత్తం', 'Restaurant discount': 'రెస్టారెంట్ డిస్కౌంట్', 'Taxes (GST)': 'పన్నులు (GST)',
  'GST on food': 'ఫుడ్ పై GST', 'Delivery fee': 'డెలివరీ ఫీ', 'Delivery fee ({km} km)': 'డెలివరీ ఫీ ({km} కి.మీ)',
  'GST on delivery': 'డెలివరీ పై GST', 'Platform fee': 'ప్లాట్‌ఫామ్ ఫీ', 'GST on platform fee': 'ప్లాట్‌ఫామ్ ఫీ పై GST', 'Platform fee (incl. GST)': 'ప్లాట్‌ఫామ్ ఫీ (GST తో)', 'UNIVERIN offer': 'UNIVERIN ఆఫర్',
  'FREE': 'ఫ్రీ', 'After location': 'లొకేషన్ తర్వాత', 'To pay': 'చెల్లించాల్సింది', 'You saved {amount} on this order': 'ఈ ఆర్డర్‌లో మీరు {amount} ఆదా చేశారు',
  'This shop does not deliver to your location.': 'ఈ షాప్ మీ లొకేషన్‌కు డెలివరీ చేయదు.', 'An earlier payment is being checked.': 'ముందు చేసిన పేమెంట్ చెక్ అవుతోంది.', 'Check payment': 'పేమెంట్ చెక్ చేయండి',
  'Ordering on the website opens soon. Please order from the UNIVERIN app.': 'వెబ్‌సైట్ లో ఆర్డర్ త్వరలో మొదలవుతుంది. ప్రస్తుతం UNIVERIN యాప్ లో ఆర్డర్ చేయండి.',
  'Ordering on the website is not open yet. Please order from the UNIVERIN app.': 'వెబ్‌సైట్ లో ఆర్డర్ ఇంకా మొదలవలేదు. UNIVERIN యాప్ లో ఆర్డర్ చేయండి.',
  'The final total is {amount}. Tap Pay again to continue.': 'చివరి మొత్తం {amount}. కొనసాగడానికి మళ్ళీ Pay నొక్కండి.', 'Pay {amount} online': '{amount} ఆన్‌లైన్ లో చెల్లించండి', 'Log in to pay.': 'పే చేయడానికి లాగిన్ అవ్వండి.',
  'UPI, cards and wallets through Razorpay. Cash on delivery is not available on the website yet.': 'Razorpay ద్వారా UPI, కార్డ్, వాలెట్. వెబ్‌సైట్ లో క్యాష్ ఆన్ డెలివరీ ఇంకా లేదు.',
  'Preparing payment…': 'పేమెంట్ సిద్ధం చేస్తున్నాం…', 'Waiting for payment…': 'పేమెంట్ కోసం చూస్తున్నాం…', 'Confirming your payment…': 'మీ పేమెంట్ నిర్ధారిస్తున్నాం…',
  'Could not check. Please try again.': 'చెక్ చేయలేకపోయాం. మళ్ళీ ప్రయత్నించండి.', 'Could not get the amount. Please try again.': 'మొత్తం రాలేదు. మళ్ళీ ప్రయత్నించండి.',
  'Could not open the payment page. Please check the internet and try again.': 'పేమెంట్ పేజీ తెరవలేదు. ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.',
  'An earlier payment is still being checked. Tap “Check payment” first, so you are not charged twice.': 'ముందు పేమెంట్ ఇంకా చెక్ అవుతోంది. రెండుసార్లు కట్ అవ్వకుండా ముందు “పేమెంట్ చెక్ చేయండి” నొక్కండి.',
  'Please share your delivery location first.': 'ముందు మీ డెలివరీ లొకేషన్ ఇవ్వండి.', 'Please fill your house or flat number and street or area.': 'ఇంటి/ఫ్లాట్ నంబర్, వీధి/ఏరియా నింపండి.',
  'The receiver’s number must be a 10-digit mobile number.': 'తీసుకునే వారి నంబర్ 10 అంకెల మొబైల్ నంబర్ అయి ఉండాలి.',
  'The payment was not completed. No money was taken. You can try again.': 'పేమెంట్ పూర్తి కాలేదు. డబ్బులు కట్ కాలేదు. మళ్ళీ ప్రయత్నించొచ్చు.',
  'Your payment is still being confirmed. Please do not pay again. Check again in a minute.': 'మీ పేమెంట్ ఇంకా నిర్ధారణ అవుతోంది. మళ్ళీ పే చేయకండి. ఒక నిమిషం తర్వాత చెక్ చేయండి.',
  'Loading your order…': 'మీ ఆర్డర్ లోడ్ అవుతోంది…', 'Loading…': 'లోడ్ అవుతోంది…', '✓ Payment received. Your order is placed.': '✓ పేమెంట్ అందింది. మీ ఆర్డర్ ప్లేస్ అయింది.',
  'The restaurant could not take this order': 'రెస్టారెంట్ ఈ ఆర్డర్ తీసుకోలేకపోయింది', 'Order cancelled': 'ఆర్డర్ క్యాన్సిల్ అయింది', 'Delivered. Enjoy your food!': 'డెలివరీ అయింది. భోజనం ఆస్వాదించండి!',
  'Arriving in about {n} min': 'సుమారు {n} నిమిషాల్లో వస్తుంది', 'On the way to you': 'మీ దగ్గరకు వస్తోంది', 'Food ready in about {n} min': 'సుమారు {n} నిమిషాల్లో ఫుడ్ రెడీ',
  'The restaurant is preparing your food': 'రెస్టారెంట్ మీ ఫుడ్ తయారు చేస్తోంది', 'Waiting for the restaurant to accept': 'రెస్టారెంట్ అంగీకారం కోసం చూస్తున్నాం',
  'Order placed': 'ఆర్డర్ ప్లేస్ అయింది', 'Accepted': 'అంగీకరించారు', 'Being prepared': 'తయారవుతోంది', 'On the way': 'దారిలో ఉంది', 'Delivered': 'డెలివరీ అయింది',
  'If you paid, the money goes back to the same UPI, card or wallet.': 'మీరు పే చేసి ఉంటే, డబ్బులు అదే UPI, కార్డ్ లేదా వాలెట్‌కు తిరిగి వస్తాయి.',
  'Refund {stage}{amount}. The money goes back to the same UPI, card or wallet.': 'రీఫండ్ {stage}{amount}. డబ్బులు అదే UPI, కార్డ్ లేదా వాలెట్‌కు తిరిగి వస్తాయి.',
  'requested': 'అభ్యర్థించారు', 'approved': 'ఆమోదించారు', 'started': 'మొదలైంది', 'paid': 'చెల్లించారు', 'not approved — please contact help': 'ఆమోదించలేదు — సహాయం సంప్రదించండి',
  'Share this code with the delivery partner when you get your food': 'ఫుడ్ మీ చేతికి వచ్చాక ఈ కోడ్ డెలివరీ పార్ట్‌నర్‌కు చెప్పండి',
  '🛵 Your delivery partner, updated every few seconds': '🛵 మీ డెలివరీ పార్ట్‌నర్, కొన్ని సెకన్లకు ఒకసారి అప్‌డేట్', 'Finding a delivery partner near the restaurant…': 'రెస్టారెంట్ దగ్గర డెలివరీ పార్ట్‌నర్ కోసం చూస్తున్నాం…',
  'The map shows the restaurant and your home.': 'మ్యాప్ లో రెస్టారెంట్, మీ ఇల్లు కనిపిస్తాయి.', 'Your order': 'మీ ఆర్డర్', 'Paid online': 'ఆన్‌లైన్ లో చెల్లించారు', 'Total': 'మొత్తం',
  'Deliver to: {address}': 'డెలివరీ: {address}', 'All my orders': 'నా అన్ని ఆర్డర్లు', 'Need help?': 'సహాయం కావాలా?', 'Order {n}': 'ఆర్డర్ {n}',
  'No orders yet.': 'ఇంకా ఆర్డర్లు లేవు.', 'Find food near you': 'దగ్గరలో ఫుడ్ వెతకండి', 'Track': 'ట్రాక్', 'Waiting for restaurant': 'రెస్టారెంట్ కోసం ఎదురుచూపు',
  'Preparing': 'తయారవుతోంది', 'Cancelled': 'క్యాన్సిల్', 'Not accepted': 'అంగీకరించలేదు',
  'Your cart has food from {a}. Replace it with this order?': 'మీ కార్ట్‌లో {a} ఫుడ్ ఉంది. దాని బదులు ఈ ఆర్డర్ వేయాలా?', 'Not available now, so left out: {list}': 'ఇప్పుడు అందుబాటులో లేనివి వదిలేశాం: {list}',
  'Your usual': 'మీకు ఇష్టమైనది', 'Order in one tap': 'ఒక్క ట్యాప్‌లో ఆర్డర్', 'You often order this on {day}': 'మీరు తరచుగా {day} రోజుల్లో ఇది ఆర్డర్ చేస్తారు',
  'You often order this around {time}': 'మీరు తరచుగా {time} కి ఇది ఆర్డర్ చేస్తారు', 'You have ordered this {n} times': 'మీరు ఇది {n} సార్లు ఆర్డర్ చేశారు',
  'Monday': 'సోమవారం', 'Tuesday': 'మంగళవారం', 'Wednesday': 'బుధవారం', 'Thursday': 'గురువారం', 'Friday': 'శుక్రవారం', 'Saturday': 'శనివారం', 'Sunday': 'ఆదివారం',
  'On a short break · Back at {time}': 'చిన్న విరామం · {time} కి మళ్ళీ తెరుస్తారు', 'On a short break': 'చిన్న విరామం',
  'Opens today at {time}': 'ఈరోజు {time} కి తెరుస్తారు', 'Not open yet': 'ఇంకా తెరవలేదు', 'Closed for today · Opens {when}': 'ఈరోజుకి మూసేశారు · {when} కి తెరుస్తారు',
  'Closed for today': 'ఈరోజుకి మూసేశారు', 'Holiday today · Opens {when}': 'ఈరోజు సెలవు · {when} కి తెరుస్తారు', 'Holiday today': 'ఈరోజు సెలవు',
  'Not taking orders right now': 'ఇప్పుడు ఆర్డర్లు తీసుకోవడం లేదు', 'Closed now · Opens {when}': 'ఇప్పుడు మూసి ఉంది · {when} కి తెరుస్తారు', 'Tomorrow': 'రేపు',
  'Closed': 'మూసి ఉంది', 'Pure veg': 'ప్యూర్ వెజ్', 'Veg mode is on: non-veg items are hidden.': 'వెజ్ మోడ్ ఆన్: నాన్-వెజ్ ఐటమ్స్ దాచాము.',
  'When?': 'ఎప్పుడు కావాలి?', 'As soon as possible': 'వెంటనే', 'Cooking starts after the restaurant accepts': 'రెస్టారెంట్ అంగీకరించాక వంట మొదలవుతుంది',
  'Schedule for later': 'తర్వాత సమయానికి', 'Pay now, get it at your time': 'ఇప్పుడే చెల్లించండి, మీ సమయానికి అందుకోండి', 'Today': 'ఈరోజు', 'today': 'ఈరోజు', 'tomorrow': 'రేపు',
  'Delivery time': 'డెలివరీ సమయం', 'The restaurant starts cooking at the right time, so your food arrives hot.': 'సరైన సమయానికి రెస్టారెంట్ వంట మొదలుపెడుతుంది, కాబట్టి ఫుడ్ వేడిగా వస్తుంది.',
  'Delivery {day} at {time}': 'డెలివరీ {day} {time} కి', 'Scheduled for {day} at {time}': '{day} {time} కి షెడ్యూల్ చేశారు',
  'Why the wait?': 'ఎందుకు ఆలస్యం?',
  'The restaurant has not accepted yet. If they do not accept in {n} min, we cancel and refund you automatically.': 'రెస్టారెంట్ ఇంకా అంగీకరించలేదు. {n} నిమిషాల్లో అంగీకరించకపోతే, ఆటోమేటిక్‌గా క్యాన్సిల్ చేసి డబ్బులు తిరిగి ఇస్తాం.',
  'The restaurant is busy. Your food needs about {n} more minutes.': 'రెస్టారెంట్ బిజీగా ఉంది. మీ ఫుడ్‌కి ఇంకా సుమారు {n} నిమిషాలు పడుతుంది.',
  'Your food is ready. We are finding the nearest delivery partner.': 'మీ ఫుడ్ రెడీ. దగ్గరలోని డెలివరీ పార్ట్‌నర్ కోసం చూస్తున్నాం.',
  'Your delivery partner is on the way to the restaurant.': 'మీ డెలివరీ పార్ట్‌నర్ రెస్టారెంట్‌కు వెళ్తున్నారు.',
  'Your delivery partner is on the way to the restaurant, about {n} min away.': 'మీ డెలివరీ పార్ట్‌నర్ రెస్టారెంట్‌కు వెళ్తున్నారు, సుమారు {n} నిమిషాల దూరం.',
  'Your partner drops one more order nearby first. About {n} min to you.': 'మీ పార్ట్‌నర్ దగ్గరలో ఇంకో ఆర్డర్ ముందు ఇస్తున్నారు. మీకు సుమారు {n} నిమిషాలు.',
  'Running a few minutes late. Your partner is almost there.': 'కొన్ని నిమిషాలు ఆలస్యం. మీ పార్ట్‌నర్ దాదాపు వచ్చేశారు.',
  'Ordering for someone else?': 'వేరే వాళ్ళ కోసం ఆర్డర్ చేస్తున్నారా?', 'Family, friends or parents in another place': 'వేరే ఊరిలో ఉన్న కుటుంబం, స్నేహితులు లేదా తల్లిదండ్రులు',
  'Their name': 'వాళ్ళ పేరు', 'e.g. Amma': 'ఉదా: అమ్మ', 'Their mobile number': 'వాళ్ళ మొబైల్ నంబర్',
  'The delivery partner calls this number. After paying you can send them live tracking on WhatsApp.': 'డెలివరీ పార్ట్‌నర్ ఈ నంబర్‌కు కాల్ చేస్తారు. పే చేశాక వాళ్ళకి WhatsApp లో లైవ్ ట్రాకింగ్ పంపొచ్చు.',
  'Send tracking to {name}': '{name} కి ట్రాకింగ్ పంపండి', 'Ordering for family?': 'కుటుంబం కోసం ఆర్డర్ చేశారా?',
  'They can follow the rider and see the delivery code, without the app.': 'యాప్ లేకుండానే వాళ్ళు రైడర్‌ని చూడొచ్చు, డెలివరీ కోడ్ కూడా కనిపిస్తుంది.', 'Share on WhatsApp': 'WhatsApp లో పంపండి',
  '{who}your food from {shop} is on its way. Follow it live here: {url}': '{who}{shop} నుండి మీ ఫుడ్ వస్తోంది. ఇక్కడ లైవ్ గా చూడండి: {url}',
  'This order has finished. Thank you!': 'ఈ ఆర్డర్ పూర్తయింది. ధన్యవాదాలు!', 'This link is not valid.': 'ఈ లింక్ పనిచేయడం లేదు.', 'No internet. Please check the connection.': 'ఇంటర్నెట్ లేదు. కనెక్షన్ చూడండి.',
  'Hello {name}, food is coming for you': 'హలో {name}, మీ కోసం ఫుడ్ వస్తోంది', 'Order food from your town on UNIVERIN': 'మీ ఊరి ఫుడ్ UNIVERIN లో ఆర్డర్ చేయండి',
  'Add UNIVERIN to your home screen': 'UNIVERIN ని మీ హోమ్ స్క్రీన్‌కు జోడించండి', 'Tap the Share button below, then “Add to Home Screen”.': 'కింద Share బటన్ నొక్కి, “Add to Home Screen” ఎంచుకోండి.',
  'Opens like an app, faster, with no download from a store.': 'స్టోర్ నుండి డౌన్‌లోడ్ లేకుండానే యాప్ లాగా, వేగంగా తెరుచుకుంటుంది.', 'Add': 'జోడించు', 'Not now': 'ఇప్పుడు వద్దు',
  'Order food online | UNIVERIN': 'ఆన్‌లైన్ లో ఫుడ్ ఆర్డర్ | UNIVERIN',
};

const KEY = 'univerin_order_lang';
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
export function useLang() {
  const [now, setNow] = useState(lang);
  useEffect(() => { listeners.add(setNow); return () => listeners.delete(setNow); }, []);
  return now;
}
