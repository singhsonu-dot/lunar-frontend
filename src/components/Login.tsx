import { useState } from "react";
import { GoogleLogin } from '@react-oauth/google'
import type { CredentialResponse } from "@react-oauth/google";
import API_URL from "../config/api";

type LoginProps = {
    onLogin: (token: string) => void
    onNavigateToSignUp: () => void
    onNavigateToForgotPassword: () => void
}

export function Login({ onLogin, onNavigateToSignUp, onNavigateToForgotPassword }: LoginProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail || !password) {
            setError('Email and password are required.')
            return 
        }

        setLoading(true) 

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: normalizedEmail, password }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Login failed')
            }

            if (typeof data.token !== 'string' || !data.token) {
                throw new Error('Token missing from server response')
            }

            localStorage.setItem('lunar_token', data.token)
            onLogin(data.token)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleSuccess = async (response: CredentialResponse) => {
        setError('')

        if (!response.credential) {
            setError('Google did not return a credential. Please try again.')
            return 
        }

        setLoading(true)

        try {
            const apiResponse = await fetch(`${API_URL}/api/auth/google`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ credential: response.credential }),
            })

            const data = await apiResponse.json()

            if (!apiResponse.ok) {
                throw new Error(data.error || 'Google sign-in failed')
            }

            if (typeof data.token !== 'string' || !data.token) {
                throw new Error('Token missing from server response')
            }

            localStorage.setItem('lunar_token', data.token)
            onLogin(data.token)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Google sign-in failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen w-full overflow-x-hidden grid place-items-center bg-zinc-950 text-zinc-50 px-4 py-10">
            <form onSubmit={handleLogin} className="w-full min-w-0 max-w-md space-y-5">
                <div className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        lunar <span className="text-rose-500">.</span>
                    </h1>

                    <p className="text-sm text-zinc-400">
                        Sign in to your workspace.
                    </p>
                </div>

                <div className="space-y-4">
                    <label className="block space-y-2">
                        <span className="text-sm text-zinc-300">Email Address</span>

                        <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                        className="block w-full min-w-0 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                    </label>

                    <label className="block space-y-2">
                        <span className="text-sm text-zinc-300">Password</span>

                        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password"
                        className="block w-full min-w-0 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none transition focus:border-rose-500"/>
                    </label>

                    <div className="flex justify-end">
                        <button type="button" onClick={onNavigateToForgotPassword}
                        className="text-sm text-rose-400 transition hover:text-rose-300">
                            Forgot Password? 
                        </button>
                    </div>
                </div>

                {error && (
                    <p role="alert" className="text-sm text-rose-400">{error}</p>
                )}

                <button type="submit" disabled={loading} className="w-full rounded-lg bg-rose-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50">
                    {loading ? 'Signing in...' : 'Sign in'}
                </button>

                <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <span className="h-px flex-1 bg-zinc-800"/>
                    <span>OR</span>
                    <span className="h-px flex-1 bg-zinc-800"/>
                </div>

                <div className="flex w-full min-w-0 justify-center overflow-hidden">
                    <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError('Google sign-in was cancelled or failed. Please try again.')}
                    theme="filled_black" shape="rectangular" text="continue_with" width="280"/>
                </div>

                <p className="text-center text-sm text-zinc-400">
                    Don't have an account?{' '} 
                    <button type="button" onClick={onNavigateToSignUp} className="font-medium text-rose-400 transition hover:text-rose-300">
                        Sign up 
                    </button>
                </p>
            </form>
        </main>
    )
}