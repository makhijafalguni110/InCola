// The 25-item founder verification checklist (docs/design/build2-3-spec.md section 7).
// Keys for items the demo seed already uses (main_door_lock, bedroom_lock, ...) are kept.
export type CheckGroup = { id: string; title: string; items: { key: string; label: string; seen: string }[] };

export const CHECK_GROUPS: CheckGroup[] = [
  { id: "identity", title: "Identity and papers", items: [
    { key: "owner_id_seen", label: "Owner ID seen (masked Aadhaar, PAN or DL)", seen: "Owner's ID seen" },
    { key: "face_name_match", label: "Face and name match the ID", seen: "Face and name match the ID" },
    { key: "right_to_rent_seen", label: "Ownership proof seen", seen: "Ownership papers seen" },
    { key: "electricity_bill", label: "Electricity bill is in the same name", seen: "Electricity bill in the owner's name" },
    { key: "sublet_permission", label: "Sublet permission seen (if the host is a tenant)", seen: "Sublet permission checked" },
    { key: "owner_consent", label: "Owner consent notice ticked", seen: "Owner consent recorded" },
  ] },
  { id: "photos", title: "Photos and measurements", items: [
    { key: "photos_geo", label: "Photos taken by us, geo-stamped", seen: "Photos taken by us" },
    { key: "photo_living", label: "Living room photographed", seen: "Living room photographed" },
    { key: "photo_bedroom", label: "Each bedroom photographed", seen: "Bedrooms photographed" },
    { key: "photo_bathroom", label: "Bathroom photographed", seen: "Bathroom photographed" },
    { key: "photo_kitchen", label: "Kitchen photographed", seen: "Kitchen photographed" },
    { key: "rooms_measured", label: "Each room measured, length by width", seen: "Rooms measured by us" },
    { key: "photo_entrance", label: "Entrance and building photographed", seen: "Entrance and building photographed" },
  ] },
  { id: "safety", title: "Safety and utilities", items: [
    { key: "main_door_lock", label: "Main-door lock works", seen: "Main-door lock works" },
    { key: "bedroom_lock", label: "Bedroom lock works", seen: "Bedroom lock works" },
    { key: "water_pressure", label: "Water pressure and geyser checked", seen: "Water pressure and geyser checked" },
    { key: "power_backup", label: "Power backup checked", seen: "Power backup checked" },
    { key: "lift", label: "Lift working", seen: "Lift working" },
    { key: "fire_exit", label: "Fire extinguisher and exits seen", seen: "Fire exits seen" },
    { key: "no_damp", label: "Damp or seepage checked", seen: "No damp or seepage seen" },
    { key: "mobile_signal", label: "Mobile signal checked", seen: "Mobile signal checked" },
  ] },
  { id: "cost", title: "Cost confirmation", items: [
    { key: "rent_confirmed", label: "Rent confirmed with the owner", seen: "Rent confirmed with owner" },
    { key: "deposit_maint_confirmed", label: "Deposit and maintenance confirmed", seen: "Deposit and maintenance confirmed" },
    { key: "utilities_confirmed", label: "Electricity and water rules confirmed", seen: "Electricity and water rules confirmed" },
    { key: "no_token_agreed", label: "Owner agrees: no token before a visit", seen: "Owner agrees: no token before a visit" },
  ] },
];
export const CHECK_KEYS = CHECK_GROUPS.flatMap((g) => g.items.map((i) => i.key));
export const CHECK_TOTAL = CHECK_KEYS.length; // 25
