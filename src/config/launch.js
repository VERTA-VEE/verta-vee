// ---- Verta launch settings ----
// 1) The line at the top of the landing page. Change it to '' after launch and it disappears.
export const LAUNCH_TEXT = 'Launching January 2027';

// 2) The exact launch date and time. Empty until the team has a final date. Use this format:
//    'YYYY-MM-DDTHH:MM:SS+01:00'  (+01:00 is Nigeria time, WAT)
export const LAUNCH_AT = '';

// 3) false = Sign up and Log in work before launch (good for testing).
//    true  = before the launch time, the landing page buttons say "Opens on launch day".
//            Set LAUNCH_AT first. With no date, the buttons would never open.
export const LAUNCH_GATE = false;
