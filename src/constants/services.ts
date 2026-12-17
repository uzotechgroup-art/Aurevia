import { Landmark, BriefcaseBusiness, PiggyBank, ArrowLeftRight, CreditCard, Smartphone } from 'lucide-react';
export const SERVICES = [
 { slug: 'personal-banking', name: 'Personal Banking', short: 'Your life. Your possibilities.', description: 'An everyday banking experience designed around your goals, with clear account information and considered support.', Icon: Landmark },
 { slug: 'business-banking', name: 'Business Banking', short: 'Built for your next chapter.', description: 'Explore tools for managing business cash flow, organizing payments, and supporting your ambitions.', Icon: BriefcaseBusiness },
 { slug: 'savings', name: 'Savings', short: 'Make room for what matters.', description: 'Plan for meaningful milestones with transparent savings information and a clear view of your progress.', Icon: PiggyBank },
 { slug: 'checking', name: 'Checking', short: 'A simpler financial everyday.', description: 'Keep everyday financial activity organized with account visibility and accessible transaction records.', Icon: CreditCard },
 { slug: 'transfers', name: 'Transfers', short: 'Move forward, with confidence.', description: 'Review beneficiary details, payment instructions, and transfer status in one considered experience.', Icon: ArrowLeftRight },
 { slug: 'digital-banking', name: 'Digital Banking', short: 'Closer to you. Wherever you are.', description: 'A connected experience across your devices, with accessible controls and security at its foundation.', Icon: Smartphone },
 { slug: 'payments', name: 'Payments', short: 'Every payment, thoughtfully managed.', description: 'Organize bills and review payment details. Processing requires an approved and configured financial provider.', Icon: CreditCard },
];
