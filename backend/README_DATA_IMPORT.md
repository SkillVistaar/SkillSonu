# Unified India Educational Institution Master Database — Data Import & Sync Guide

## Scope: Government-Affiliated Colleges Only
Every college imported into `institutions` is validated against `universities` (the **Government University Eligibility Master**):
- **Included:** Central Government Universities, State Government Universities, Govt-Aided & Privately Managed colleges affiliated with eligible Government Universities / Government-Authorised Affiliating Authorities (e.g., DGT/NCVT, State Technical/Medical/Agricultural/Law Universities).
- **Excluded / Routed to Pending Review:** Colleges affiliated exclusively with Private or Deemed-to-be Universities, coaching/tuition centers, and institutions without verifiable affiliation.

## Official Data Sources
1. **AISHE** (`https://aishe.gov.in/`) — Yearly full reconciliation
2. **UGC** (`https://www.ugc.gov.in/`) — Weekly university & college list check
3. **AICTE** (`https://www.aicte.gov.in/`) — Weekly technical institute approvals
4. **NMC / DCI / PCI / INC / BCI / NCTE / CoA / VCI / ICAR** — Monthly regulatory reconciliation
5. **State Higher Education Departments & Affiliating Universities** — Daily notification & affiliation updates

## Running the Backend Locally
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Importing Official CSV Datasets
Upload CSV files via `POST /api/admin/import?source_name=AISHE` with columns:
`official_name`, `aishe_code`, `affiliated_university_name`, `state`, `district`.
Uncertain or ineligible records are automatically routed to `institution_pending_reviews` rather than polluting the verified registry.

