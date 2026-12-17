import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useBankingTable } from '@/hooks/useBanking';
import type { CustomerProfile } from '@/types/banking';
import PageHeading from '@/components/features/PageHeading';
import QueryState from '@/components/features/QueryState';
import ProfileForm from '@/components/forms/ProfileForm';
export default function Profile(){const {user}=useAuth();const query=useBankingTable<CustomerProfile>('customer_profiles');const profile=query.data?.find(p=>p.user_id===user?.id);return <><PageHeading title="Your personal profile" description="View your verified login and maintain permitted customer details."/><section className="max-w-3xl rounded-lg border border-line bg-paper p-7"><h2 className="text-lg font-semibold">Contact details</h2><p className="mb-6 mt-3 text-muted">Verified email: {user?.email}</p><QueryState loading={query.isPending} error={query.error}>{profile?<ProfileForm profile={profile}/>:<><p className="mb-5 leading-7 text-muted">Submit onboarding to establish your customer profile.</p><Link to="/apply" className="button-primary">Complete your profile</Link></>}</QueryState></section></>;}
