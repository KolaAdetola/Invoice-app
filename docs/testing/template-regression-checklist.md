# Template Regression Checklist

Use this checklist after any change to templates, invoices, business profile, or auth.

## Preconditions

- Logged in as User A.
- At least one client and one invoice exist.
- Business profile exists with logo, phone, email, address, website, and payment details filled.
- Templates migration has been applied in Supabase.

## A. Live Customization + Preview

1. Open /templates.
2. Change Primary color.
Expected: Live preview updates immediately.
3. Change Secondary color.
Expected: Live preview updates immediately.
4. Change Accent color.
Expected: Live preview updates immediately.
5. Change Heading font.
Expected: Heading typography updates in preview.
6. Change Page header layout (left/center/right).
Expected: Header alignment updates in preview.
7. Toggle Show logo off/on.
Expected: Logo hides/shows in preview, stored logo is not deleted.
8. Toggle Phone, Email, Address, Website off/on.
Expected: Business contact fields hide/show in preview.
9. Toggle Client details off/on.
Expected: Client section hides/shows in preview.
10. Toggle Payment info off/on.
Expected: Payment/remittance block hides/shows in preview.
11. Toggle Notes off/on.
Expected: Notes block hides/shows in preview.
12. Toggle Signature off/on.
Expected: Signature block hides/shows in preview.
13. Change Footer text.
Expected: Footer text updates in preview immediately.

## B. Presets

1. Select Classic Blue.
Expected: Controls update and preview updates.
2. Select Editorial Luxe.
Expected: Controls update and preview updates.
3. Select Minimal Grid.
Expected: Controls update and preview updates.
4. Select Royal Gold.
Expected: Controls update and preview updates.
5. Modify a preset configuration and navigate away then back.
Expected: Built-in preset remains unchanged; custom changes are only in saved user templates.

## C. Save + Reload Persistence

1. Enter Template Name (e.g., "My Company Invoice").
2. Click Save Template.
Expected: loading state appears, then success message.
3. Refresh /templates.
Expected: saved template appears in saved list; controls and preview restore from saved config.
4. Log out and log back in as User A.
Expected: saved template still loads for User A.

## D. Default Template Behavior

1. Save two templates for User A.
2. Set Template 1 as default.
Expected: Template 1 is default.
3. Set Template 2 as default.
Expected: Template 2 is default and Template 1 is no longer default.
4. Refresh /templates.
Expected: only one template remains default.

## E. Invoice Integration + Print

1. Open /invoices/[id] for an existing invoice.
Expected: Invoice uses saved default template config (colors/layout/visibility/footer).
2. Click Print / Download PDF.
Expected: print flow works and template styling is reflected.
3. Verify business logo behavior.
Expected: If Show Logo=true, logo appears; if false, logo hidden but not deleted.

## F. Security / Isolation

1. Log in as User B.
2. Open /templates.
Expected: User A templates are not visible.
3. Save templates as User B and set default.
Expected: User B templates are isolated to User B.
4. Switch back to User A.
Expected: User A defaults and templates are unchanged.

## Quick SQL Verification (Optional)

Run in Supabase SQL editor as privileged role:

```sql
select id, user_id, name, is_default, updated_at
from public.templates
order by user_id, is_default desc, updated_at desc;
```

Expected:
- Every row has a valid user_id.
- At most one row with is_default=true per user.
