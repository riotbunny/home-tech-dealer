// Content lookup only. These keys must never seed new routes or sitemap entries.
// Selection, current inspection status and verified sources: seo/crawledMarketBatch2.json.
export const ADDITIONAL_MARKET_GUIDES = {
  'sc/charleston': {
    city: 'Charleston', state: 'SC',
    focus: 'Resolve a South Carolina map result before choosing a plan',
    advice: "For a Charleston-area home, South Carolina's Office of Regulatory Staff provides SC Digital Drive maps of reported broadband availability and speeds. The office also accepts reports when a map shows access that a resident cannot obtain. Keep the full postal city, street and unit in your check rather than treating the Charleston area or ZIP as one coverage zone. If the comparison tool and a map disagree, ask the carrier to verify the actual residence and save its explanation before reporting the discrepancy to ORS. Compare only plans accepted for that address, including their ongoing price, upload speed and installation requirements; a map result is not a confirmed order.",
    questions: [
      'Does the carrier accept my complete postal address and unit, rather than only the Charleston-area ZIP?',
      'If mapped service cannot be ordered, what reason did the carrier give that I can report to South Carolina ORS?',
      'What are the ongoing price, upload speed and installation requirements for the accepted plan?'
    ],
    resource: { label: 'South Carolina broadband maps and discrepancy reporting', url: 'https://ors.sc.gov/broadband/office/mapping-and-data' }
  },
  'fl/daytona-beach': {
    city: 'Daytona Beach', state: 'FL',
    focus: 'Arrange home service and a temporary connection separately',
    advice: "If you need internet while arranging a Daytona Beach home connection, Volusia County Public Library lists hotspot loans for eligible cardholders. Its current rules allow one hotspot per card, a 21-day loan and no hotspot renewals; confirm eligibility and device availability with the library before relying on one. That deadline makes it important to confirm the home's activation date separately. Enter the residence's full street and unit in the comparison tool, ask whether a technician needs property access and review equipment delivery times. A borrowed hotspot is temporary mobile access, not proof that the same network or an advertised home plan will serve your property.",
    questions: [
      'Am I eligible for a Volusia County library hotspot, and is one available for the gap before activation?',
      'Can home service start before the hotspot return date, without relying on a renewal?',
      'Does my exact unit need a technician visit or equipment delivery before service can begin?'
    ],
    resource: { label: 'Volusia County library hotspot loan and renewal rules', url: 'https://www.volusialibrary.org/info/faq.stml' }
  },
  'va/charles-city': {
    city: 'Charles City', state: 'VA',
    focus: 'Separate Charles City broadband planning from an orderable connection',
    advice: "Charles City County's District Three Broadband Committee describes work to identify connectivity gaps and advocate for infrastructure improvements within District Three. That is a planning role, not a carrier order desk or evidence that every Charles City address has new service. For a home in ZIP 23030, confirm the street address with the selected carrier and ask whether the result is ready for activation, requires construction or only accepts expressions of interest. Before committing, request any property-access requirements, connection charges and an installation date. If you need service now, compare currently orderable alternatives rather than cancelling an existing connection based on a future expansion announcement.",
    questions: [
      'Is my Charles City address ready for service, awaiting construction or only eligible to register interest?',
      'Are property-access work and connection charges included in the installation quote?',
      'Does my connectivity concern fall within District Three, and which carrier can confirm an actual activation date?'
    ],
    resource: { label: 'Charles City County District Three broadband planning', url: 'https://www.charlescityva.us/440/District-Three-Broadband-Committee' }
  }
};
