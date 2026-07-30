Act as a Senior Full Stack Engineer and UI/UX Designer.

Build a modern, production-ready **Online Invoice / Nota Generator** that allows users to create professional invoices (nota), preview them in real-time, and download them as PDF.

## Tech Stack

Use:

- Next.js 
- TailwindCSS
- shadcn/ui
- Framer Motion
- React Hook Form
- Zod Validation
- React-to-Print
- html2canvas
- jsPDF
- Lucide React Icons

Optional:
- Zustand (state management)
- date-fns
- React Hot Toast

---

# DESIGN STYLE

The UI should look like a premium SaaS product similar to Stripe, Vercel, Notion, and Linear.

Theme:

- Light mode (default)
- Dark mode support
- Rounded-2xl components
- Soft shadows
- Clean white cards
- Smooth animations
- Glassmorphism on modal/dialog
- Responsive (mobile, tablet, desktop)
- Modern typography
- Plenty of whitespace
- Professional invoice appearance

---

# APPLICATION FEATURES

## Dashboard Layout

Top Navbar

Contains:

- Logo
- Application name
- Theme Toggle
- Save Draft button
- Download PDF button

Left Sidebar (Desktop)

Menu:

- New Invoice
- Invoice History
- Settings

On Mobile:

Use Drawer.

---

# MAIN PAGE

Split layout into two columns.

LEFT

Invoice Form

RIGHT

Live Invoice Preview

Preview updates instantly while typing.

---

# COMPANY INFORMATION

Fields:

Company Logo Upload

Company Name

Address

Phone

Email

Website

Tax Number (Optional)

---

# CUSTOMER INFORMATION

Fields:

Customer Name

Company

Address

Phone

Email

---

# INVOICE INFORMATION

Fields

Invoice Number

Invoice Date

Due Date

Currency

Status

Paid

Unpaid

Pending

---

# ITEM TABLE

Dynamic rows.

Columns

Description

Quantity

Unit

Price

Discount %

Tax %

Subtotal

Buttons

Add Item

Duplicate Item

Delete Item

Automatic calculations.

---

# SUMMARY

Automatically calculate

Subtotal

Discount Total

Tax Total

Shipping Cost

Grand Total

Balance Due

Display beautifully inside a summary card.

---

# PAYMENT INFORMATION

Bank Name

Account Number

Account Holder

QRIS Image Upload (optional)

Payment Notes

---

# NOTES

Textarea

Example

"Thank you for your purchase."

---

# SIGNATURE

Upload Signature

Customer Signature

Seller Signature

---

# LIVE PREVIEW

Professional A4 invoice.

Looks printable.

Contains

Logo

Header

Customer

Items

Summary

Signature

Footer

Should automatically refresh.

---

# PDF EXPORT

Create high-quality PDF.

Requirements:

- A4 portrait
- Sharp text
- Multi-page support
- No layout breaking
- Keep page margins
- Download filename:

Invoice-INV-0001.pdf

Button

Download PDF

Use:

html2canvas

+

jsPDF

---

# PRINT

Add

Print Invoice

button.

Use:

react-to-print

---

# HISTORY

Store invoices locally using LocalStorage.

History page contains

Search

Filter

Sort

Duplicate Invoice

Delete Invoice

Download Again

---

# SETTINGS

Business profile

Default currency

Default tax

Invoice prefix

Invoice footer

Logo

Theme

---

# VALIDATION

Use Zod.

Required:

Customer Name

Invoice Number

At least one item

Price > 0

Quantity > 0

Show inline validation errors.

---

# RESPONSIVE

Desktop

Split 50/50

Tablet

60/40

Mobile

Stack vertically

Preview below form.

---

# COMPONENT STRUCTURE

/app

/dashboard

/history

/settings

/components

InvoiceForm

InvoicePreview

InvoiceTable

SummaryCard

CompanyForm

CustomerForm

PaymentForm

InvoiceHeader

InvoiceFooter

SignatureSection

ThemeToggle

Navbar

Sidebar

PDFExportButton

PrintButton

HistoryTable

SettingsForm

/hooks

/useInvoice

/useLocalStorage

/usePDF

/lib

/utils.ts

/pdf.ts

/currency.ts

/date.ts

/types

invoice.ts

customer.ts

company.ts

item.ts

---

# ANIMATIONS

Use Framer Motion.

Animate

Cards

Buttons

Table rows

Dialogs

Sidebar

Page transitions

Hover effects

Success notification

Loading skeleton

---

# EXTRA FEATURES

Auto Generate Invoice Number

Example:

INV-20260723-001

Currency Selector

IDR

USD

EUR

SGD

MYR

QR Code Generator

Generate QR that links to invoice URL.

Share Button

Copy Link

Email Invoice

Download PDF

Duplicate Invoice

Undo Delete

Autosave Draft

Every 5 seconds

---

# ACCESSIBILITY

Keyboard friendly

ARIA labels

Focus states

Screen reader support

---

# PERFORMANCE

Lazy load PDF libraries

Memoize expensive calculations

Optimize rendering

Reusable components

No duplicated code

---

# OUTPUT

Generate a complete production-ready project.

Use clean architecture.

Use TypeScript everywhere.

No placeholder components.

Every feature should work.

The final application should feel like a polished commercial invoice generator that could be deployed immediately for real business use.