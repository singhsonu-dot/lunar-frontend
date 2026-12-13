import { useEffect, useState } from "react"
import { useSocket } from "../hooks/useSocket" 
import API_URL from "../config/api"; 
import { LuBookmark, LuBookOpen, LuHistory, LuLayoutDashboard, LuListFilter, LuPanelLeft, LuPaperclip, LuPencil, LuPlus, LuSend, LuSettings, LuSparkle, LuSparkles, LuTrash2, LuUserRound, LuX } from "react-icons/lu"

type Workspace = {
    id: string
    user_id: string
    name: string
    created_at: string
    updated_at: string 
}

type Chat = {
    id: string 
    workspace_id: string
    title: string 
    created_at: string 
    updated_at: string 
} 

type Message = {
    id: string
    chat_id: string 
    role: 'user' | 'assistant' | 'system'
    content: string 
    created_at: string 
} 

type SavedMessage = {
    saved_id: string
    saved_at: string
    message_id: string
    chat_id: string
    role: 'user' | 'assistant' | 'system'
    content: string 
    message_created_at: string 
}

type HistoryChat = Chat & {
    workspace_name: string 
}

type UserProfile = {
    id: string
    name: string
    email: string 
    created_at: string 
}

type DashboardProps = {
    token: string
    onLogout: () => void 
}

type DeleteTarget = 
     | { type: 'workspace'; item: Workspace }
     | { type: 'chat'; item: Chat } 
     | null 

export const Dashboard: React.FC<DashboardProps> = ({
    token,
    onLogout,
}) => {
    const [status, setStatus] = useState('Connecting to Lunar...')
    const [leftOpen, setLeftOpen] = useState(false)
    const [rightOpen, setRightOpen] = useState(false)
    const [prompt, setPrompt] = useState('')
    const [workspaces, setWorkspaces] = useState<Workspace[]>([])
    const [workspaceLoading, setWorkspaceLoading] = useState(true)
    const [workspaceError, setWorkspaceError] = useState('')
    const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null) 
    const [chats, setChats] = useState<Chat[]>([])
    const [activeChat, setActiveChat] = useState<Chat | null>(null) 
    const [messages, setMessages] = useState<Message[]>([])
    const [messageLoading, setMessageLoading] = useState(false)
    const [messageError, setMessageError] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [failedPrompt, setFailedPrompt] = useState('')
    const [activeSection, setActiveSection] = useState('Workspaces')
    const [savedMessages, setSavedMessages] = useState<SavedMessage[]>([])
    const [savedLoading, setSavedLoading] = useState(false)
    const [savedError, setSavedError] = useState('') 
    const [savedMessageIds, setSavedMessageIds] = useState<string[]>([])
    const [historyChats, setHistoryChats] = useState<HistoryChat[]>([])
    const [historyLoading, setHistoryLoading] = useState(false)
    const [historyError, setHistoryError] = useState('')
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [profileLoading, setProfileLoading] = useState(false)
    const [profileError, setProfileError] = useState('') 
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null)
    const [isDeleting, setIsDeleting] = useState(false)  
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    const socket = useSocket(token)

    useEffect(() => {
        const fetchWorkspaces = async () => {
            try {
                setWorkspaceLoading(true)
                setWorkspaceError('')

                const response = await fetch(`${API_URL}/api/workspaces`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load workspaces')
                }

                const loadedWorkspaces: Workspace[] = data.workspaces || [] 
                setWorkspaces(loadedWorkspaces) 

                if (loadedWorkspaces.length > 0) {
                    setActiveWorkspace(loadedWorkspaces[0])
                }
            } catch (error) {
                console.error('Workspace loading error:', error)
                setWorkspaceError(
                    error instanceof Error 
                        ? error.message
                        :  'Something went wrong while loading workspaces'
                )
            } finally {
                setWorkspaceLoading(false) 
            }
        }

        fetchWorkspaces()
    }, [token]) 

    useEffect(() => {
        if (!activeWorkspace) {
            setChats([])
            setActiveChat(null)
            return 
        }

        const fetchChats = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/api/chats/workspace/${activeWorkspace.id}`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                        }, 
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load chats')
                }

                const loadedChats: Chat[] = data.chats || []

                setChats(loadedChats)

                setActiveChat((previous) =>
                    previous?.workspace_id === activeWorkspace.id 
                        ? previous
                        : null 
                )
            } catch (error) {
                console.error('Chat loading error:', error)
                setChats([])
                setActiveChat(null)
            }
        }

        fetchChats()
    }, [activeWorkspace, token]) 

    useEffect(() => {
        setFailedPrompt('') 
        if (!activeChat) {
            setMessages([]) 
            setMessageError('')
            return
        }

        const fetchMessages = async () => {
            try {
                setMessageLoading(true)
                setMessageError('')

                const response = await fetch(
                    `${API_URL}/api/messages/chat/${activeChat.id}`, 
                         {
                            method: 'GET',
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                         }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load messages')
                }

                setMessages(data.messages || [])
            } catch (error) {
                console.error('Message loading error:', error)

                setMessageError(
                    error instanceof Error
                        ? error.message
                        : 'Failed to load messages'
                )
            } finally {
                setMessageLoading(false)
            }
        }

        fetchMessages()
    }, [activeChat, token]) 

    useEffect(() => {
        if (activeSection !== 'Saved') return

        const fetchSavedMessages = async () => {
            try {
                setSavedLoading(true)
                setSavedError('')

                const response = await fetch(
                    `${API_URL}/api/saved`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data.error || 'Failed to fetch saved messages'
                    )
                }

                setSavedMessages(data.savedMessages ?? [])

                setSavedMessageIds(
                    (data.savedMessages ?? []).map(
                        (saved: SavedMessage) => saved.message_id 
                    )
                )
            } catch (error) {
                console.error('Saved messages error:', error)

                setSavedError(
                    error instanceof Error 
                        ? error.message
                        : 'Failed to fetch saved messages'
                )
            } finally {
                setSavedLoading(false)
            }
        }

        fetchSavedMessages()
    }, [activeSection, token])

    useEffect(() => {
        if (activeSection !== 'History') return 

        const fetchHistory = async () => {
            try {
                setHistoryLoading(true)
                setHistoryError('')

                const response = await fetch(
                    `${API_URL}/api/chats/history`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to fetch chat history')
                }

                setHistoryChats(data.chats ?? [])
            } catch (error) {
                console.error('History fetch error:', error)

                setHistoryError(
                    error instanceof Error 
                        ? error.message 
                        : 'Failed to fetch chat history'
                )
            } finally {
                setHistoryLoading(false)
            }
        }

        fetchHistory()
    }, [activeSection, token]) 

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setProfileLoading(true)
                setProfileError('')

                const response = await fetch(`${API_URL}/api/me`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load profile')
                }

                setProfile(data.user)
            } catch (error) {
                setProfileError(
                    error instanceof Error 
                        ? error.message
                        : 'Something went wrong'
                )
            } finally {
                setProfileLoading(false)
            }
        }

        fetchProfile()
    }, [token]) 

    useEffect(() => {
        if (!socket) {
            setStatus('Connecting to Lunar...')
            return
        }

        const handleConnect = () => {
            setStatus('Connect to Lunar Engine')
            socket.emit('join_dashboard', { name: 'Sonu'})
        }

        const handleDashboardReady = (data: {
            status: string 
            userId: string 
        }) => {
            setStatus(`Online . ${data.userId}`)
        }

        const handleConnectError = (error: Error) => {
            setStatus(`Connection failed: ${error.message}`)
        }

        socket.on('connect', handleConnect)
        socket.on('dashboard_ready', handleDashboardReady)
        socket.on('connect_error', handleConnectError)

        if (socket.connected) {
            handleConnect()
        }

        return () => {
            socket.off('connect', handleConnect)
            socket.off('dashboard_ready', handleDashboardReady)
            socket.off('connect_error', handleConnectError)
        }
    }, [socket])

    const createWorkspace = async () => {
        const name = window.prompt('Enter workspace name:')

        if (!name?.trim()) return 

        try {
            const response = await 
            fetch(`${API_URL}/api/workspaces`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: name.trim(),
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create workspace')
            }

            const newWorkspace: Workspace = data.workspace 

            setWorkspaces((previous) => [
                newWorkspace,
                ...previous,
            ])

            setActiveWorkspace(newWorkspace)
            setLeftOpen(false)
        } catch (error) {
            console.error('Workspace creation error:', error)

            window.alert(
                error instanceof Error 
                    ? error.message
                    : 'Failed to create workspace'
            )
        }
    } 

    const handleDelete = async () => {
        if (!deleteTarget) return 

        try {
            setIsDeleting(true)

            const endpoint = deleteTarget.type === 'workspace'
                ? `${API_URL}/api/workspaces/${deleteTarget.item.id}`
                : `${API_URL}/api/chats/${deleteTarget.item.id}`

            const response = await fetch(endpoint, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Delete failed')
            }

            if (deleteTarget.type === 'workspace') {
                const deleteWorkspaceId = deleteTarget.item.id 

                setWorkspaces(prev =>
                    prev.filter(item => item.id !== deleteWorkspaceId)
                )

                if (activeWorkspace?.id === deleteWorkspaceId) {
                    setActiveWorkspace(null)
                    setChats([])
                    setActiveChat(null)
                    setMessages([])
                }
            } else {
                const deleteChatId = deleteTarget.item.id 

                setChats(prev => 
                    prev.filter(item => item.id !== deleteChatId)
                )

                if (activeChat?.id === deleteChatId) {
                    setActiveChat(null)
                    setMessages([])
                }
            }
            setDeleteTarget(null)
        } catch (error) {
            console.error('Delete error:', error)
        } finally {
            setIsDeleting(false)
        }
    }

    const handleRenameWorkspace = async (workspace: Workspace, name: string) => {
        const trimmedName = name.trim()
        if (!trimmedName || trimmedName === workspace.name) return 

        try {
            const response = await fetch(`${API_URL}/api/workspaces/${workspace.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ name: trimmedName }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Workspace rename failed')
            }

            setWorkspaces(prev =>
                prev.map(item =>
                    item.id === workspace.id
                        ? {...item, name: trimmedName }
                        : item
                )
            )

            setActiveWorkspace(prev => 
                prev?.id === workspace.id
                    ? {...prev, name: trimmedName }
                    : prev
            )
        } catch (error) {
            console.error('Workspace rename error:', error)
        }
    }

    const handleRenameChat = async (chat: Chat, name: string) => {
        const trimmedName = name.trim()
        if (!trimmedName || trimmedName === chat.title) return 

        try {
            const response = await fetch(`${API_URL}/api/chats/${chat.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title: trimmedName }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Chat rename failed')
            }

            setChats(prev =>
                prev.map(item =>
                    item.id === chat.id
                        ? {...item, title: trimmedName }
                        : item
                )
            )

            setActiveChat(prev => 
                prev?.id === chat.id 
                    ? {...prev, title: trimmedName }
                    : prev 
            )
        } catch (error) {
            console.error('Chat rename error:', error)
        }
    }

    const createChat = async () => {
        if (!activeWorkspace) {
            window.alert('Please select a workspace first.')
            return
        } 

        try {
            const response = await fetch(`${API_URL}/api/chats`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`, 
                },
                body: JSON.stringify({
                    workspaceId: activeWorkspace.id,
                    title: 'New Chat', 
                }), 
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create chat')
            }

            const newChat: Chat = data.chat 

            setChats((previous) => [
                newChat,
                ...previous,
            ])

            setActiveChat(newChat)
            setLeftOpen(false)
        } catch (error) {
            console.error('Chat creation error:', error)

            window.alert(
                error instanceof Error 
                   ? error.message
                   : 'Failed to create chat'
            )
        }
    } 

    const submitPrompt = async (
    event: React.FormEvent<HTMLFormElement> |
        React.MouseEvent<HTMLButtonElement>,
    retryContent?: string
) => {
    event.preventDefault()

    const content = (retryContent ?? prompt).trim()
    const file = selectedFile

    if ((!content && !file) || isSending) return

    if (!activeChat) {
        window.alert("Please create or select a chat first.")
        return
    }

    try {
        setIsSending(true)
        setMessageError("")

        const formData = new FormData()
        formData.append("chatId", activeChat.id)
        formData.append("content", content)

        if (file) {
            formData.append("file", file)
        }

        const response = await fetch(
            `${API_URL}/api/ai/chat`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            }
        )

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error || "Failed to generate AI response")
        }

        const newMessages: Message[] = [
            data.userMessage,
            data.assistantMessage,
        ]

        setMessages((previous) => [
            ...previous,
            ...newMessages,
        ])

        if (data.chatTitle) {
            setChats((previous) =>
                previous.map((chat) =>
                    chat.id === activeChat.id
                        ? { ...chat, title: data.chatTitle }
                        : chat
                )
            )

            setActiveChat((previous) =>
                previous
                    ? { ...previous, title: data.chatTitle }
                    : null
            )
        }

        setPrompt("")
        setSelectedFile(null)
        setFailedPrompt("")
    } catch (error) {
        console.error("Lunar AI error:", error)

        setFailedPrompt(content || " ") 

        setMessageError(
            error instanceof Error
                ? error.message
                : "Failed to generate AI response"
        )
    } finally {
        setIsSending(false)
    }
}

    const toggleSavedMessage = async (messageId: string) => {
        const isSaved = savedMessageIds.includes(messageId)

        try {
            const response = await fetch(
                `${API_URL}/api/saved/${messageId}`,
                {
                    method: isSaved ? 'DELETE' : 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Bookmark action failed')
            }

            setSavedMessageIds((previous) =>
                isSaved
                    ? previous.filter((id) => id !== messageId)
                    : [...previous, messageId]
            )
        } catch (error) {
            console.error('Bookmark error:', error)
        }
    }

    const openHistoryChat = (chat: HistoryChat) => {
        const workspace = workspaces.find(
            (item) => item.id === chat.workspace_id
        )

        if (!workspace) {
            setHistoryError('Workspace not found.')
            return 
        }

        setActiveWorkspace(workspace)
        setActiveChat(chat)
        setActiveSection('Workspaces') 
    }

    return (
        <div className="flex h-dvh overflow-hidden bg-[#09090b] text-zinc-100">
            {/* Mobile drawer backdrop */}
            {(leftOpen || rightOpen) && (
                <button type="button" aria-label="Close navigation panels" 
                className="fixed inset-0 z-40 bg-black/70 lg:hidden"
                onClick={() => {
                    setLeftOpen(false)
                    setRightOpen(false)
                }}/>
            )}

            {/* Left navigation*/}
            <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-white/10 bg-[#101012] transition-transform duration-200 lg:static lg:z-auto lg:w-60 lg:translate-x-0 ${
                 leftOpen ? 'translate-x-0' : '-translate-x-full'
            }`}>
                <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
                   <a href="#" className="text-2xl font-bold tracking-tight">
                    lunar<span className="text-rose-500">.</span>
                   </a>

                   <button type="button" aria-label="Close navigation" className="rounded-lg px-3 py-2 text-zinc-400 hover:bg-white/5 lg:hidden" onClick={() => setLeftOpen(false)}>
                      <LuX className="size-5 shrink-0"/>
                   </button>
                </div>

                <div className="p-4">
                    <button type="button" onClick={() => void createWorkspace()} className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold transition hover:bg-rose-500">
                        <LuPlus className="size-5 shrink-0"/>
                        <span className="whitespace-nowrap">New Workspace</span> 
                    </button>

                    <button type="button" onClick={() => void createChat()} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
                        <LuPencil className="size-5 shrink-0"/>
                        <span>New Chat</span>
                    </button>
                </div>

                <nav className="flex min-h-0 flex-1 flex-col space-y-1 overflow-hidden px-3"> 
                    <p className="px-3 pb-2 pt-3 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                        Workspace
                    </p>

                    {[
                        { icon: LuLayoutDashboard, label: 'Workspaces' },
                        { icon: LuHistory, label: 'History' },
                        { icon: LuBookmark, label: 'Saved' },
                    ].map(({ icon: Icon, label }) => (
                       <button key={label} type="button" onClick={() => setActiveSection(label)}
                       className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${activeSection === label ? 'bg-white/[0.07] text-white' : 'text-zinc-400 hover:bg-white/4 hover:text-white'}`}>
                        <Icon className="size-5 shrink-0"/>
                        <span>{label}</span>
                       </button>

                    ))}     

                    {activeSection === 'Workspaces' && (
                        <>                       

                    <div className="max-h-52 overflow-auto overscroll-contain pr-1 custom-scrollbar">
                    <p className="px-3 pb-2 pt-8 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                        Recent work
                    </p>

                    {workspaceLoading ? (
                       <p className="px-3 py-2 text-sm text-zinc-300">
                           Loading workspaces...
                       </p>
                    ) : workspaceError ? (
                        <p className="px-3 py-2 text-sm text-red-400">
                           {workspaceError}
                        </p>
                    ) : workspaces.length === 0 ? (
                        <p className="px-3 py-2 text-sm text-zinc-300">
                           No workspaces yet
                       </p>
                    ) : (
                       workspaces.map((workspace) => (
                       <div key={workspace.id} className="group flex items-center gap-1 rounded-1g transition hover:bg-white/4">
                         <button type="button" onClick={() => setActiveWorkspace(workspace)}
                         className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${activeWorkspace?.id === workspace.id ? 'bg-white/7 text-white' : 'text-zinc-400 hover:text-white'}`}>
                            <LuSparkles className="size-5 shrink-0"/>
                            <span className="min-w-0 truncate">{workspace.name}</span>
                         </button>

                         <div className="flex shrink-0 items-center gap-1 pr-2 opacity-100 transition"> 
                            <button type="button" aria-label="Rename workspace" 
                            onClick={() => {
                                const name = window.prompt('Rename workspace', workspace.name)

                                if (name !== null) {
                                    void handleRenameWorkspace(workspace, name)
                                }
                            }}
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-white/10 hover:text-white">
                                <LuPencil className="size-4"/>
                            </button>

                            <button type="button" aria-label="Delete workspace" 
                            onClick={() => setDeleteTarget({
                                type: 'workspace',
                                item: workspace,
                            })}
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400">
                                <LuTrash2 className="size-4"/>
                            </button>
                         </div>
                        </div>
                    ))
                )}   
                </div>     

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 custom-scrollbar">
                <p className="px-3 pb-2 pt-8 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                    Recent Chats 
                </p>

                {!activeWorkspace ? (
                    <p className="px-3 py-2 text-sm text-zinc-500">
                        Select a workspace first 
                    </p>
                ) : chats.length === 0 ? (
                    <p className="px-2 py-2 text-sm text-zinc-500">
                        No chats yet
                    </p>
                ) : (
                    chats.map((chat) => (
                        <div key={chat.id} className="group gap-1 rounded-lg transition hover:bg-white/4">
                            <button type="button" onClick={() => setActiveChat(chat)}
                            className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${activeChat?.id === chat.id ? 'bg-white/7 text-white' : 'text-zinc-400 hover:text-white'}`}>
                                <span className="min-w-0 truncate">{chat.title}</span>
                            </button>

                            <div className="flex shrink-0 items-center gap-1 pr-2 opacity-100 transition">
                                <button type="button" aria-label="Rename chat" 
                                onClick={() => {
                                    const title = window.prompt('Rename chat', chat.title)

                                    if (title !== null) {
                                        void handleRenameChat(chat, title)
                                    }
                                }}
                                className="rounded-md p-1.5 text-zinc-500 hover:bg-white/10 hover:text-white">
                                    <LuPencil className="size-4"/>
                                </button>

                                <button type="button" aria-label="Delete chat" 
                                onClick={() => setDeleteTarget({
                                    type: 'chat',
                                    item: chat,
                                })}
                                className="rounded-md p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400">
                                    <LuTrash2 className="size-4"/>
                                </button>
                            </div>
                        </div>
                    ))
                )}
                </div>  
                </> 
                )}  

                {activeSection === 'History' && (
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 custom-scrollbar">
                        <p className="px-3 pb-3 pt-5 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                            Chat History 
                        </p>

                        {historyLoading ? (
                            <p className="px-3 py-3 text-sm text-zinc-400">
                                Loading history... 
                            </p>
                        ) : historyError ? (
                            <p className="px-3 py-3 text-sm text-red-400">
                                {historyError}
                            </p>
                        ) : historyChats.length === 0 ? (
                            <p className="px-3 py-3 text-sm text-zinc-500">
                                No chat history yet. 
                            </p>
                        ) : (
                            historyChats.map((chat) => (
                                <button type="button" key={chat.id} onClick={() => openHistoryChat(chat)} className="mb-2 flex w-full flex-col gap-1 rounded-xl px-3 py-3 text-left transition hover:bg-white/5">
                                    <span className="flex w-full items-center gap-2 text-sm font-medium text-zinc-200">
                                        <LuHistory className="size-4 shrink-0 text-zinc-400"/>

                                        <span className="min-w-0 truncate">
                                            {chat.title}
                                        </span>
                                    </span>

                                    <span className="pl-6 text-xs text-zinc-500">
                                        {chat.workspace_name}
                                    </span>

                                    <span className="pl-6 text-xs text-zinc-600">
                                        {new Date(chat.updated_at).toLocaleDateString()}
                                    </span>
                                </button>
                            )
                        )
                        )}
                    </div>
                )}

                {activeSection === 'Saved' && (
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 custom-scrollbar">
                        <p className="px-3 pb-3 pt-5 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                            Saved Messages 
                        </p>

                        {savedLoading ? (
                            <p className="px-3 py-3 text-sm text-zinc-400">
                                Loading saved messages... 
                            </p>
                        ) : savedError ? (
                            <p className="px-3 py-3 text-sm text-red-400"> 
                                {savedError}
                            </p>
                        ) : savedMessages.length === 0 ? (
                            <p className="px-3 py-3 text-sm text-zinc-500">
                                No saved messages yet. 
                            </p>
                        ) : (
                            savedMessages.map((saved) => (
                                <div key={saved.saved_id} className="mb-2 rounded-xl border border-white/10 bg-white/3 p-3">
                                    <p className="mb-2 text-xs font-semibold text-zinc-400">
                                        {saved.role === 'assistant' ? 'Lunar' : 'You'}
                                    </p>

                                    <p className="whitespace-pre-wrap text-sm text-zinc-300">
                                        {saved.content}
                                    </p>
                                </div>     
                            ))
                        )}
                    </div>
                )}      

                {activeSection === 'Settings' && (
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
                        <h2 className="text-lg font-semibold text-white">
                            Settings
                        </h2>
                        <p className="mt-1 text-sm text-zinc-400">
                            Manage your account and preferences.
                        </p>

                        <div className="mt-6 rounded-xl border border-white/10 bg-[#151517] p-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
                               <LuUserRound className="size-5" />
                            </div>

                            <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-white">
                                    {profileLoading
                                        ? 'Loading profile...'
                                        : profile?.name || 'Your Profile'}
                                </h3>
                                <p className="truncate text-xs text-zinc-400">
                                    {profile?.email || 'Account information'}
                                </p>
                            </div>
                          </div>

                          {profileError && (
                            <p className="mt-3 text-xs text-rose-400">
                                {profileError}
                            </p>
                          )}

                          {profile && (
                            <div className="mt-4 border-t border-white/10 pt-3">
                                <p className="text-xs text-zinc-500">
                                    Account created
                                </p>

                                <p className="mt-1 text-sm text-zinc-300">
                                    {new
                                    Date(profile.created_at).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </p>
                            </div>
                          )}
                        </div>
                        <button type="button" onClick={onLogout} className="mt-4 flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#151517] px-4 py-3 text-sm text-zinc-300 transition hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-400">
                            <span className="font-medium">Log out</span>
                            <span className="text-xs text-zinc-500">Sign out of Lunar</span> 
                        </button> 
                    </div>
                )}                      
                </nav>

                <div className="space-y-1 border-t border-white/10 p-3">
                    <button type="button" onClick={() => setActiveSection('Settings')} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${activeSection === 'Settings' ? 'bg-white/7 text-white' : 'text-zinc-400 hover:bg-white/4 hover:text-white'}`}>
                     <LuSettings className="size-5 shrink-0"/>
                     <span>Setting</span>
                   </button>
                </div> 
            </aside>

            {/* Center workspace */ } 
            <main className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <button type="button" aria-label="Open navigation"
                     className="rounded-lg border border-white/10 px-3 py-2 text-zinc-300 hover:bg-white/5 lg:hidden"
                     onClick={() => {
                        setRightOpen(false)
                        setLeftOpen(true)
                     }}> <LuPanelLeft className="size-5"/></button>

                     <div className="min-w-0">
                        <h1 className="truncate text-sm font-semibold sm:text-base">
                            {activeWorkspace?.name || 'My Workspace'}
                        </h1>
                        <p className="text-xs text-zinc-500">Personal workspace</p>
                     </div>
                  </div>

                  <button type="button" aria-label="Open workspace details"
                  className="rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 xl:hidden"
                  onClick={() => {
                    setLeftOpen(false)
                    setRightOpen(true)
                  }}> Details</button>

                  <span className="hidden max-w-48 truncate text-xs text-zinc-500 sm:block">{status}</span>
                </header>

                <div className="flex-1 overflow-y-auto">
                    <section className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-6 pt-8 sm:px-8 sm:pt-12">
                        <div className="mb-8">
                            <p className="mb-3 text-sm font-medium text-rose-400">
                                YOUR AI WORKSPACE
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                What are we working <span className="text-rose-500">on today?</span>
                            </h2>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
                                Think, write, explore and organize your ideas in one focused space.
                            </p>
                        </div>

                        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {[
                                {
                                    icon: LuSparkle,
                                    title: 'Summarize',
                                    description: 'Turn long text into clear takeaways.', 
                                },
                                {
                                    icon: LuPencil,
                                    title: 'Rewrite',
                                    description: 'Make your writing clearer and sharper.',
                                },
                                {
                                    icon: LuBookOpen,
                                    title: 'Explain',
                                    description: 'Understand complex ideas step by step.',
                                },
                                {
                                    icon: LuListFilter,
                                    title: 'Extract',
                                    description: 'Find key details in your text.'
                                }, 
                            ].map((item) => {
                                const Icon = item.icon

                                return (
                                    <button key={item.title} type="button" onClick={() => setPrompt(`${item.title} the following text:\n`)}
                                    className="rounded-2xl border border-white/10 bg-[#111113] p-4 text-left transition hover:border-rose-500/40 hover:bg-[#171114]">
                                        <span className="mb-4 flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                                          <Icon className="size-5"/>
                                        </span>

                                        <span className="block text-sm font-semibold">{item.title}</span>
                                        <span className="mt-1 block text-xs leading-5 text-zinc-500">
                                            {item.description}
                                        </span>
                                    </button>
                                )
                            })} 
                        </div>

                        <div className="mb-6 flex-1 rounded-2xl border border-dashed border-white/10 p-5 sm:p-6">
                           <div className="mb-5">
                             <p className="text-sm font-medium text-zinc-300">
                                {activeChat ? activeChat.title : 'Your conversation starts here'}
                             </p>

                             {!activeChat && (
                                <p className="mt-2 text-sm leading-6 text-zinc-500">
                                    Start with a question, paste your notes, or choose 
                                    an action above. 
                                </p>
                             )}
                           </div>

                           <div className="space-y-4">
                            {messageLoading && (
                                <p className="text-sm text-zinc-500">
                                    Loading messages... 
                                </p>
                            )}

                            {messageError && (
                                <p className="text-sm text-red-400">
                                    {messageError}
                                </p>
                            )}

                            {!messageLoading && messages.length === 0 && activeChat && (
                                <p className="text-sm text-zinc-500">
                                    No messages yet. Start the conversation!
                                </p>
                            )}

                            {messages.map((message) => (
                                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.role === 'user' ? 'bg-rose-600 text-white' : 'border border-white/10 bg-[#151517] text-zinc-200'}`}>
                                       <p className="mb-1 text-xs font-semibold opacity-70">
                                          {message.role === 'user' ? 'You' : 'Lunar'}
                                       </p>

                                       <p className="whitespace-pre-wrap text-sm leading-6">
                                          {message.content}
                                       </p>

                                       {message.role === 'assistant' && (
                                        <div className="mt-3 flex justify-end border-t border-white/10 pt-2">
                                            <button type="button" onClick={() => toggleSavedMessage(message.id)} className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                                            title={
                                                savedMessageIds.includes(message.id)
                                                    ? 'Remove bookmark'
                                                    : 'Save message'
                                            }><LuBookmark className={`size-4 ${savedMessageIds.includes(message.id) ? 'fill-rose-500 text-rose-500' : ''}`}/></button>
                                        </div> 
                                       )}
                                    </div> 
                                </div> 
                            ))} 

                            {isSending && (
                                <div className="flex justify-start">
                                    <div className="rounded-2xl border border-white/10 bg-[#151517] px-4 py-3">
                                       <p className="mb-1 text-xs font-semibold text-zinc-400">
                                          Lunar 
                                       </p>

                                       <div className="flex items-center gap-2">
                                         <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500"/>

                                         <span className="text-sm text-zinc-400">
                                            Lunar is thinking... 
                                         </span>
                                       </div>
                                    </div>
                                </div> 
                            )}
                           </div>

                           <form
    onSubmit={submitPrompt}
    className="sticky bottom-0 rounded-2xl border border-white/10 bg-[#151517] p-3 shadow-2xl shadow-black/20"
>
    <label htmlFor="lunar-prompt" className="sr-only">
        Ask Lunar
    </label>

    <textarea
        id="lunar-prompt"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        placeholder="Ask Lunar anything..."
        rows={3}
        className="w-full resize-y bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-zinc-600"
    />

    {selectedFile && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <span className="min-w-0 truncate text-sm text-zinc-300">
                {selectedFile.name}
            </span>

            <button
                type="button"
                onClick={() => setSelectedFile(null)}
                disabled={isSending}
                aria-label="Remove attached file"
                className="shrink-0 text-zinc-400 transition hover:text-white disabled:opacity-40"
            >
                <LuX className="size-4" />
            </button>
        </div>
    )}

    <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div className="flex min-w-0 items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:bg-white/5">
                <LuPaperclip className="size-4" />
                <span>Attach</span>

                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
                    className="hidden"
                    disabled={isSending}
                    onChange={(event) => {
                        const file = event.target.files?.[0] ?? null
                        setSelectedFile(file)
                        event.target.value = ""
                    }}
                />
            </label>

            <span className="hidden text-xs text-zinc-500 sm:inline">
                Image, PDF, TXT · Max 15 MB
            </span>
        </div>

        {failedPrompt !== "" && (
            <button
                type="button"
                onClick={(event) => submitPrompt(event, failedPrompt)}
                disabled={isSending || !activeChat}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 disabled:opacity-40"
            >
                Try again
            </button>
        )}

        <button
            type="submit"
            disabled={(!prompt.trim() && !selectedFile) || !activeChat || isSending}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
            <LuSend className="size-5 shrink-0" />
            <span>{isSending ? "Sending..." : "Send"}</span>
        </button>
    </div>
</form>

                           <p className="mt-3 text-center text-xs text-zinc-600">
                             AI response can be inaccurate. Review important information.
                           </p>
                        </div>
                    </section>
                </div>
            </main>

            {/* Right context panel */}
            <aside className={`fixed inset-y-0 right-0 z-50 flex w-72 shrink-0 flex-col border-l border-white/10 bg-[#101012] transition-transform duration-200 xl:static xl:z-auto xl:w-72 xl:translate-x-0 ${rightOpen ? 'translate-x-0' : 'translate-x-full'}`}>
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
                <h2 className="text-sm font-semibold">Workspace details</h2> 
                <button type="button" aria-label="Close workspace details" className="rounded-lg px-3 py-2 text-zinc-400 hover:bg-white/5 xl:hidden" onClick={() => setRightOpen(false)}>
                  <LuX className="size-5 shrink-0"/>
                </button>
              </div>

              <div className="flex-1 space-y-7 overflow-y-auto p-5">
                <section>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                        Overview
                    </p>

                    <div className="rounded-xl border border-white/10 bg-white/2 p-4">
                      <p className="text-sm font-medium text-white">
                        {activeWorkspace?.name || 'No workspace selected'}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-zinc-500">
                        A place for your ideas, drafts and AI-assisted work.
                      </p>
                      
                      {activeWorkspace && (
                        <p className="mt-4 text-xs text-zinc-600">
                            Created . {new Date(activeWorkspace.created_at).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',  
                            })}
                        </p>
                      )}
                    </div>
                </section>

                <section>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                        Recent activity
                    </p>

                    <div className="space-y-4">
                        {[...chats]
                            .sort((a, b) => 
                                new Date(b.updated_at).getTime() -
                                new Date(a.updated_at).getTime()
                            )
                            .slice(0, 3)
                            .map((chat) => (
                                <div key={chat.id} className="flex gap-3">
                                    <span className="mt-1 size-2 shrink-0 rounded-full bg-rose-500"/>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm text-zinc-300">
                                            {chat.title}
                                        </p>

                                        <p className="mt-1 text-xs text-zinc-600">
                                            {new Date(chat.updated_at).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                </div> 
                            ))
                        }

                        {chats.length === 0 && (
                            <p className="text-xs leading-5 text-zinc-600">
                                No recent activity in this workspace yet. 
                            </p>
                        )}
                    </div>
                </section>

                <section>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                        Saved output
                    </p>
                    
                    <div className="space-y-3">
                        {savedMessages
                            .filter((message) => 
                                chats.some((chat) => chat.id === message.chat_id)
                            )
                            .sort((a, b) =>
                                new Date(b.saved_at).getTime() -
                                new Date(a.saved_at).getTime()
                            )
                            .slice(0, 3)
                            .map((message) => (
                                <div key={message.saved_id} className="rounded-xl border border-white/10 bg-white/2 p-3">
                                    <p className="line-clamp-3 text-sm leading-5 text-zinc-300">
                                        {message.content}
                                    </p>

                                    <p className="mt-2 text-xs text-zinc-600">
                                        Saved . {new Date(message.saved_at).toLocaleDateString('en-IN', {
                                            day: 'numeric',
                                            month: 'short',
                                        })}
                                    </p>
                                </div>
                            ))
                        }

                        {savedMessages.filter((message) =>
                            chats.some((chat) => chat.id === message.chat_id)
                        ).length === 0 && (
                            <div className="rounded-xl border border-dashed border-white/10 p-4">
                                <p className="text-sm text-zinc-400">Nothing saved yet</p>
                                <p className="mt-2 text-xs leading-5 text-zinc-600">
                                    Save useful AI responses to revisit them later. 
                                </p>
                            </div> 
                        )}
                    </div>
                </section>

                <section>
                    <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                            Usage
                        </p>
                        <span className="text-xs text-zinc-500">MVP preview</span>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-zinc-500">Total chats</span>
                            <span className="text-sm font-medium text-zinc-300">
                                {chats.length}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-xs text-zinc-500">Saved output</span>
                            <span className="text-sm font-medium text-zinc-300">
                                {savedMessages.filter((message) => 
                                    chats.some((chat) => chat.id === message.chat_id)
                                ). length}
                            </span>
                        </div>
                    </div>
                </section>
                
              </div>
              <div className="border-t border-white/10 p-4">
                <p className="text-xs text-zinc-600">Lunar . Your focused workspace</p> 
              </div>
            </aside>

            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#18181b] p-6 shadow-2xl">
                       <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                           <LuTrash2 className="size-5"/>
                       </div>

                       <h2 className="text-lg font-semibold text-white">
                           Delete {deleteTarget.type === 'workspace' ? 'Workspace' : 'Chat'}?
                       </h2>

                       <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                          Are you sure you want to delete{' '}
                          <span className="font-medium text-white">
                            {deleteTarget.type === 'workspace' 
                                ? deleteTarget.item.name
                                : deleteTarget.item.title}
                          </span>?
                          This action cannot be undone
                       </p>

                       {deleteTarget.type === 'workspace' && (
                           <p className="mt-2 text-xs text-rose-400">
                              All chats and messages inside this workspace will also be deleted.
                           </p>
                       )}

                       <div className="mt-6 flex justify-end gap-3">
                         <button type="button" disabled={isDeleting} onClick={() => setDeleteTarget(null)}
                         className="rounded-lg px-4 py-2 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50">
                            Cancel 
                         </button>

                         <button type="button" disabled={isDeleting} onClick={() => void handleDelete()}
                         className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50">
                            {isDeleting ? 'Deleting...' : 'Deleting'}
                         </button>
                        </div> 
                    </div>
                </div>
            )}
        </div>
    )
}