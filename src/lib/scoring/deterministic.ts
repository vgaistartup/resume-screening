import { CandidateProfile } from '../ai/types';

export interface DeterministicResult {
  chronology: {
    valid: boolean;
    contradictions: string[];
  };
  certifications: {
    valid: boolean;
    mismatches: string[];
  };
  timeline: {
    valid: boolean;
    flags: string[];
  };
}

export function runDeterministicChecks(
  profile: CandidateProfile,
  gaDates: Record<string, string>,
  certMap: Record<string, any>
): DeterministicResult {

  const contradictions: string[] = [];
  const certMismatches: string[] = [];
  const timelineFlags: string[] = [];

  // Flatten the certMap since it is nested by pillar
  const flatCertMap: Record<string, string> = {};
  for (const key in certMap) {
    if (key === '_comment') continue;
    const value = certMap[key];
    if (value && typeof value === 'object') {
      for (const code in value) {
        if (!code.startsWith('_')) {
          flatCertMap[code] = value[code];
        }
      }
    } else if (typeof value === 'string') {
      flatCertMap[key] = value;
    }
  }

  // Helper to extract years from a date string (e.g. "Jan 2012 - Mar 2014" or "2008")
  function extractYears(dateStr: string | null): number[] {
    if (!dateStr) return [];
    const matches = dateStr.match(/\b(20\d{2}|19\d{2})\b/g);
    return matches ? matches.map(Number) : [];
  }

  // Helper to parse dates to JS Date for comparison
  function parseYearMonth(dateStr: string | null): Date | null {
    if (!dateStr) return null;
    if (dateStr.toLowerCase() === 'present') return new Date();
    
    // Check if it's YYYY-MM
    if (/^\d{4}-\d{2}$/.test(dateStr)) {
      return new Date(`${dateStr}-01`);
    }

    // Try parsing raw string
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    
    // If it is just a year
    const yearMatch = dateStr.match(/\b(20\d{2}|19\d{2})\b/);
    if (yearMatch) {
      return new Date(Number(yearMatch[0]), 0, 1);
    }

    return null;
  }

  // 1. Chronology Engine (Pre-GA claim checks)
  const projectList = profile.projects || [];
  projectList.forEach((proj, idx) => {
    const years = extractYears(proj.dates);
    const text = ((proj.module || '') + ' ' + (proj.details || '')).toLowerCase();
    
    if (years.length > 0) {
      const earliestYear = Math.min(...years);

      // Check Fusion GA (Oct 2011)
      if (earliestYear < 2011 && (text.includes('fusion') || text.includes('oracle cloud') || text.includes('erp cloud') || text.includes('hcm cloud') || text.includes('scm cloud'))) {
        // Exclude EBS cloud infrastructure if clear, but generic "Fusion Cloud" is a red flag
        if (!text.includes('ebs on oci') && !text.includes('lift and shift')) {
          contradictions.push(
            `Project #${idx + 1} (${proj.client || 'Unknown Client'}): Claimed Oracle Fusion Cloud work in ${earliestYear} (released in late 2011).`
          );
        }
      }

      // Check EBS R12.2 GA (Sep 2013)
      if (earliestYear < 2013 && (text.includes('r12.2') || text.includes('12.2.') || text.includes('adop') || text.includes('online patching'))) {
        contradictions.push(
          `Project #${idx + 1} (${proj.client || 'Unknown Client'}): Claimed EBS R12.2 / online patching (ADOP) work in ${earliestYear} (released in Sep 2013).`
        );
      }

      // Check Redwood Push (Jan 2023)
      if (earliestYear < 2023 && text.includes('redwood')) {
        contradictions.push(
          `Project #${idx + 1} (${proj.client || 'Unknown Client'}): Claimed Redwood UI work in ${earliestYear} (released in Jan 2023).`
        );
      }

      // Check OIC (Jan 2017)
      if (earliestYear < 2017 && (text.includes('oic') || text.includes('oracle integration cloud'))) {
        contradictions.push(
          `Project #${idx + 1} (${proj.client || 'Unknown Client'}): Claimed Oracle Integration Cloud (OIC) work in ${earliestYear} (released in Jan 2017).`
        );
      }

      // Check ORC (Jun 2019)
      if (earliestYear < 2019 && (text.includes('orc') || text.includes('recruiting cloud'))) {
        contradictions.push(
          `Project #${idx + 1} (${proj.client || 'Unknown Client'}): Claimed Oracle Recruiting Cloud (ORC) work in ${earliestYear} (released in Jun 2019).`
        );
      }

      // Check Fusion AI Agents (Oct 2025)
      if (earliestYear < 2025 && (text.includes('ai agent') || text.includes('fusion ai agent') || text.includes('oracle agent'))) {
        contradictions.push(
          `Project #${idx + 1} (${proj.client || 'Unknown Client'}): Claimed Fusion AI Agents work in ${earliestYear} (released in Oct 2025).`
        );
      }
    }
  });

  // 2. Certification Map Verification
  const certs = profile.certs_claimed || [];
  certs.forEach(cert => {
    // Look for exam codes (e.g. 1Z0-1054)
    const codeMatch = cert.match(/\b(1Z0-\d{3,4})\b/i);
    if (codeMatch) {
      const code = codeMatch[1].toUpperCase();
      const mappedModule = flatCertMap[code];
      
      if (mappedModule) {
        // Verify if candidate's resume/cert claims match this module path
        const claimText = cert.toLowerCase();
        const expectedKeyword = mappedModule.split('—')[1]?.trim().toLowerCase() || mappedModule.toLowerCase();
        
        // If the candidate's description for this cert code does not mention the actual module domain, flag it.
        // e.g. claiming "1Z0-1054 Financials" but labeling it "Oracle HCM Cloud Certification"
        if (claimText.includes('hcm') && expectedKeyword.includes('financials')) {
          certMismatches.push(`Exam code '${code}' maps to '${mappedModule}' but was claimed under HCM context.`);
        } else if (claimText.includes('payroll') && !expectedKeyword.includes('payroll')) {
          certMismatches.push(`Exam code '${code}' maps to '${mappedModule}' but was claimed as a Payroll certificate.`);
        } else if (claimText.includes('ledger') && !expectedKeyword.includes('ledger') && !expectedKeyword.includes('financials')) {
          certMismatches.push(`Exam code '${code}' maps to '${mappedModule}' but was claimed as a General Ledger certificate.`);
        }
      } else {
        // Code is not in our standard Oracle ERP directory
        timelineFlags.push(`Claimed exam code '${code}' is not in the Oracle ERP certification directory.`);
      }
    }
  });

  // 3. Timeline Consistency Audits
  const employers = profile.employers || [];
  
  // Sort employers chronologically
  const sortedEmployers = [...employers]
    .map(emp => ({
      ...emp,
      startDate: parseYearMonth(emp.start),
      endDate: parseYearMonth(emp.end),
    }))
    .filter(emp => emp.startDate !== null && emp.endDate !== null)
    .sort((a, b) => a.startDate!.getTime() - b.startDate!.getTime());

  // Check for significant date overlaps (> 3 months overlap)
  for (let i = 0; i < sortedEmployers.length - 1; i++) {
    const current = sortedEmployers[i];
    const next = sortedEmployers[i + 1];

    if (current.endDate! > next.startDate!) {
      const overlapMonths = Math.round(
        (current.endDate!.getTime() - next.startDate!.getTime()) / (1000 * 60 * 60 * 24 * 30.5)
      );
      if (overlapMonths > 3) {
        timelineFlags.push(
          `Overlapping employment: '${current.name}' ends in ${current.end} while '${next.name}' starts in ${next.start} (${overlapMonths} months overlap).`
        );
      }
    }

    // Check for unexplained gaps (> 6 months)
    if (next.startDate! > current.endDate!) {
      const gapMonths = Math.round(
        (next.startDate!.getTime() - current.endDate!.getTime()) / (1000 * 60 * 60 * 24 * 30.5)
      );
      if (gapMonths > 6) {
        timelineFlags.push(
          `Unexplained career gap of ${gapMonths} months between '${current.name}' (ended ${current.end}) and '${next.name}' (started ${next.start}).`
        );
      }
    }
  }

  // Check for identical tenure lengths (fraud indicator)
  const tenures: number[] = [];
  sortedEmployers.forEach(emp => {
    const months = Math.round(
      (emp.endDate!.getTime() - emp.startDate!.getTime()) / (1000 * 60 * 60 * 24 * 30.5)
    );
    tenures.push(months);
  });
  if (tenures.length >= 3) {
    const matches = tenures.filter((t, i) => tenures.indexOf(t) !== i);
    if (matches.length > 0 && tenures.every(t => t > 0 && t === tenures[0])) {
      timelineFlags.push(`Tenure anomalies: Multiple consecutive employers have identical durations of exactly ${tenures[0]} months.`);
    }
  }

  // Career-velocity check
  const totalYears = profile.total_years_estimate || 0;
  const isArchitect = sortedEmployers.some(emp => {
    const title = (emp.title || '').toLowerCase();
    return title.includes('architect') || title.includes('director') || title.includes('practice lead');
  });
  if (isArchitect && totalYears < 6) {
    timelineFlags.push(`Career velocity anomaly: Candidate claims senior title ('Architect/Director') with only ${totalYears} years of total experience.`);
  }

  // Education vs job start check
  const edYears = profile.education
    ?.map(ed => ed.year)
    .filter((y): y is number => y !== null) || [];
  if (edYears.length > 0 && sortedEmployers.length > 0) {
    const graduationYear = Math.max(...edYears);
    const firstJobYear = sortedEmployers[0].startDate!.getFullYear();
    if (firstJobYear < graduationYear - 2) {
      timelineFlags.push(
        `Chronology mismatch: Candidate's first professional job started in ${firstJobYear}, preceding graduation in ${graduationYear}.`
      );
    }
  }

  return {
    chronology: {
      valid: contradictions.length === 0,
      contradictions,
    },
    certifications: {
      valid: certMismatches.length === 0,
      mismatches: certMismatches,
    },
    timeline: {
      valid: timelineFlags.length === 0,
      flags: timelineFlags,
    },
  };
}
