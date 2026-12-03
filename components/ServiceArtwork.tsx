import type { CSSProperties, ReactNode } from "react";

type Visual = { label: string; hue: number; description: string; art: ReactNode };

export const serviceVisuals: Record<string, Visual> = {
  "window-cleaning": { label: "Window cleaning", hue: 210, description: "Get glass clear and streak-free.", art: <>
    <rect className="art-shadow" x="19" y="8" width="69" height="71" rx="10"/><rect className="art-main" x="14" y="5" width="69" height="70" rx="9"/><rect className="art-pale" x="21" y="12" width="55" height="55" rx="4"/><path className="art-line" d="M48 12v55M21 38h55"/><path className="art-white" d="M23 39 47 14h9L23 52zm37 27 14-16v9l-6 7z"/><path className="art-line art-thick" d="m66 45 22 8m-10-2-7 22"/><path className="art-white" d="m92 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
  </> },
  "lawn-care-landscaping": { label: "Lawn care", hue: 137, description: "Keep lawns and yards looking sharp.", art: <>
    <path className="art-line art-thick" d="M63 46 74 19h13"/><path className="art-pale" d="M13 67c9-12 22-17 29-13s15-2 19-4 16 4 24 17z"/><rect className="art-shadow" x="18" y="48" width="61" height="20" rx="9"/><rect className="art-main" x="16" y="42" width="60" height="19" rx="9"/><rect className="art-light" x="30" y="32" width="27" height="16" rx="6"/><path className="art-line" d="M38 38h11"/><circle className="art-deep" cx="27" cy="62" r="10"/><circle className="art-deep" cx="65" cy="62" r="10"/><circle className="art-light" cx="27" cy="62" r="4"/><circle className="art-light" cx="65" cy="62" r="4"/><path className="art-line" d="m85 62 5-9m-5 11 9-3"/>
  </> },
  "mobile-car-detailing": { label: "Car detailing", hue: 273, description: "Clean and refresh cars where customers are.", art: <>
    <path className="art-shadow" d="M12 56q1-11 12-14l10-13q5-7 15-7h17q11 0 16 12l4 8q11 3 11 14v11H12z"/><path className="art-main" d="M8 53q1-11 12-14l10-13q5-7 15-7h17q11 0 16 12l4 8q11 3 11 14v11H8z"/><path className="art-pale" d="m27 39 11-13h12v13zm30-13h7q8 0 12 13H57z"/><circle className="art-deep" cx="25" cy="63" r="10"/><circle className="art-deep" cx="76" cy="63" r="10"/><circle className="art-light" cx="25" cy="63" r="4"/><circle className="art-light" cx="76" cy="63" r="4"/><path className="art-white" d="M15 47h13v5H15zm63 0h9v5h-9zM88 9l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
  </> },
  "residential-cleaning": { label: "Home cleaning", hue: 327, description: "Build a simple home-cleaning service.", art: <>
    <path className="art-pale" d="M11 38 45 10l34 28v38H11z"/><path className="art-main" d="M34 41h24l8 16v17H25V56z"/><rect className="art-deep" x="36" y="33" width="23" height="8" rx="3"/><path className="art-light" d="M44 31v-6h23l10 6v5H59v-5z"/><rect className="art-white" x="34" y="56" width="25" height="12" rx="4"/><path className="art-line" d="m80 46 7-4m-5 11 9-1"/><path className="art-main" d="m83 12 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
  </> },
  "pressure-washing": { label: "Pressure washing", hue: 184, description: "Clean outdoor surfaces with the right setup.", art: <>
    <path className="art-line art-thick" d="M47 61c19 1 27 11 34 7q8-5-1-15L65 35"/><rect className="art-shadow" x="13" y="38" width="43" height="33" rx="9"/><rect className="art-main" x="10" y="34" width="43" height="32" rx="8"/><path className="art-line art-thick" d="M20 34V20h25v14m-8 10h-17"/><circle className="art-deep" cx="20" cy="66" r="7"/><circle className="art-deep" cx="44" cy="66" r="7"/><path className="art-light" d="m53 31 8-8 32 12-3 6z"/><path className="art-line" d="m92 42 6 5m-9-3 3 8"/>
  </> },
  "painting": { label: "Painting", hue: 25, description: "Plan your prep, paint, and customer estimates.", art: <>
    <path className="art-pale" d="M18 60c13-18 49-47 67-42l9 5-60 53z"/><rect className="art-shadow" x="25" y="19" width="59" height="22" rx="9"/><rect className="art-main" x="22" y="15" width="59" height="21" rx="9"/><path className="art-line art-thick" d="M81 26h10v17H55v14"/><rect className="art-deep" x="48" y="54" width="15" height="24" rx="6"/><path className="art-glint" d="M32 21h35"/>
  </> },
  "gutter-cleaning": { label: "Gutter cleaning", hue: 195, description: "Plan gutter clearing and downspout checks.", art: <>
    <path className="art-pale" d="M16 32 51 12l36 20v35H16z"/><path className="art-main" d="M10 34 50 10l40 24-4 8-36-22-36 22z"/><path className="art-line art-thick" d="M14 46h67v20h10"/><path className="art-light" d="M46 40q5-16 18-11-2 13-18 11z"/><path className="art-line" d="M47 40l11-8"/>
  </> },
  "commercial-cleaning": { label: "Office cleaning", hue: 315, description: "Set up reliable cleaning for shops and offices.", art: <>
    <rect className="art-pale" x="12" y="13" width="46" height="60" rx="6"/><path className="art-main" d="M17 20h36v46H17z"/><path className="art-white" d="M22 25h10v9H22zm16 0h10v9H38zM22 40h10v9H22zm16 0h10v9H38zM22 54h10v9H22zm16 0h10v9H38z"/><path className="art-light" d="M63 44h29l-6 28H70z"/><path className="art-line art-thick" d="M78 47 81 18"/><path className="art-line" d="M66 46q0-14 11-14 10 0 11 14"/>
  </> },
  "junk-removal": { label: "Junk removal", hue: 39, description: "Plan safe pickups and how you’ll price hauling.", art: <>
    <path className="art-shadow" d="M10 47h62v-19h14l11 15v18H10z"/><path className="art-main" d="M8 42h60V23h14l12 15v19H8z"/><path className="art-light" d="M12 23h52v14H12z"/><path className="art-pale" d="M17 14h19v9H17zm23 4h17v5H40zm34 11h6l7 9H74z"/><circle className="art-deep" cx="22" cy="58" r="10"/><circle className="art-deep" cx="80" cy="58" r="10"/><circle className="art-white" cx="22" cy="58" r="4"/><circle className="art-white" cx="80" cy="58" r="4"/>
  </> },
  "handyman-services": { label: "Handyman", hue: 18, description: "Choose a few small repair jobs to offer.", art: <>
    <rect className="art-shadow" x="17" y="35" width="71" height="40" rx="9"/><rect className="art-main" x="13" y="30" width="71" height="40" rx="9"/><path className="art-line art-thick" d="M35 30V20h26v10"/><path className="art-light" d="M14 39h69v13H14z"/><rect className="art-white" x="42" y="44" width="14" height="10" rx="3"/><path className="art-line" d="M23 59h12m27 0h12"/>
  </> },
  "appliance-repair": { label: "Appliance repair", hue: 227, description: "Plan straightforward service calls for appliances.", art: <>
    <rect className="art-shadow" x="30" y="9" width="52" height="65" rx="8"/><rect className="art-main" x="24" y="5" width="52" height="65" rx="8"/><rect className="art-pale" x="31" y="11" width="38" height="10" rx="3"/><circle className="art-deep" cx="50" cy="44" r="17"/><circle className="art-light" cx="50" cy="44" r="11"/><path className="art-glint" d="M43 41q5-5 12 0"/>
  </> },
  "pool-cleaning": { label: "Pool cleaning", hue: 169, description: "Put together a dependable pool-care routine.", art: <>
    <path className="art-pale" d="M9 62q11-25 28-20t26 4 26-8l8 23-10 13H11z"/><path className="art-line" d="M14 56q8-5 16 0t16 0 16 0m-8 10q10-5 18 0t16 0"/><path className="art-line art-thick" d="m90 17-39 27"/><ellipse className="art-main" cx="36" cy="48" rx="24" ry="13" transform="rotate(-21 36 48)"/><path className="art-glint" d="m20 49 30-11m-28 17 32-11"/>
  </> },
  "fence-installation": { label: "Fence installation", hue: 38, description: "Learn how to plan and price a fence job.", art: <>
    <path className="art-shadow" d="M15 36h76v10H15zm0 21h76v10H15z"/><path className="art-pale" d="M9 32h83v8H9zm0 21h83v8H9z"/><path className="art-main" d="m15 26 9-9 9 9v47H15zm26-3 9-9 9 9v50H41zm26 3 9-9 9 9v47H67z"/><path className="art-glint" d="M21 31v22m26-25v27m26-24v22"/>
  </> },
  "flooring-installation": { label: "Flooring", hue: 30, description: "Plan measurements, materials, and installation.", art: <>
    <path className="art-shadow" d="m11 59 34-31 49 22v12L58 83l-47-18z"/><path className="art-main" d="m8 51 37-30 49 21-37 28z"/><path className="art-light" d="m16 45 31-24 14 6-31 24zm30 12 33-24 13 6-34 25z"/><path className="art-line" d="m33 64 38-29m-55 9 47 19"/>
  </> },
  "moving-labor": { label: "Moving help", hue: 46, description: "Offer loading, unloading, or other moving help.", art: <>
    <path className="art-line art-thick" d="M20 11h12l5 54h51"/><path className="art-pale" d="m41 31 22-11 23 11-22 11z"/><path className="art-main" d="m41 31 23 11v24L41 55zm23 11 22-11v24L64 66z"/><path className="art-glint" d="m53 25 24 12v7"/><circle className="art-deep" cx="36" cy="69" r="10"/><circle className="art-light" cx="36" cy="69" r="4"/>
  </> },
  "pet-waste-removal": { label: "Pet yard cleanup", hue: 104, description: "Offer one-time or regular yard cleanups.", art: <>
    <path className="art-pale" d="M15 63q20-24 44-14t30 6v15H15z"/><path className="art-main" d="M31 57q-3-7 7-13 12-7 17 0 6 7 12 8 7 2 5 10-2 8-11 6l-9-4-10 4q-10 1-11-11z"/><ellipse className="art-deep" cx="27" cy="36" rx="7" ry="10" transform="rotate(-27 27 36)"/><ellipse className="art-deep" cx="43" cy="27" rx="7" ry="10" transform="rotate(-10 43 27)"/><ellipse className="art-deep" cx="58" cy="27" rx="7" ry="10" transform="rotate(10 58 27)"/><ellipse className="art-deep" cx="74" cy="36" rx="7" ry="10" transform="rotate(27 74 36)"/>
  </> },
  "snow-removal": { label: "Snow removal", hue: 203, description: "Plan sidewalk and driveway clearing for winter.", art: <>
    <path className="art-pale" d="M8 72q16-19 35-8t26-4q9-7 25 6l3 6z"/><path className="art-line art-thick" d="M35 47 66 15m-6-4 10-9 10 9-10 9z"/><path className="art-main" d="M16 47h34v10q0 11-17 16-17-5-17-16z"/><path className="art-glint" d="M23 54h20"/><path className="art-line" d="M84 32v23m-10-17 20 11m-20 0 20-11"/>
  </> },
  "trash-bin-cleaning": { label: "Bin cleaning", hue: 115, description: "Start a curbside bin-washing service.", art: <>
    <path className="art-shadow" d="M30 27h52l-7 46H37z"/><path className="art-main" d="M23 23h52l-7 46H30z"/><path className="art-light" d="M19 20h60v9H19z"/><path className="art-line art-thick" d="M35 19v-6h27v6"/><path className="art-glint" d="M39 35l3 23m15-23-3 23"/><circle className="art-deep" cx="39" cy="70" r="6"/><circle className="art-deep" cx="61" cy="70" r="6"/><path className="art-pale" d="m87 29 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
  </> },
  "holiday-light-installation": { label: "Holiday lights", hue: 351, description: "Plan seasonal displays and estimate each job.", art: <>
    <path className="art-line art-thick" d="M8 21q19 0 33 10 14 9 50-9"/><path className="art-main" d="M19 26h12v14q0 8-6 12-6-4-6-12zm23 10h12v17q0 9-6 13-6-4-6-13zm23-5h12v17q0 9-6 13-6-4-6-13z"/><path className="art-light" d="M19 26h12v8H19zm23 10h12v8H42zm23-5h12v8H65z"/><path className="art-glint" d="M24 36v7m23 4v8m23-13v10"/>
  </> },
  "garage-door-service": { label: "Garage doors", hue: 215, description: "Learn the business side of garage-door service.", art: <>
    <path className="art-pale" d="M9 35 50 10l41 25v38H9z"/><path className="art-main" d="M20 38h60v35H20z"/><path className="art-light" d="M24 43h52v8H24zm0 11h52v7H24zm0 10h52v5H24z"/><path className="art-line art-thick" d="M9 36 50 13l41 23"/><path className="art-white" d="M41 45h18v4H41z"/>
  </> },
  "event-dj": { label: "Event DJ", hue: 284, description: "Turn music and event setup into a service.", art: <>
    <rect className="art-shadow" x="13" y="25" width="79" height="49" rx="10"/><rect className="art-main" x="8" y="20" width="79" height="49" rx="10"/><circle className="art-deep" cx="30" cy="44" r="15"/><circle className="art-light" cx="30" cy="44" r="8"/><circle className="art-white" cx="30" cy="44" r="3"/><circle className="art-deep" cx="65" cy="44" r="15"/><circle className="art-light" cx="65" cy="44" r="8"/><circle className="art-white" cx="65" cy="44" r="3"/><path className="art-glint" d="M47 32v18m0 7v4"/>
  </> },
  "party-rentals": { label: "Party rentals", hue: 338, description: "Rent out equipment people need for parties.", art: <>
    <path className="art-line art-thick" d="M21 37v33m59-33v33M14 70h73"/><path className="art-pale" d="m10 39 40-28 42 28z"/><path className="art-main" d="m24 39 26-28 4 28zm30 0-4-28 29 28z"/><path className="art-light" d="M10 39h82v7H10z"/><path className="art-line" d="M29 52v17m43-17v17"/>
  </> },
  "security-camera-installation": { label: "Camera installation", hue: 247, description: "Plan camera setup jobs for homes and shops.", art: <>
    <path className="art-line art-thick" d="M32 45v19H13m59-19h14V26"/><path className="art-shadow" d="M24 27 77 17l8 28-54 9z"/><path className="art-main" d="M19 22 72 12l8 29-53 9z"/><ellipse className="art-deep" cx="73" cy="28" rx="12" ry="16" transform="rotate(-12 73 28)"/><ellipse className="art-light" cx="73" cy="28" rx="7" ry="9" transform="rotate(-12 73 28)"/><path className="art-glint" d="m29 28 29-6"/>
  </> },
  "smart-home-installation": { label: "Smart home setup", hue: 257, description: "Help people set up everyday connected devices.", art: <>
    <path className="art-pale" d="M11 42 49 10l39 32v31H11z"/><path className="art-line art-thick" d="m11 42 38-32 39 32"/><rect className="art-main" x="26" y="37" width="47" height="29" rx="10"/><path className="art-glint" d="M36 48q14-11 27 0m-23 5q10-7 19 0"/><circle className="art-white" cx="49" cy="58" r="3"/>
  </> },
  "carpet-cleaning": { label: "Carpet cleaning", hue: 264, description: "Plan carpet refreshes and stain-cleaning jobs.", art: <>
    <path className="art-pale" d="m8 56 25-34 57 16-24 38z"/><path className="art-light" d="m14 56 22-29 48 13-21 30z"/><path className="art-line" d="m18 52 51 14m-44-23 50 15m-43-25 50 15"/><path className="art-line art-thick" d="m82 10-22 27"/><path className="art-main" d="m43 37 24-8 11 11-31 12z"/>
  </> },
  "photographer": { label: "Photography", hue: 290, description: "Package and price your first photo session.", art: <>
    <rect className="art-shadow" x="14" y="24" width="79" height="48" rx="11"/><rect className="art-main" x="10" y="20" width="79" height="48" rx="11"/><path className="art-light" d="M32 13h21l5 7H27z"/><circle className="art-deep" cx="50" cy="44" r="19"/><circle className="art-light" cx="50" cy="44" r="12"/><circle className="art-deep" cx="50" cy="44" r="8"/><path className="art-glint" d="M44 41q4-4 8-3m21-8h8"/>
  </> },
  "locksmith": { label: "Locksmith", hue: 53, description: "Explore the business side of lock and key service.", art: <>
    <rect className="art-shadow" x="16" y="37" width="57" height="37" rx="9"/><rect className="art-main" x="12" y="33" width="57" height="37" rx="9"/><path className="art-line art-thick" d="M24 33V24q0-14 16-14t16 14v9"/><circle className="art-deep" cx="40" cy="49" r="6"/><path className="art-deep" d="m38 50-2 11h8l-2-11z"/><path className="art-light" d="M79 41a8 8 0 1 0 0 16h8v10h9V48H79z"/>
  </> }
};

const generic: Visual = { label: "Service", description: "See what it takes to get started.", hue: 220, art: <><rect className="art-main" x="21" y="11" width="60" height="64" rx="11"/><path className="art-glint" d="M34 31h33m-33 12h33m-33 12h24"/></> };

export function getServiceVisual(id: string) { return serviceVisuals[id] ?? generic; }

export function serviceTheme(id: string): CSSProperties {
  return { "--service-hue": getServiceVisual(id).hue } as CSSProperties;
}

export function ServiceArtwork({ id, className = "" }: { id: string; className?: string }) {
  const { art } = getServiceVisual(id);
  return <svg className={`sla-service-art ${className}`} viewBox="0 0 102 88" aria-hidden="true" focusable="false" data-service-icon={id}>
    <ellipse className="art-ground" cx="52" cy="79" rx="37" ry="5.5"/>{art}
  </svg>;
}
