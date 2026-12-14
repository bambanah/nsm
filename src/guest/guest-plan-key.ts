export const GUEST_PLAN_KEY = 'guestPlan'

export const GUEST_PLAN_PENDING_ATTRIBUTE = 'data-guest-plan-pending'

export const savedGuestPlanScript = `try { if (localStorage.getItem('${GUEST_PLAN_KEY}')) document.documentElement.dataset.savedGuestPlan = '' } catch {}`
