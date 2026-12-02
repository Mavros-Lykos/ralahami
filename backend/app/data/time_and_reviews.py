"""Grounded time-allocation breakdowns and public Google Reviews crowd insights for Sri Lankan offices."""

from urllib.parse import quote_plus
from app.schemas.genui import GoogleReviewInsight, TimeAndReviewsPayload, TimeBlockItem


def _maps_url(query: str) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={quote_plus(query)}"


TIME_AND_REVIEWS_BY_BRANCH: dict[str, TimeAndReviewsPayload] = {
    "al-certificate-attestation:online-2001-plus": TimeAndReviewsPayload(
        service_id="al-certificate-attestation",
        total_door_to_door="~25 mins online + 2–5 working days processing (Zero travel!)",
        recommended_arrival="Apply online anytime (avoid physical queues completely)",
        time_blocks=[
            TimeBlockItem(phase="1. Apply at certificate.doenets.lk", duration="10 mins", percent=35, tip="Have index number, NIC & card ready"),
            TimeBlockItem(phase="2. Exam Dept Processing & SMS", duration="2–5 working days", percent=45, tip="Wait for SMS with CM-XXXX reference"),
            TimeBlockItem(phase="3. MFA Portal Authentication (:90)", duration="15 mins", percent=20, tip="Use 4G mobile data if Wi-Fi blocks port :90"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="Department of Examinations (Online vs Pelawatta)",
                maps_reviews_url=_maps_url("Department of Examinations Pelawatta Battaramulla"),
                typical_wait="Online: 0 mins queue · Physical mid-day: 30–120 mins",
                best_time_to_go="Online 24/7 (if visiting Pelawatta: 8:00 AM – 8:30 AM)",
                review_takeaways=[
                    "Visitors strongly recommend using certificate.doenets.lk for 2001+ exams instead of queuing at Pelawatta.",
                    "Manual paper verification tokens can halt early when daily branch capacity is reached.",
                ],
            )
        ],
    ),
    "al-certificate-attestation:in-person-physical": TimeAndReviewsPayload(
        service_id="al-certificate-attestation",
        total_door_to_door="3.5 – 6 hours on site (across Exam Dept + Suhurupaya)",
        recommended_arrival="Exam Dept by 8:00 AM · MFA Suhurupaya ONLY with confirmed eChannelling slot",
        time_blocks=[
            TimeBlockItem(phase="1. Exam Dept Counter (Pelawatta)", duration="1 – 2.5 hrs", percent=35, tip="Arrive 8:00–8:30 AM; payment counters close early"),
            TimeBlockItem(phase="2. Travel Pelawatta → Suhurupaya (~2.5 km)", duration="15 – 25 mins", percent=10, tip="Two separate buildings — budget tuk/bus time"),
            TimeBlockItem(phase="3. Suhurupaya 16th Floor MFA Check-in", duration="45 – 90 mins", percent=30, tip="Arrive 20 mins before your eChannelling slot"),
            TimeBlockItem(phase="4. Stamp Fee Payment & Collection", duration="45 – 60 mins", percent=25, tip="Keep NIC, original cert & receipt ready"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="Department of Examinations — Pelawatta, Battaramulla",
                maps_reviews_url=_maps_url("Department of Examinations Pelawatta Battaramulla"),
                typical_wait="30 mins – 2 hours depending on branch & time of day",
                best_time_to_go="8:00 AM – 8:30 AM (before midday rush & early token cutoffs)",
                review_takeaways=[
                    "Reviewers note manual certificate counters stop issuing tokens once daily quota fills.",
                    "Receipt back-page phone numbers are frequently reported unreachable on non-Mobitel SIMs.",
                ],
            ),
            GoogleReviewInsight(
                place_name="Ministry of Foreign Affairs Consular Division — Suhurupaya (16th Floor)",
                maps_reviews_url=_maps_url("Ministry of Foreign Affairs Consular Division Suhurupaya Battaramulla"),
                typical_wait="1.5 – 3 hours (with appointment); turned away if unbooked",
                best_time_to_go="Booked morning eChannelling slot (arrive 20 mins early)",
                review_takeaways=[
                    "Reviewers warn walk-ins without an eChannelling/MFA appointment are turned away at security.",
                    "Lift queues at Suhurupaya get crowded between 8:30 AM – 10:00 AM.",
                ],
            ),
        ],
    ),
    "passport-application": TimeAndReviewsPayload(
        service_id="passport-application",
        total_door_to_door="4 – 7 hours on site (One-Day Service)",
        recommended_arrival="6:00 AM – 6:30 AM at Suhurupaya (Strict daily token cutoff!)",
        time_blocks=[
            TimeBlockItem(phase="1. E-Photo Studio & Appointment", duration="25 mins (day prior)", percent=15, tip="Must get digital photo acknowledgement slip first"),
            TimeBlockItem(phase="2. Early Gate & Document Check Queue", duration="1.5 – 2.5 hrs", percent=35, tip="Queues form outside Suhurupaya by 6:00 AM"),
            TimeBlockItem(phase="3. Biometrics & Counter Payment", duration="1 – 2 hrs", percent=25, tip="One-Day window 7:00 AM–1:00 PM · Normal 8:00 AM–1:00 PM"),
            TimeBlockItem(phase="4. Printing & Passport Collection", duration="1.5 – 2 hrs", percent=25, tip="Keep originals + photocopies sorted in order"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="Department of Immigration & Emigration — Suhurupaya, Battaramulla",
                maps_reviews_url=_maps_url("Department of Immigration and Emigration Suhurupaya Battaramulla"),
                typical_wait="4 – 7 hours for One-Day Service across carpark & hall stages",
                best_time_to_go="6:00 AM – 6:30 AM (arriving after 9:00 AM risks daily token cutoff)",
                review_takeaways=[
                    "Google & community reviews consistently warn queues start before 6:30 AM and token distribution halts once daily capacity is hit.",
                    "Regular printed photos without an authorized e-photo studio slip are rejected at verification.",
                ],
            )
        ],
    ),
    "driving-license": TimeAndReviewsPayload(
        service_id="driving-license",
        total_door_to_door="45–90 mins (NTMI) + 4–6 hours (DMT Werahera)",
        recommended_arrival="Book 8:00 AM NTMI slot first; visit DMT on separate day or 10:00 AM+ slot",
        time_blocks=[
            TimeBlockItem(phase="1. NTMI Medical (with appointment.ntmi.lk)", duration="45 – 90 mins", percent=25, tip="Arrive 15 mins early; staff start strictly at 8:00 AM"),
            TimeBlockItem(phase="2. DMT Token & Document Entry", duration="1.5 – 2 hrs", percent=30, tip="Bring NTMI slip + NIC + existing license"),
            TimeBlockItem(phase="3. Biometrics, Photo & Payment", duration="1 – 1.5 hrs", percent=20, tip="Verify details carefully before signing"),
            TimeBlockItem(phase="4. Hall B Card Printing & Pickup", duration="1.5 – 2 hrs", percent=25, tip="Total DMT One-Day turnaround typically 4–6 hrs"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="National Transport Medical Institute (NTMI) — Nugegoda",
                maps_reviews_url=_maps_url("National Transport Medical Institute Nugegoda"),
                typical_wait="45 mins – 1.5 hours (with online appointment)",
                best_time_to_go="8:00 AM – 8:30 AM booked slot (arrive 15 mins before slot)",
                review_takeaways=[
                    "Reviewers praise NTMI Nugegoda as far faster and more organized when booked via appointment.ntmi.lk.",
                    "Walk-ins without appointments face much longer waits.",
                ],
            ),
            GoogleReviewInsight(
                place_name="Department of Motor Traffic (DMT) — Werahera",
                maps_reviews_url=_maps_url("Department of Motor Traffic Werahera Boralesgamuwa"),
                typical_wait="4 – 6 hours for One-Day license renewal",
                best_time_to_go="Book morning appointment & complete NTMI medical on a prior day",
                review_takeaways=[
                    "Reviewers report Hall B card printing wait takes 1.5–2 hours alone — bring water and snacks.",
                    "Private doctor medical certificates are rejected; only NTMI slips are accepted.",
                ],
            ),
        ],
    ),
    "nic-application": TimeAndReviewsPayload(
        service_id="nic-application",
        total_door_to_door="1–2 days (GN & DS seal) + 3–5 hrs (DRP Battaramulla One-Day)",
        recommended_arrival="GN Office on Tue/Thu/Sat morning first · DRP Battaramulla by 7:30 AM",
        time_blocks=[
            TimeBlockItem(phase="1. Grama Niladhari Certification", duration="30 – 90 mins", percent=25, tip="Check your GN's public office days first"),
            TimeBlockItem(phase="2. Divisional Secretariat Sealed Endorsement", duration="1 – 2 hrs", percent=30, tip="Required in a sealed envelope even for One-Day"),
            TimeBlockItem(phase="3. DRP Suhurupaya 10th Floor (One-Day)", duration="3 – 5 hrs", percent=45, tip="Arrive early with ICAO photo studio slip"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="Department for Registration of Persons (DRP) — Suhurupaya 10th Floor",
                maps_reviews_url=_maps_url("Department for Registration of Persons Suhurupaya Battaramulla"),
                typical_wait="3 – 5 hours (One-Day Service)",
                best_time_to_go="7:30 AM – 8:00 AM (after DS sealed envelope is ready)",
                review_takeaways=[
                    "Many negative reviews come from citizens traveling to Battaramulla without the Divisional Secretariat sealed envelope.",
                ],
            )
        ],
    ),
    "police-clearance": TimeAndReviewsPayload(
        service_id="police-clearance",
        total_door_to_door="20 mins online + 2–4 weeks local station & HQ verification",
        recommended_arrival="Submit online anytime; follow up at local Police Station after 5 working days",
        time_blocks=[
            TimeBlockItem(phase="1. Online Portal Submission", duration="20 mins", percent=20, tip="Double-check all 5-year past addresses"),
            TimeBlockItem(phase="2. Local Police Station OIC Check", duration="5 – 14 days", percent=50, tip="Biggest bottleneck; follow up politely with reference no."),
            TimeBlockItem(phase="3. Police HQ Clearance Issuance", duration="3 – 7 days", percent=30, tip="Track status on eservices.police.lk"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="Sri Lanka Police Clearance Branch",
                maps_reviews_url=_maps_url("Police Headquarters Colombo Sri Lanka"),
                typical_wait="2 – 4 weeks end-to-end",
                best_time_to_go="Apply online 3–4 weeks before visa/job deadline",
                review_takeaways=[
                    "Applicants advise visiting your local Police Station Clearance Officer after 5 working days if status stalls.",
                ],
            )
        ],
    ),
    "birth-certificate": TimeAndReviewsPayload(
        service_id="birth-certificate",
        total_door_to_door="10 mins online + 5–10 working days postal delivery",
        recommended_arrival="Online 24/7 (for pre-digitized records: visit Birth Divisional Secretariat 8:30 AM)",
        time_blocks=[
            TimeBlockItem(phase="1. Apply via online.ebmd.rgd.gov.lk", duration="10 mins", percent=25, tip="Select the DS Division where birth was registered"),
            TimeBlockItem(phase="2. RGD Verification & Printing", duration="3 – 5 working days", percent=45, tip="Verify entry number from old certificate"),
            TimeBlockItem(phase="3. Registered Post / Pickup", duration="2 – 5 working days", percent=30, tip="Track dispatch confirmation"),
        ],
        reviews=[
            GoogleReviewInsight(
                place_name="Registrar General's Department (RGD)",
                maps_reviews_url=_maps_url("Registrar General Department Battaramulla Sri Lanka"),
                typical_wait="Online: 5–10 working days · In-person DS: 1–3 hours",
                best_time_to_go="8:30 AM – 9:30 AM if visiting Divisional Secretariat",
                review_takeaways=[
                    "Delays mostly happen when applicants select their current home DS division instead of their birth registration DS division.",
                ],
            )
        ],
    ),
}


def get_time_and_reviews(service_id: str, branch_id: str) -> TimeAndReviewsPayload | None:
    key = f"{service_id}:{branch_id}"
    return TIME_AND_REVIEWS_BY_BRANCH.get(key) or TIME_AND_REVIEWS_BY_BRANCH.get(service_id)

