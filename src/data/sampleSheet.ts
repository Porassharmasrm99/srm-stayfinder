/**
 * DEMONSTRATION DATA ONLY.
 * These rows mirror the Google Sheets template exactly and are run through the
 * same mapper as live data. Rents, availability and details are invented for
 * testing and must not be presented as real listings. The site shows a
 * "Demo data" banner whenever these rows are in use.
 */

export const PROPERTY_HEADERS = [
  "PropertyID",
  "PropertyName",
  "Category",
  "SocietyName",
  "BHK",
  "RoomType",
  "Rent",
  "Furnishing",
  "BuiltUpArea",
  "Floor",
  "Block",
  "Location",
  "Description",
  "Amenities",
  "ImageURLs",
  "VideoURLs",
  "Featured",
  "AvailabilityStatus",
  "CreatedDate",
  "UpdatedDate",
  "PGType",
];

const D = "[DEMO DATA – not a real listing]";
const FLAT_AMENITIES = "Lift, Power backup, 24x7 security, Covered parking, Children's play area";

// prettier-ignore
export const SAMPLE_PROPERTIES: string[][] = [
  PROPERTY_HEADERS,
  ["AV101", "Abode Valley – 2 BHK Flat", "Society", "Abode Valley", "2 BHK", "", "35000", "Fully Furnished", "1,050 sq ft", "4th", "Tower A", "Potheri, Chennai", `${D} Bright east-facing 2 BHK with balcony and modular kitchen.`, FLAT_AMENITIES, "", "", "Yes", "Available", "2026-11-01", "2026-11-20", ""],
  ["AV102", "Abode Valley – 3 BHK Flat", "Society", "Abode Valley", "3 BHK", "", "42000", "Semi-Furnished", "1,450 sq ft", "7th", "Tower C", "Potheri, Chennai", `${D} Spacious 3 BHK with two balconies, wardrobes and fans/lights fitted.`, FLAT_AMENITIES + ", Gym", "", "", "Yes", "Available", "2026-11-05", "2026-11-21", ""],
  ["AV103", "Abode Valley – 2 BHK Flat", "Society", "Abode Valley", "2 BHK", "", "40000", "Fully Furnished", "1,120 sq ft", "10th", "Tower B", "Potheri, Chennai", `${D} High-floor 2 BHK with open views, AC in both bedrooms.`, FLAT_AMENITIES, "", "", "", "Available", "2026-11-08", "2026-11-18", ""],
  ["AV104", "Abode Valley – 3 BHK Flat", "Society", "Abode Valley", "3 BHK", "", "38000", "Semi-Furnished", "1,400 sq ft", "2nd", "Tower D", "Potheri, Chennai", `${D} This sample row is marked Rented and must NOT appear in listings.`, FLAT_AMENITIES, "", "", "", "Rented", "2026-10-15", "2026-11-10", ""],
  ["ES201", "Estancia – 2 BHK Flat", "Society", "Estancia", "2 BHK", "", "30000", "Semi-Furnished", "1,000 sq ft", "3rd", "Block 2", "Near SRM, Chennai", `${D} Well-ventilated 2 BHK close to the main gate.`, "Lift, Power backup, Swimming pool, Clubhouse", "", "", "Yes", "Available", "2026-11-10", "2026-11-22", ""],
  ["ES202", "Estancia – 3 BHK Flat", "Society", "Estancia", "3 BHK", "", "45000", "Fully Furnished", "1,550 sq ft", "12th", "Block 5", "Near SRM, Chennai", `${D} Fully furnished 3 BHK with dining set, sofa and washing machine.`, "Lift, Power backup, Swimming pool, Clubhouse, Gym", "", "", "", "Available", "2026-11-12", "2026-11-22", ""],
  ["VG301", "VGN Southern Avenue – 2 BHK Flat", "Society", "VGN Southern Avenue", "2 BHK", "", "26000", "Unfurnished", "980 sq ft", "1st", "A Block", "Potheri, Chennai", `${D} Unfurnished 2 BHK, ideal for families who have their own furniture.`, "Lift, Security, Parking", "", "", "", "Available", "2026-11-03", "2026-11-15", ""],
  ["VG302", "VGN Southern Avenue – 3 BHK Flat", "Society", "VGN Southern Avenue", "3 BHK", "", "34000", "Semi-Furnished", "1,300 sq ft", "5th", "C Block", "Potheri, Chennai", `${D} Semi-furnished 3 BHK with covered car parking.`, "Lift, Security, Parking, Power backup", "", "", "Yes", "Available", "2026-11-14", "2026-11-23", ""],
  ["AI401", "Aishwarya – 1 BHK Flat", "Society", "Aishwarya", "1 BHK", "", "15000", "Semi-Furnished", "600 sq ft", "2nd", "", "Potheri, Chennai", `${D} Compact 1 BHK suited to a working professional or couple.`, "Security, Two-wheeler parking", "", "", "", "Available", "2026-11-09", "2026-11-19", ""],
  ["AI402", "Aishwarya – 2 BHK Flat", "Society", "Aishwarya", "2 BHK", "", "22000", "Fully Furnished", "900 sq ft", "3rd", "", "Potheri, Chennai", `${D} Furnished 2 BHK with beds, wardrobes and refrigerator.`, "Security, Parking, Power backup", "", "", "", "Available", "2026-11-16", "2026-11-24", ""],
  ["TR501", "Travancore – 2 BHK Flat", "Society", "Travancore", "2 BHK", "", "28000", "Semi-Furnished", "1,020 sq ft", "6th", "Wing B", "Potheri, Chennai", `${D} 2 BHK with balcony facing the garden.`, "Lift, Garden, Security, Power backup", "", "", "", "Available", "2026-11-11", "2026-11-20", ""],
  ["TR502", "Travancore – 3 BHK Flat", "Society", "Travancore", "3 BHK", "", "36000", "Fully Furnished", "1,380 sq ft", "8th", "Wing A", "Potheri, Chennai", `${D} Fully furnished 3 BHK with servant room.`, "Lift, Garden, Security, Power backup, Gym", "", "", "", "Available", "2026-11-17", "2026-11-25", ""],
  ["PG601", "GreenNest PG", "PG", "", "", "Single Room", "9500", "Fully Furnished", "", "", "", "Potheri, Chennai", `${D} Single rooms with attached bathroom, meals included.`, "Wi-Fi, Meals, Housekeeping, Laundry, CCTV", "", "", "Yes", "Available", "2026-11-02", "2026-11-20", "Boys"],
  ["PG602", "Sunrise PG", "PG", "", "", "Shared Room (2 sharing)", "7000", "Fully Furnished", "", "", "", "Potheri, Chennai", `${D} Twin-sharing rooms with study tables and wardrobes.`, "Wi-Fi, Meals, Hot water, CCTV, Warden", "", "", "", "Available", "2026-11-06", "2026-11-21", "Girls"],
  ["PG603", "Campus Stay PG", "PG", "", "", "Single Room", "11000", "Fully Furnished", "", "", "", "Near SRM Main Gate", `${D} Co-living single rooms with AC and common lounge.`, "Wi-Fi, AC, Housekeeping, Common lounge", "", "", "", "Available", "2026-11-13", "2026-11-22", "Co-living"],
  ["PG604", "Comfort Living PG", "PG", "", "", "Shared Room (3 sharing)", "6000", "Fully Furnished", "", "", "", "Potheri, Chennai", `${D} Budget triple-sharing rooms for students.`, "Wi-Fi, Meals, Laundry", "", "", "", "Available", "2026-11-15", "2026-11-23", "Girls"],
  ["IH701", "Independent 1 BHK House", "Independent House", "", "1 BHK", "", "12000", "Unfurnished", "550 sq ft", "Ground", "", "Potheri Village, Chennai", `${D} Ground-floor 1 BHK portion with separate entrance.`, "Two-wheeler parking, Borewell water", "", "", "", "Available", "2026-11-04", "2026-11-18", ""],
  ["IH702", "Independent 2 BHK House", "Independent House", "", "2 BHK", "", "18000", "Semi-Furnished", "850 sq ft", "First", "", "Kattankulathur, Chennai", `${D} First-floor 2 BHK house with terrace access.`, "Car parking, Terrace, Borewell water", "", "", "Yes", "Available", "2026-11-12", "2026-11-22", ""],
  ["IH703", "Independent 3 BHK House", "Independent House", "", "3 BHK", "", "25000", "Semi-Furnished", "1,250 sq ft", "Ground + First", "", "Guduvanchery, Chennai", `${D} Duplex 3 BHK house with small garden.`, "Car parking, Garden, Power backup", "", "", "", "Available", "2026-11-18", "2026-11-24", ""],
  ["IH704", "4 BHK Villa", "Independent House", "", "Villa", "", "55000", "Fully Furnished", "2,400 sq ft", "G+1", "", "Potheri, Chennai", `${D} Gated-community villa with private garden and parking for two cars.`, "Private garden, Car parking, Power backup, Security", "", "", "", "Available", "2026-11-19", "2026-11-25", ""],
];

export const MEDIA_HEADERS = ["PropertyID", "MediaType", "URL", "Caption", "SortOrder"];

/** Empty in demo mode (placeholders are shown). See the Sheets template for examples. */
export const SAMPLE_MEDIA: string[][] = [MEDIA_HEADERS];

export const SOCIETY_HEADERS = ["SocietyName", "Slug", "Description", "Location", "Amenities", "MapURL", "ImageURL", "Active", "SortOrder"];

// prettier-ignore
export const SAMPLE_SOCIETIES: string[][] = [
  SOCIETY_HEADERS,
  ["Abode Valley", "abode-valley", `${D} Replace with a short description of Abode Valley.`, "Potheri, Chennai", FLAT_AMENITIES, "", "", "Yes", "1"],
  ["Estancia", "estancia", `${D} Replace with a short description of Estancia.`, "Near SRM, Chennai", "Lift, Power backup, Swimming pool, Clubhouse", "", "", "Yes", "2"],
  ["VGN Southern Avenue", "vgn-southern-avenue", `${D} Replace with a short description of VGN Southern Avenue.`, "Potheri, Chennai", "Lift, Security, Parking", "", "", "Yes", "3"],
  ["Aishwarya", "aishwarya", `${D} Replace with a short description of Aishwarya.`, "Potheri, Chennai", "Security, Parking", "", "", "Yes", "4"],
  ["Travancore", "travancore", `${D} Replace with a short description of Travancore.`, "Potheri, Chennai", "Lift, Garden, Security", "", "", "Yes", "5"],
];

export const INQUIRY_HEADERS = [
  "InquiryID",
  "Timestamp",
  "CustomerName",
  "WhatsAppNumber",
  "PropertyID",
  "PropertyName",
  "SocietyOrPG",
  "BHKOrRoomType",
  "Rent",
  "PropertyURL",
  "Status",
  "Attempts",
  "LastAttemptAt",
  "LastError",
];
