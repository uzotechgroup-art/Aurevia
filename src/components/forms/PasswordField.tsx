import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import FormField from '@/components/forms/FormField';
interface PasswordFieldProps { id: string; label: string; registration: UseFormRegisterReturn; error?: string; autoComplete?: string }
export default function PasswordField({id,label,registration,error,autoComplete='current-password'}: PasswordFieldProps) {
 const [visible,setVisible]=useState(false);
 return <FormField id={id} label={label} error={error}><div className="relative"><input id={id} className="field pr-14" type={visible?'text':'password'} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error?`${id}-error`:undefined} {...registration}/><button type="button" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center" onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></FormField>;
}
