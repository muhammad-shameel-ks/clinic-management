export interface SeedPatient {
  no: number;
  name: string;
  phone: string;
  age: number;
  allergies?: string;
  medical?: string;
  visits: [complaint: string, treatment: string, remarks: string, nextAppointment: string | null][];
}

export function iso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export const SEED: SeedPatient[] = [
  {
    no: 1001,
    name: "Lakshmi Nair",
    phone: "9847012345",
    age: 42,
    allergies: "Penicillin",
    medical: "Type 2 diabetes",
    visits: [
      ["Toothache in upper right molar since 3 days", "Root canal started on tooth 16", "Avoid hard food on the right side. Continue antibiotics.", "P+14"],
      ["Persistent pain, mild swelling", "Root canal completed on tooth 16, permanent crown fitted", "Crown settled well. Maintain regular brushing.", null],
      ["Regular checkup", "Scaling and polishing done", "Gum health good. Next checkup in 6 months.", "P+180"],
    ],
  },
  {
    no: 1002,
    name: "Anoop Menon",
    phone: "9895342210",
    age: 35,
    visits: [
      ["Bleeding gums while brushing", "Deep cleaning done, oral hygiene instructions given", "Use soft bristle brush, floss daily.", null],
    ],
  },
  {
    no: 1003,
    name: "Divya Pillai",
    phone: "9745123401",
    age: 29,
    medical: "Pregnant - 6 months. Avoid X-rays.",
    visits: [
      ["Sensitivity in lower left molar", "Fluoride varnish applied on teeth 36, 37", "Sensitivity should reduce in a few days. Avoid very cold drinks.", null],
    ],
  },
  {
    no: 1004,
    name: "Rajesh Kumar",
    phone: "9633218765",
    age: 51,
    medical: "Hypertension",
    visits: [
      ["Pain in lower right molar", "Extraction of tooth 48 (impacted wisdom tooth)", "Ice pack for swelling. Take prescribed painkillers.", "P+7"],
      ["Slight pain at extraction site", "Suture removal, site healing well", "Healed well. Rinse with warm salt water.", null],
    ],
  },
  {
    no: 1005,
    name: "Meera Krishnan",
    phone: "9447654321",
    age: 27,
    allergies: "Aspirin",
    medical: "Asthma",
    visits: [
      ["Broken front tooth after fall", "Composite filling on tooth 11", "Avoid biting hard food with front teeth for a week.", null],
    ],
  },
  {
    no: 1006,
    name: "Suresh Gopal",
    phone: "9946213344",
    age: 48,
    visits: [
      ["Tooth decay in upper left molar", "Silver filling on tooth 26", "Minor sensitivity is normal for 2 days.", null],
      ["Sensitivity persisted", "Re-evaluation, filling adjusted", "Sensitivity resolved. Brush gently.", null],
    ],
  },
  {
    no: 1007,
    name: "Anita George",
    phone: "9847098765",
    age: 38,
    visits: [
      ["Gap between front teeth", "Veneers placed on teeth 11 and 21", "Avoid staining foods for 48 hours.", "P+30"],
    ],
  },
  {
    no: 1008,
    name: "Vineeth S",
    phone: "9778899001",
    age: 24,
    allergies: "Penicillin",
    visits: [
      ["Severe pain in lower left molar", "Root canal on tooth 36", "Take the alternate antibiotic as prescribed.", "P+14"],
    ],
  },
  {
    no: 1009,
    name: "Priya Thomas",
    phone: "9656234567",
    age: 33,
    visits: [
      ["Discolored teeth", "Teeth whitening done", "Avoid coffee and tea for 48 hours.", null],
      ["Regular checkup", "Checkup done, no issues", "All good. Keep up the routine.", "P+90"],
    ],
  },
  {
    no: 1010,
    name: "Ajith Kumar",
    phone: "9884455667",
    age: 56,
    medical: "Hypertension, on blood thinners",
    visits: [
      ["Swelling in gums near lower molar", "Gum flap surgery planned - postponed due to medication", "Consult physician before procedure.", null],
    ],
  },
  {
    no: 1011,
    name: "Shalini Mohan",
    phone: "9947098761",
    age: 45,
    visits: [
      ["Loose lower front teeth", "Scaling, splinting of teeth 31, 41", "Avoid hard food. Use interdental brush.", "P+30"],
    ],
  },
  {
    no: 1012,
    name: "Ramesh Warrier",
    phone: "9846523456",
    age: 61,
    medical: "Heart condition - pacemaker. Consult cardiologist before procedures.",
    visits: [
      ["Toothache, upper right", "Pain relief measures, referred for evaluation", "Root canal to be done under antibiotic cover.", null],
    ],
  },
  {
    no: 1013,
    name: "Neethu Das",
    phone: "9447291837",
    age: 26,
    visits: [
      ["Wisdom tooth pain", "X-ray taken, tooth 38 partially impacted", "Observe for now. If pain returns, extraction advised.", null],
    ],
  },
  {
    no: 1014,
    name: "Arun Prakash",
    phone: "9633378899",
    age: 31,
    visits: [
      ["Cavity in upper right molar", "Composite filling on tooth 16", "No issue expected. Resume normal diet.", null],
    ],
  },
  {
    no: 1015,
    name: "Geetha Menon",
    phone: "9895567890",
    age: 58,
    medical: "Osteoporosis",
    visits: [
      ["Painful gums", "Gum treatment done", "Continue prescribed mouthwash.", "P+21"],
    ],
  },
  {
    no: 1016,
    name: "Sajan Varghese",
    phone: "9947123459",
    age: 40,
    visits: [
      ["Missing lower molar", "Implant placement on tooth 46", "Soft diet for 2 weeks. Implant healing in progress.", "P+60"],
      ["Implant healing check", "Healing good, no inflammation", "Next step: crown placement.", "P+45"],
    ],
  },
  {
    no: 1017,
    name: "Roshni Mathew",
    phone: "9605231487",
    age: 23,
    allergies: "Latex",
    visits: [
      ["Mild toothache", "Checkup done, minor enamel erosion", "Use desensitizing toothpaste.", null],
    ],
  },
  {
    no: 1018,
    name: "Dileep Kurup",
    phone: "9847987654",
    age: 49,
    visits: [
      ["Snoring, breathing issues", "Oral appliance fitted for sleep apnea", "Return in 4 weeks for adjustment.", "P+28"],
    ],
  },
  {
    no: 1019,
    name: "Sandra Raj",
    phone: "9400345678",
    age: 19,
    visits: [
      ["Crooked teeth", "Braces fitted (upper arch)", "Brush after every meal. Avoid sticky food.", "P+30"],
    ],
  },
  {
    no: 1020,
    name: "Binu Chacko",
    phone: "9895456781",
    age: 44,
    visits: [
      ["Toothache, lower right", "Root canal on tooth 46", "Crown placement next visit.", "P+14"],
    ],
  },
];
