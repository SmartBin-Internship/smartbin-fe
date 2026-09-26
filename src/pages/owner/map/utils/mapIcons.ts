import L from "leaflet";

export const createIcon = (color: string, pulse = false) =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:28px;height:28px;">
        ${
          pulse
            ? `<span style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:0.5;animation:bin-pulse 0.9s ease-out infinite;"></span>`
            : ""
        }
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:${color};width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.45);"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

// Numbered stop marker for the collection route (1, 2, 3 …)
export const createStopIcon = (index: number, color: string) =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:30px;height:30px;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:${color};width:26px;height:26px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:12px;font-family:system-ui,sans-serif;">
          ${index}
        </div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });

// Distinct start marker (green pill "START" above the pin)
export const createStartIcon = () =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:34px;height:34px;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#059669;width:22px;height:22px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);"></div>
        <div style="position:absolute;top:-16px;left:50%;transform:translateX(-50%);background:#059669;color:white;font-size:9px;font-weight:800;font-family:system-ui,sans-serif;padding:2px 6px;border-radius:9999px;white-space:nowrap;letter-spacing:0.5px;box-shadow:0 2px 6px rgba(0,0,0,0.25);">START</div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });

// Distinct end marker (dark flag "END")
export const createEndIcon = () =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:34px;height:34px;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#0f172a;width:22px;height:22px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);"></div>
        <div style="position:absolute;top:-16px;left:50%;transform:translateX(-50%);background:#0f172a;color:white;font-size:9px;font-weight:800;font-family:system-ui,sans-serif;padding:2px 6px;border-radius:9999px;white-space:nowrap;letter-spacing:0.5px;box-shadow:0 2px 6px rgba(0,0,0,0.25);">END</div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });

export const icons = {
  available: createIcon("#059669"),
  warning: createIcon("#d97706"),
  full: createIcon("#dc2626", true),
  offline: createIcon("#64748b"),
};
