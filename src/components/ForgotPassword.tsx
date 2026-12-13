import { useState } from "react"
import API_URL from "../config/api";

type ForgotPasswordProps = {
    onNavigateToLogin: () => void 
}

export function ForgotPassword({ onNavigateToLogin }: ForgotPasswordProps) {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false) 

    const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setMessage('')

        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail) {
            setError('Email address is required.')
            return
        }

        setLoading(true)

        try {
            const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: normalizedEmail }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Something went wrong.')
            }

            setMessage(data.message)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong.')
        } finally {
            setLoading(false)
        }
    }
    
    return (
        <main className="min-h-screen grid place-items-center bg-zinc-950 text-zinc-50 px-6 py-10">
            <form onSubmit={handleForgotPassword} className="w-full nax-w-md space-y-5">
                <div className="space-y-2">
                    <h1 className="text3xl font-semibold tracking-tight">
                        lunar <span className="text-rose-500">.</span>
                    </h1>

                    <p className="text-sm text-zinc-400"> Reset your password.</p>
                </div>

                <label className="block space-y-2">
                    <span className="text-sm text-zinc-300">Email Address</span>

                    <input type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                </label>

                <button type="submit" className="w-full rounded-lg bg-rose-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50">
                    {loading ? 'Sending...' : 'Send Reset Link'}
                </button>

                {error && (
                    <p role="alert" className="text-sm text-rose-400">{error}</p>
                )}

                {message && (
                    <p role="status"  className="text-sm text-emerald-400">{message}</p>
                )}

                <p className="text-center text-sm text-zinc-400">
                    Remember your password?{' '}

                    <button type="button" onClick={onNavigateToLogin} className="font-medium text-rose-400 transition hover:text-rose-300">
                        Sign in 
                    </button>
                </p>
            </form>
        </main>
    )
}