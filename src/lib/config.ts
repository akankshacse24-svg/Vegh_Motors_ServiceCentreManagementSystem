export const business = {
  name: 'Vegh Motors',
  tagline: 'Independent multi-brand motorcycle service in Bengaluru',
  address: 'Sivanchetti Gardens, Bengaluru, Karnataka, India — VERIFY BEFORE PUBLISHING',
  phone: '+91 9916104063',
  whatsapp: '919916104063',
  email: 'service@example.com',
  hours: 'Monday–Saturday: 9:00 AM–1:00 PM and 2:00 PM–7:00 PM',
landmark: 'Sivanchetti Gardens',
  mapQuery: 'Vegh Motors, Sivanchetti Gardens, Bengaluru',
};

export const brands = ['Royal Enfield','Honda','Yamaha','TVS','Bajaj','KTM','Suzuki','Hero','Jawa','Yezdi','Triumph','Other motorcycles'];

export const services = [
  ['General motorcycle servicing','Routine inspection, adjustments and maintenance for everyday riding.','Uneven running, unusual noise, overdue service','2–4 hours'],
  ['Periodic maintenance','Scheduled checks based on time, usage and manufacturer recommendations.','Service interval reached, mileage milestone','2–4 hours'],
  ['Engine diagnostics and repair','Inspection and repair support for common engine performance concerns.','Smoke, loss of power, noise, overheating','Same day–2 days'],
  ['Oil and filter replacement','Engine oil and filter replacement with suitable consumables.','Old oil, dark oil, service interval reached','30–60 min'],
  ['Brake inspection and repair','Inspection of pads, discs, drums, fluid and controls.','Squealing, vibration, weak braking','1–3 hours'],
  ['Clutch and gearbox service','Inspection and adjustment of clutch operation and transmission concerns.','Hard shifting, clutch slip, abnormal noise','2–6 hours'],
  ['Chain cleaning, lubrication and adjustment','Chain inspection, cleaning, lubrication and tension adjustment.','Slack chain, noise, jerky drive','45–90 min'],
  ['Tyre inspection and replacement','Tyre condition, pressure and wear inspection with replacement support.','Low tread, cracks, punctures, vibration','1–2 hours'],
  ['Wheel alignment and balancing','Wheel and handling checks to support stable riding.','Pulling, vibration, uneven wear','1–2 hours'],
  ['Battery inspection and replacement','Battery health and charging-system checks.','Slow start, dim lights, repeated discharge','30–90 min'],
  ['Electrical diagnostics','Inspection of starting, lighting, charging and wiring issues.','Starting trouble, flickering lights, electrical faults','1–4 hours'],
  ['Suspension repair','Inspection and repair support for forks, shocks and related components.','Oil leakage, bouncing, harsh ride','2–6 hours'],
  ['Fuel system and carburetor service','Cleaning and adjustment support for applicable motorcycles.','Poor pickup, rough idle, fuel smell','2–4 hours'],
  ['Fuel-injection diagnostics','Diagnostic checks for applicable fuel-injected motorcycles.','Warning light, poor mileage, hesitation','1–4 hours'],
  ['Motorcycle washing and detailing','Cleaning and detailing for a refreshed finish.','Dust, road grime, neglected surfaces','1–3 hours'],
  ['Pre-ride and safety inspection','Practical checks before a long ride or after storage.','Planning a trip, long storage, safety concern','45–90 min'],
  ['Breakdown / roadside assistance','Roadside support where technician availability and location permit.','No-start, minor roadside fault','Subject to availability'],
].map(([name,description,signs,time])=>({name,description,signs,time}));

export const demoTestimonials = [
  {
    name: 'Verified Rider',
    text: 'The Best Service Center. I have been servicing my Honda Unicorn here for almost 11 years.',
  },
  {
    name: 'Verified Rider',
    text: 'Good service centre for bullet and Honda bikes.',
  },
];

export const gallery = [
  ['Workshop Environment','https://lh5.googleusercontent.com/p/AF1QipPdufLD2Gqdot5xb1VnNJyGom6IX9a8qDnf1K-G=w1080-k-no'],
  ['Motorcycle Component Inspection and Maintainance','https://lh5.googleusercontent.com/p/AF1QipOnqKI_xV-ZwcD0mhze3QJUZUFEcr3fI1jIfdgU=w1080-k-no'],
  ['Engine Inspection','https://lh5.googleusercontent.com/p/AF1QipMPUrQT6YDj4KO9e9PMe_910hGMickb1yPsjL_c=w1080-k-no'],
  ['Instrument Cluster and Handlebar Inspection','https://lh5.googleusercontent.com/p/AF1QipOtdLDWu3fW3n4oDDmg5NVLzHmY1-hmVOulNHby=w1080-k-no'],
  ['Motorcycle Servicing in Progress','/gallery/2019-09-27.jpg'],
  ['Belt Drive and Rear Wheel Inspection','https://lh5.googleusercontent.com/p/AF1QipMMPmSGrkOc-_g4mpOo4ysikm6Mr9qwnCjkXhFr=w1080-k-no'],
].map(([title,src])=>({title,src}));
