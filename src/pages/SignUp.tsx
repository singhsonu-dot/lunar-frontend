import { useState } from "react"; 
import API_URL from "../config/api";

type SignUpProps = {
    onSignUp: (token: string) => void 
    onNavigateToLogin: () => void
}

export function SignUp({ onSignUp, onNavigateToLogin }: SignUpProps) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const passwordChecks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password),
    }

    const strengthScore = Object.values(passwordChecks).filter(Boolean).length

    const passwordStrength =
        strengthScore <= 2 ? 'Weak' :
        strengthScore <= 4 ? 'Medium' : 
        'Strong'


    const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        if (!name.trim()) {
            setError('Please enter your full name')
            return 
        }

        if (strengthScore !== 5) {
            setError('Password must meet all security requirements')
            return 
        }

        if (password !== confirmPassword) {
            setError('Password do not match')
            return
        }

        setLoading(true)

        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed')
            }

            if (typeof data.token !== 'string' || !data.token) {
                throw new Error('Token missing from server response')
            }

            localStorage.setItem('lunar_token', data.token)
            onSignUp(data.token)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong')
        } finally {
            setLoading(false) 
        }
    }

    return (
        <main className="min-h-screen grid place-items-center bg-zinc-950 text-zinc-50 px-6 py-10">
            <form onSubmit={handleSignUp} className="w-full max-w-md space-y-5">
                <div className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        lunar <span className="text-rose-500">.</span>
                    </h1>

                    <p className="text-sm text-zinc-400">
                        Create your account and start your 
                        workspace. 
                    </p>
                </div>

                <div className="space-y-4">
                    <label className="block space-y-2">
                        <span className="text-sm text-zinc-300">Full Name</span>
                        <input type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                    </label>

                    <label className="block space-y-2">
                        <span className="text-sm text-zinc-300">Email Address</span>
                        <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                    </label>

                    <label className="block space-y-2">
                        <span className="text-sm text-zinc-300">Password</span>
                        <input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                    </label>

                    {password && (
                        <div className="space-y-2">
                            <p className="text-sm text-zinc-300">
                                Paasword Strength:
                                <span className={`ml-2 font-medium ${
                                  passwordStrength === 'Strong'
                                    ? 'text-green-400'
                                    : passwordStrength === 'Medium'
                                    ? 'text-yellow-400'
                                    : 'text-rose-400'}`}>
                                        {passwordStrength}
                                    </span>
                            </p>

                            <div className="space-y-1 text-xs">
                                <p className={passwordChecks.length ? 'text-green-400' : 'text-zinc-500'}>
                                    At least 8 characters
                                </p>

                                <p className={passwordChecks.uppercase ? 'text-green-400' : 'text-zinc-500'}>
                                    One uppercase letter (A-Z) 
                                </p>

                                <p className={passwordChecks.lowercase ? 'text-green-400' : 'text-zinc-500'}>
                                    One lowercase letter (a-z)
                                </p>

                                <p className={passwordChecks.number ? 'text-green-400' : 'text-zinc-500'}>
                                    One number (0-9)
                                </p>

                                <p className={passwordChecks.special ? 'text-green-400' : 'text-zinc-500'}>
                                    one special character (@, #, !)
                                </p>
                            </div> 
                        </div> 
                    )}

                    <label className="block space-y-2">
                        <span className="text-sm text-zinc-300">Confirm Password</span> 
                        <input type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your password"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                    </label>
                </div>

                {error && (
                    <p role="alert" className="text-sm text-rose-400">{error}</p>
                )}

                <button type="submit" disabled={loading} className="w-full rounded-lg bg-rose-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50">
                    {loading ? 'Creating account...' : 'Create account'}
                </button>

                <p className="text-center text-sm text-zinc-400">
                    Already have an account?{' '}
                    <button type="button" onClick={onNavigateToLogin} className="font-medium text-rose-400 transition hover:text-rose-300">
                        Sign in 
                    </button>
                </p>
            </form>
        </main>
    )
}