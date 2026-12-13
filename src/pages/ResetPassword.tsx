import { useState } from "react"
import API_URL from "../config/api";

type ResetPasswordProps = {
    onNavigateToLogin: () => void
}

export function ResetPassword({ onNavigateToLogin }: ResetPasswordProps) {
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const token = new URLSearchParams(window.location.search).get('token')

    const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        setError('')
        setMessage('')

        if (!token) {
            setError('Reset link is invalid or missing.')
            return 
        }

        if (password !== confirmPassword) {
            setError('Password do not match.')
            return 
        }

        setLoading(true)

        try {
            const response = await fetch(`${API_URL}/api/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token,
                    password,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Password reset failed.')
            }

            setMessage(data.message || 'Password reset successful.')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong.')
        } finally {
            setLoading(false) 
        }
    }

    return (
        <main className="min-h-screen grid place-items-center bg-zinc-950 text-zinc-50 px-6 py-10">
            <form onSubmit={handleResetPassword} className="w-full max-w-md space-y-5">
                <div className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        lunar <span className="text-rose-500">.</span>
                    </h1>

                    <p className="text-sm text-zinc-400">Create a new password</p>
                </div>

                <label className="block space-y-2">
                    <span className="text-sm text-zinc-300">New Password</span>

                    <input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your new password"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                </label>

                <label className="block space-y-2">
                    <span className="text-sm text-zinc-300">Confirm Password</span>

                    <input type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your new password"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                </label>

                <button type="submit" disabled={loading} className="w-full rounded-lg bg-rose-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50">
                    {loading ? 'Resetting...' : 'Reset Password'}
                </button>

                {error && (
                    <p role="alert" className="text-sm text-rose-400">{error}</p>
                )}

                {message && (
                    <p role="status" className="text-sm text-emerald-400">{message}</p>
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