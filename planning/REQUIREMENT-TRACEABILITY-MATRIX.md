# Humanity OS — Requirement Traceability Matrix (v1)
**Phase Zero · 2026-11-15 · Source requirements preserved at `docs/source/PHASE-ZERO-ORIGINAL-REQUIREMENTS.md`**
Full row-level matrices (200 problems + 100 capabilities → task IDs) are a Phase 1 deliverable (HOS-025). This v1 maps every requirement DOMAIN to its owning roadmap workstream and representative task IDs — computed programmatically from `docs/roadmap/HUMANITY-OS-380-TASKS.json`, preserving the directive's "do not merge unrelated requirements" rule at domain granularity.

## A. The 100 operational problems → workstream mapping
| Domain (directive) | Req. IDs | Workstream | ID range | Representative tasks |
|---|---|---|---|---|
| 1. Field Data Collection & Needs Assessment | 1–12 | WS6 | HOS-156–HOS-195 | HOS-156, HOS-157, HOS-158, HOS-159, HOS-160, HOS-163, HOS-185, HOS-164 |
| 2. Beneficiary Registration & Identity | 13–22 | WS6 | HOS-156–HOS-195 | HOS-166, HOS-167, HOS-168, HOS-170, HOS-171, HOS-175, HOS-176, HOS-174 |
| 3. Protection, Child Welfare & Case Management | 23–32 | WS6 + WS9 | HOS-156–HOS-195, HOS-266–HOS-305 | HOS-187, HOS-093, HOS-272 |
| 4. Grant Management & Donor Compliance | 33–42 | WS7 | HOS-196–HOS-230 | HOS-209, HOS-210, HOS-212, HOS-213, HOS-214, HOS-215, HOS-217, HOS-218 |
| 5. Humanitarian Finance & Multi-Currency Accounting | 43–52 | WS7 | HOS-196–HOS-230 | HOS-196, HOS-197, HOS-198, HOS-200, HOS-201, HOS-202, HOS-204, HOS-205 |
| 6. Supply Chain, Procurement & Warehouse Logistics | 53–62 | WS7 | HOS-196–HOS-230 | HOS-223, HOS-224, HOS-225, HOS-226, HOS-227, HOS-228, HOS-229, HOS-221 |
| 7. MEAL | 63–72 | WS8 | HOS-231–HOS-265 | HOS-231, HOS-233, HOS-234, HOS-235, HOS-237, HOS-238, HOS-239, HOS-240 |
| 8. Cash & Voucher Assistance | 73–80 | WS7 + WS10 | HOS-196–HOS-230, HOS-306–HOS-330 | HOS-205, HOS-316, HOS-206 |
| 9. HR, Surge Staffing & Duty of Care | 81–90 | WS4 + Phase-3 People tasks | HOS-081–HOS-115 | HOS-102, HOS-181, HOS-101 People-module task clusters are scheduled in Phase 3+ extensions of WS6/WS8 |
| 10. Inter-Agency Coordination, GIS & Crisis Response | 91–100 | WS8 | HOS-231–HOS-265 | HOS-242, HOS-243, HOS-244, HOS-245, HOS-247, HOS-239, HOS-188, HOS-230 |

## B. The 100 innovation gaps → workstream mapping
| Domain (directive) | Gap IDs | Workstream | ID range | Representative tasks |
|---|---|---|---|---|
| 1. Upward-Reporting Trap & Field Friction | 1–12 | WS5 + WS6 | HOS-116–HOS-155, HOS-156–HOS-195 | HOS-126, HOS-124, HOS-125, HOS-127, HOS-128, HOS-145, HOS-183, HOS-184, HOS-161 |
| 2. Inter-Agency & Ecosystem Silos | 13–24 | WS10 | HOS-306–HOS-330 | HOS-306, HOS-308, HOS-309, HOS-310, HOS-311, HOS-312, HOS-173, HOS-239, HOS-194 |
| 3. Proposal-to-Execution Disconnect | 25–34 | WS7 | HOS-196–HOS-230 | HOS-209, HOS-210, HOS-211, HOS-212, HOS-216, HOS-217 |
| 4. Financial, Procurement & Fraud Blind Spots | 35–46 | WS7 | HOS-196–HOS-230 | HOS-219, HOS-220, HOS-227, HOS-205, HOS-207, HOS-222, HOS-230 |
| 5. Security, Privacy & Dual-Use Governance | 47–58 | WS9 | HOS-266–HOS-305 | HOS-269, HOS-274, HOS-279, HOS-280, HOS-281, HOS-301, HOS-273, HOS-295 |
| 6. Human Capital & Duty of Care | 59–68 | WS4 + Phase-3 People tasks | HOS-081–HOS-115 | HOS-102, HOS-181, HOS-087 People-module clusters (wellbeing, per diem, handovers) land in Phase 3+ extensions |
| 7. Community Accountability & Localization | 69–78 | WS8 | HOS-231–HOS-265 | HOS-235, HOS-236, HOS-189, HOS-240, HOS-171 |
| 8. Supply Chain, Climate & Predictive Intelligence | 79–90 | WS7 + WS8 | HOS-196–HOS-230, HOS-231–HOS-265 | HOS-227, HOS-245, HOS-261, HOS-258 |
| 9. Monitoring, Evaluation & Impact Proof | 91–100 | WS8 | HOS-231–HOS-265 | HOS-237, HOS-241, HOS-240, HOS-265, HOS-238 |

## C. The 100 advanced capabilities → module mapping
| Module (directive Part 4) | Capabilities | Owning module | Roadmap anchor |
|---|---|---|---|
| 1 Field-First & Edge-Native | 1–12 | Humane Field | WS5/WS6 offline+sync clusters: HOS-116–HOS-155, HOS-156–HOS-195 |
| 2 Inter-Agency Protocol & Ecosystem | 13–24 | Humane Connect/Protocol | WS10 clusters: HOS-306–HOS-330 |
| 3 Proposal-to-Execution Engine | 25–34 | Humane Grants | WS7 grants cluster: HOS-196–HOS-230 |
| 4 Fraud-Proof Finance | 35–46 | Humane Ledger | WS7 fraud/analytics cluster: HOS-196–HOS-230 |
| 5 Zero-Trust & Sovereignty | 47–58 | Platform-wide | WS9 clusters: HOS-266–HOS-305 |
| 6 Human Capital & Memory | 59–68 | Humane People | WS4 user clusters HOS-081–HOS-115 + Phase-3 People extensions |
| 7 Community Accountability | 69–78 | Humane Pulse/Connect | WS8 accountability cluster: HOS-231–HOS-265 |
| 8 Predictive Supply & Climate | 79–90 | Humane Supply/Intelligence | WS7/WS8 predictive clusters: HOS-196–HOS-230, HOS-231–HOS-265 |
| 9 Outcome Proof & Sovereign Infra | 91–100 | Humane Pulse/Protocol | WS8 HOS-231–HOS-265 + WS10 HOS-306–HOS-330 |

## D. Rules
1. No requirement may be marked implemented without a green acceptance test.
2. UI mockups never count as implementation.
3. Every matrix row gains a hyperlink to task ID + test artifact in Phase 1.
