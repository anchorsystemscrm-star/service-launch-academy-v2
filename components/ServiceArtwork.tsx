import type { CSSProperties } from "react";

type Visual = { label: string; hue: number; description: string; path: string };

// Single-weight line drawings, sized to remain legible in the compact service picker.
export const serviceVisuals: Record<string, Visual> = {
  "window-cleaning": { label: "Window cleaning", hue: 210, description: "Get glass clear and streak-free.", path: "M15 9h34v43H15z M32 9v43M15 30h34 M22 24l5-6m10 26 5-6 M8 57h48" },
  "lawn-care-landscaping": { label: "Lawn care", hue: 137, description: "Keep lawns and yards looking sharp.", path: "M7 48h47M12 48V36l8-8h18l6 8v12M44 36l8-19h6M23 28v-6h12v6 M22 48a5 5 0 1 1-10 0 5 5 0 0 1 10 0zm23 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0z" },
  "mobile-car-detailing": { label: "Car detailing", hue: 273, description: "Clean and refresh cars where customers are.", path: "M9 44V33l7-3 7-12h19l8 12 5 3v11 M10 43h5m10 0h14m10 0h5 M16 30h34 M20 39a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm24 0a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" },
  "residential-cleaning": { label: "Home cleaning", hue: 327, description: "Build a simple home-cleaning service.", path: "M9 29 32 10l23 19 M15 27v25h14m20-25v25h-4 M32 34h11v8l4 6v8H28v-8l4-6z M34 34v-6h13v3m-12 17h6" },
  "pressure-washing": { label: "Pressure washing", hue: 184, description: "Clean outdoor surfaces with the right setup.", path: "M10 34h21v17H10z M14 34V20h13v14 M16 42h8 M13 51v3m15-3v3 M31 46h9a6 6 0 0 0 6-6v-6 M30 17l26 10m-26-10-4 6 18 8m10 1 4 3m-5 2 3 4" },
  "painting": { label: "Painting", hue: 25, description: "Plan your prep, paint, and customer estimates.", path: "M12 14h35v15H12z M47 22h7v13H34v7 M29 42h10v14H29z M19 19h21" },
  "gutter-cleaning": { label: "Gutter cleaning", hue: 195, description: "Plan gutter clearing and downspout checks.", path: "M8 27 32 12l24 15 M13 26v12h39v15h6 M8 32h49 M21 37v14m21-14v14 M32 26v-5m0 29v2" },
  "commercial-cleaning": { label: "Office cleaning", hue: 315, description: "Set up reliable cleaning for shops and offices.", path: "M10 54V13h25v41 M6 54h52 M16 20h4m6 0h4m-14 8h4m6 0h4m-14 8h4m6 0h4 M43 38h13l-2 16h-9z M46 38q0-10 7-7" },
  "junk-removal": { label: "Junk removal", hue: 39, description: "Plan safe pickups and how you’ll price hauling.", path: "M9 42V27h31v15m0-20h8l8 10v10h-5m-10 0H24m-10 0H8 M42 22v11h14 M14 27V17h10v10m2 0v-7h9v7 M19 38a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm27 0a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" },
  "handyman-services": { label: "Handyman", hue: 18, description: "Choose a few small repair jobs to offer.", path: "M10 25h44v26H10z M24 25v-9h16v9 M10 34h44 M28 31h8v7h-8z M17 44h8m14 0h8" },
  "appliance-repair": { label: "Appliance repair", hue: 227, description: "Plan straightforward service calls for appliances.", path: "M16 9h32v47H16z M16 21h32 M22 15h8m9 0h3 M32 27a11 11 0 1 0 0 22 11 11 0 0 0 0-22z M22 39q5-5 10-1t10 0" },
  "pool-cleaning": { label: "Pool cleaning", hue: 169, description: "Put together a dependable pool-care routine.", path: "M9 43q5-4 11 0t11 0 11 0 11 0 M9 51q5-4 11 0t11 0 11 0 11 0 M52 11 34 29m0 0c-3-3-8-3-12 1s-5 7-3 9 7 1 11-3 5-5 4-7z" },
  "fence-installation": { label: "Fence installation", hue: 38, description: "Learn how to plan and price a fence job.", path: "M10 50V25l6-6 6 6v25m4 0V25l6-6 6 6v25m4 0V25l6-6 6 6v25 M10 34h44m-44 10h44 M8 54h48" },
  "flooring-installation": { label: "Flooring", hue: 30, description: "Plan measurements, materials, and installation.", path: "M8 39 30 19l26 11-22 20z M8 39v7l26 12 22-20v-8 M16 43l22-21m-13 25 22-21 M34 50v8" },
  "moving-labor": { label: "Moving help", hue: 46, description: "Offer loading, unloading, or other moving help.", path: "M9 12h8l8 37h29 M27 20l13-6 13 6v21l-13 6-13-6z M27 20l13 6 13-6 M40 26v21m-5-30 12 6v7 M23 47a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" },
  "pet-waste-removal": { label: "Pet yard cleanup", hue: 104, description: "Offer one-time or regular yard cleanups.", path: "M10 53h44 M15 53l-3-8m36 8 4-7 M22 44q-5-4 0-9l5-5q5-5 10 0l5 5q5 5 0 9-2 2-7 0-3-2-6 0t-7 0z M17 24v2m9-9v4m12-4v4m9 3v2" },
  "snow-removal": { label: "Snow removal", hue: 203, description: "Plan sidewalk and driveway clearing for winter.", path: "M27 37l21-21 M44 12l8-8 7 7-8 8z M10 37h24v8q0 8-12 12-12-4-12-12z M15 43h14 M42 41h15m-7-7v14m-5-12 10 10m0-10L45 46" },
  "trash-bin-cleaning": { label: "Bin cleaning", hue: 115, description: "Start a curbside bin-washing service.", path: "M16 22h32l-4 28H20z M13 22h38 M24 22v-8h16v8 M26 30l2 13m10-13-2 13 M23 50v5m18-5v5 M53 29v8m-4-4h8" },
  "holiday-light-installation": { label: "Holiday lights", hue: 351, description: "Plan seasonal displays and estimate each job.", path: "M7 16q24 12 50 0 M13 19v10m19-7v11m19-15v11 M9 29h8v7l-4 5-4-5z M28 33h8v7l-4 5-4-5z M47 29h8v7l-4 5-4-5z" },
  "garage-door-service": { label: "Garage doors", hue: 215, description: "Learn the business side of garage-door service.", path: "M8 31 32 15l24 16 M13 28v26h38V28 M21 54V32h22v22 M21 39h22m-22 7h22 M29 35h6" },
  "event-dj": { label: "Event DJ", hue: 284, description: "Turn music and event setup into a service.", path: "M8 19h48v29H8z M24 25a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm19 0v16m6-16v16 M40 29h6m0 8h6 M24 32h1" },
  "party-rentals": { label: "Party rentals", hue: 338, description: "Rent out equipment people need for parties.", path: "M8 31 32 12l24 19z M20 31l12-19 12 19m-12-19v19 M12 31v20m40-20v20 M8 51h48 M21 51V39m22 12V39" },
  "security-camera-installation": { label: "Camera installation", hue: 247, description: "Plan camera setup jobs for homes and shops.", path: "M10 23 44 13l5 17-34 10z M44 13l8 2 4 12-7 3 M25 38v11H11 M11 44v11 M18 25l18-5" },
  "smart-home-installation": { label: "Smart home setup", hue: 257, description: "Help people set up everyday connected devices.", path: "M8 31 32 12l24 19 M14 28v25h36V28 M22 34q10-8 20 0m-16 4q6-5 12 0m-8 4q2-2 4 0m-2 4h.1" },
  "carpet-cleaning": { label: "Carpet cleaning", hue: 264, description: "Plan carpet refreshes and stain-cleaning jobs.", path: "M9 44 23 28l28 9-14 18z M9 44v5l28 8 14-17v-3 M16 43l21 7m-18-11 21 7 M48 12 34 28m-8 3 11-5 5 4-10 5z" },
  "photographer": { label: "Photography", hue: 290, description: "Package and price your first photo session.", path: "M9 24h13l5-7h10l5 7h13v27H9z M32 28a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M45 30h5" },
  "locksmith": { label: "Locksmith", hue: 53, description: "Explore the business side of lock and key service.", path: "M9 31h29v20H9z M15 31v-7a9 9 0 0 1 18 0v7 M23 39v5 M46 30a5 5 0 1 0 0 10h5v7h5V35h-5a5 5 0 0 0-5-5z" },
};

const generic: Visual = {
  label: "Service",
  description: "See what it takes to get started.",
  hue: 220,
  path: "M17 10h23l8 8v36H17z M40 10v8h8 M24 26h17m-17 8h17m-17 8h11",
};

export function getServiceVisual(id: string) { return serviceVisuals[id] ?? generic; }

export function serviceTheme(id: string): CSSProperties {
  return { "--service-hue": getServiceVisual(id).hue } as CSSProperties;
}

export function ServiceArtwork({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg className={`sla-service-art ${className}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false" data-service-icon={id}>
      <path className="sla-service-drawing" d={getServiceVisual(id).path} />
    </svg>
  );
}
