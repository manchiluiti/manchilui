-- Customisable wording and due date for manual and automatic balance reminder SMS.
begin;

alter table public.app_settings
  add column if not exists balance_reminder_template text not null default 'Dear [Name], this is a reminder from Manchilui Training Institute. Your outstanding tuition balance is [amount]. Please clear it by [due date] to avoid disruption to your studies. Pay via Airtel: 0970615997 or visit the office. Thank you.',
  add column if not exists balance_due_date text not null default '15th December';

commit;
