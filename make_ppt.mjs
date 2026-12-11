import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9';

const NAVY = '0A2472';
const YELLOW = 'FFBA08';
const BG = 'F4F6F9';
const DARK = '101828';
const BODY = '475467';
const WHITE = 'FFFFFF';

// Slide 1: Title Slide
{
  const slide = pptx.addSlide();
  slide.background = { color: NAVY };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 5.1, w: 10, h: 0.525, fill: { color: YELLOW } });
  slide.addText('Velaan Cargo', {
    x: 0.8, y: 1.4, w: 8.4, h: 0.8,
    fontSize: 40, bold: true, color: YELLOW, fontFace: 'Lato',
  });
  slide.addText('Driver App — UI/UX Redesign', {
    x: 0.8, y: 2.2, w: 8.4, h: 0.7,
    fontSize: 32, bold: true, color: WHITE, fontFace: 'Lato',
  });
  slide.addText('Simplified · Futuristic · 1 Account = 1 Vehicle · Live-Location Fixed Hire', {
    x: 0.8, y: 3.1, w: 8.4, h: 0.5,
    fontSize: 16, color: 'E4E7EC', fontFace: 'Lato',
  });
}

// Helper for content slides
function addTwoScreenSlide(title, subtitle, img1, img2, bullets) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  // Top navy bar
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.95, fill: { color: NAVY } });
  slide.addText(title, {
    x: 0.5, y: 0.12, w: 9, h: 0.42,
    fontSize: 22, bold: true, color: WHITE, fontFace: 'Lato',
  });
  slide.addText(subtitle, {
    x: 0.5, y: 0.52, w: 9, h: 0.3,
    fontSize: 12, color: YELLOW, bold: true, fontFace: 'Lato',
  });

  // Two phone screenshots on the left
  slide.addImage({ path: img1, x: 0.45, y: 1.15, w: 2.05, h: 4.2 });
  slide.addImage({ path: img2, x: 2.7, y: 1.15, w: 2.05, h: 4.2 });

  // Right card with bullet points
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 5.05, y: 1.15, w: 4.5, h: 4.2,
    fill: { color: WHITE }, line: { color: 'E4E7EC', width: 1 }, rectRadius: 0.12,
  });
  slide.addText(
    bullets.map((b) => ({
      text: b,
      options: { bullet: { code: '2022' }, breakLine: true, paraSpaceAfter: 10 },
    })),
    {
      x: 5.25, y: 1.35, w: 4.1, h: 3.8,
      fontSize: 13, color: DARK, fontFace: 'Lato', valign: 'top',
    },
  );
}

// Slide 2: Dashboard Offline & Online + Grace Period
addTwoScreenSlide(
  '1. Futuristic Home Dashboard — 1-Tap Online',
  'Live-Location Fixed Hire · Smart Grace-Period Auto-Pause',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900742653_02980308.png',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900755514_0bba38f6.png',
  [
    'Single-Tap Online: Drivers go live for Fixed Hire with one thumb-friendly toggle ("I\'m Available Today").',
    '100% Live Location: No stand points or base locations — customers find drivers based on real-time GPS.',
    'Grace-Period Auto-Pause: When a Shared Hire trip is scheduled, Fixed Hire automatically pauses 30 mins before and resumes after.',
    'Clean 4-Tab Navigation: Home, My Vehicle, Loyalty, Profile (My Routes & Notifications streamlined).',
  ],
);

// Slide 3: Requests & Active Trip In-Dashboard
addTwoScreenSlide(
  '2. Smart Request Inbox & In-Dashboard Trip Updates',
  'Grouped Filter Chips · Direct 4-Step Trip Tracker',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900766521_1ce57d44.png',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900780598_bbbc093f.png',
  [
    'Grouped Request Chips: Filter effortlessly between All, Fixed, Shared, and Demand with live counts.',
    'Offline Protection: Prevents going offline while quotes or requests are pending, ensuring zero missed bookings.',
    'In-Dashboard Trip Updates: Drivers update trip status (Accepted → Picked up → In transit → Delivered) directly from the Home card.',
    'One-Tap Customer Call: Quick call button and clear next-step yellow CTA on the active trip card.',
  ],
);

// Slide 4: My Vehicle & Maintenance Log
addTwoScreenSlide(
  '3. My Vehicle & Maintenance — 1 Account = 1 Vehicle',
  'Simplified Vehicle Hub · No Availability Toggle · Service Tracking',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900938317_6f30b4f7.png',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900987940_197e3a1c.png',
  [
    'One Vehicle Per Account: Removed multi-vehicle list, "+ Add Vehicle" FAB, and "Owner Driving" labels.',
    'Profile-Based Availability: Availability toggle moved to Home Dashboard; My Vehicle focuses purely on vehicle health & trips.',
    'Next Service & RC Status: Immediate visibility of next service date, odometer, and RC verification.',
    'Maintenance Log: Summary strip (Total Spent, Last Service, Next Due) with category filter chips and quick record entry.',
  ],
);

// Slide 5: My Trips & Create Shared Trip
addTwoScreenSlide(
  '4. My Trips & Shared Trip Creation',
  'My Routes Merged into My Trips · Fixed Hire Removed from Trip Setup',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900949669_71e91e63.png',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796900973342_de72c48d.png',
  [
    'My Routes Merged: Separate "My Routes" tab removed — Saved Routes now live inside My Trips with 1-tap Publish.',
    'Fixed Hire Removed from Setup: No stand points, base locations, or Fixed Hire radio in Create Trip (handled live on Home).',
    'Visual Capacity Bar: Real-time Available vs Remaining kg bar during Shared trip creation and on trip cards.',
    'Clean Trip Cards: Today / Weekly / Saved Routes tabs with Edit & Cancel actions.',
  ],
);

// Slide 6: Profile & Cargo Settings
addTwoScreenSlide(
  '5. Centralized Profile & Cargo Settings',
  'One Place for Fixed & Shared Hire Pricing · No Manage Drivers',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796901014227_f4e3ae36.png',
  'C:/Users/AllwinAjith/.gemini/antigravity/brain/77e9b5e9-93a5-45de-b525-972641439d26/.user_uploaded/media_1796901035417_2513f061.png',
  [
    'Centralized Fixed Hire Pricing: Drivers set Base Fare, Included Km, Extra/Km, Service Radius & Labour once in Cargo Settings.',
    'Live Price Example: Instant preview ("₹1,000 for first 10 km, then ₹10/km") eliminates formula confusion.',
    'Shared Hire Pricing: Toggle per-unit Loading & Unloading charges and manage Category Rate Cards.',
    'Streamlined Profile: Removed Manage Drivers & redundant screens; Route Management opens My Trips → Saved Routes.',
  ],
);

// Slide 7: Before vs After Summary
{
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.95, fill: { color: NAVY } });
  slide.addText('6. Key Redesign Highlights — Before vs After', {
    x: 0.5, y: 0.12, w: 9, h: 0.42,
    fontSize: 22, bold: true, color: WHITE, fontFace: 'Lato',
  });
  slide.addText('Simpler for Drivers · Faster Bookings · Zero Redundancy', {
    x: 0.5, y: 0.52, w: 9, h: 0.3,
    fontSize: 12, color: YELLOW, bold: true, fontFace: 'Lato',
  });

  const rows = [
    [
      { text: 'Area', options: { bold: true, fill: { color: NAVY }, color: WHITE } },
      { text: 'Old App', options: { bold: true, fill: { color: NAVY }, color: WHITE } },
      { text: 'New Redesign', options: { bold: true, fill: { color: NAVY }, color: WHITE } },
    ],
    ['Account Model', 'Multi-vehicle + Manage Drivers', '1 Account = 1 Vehicle (Owner = Driver)'],
    ['Fixed Hire', 'Manual Stand Points & Timings', '1-Tap Online · 100% Live Location'],
    ['Shared vs Fixed', 'Manual switching, overlap risk', 'Auto-pause Fixed Hire during Shared grace window'],
    ['Trip Updates', 'Deep nested trip screens', 'Direct 4-step tracker on Home Dashboard'],
    ['My Routes', 'Separate bottom-nav tab', 'Merged into My Trips → Saved Routes'],
    ['Pricing', 'Scattered across screens', 'Centralized in Profile → Cargo Settings'],
  ];

  slide.addTable(rows, {
    x: 0.5, y: 1.25, w: 9.0, h: 3.9,
    fontSize: 12, fontFace: 'Lato', color: DARK,
    border: { pt: 1, color: 'E4E7EC' },
    fill: { color: WHITE },
    valign: 'middle',
    colW: [2.0, 3.2, 3.8],
  });
}

await pptx.writeFile({ fileName: 'C:/Users/AllwinAjith/Desktop/Velaan_Cargo_Redesign.pptx' });
console.log('PPTX generated successfully!');
