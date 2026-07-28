import { runDeterministicChecks } from '../src/lib/scoring/deterministic';
import { CandidateProfile } from '../src/lib/ai/types';
import gaDates from '../references/ga_dates.json';
import certMap from '../references/cert_map.json';

// Candidate 1: Clean Senior Fusion Financials
const candidateClean: CandidateProfile = {
  name: "John Doe",
  email: "john.doe@example.com",
  phone: "+15551234",
  education: [
    { degree: "B.S. Computer Science", institution: "Stanford University", year: 2010 }
  ],
  employers: [
    { name: "Oracle Consulting", title: "Senior Consultant", start: "2014-01", end: "2018-12", clients: ["Walmart"] },
    { name: "Deloitte", title: "Principal Architect", start: "2019-01", end: "Present", clients: ["FedEx"] }
  ],
  modules_claimed: ["General Ledger", "Payables"],
  certs_claimed: ["1Z0-1054 General Ledger Cloud"],
  projects: [
    { client: "Walmart", module: "General Ledger", lineage: "fusion", dates: "2014-01 - 2018-12", details: "Configured Ledger Sets, COA mappings, and custom SLA journal entries." },
    { client: "FedEx", module: "Payables", lineage: "fusion", dates: "2019-01 - Present", details: "Led IDR invoice imaging setup, Payment Process Profiles, and supplier portals." }
  ],
  total_years_estimate: 12
};

// Candidate 2: Keyword stuffed, timeline overlap, career velocity warning
const candidateOverlap: CandidateProfile = {
  name: "Jane Smith",
  email: "jane.smith@example.com",
  phone: "+15555678",
  education: [
    { degree: "B.A. Business", institution: "State College", year: 2023 }
  ],
  employers: [
    { name: "Company A", title: "Architect", start: "2023-06", end: "2024-12", clients: [] },
    { name: "Company B", title: "Senior Lead", start: "2024-06", end: "Present", clients: [] }
  ],
  modules_claimed: ["General Ledger", "Receivables", "Purchasing", "WMS"],
  certs_claimed: [],
  projects: [],
  total_years_estimate: 3 // Architect with only 3 years of total experience (velocity warning)
};

// Candidate 3: Pre-GA Contradiction & Certification Mismatch
const candidateFraud: CandidateProfile = {
  name: "Bob Li",
  email: "bob.li@example.com",
  phone: "+15559012",
  education: [
    { degree: "B.Tech", institution: "IIT", year: 2007 }
  ],
  employers: [
    { name: "Accenture", title: "Consultant", start: "2007-06", end: "2012-12", clients: [] }
  ],
  modules_claimed: ["General Ledger", "Global HR"],
  certs_claimed: ["1Z0-1046 Oracle General Ledger Cloud Certification"], // 1Z0-1046 is Global HR
  projects: [
    { client: "Client X", module: "General Ledger", lineage: "fusion", dates: "2008-01 - 2010-12", details: "Implemented Fusion Financials General Ledger Cloud solution." } // Pre-GA (Fusion released Oct 2011)
  ],
  total_years_estimate: 15
};

console.log("=== RUNNING DETERMINISTIC CHECKS ON SAMPLE RESUMES ===");

console.log("\n1. Candidate Clean (Senior Fusion Financials):");
const resultClean = runDeterministicChecks(candidateClean, gaDates as Record<string, string>, certMap);
console.log(JSON.stringify(resultClean, null, 2));

console.log("\n2. Candidate Overlap (Career Velocity & Date Overlaps):");
const resultOverlap = runDeterministicChecks(candidateOverlap, gaDates as Record<string, string>, certMap);
console.log(JSON.stringify(resultOverlap, null, 2));

console.log("\n3. Candidate Contradiction (Pre-GA Claims & Cert Mismatch):");
const resultFraud = runDeterministicChecks(candidateFraud, gaDates as Record<string, string>, certMap);
console.log(JSON.stringify(resultFraud, null, 2));
