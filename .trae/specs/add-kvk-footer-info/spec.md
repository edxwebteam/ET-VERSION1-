# Add KVK Footer Info Spec

## Why
The user needs to add official Dutch Chamber of Commerce (KVK) registration information to the website footer for legal compliance and professional credibility. The information includes KVK number, business name, and registration date.

## What Changes
- Add a new dedicated footer section for KVK information across all pages (except consultation)
- Update CSS to style the KVK section with appropriate typography and layout
- Apply consistent translations across all language versions (NL, EN, FA)

## Impact
- Affected files: `css/style.css`, all HTML files in root, `nl/`, `en/`, `fa/` directories
- Excluded: `consultation.html` in all language versions

## ADDED Requirements
### Requirement: KVK Footer Section
The system SHALL display KVK registration information in the footer of all pages (except consultation pages).

#### Scenario: Dutch homepage
- **WHEN** user views the Dutch homepage
- **THEN** the footer displays: KVK-nummer: 42216254, Handelsnaam: Klaproos Interieur, Inschrijfdatum: 9 november 2026

#### Scenario: English pages
- **WHEN** user views any English page
- **THEN** the footer displays: KVK-nummer: 42216254, Handelsnaam: Klaproos Interieur, Inschrijfdatum: 9 november 2026 (original Dutch terms preserved)

#### Scenario: Persian pages
- **WHEN** user views any Persian page
- **THEN** the footer displays: شماره ثبت شرکت: ۴۲۲۱۶۲۵۴، نام تجاری: Klaproos Interieur، تاریخ ثبت: ۹ نوامبر ۲۰۲۶

#### Scenario: Consultation pages excluded
- **WHEN** user views any consultation page
- **THEN** the KVK section is NOT displayed

## MODIFIED Requirements
### Requirement: Footer Layout
The footer layout SHALL accommodate the new KVK section while maintaining existing copyright and design elements.