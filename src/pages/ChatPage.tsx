import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageCircle,
  Send,
  Search,
  ArrowLeft,
  ShieldCheck,
  User as UserIcon,
  ExternalLink,
  AlertCircle,
  Store,
} from 'lucide-react';
import { collection, onSnapshot, query, where, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useMarketplace } from '../context/MarketplaceContext';
import { ChatMessage, FIELD_LIMITS, extractReadableErrorMessage } from '../types';

export const ChatPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, authReady, signInWithGoogle, conversations, sendChatMessage } = useMarketplace();

  const initialConvId = searchParams.get('conversationId') || '';
  const [selectedConvId, setSelectedConvId] = useState<string>(initialConvId);
  const [mobileThreadOpen, setMobileThreadOpen] = useState<boolean>(Boolean(initialConvId));
  const [searchTerm, setSearchTerm] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Sync URL ?conversationId param into selection
  useEffect(() => {
    const paramId = searchParams.get('conversationId');
    if (paramId) {
      setSelectedConvId(paramId);
      setMobileThreadOpen(true);
    } else if (!selectedConvId && conversations.length > 0) {
      setSelectedConvId(conversations[0].id);
    }
  }, [searchParams, conversations, selectedConvId]);

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const otherName = user && c.buyerUid === user.uid ? c.sellerName : c.buyerName;
      return (
        otherName.toLowerCase().includes(q) ||
        c.listingTitle.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q)
      );
    });
  }, [conversations, searchTerm, user]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) || null,
    [conversations, selectedConvId]
  );

  // Real-time messages listener for the active conversation
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !activeConversation) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    setLoadingMessages(true);
    setMessagesError(null);

    const participantField =
      activeConversation.buyerUid === user.uid ? 'buyerUid' : 'sellerUid';
    const messagesQuery = query(
      collection(db, 'conversations', activeConversation.id, 'messages'),
      where(participantField, '==', user.uid),
      limit(200)
    );

    const unsub = onSnapshot(
      messagesQuery,
      (snap) => {
        const list: ChatMessage[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessage, 'id'>),
        }));
        list.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() || Date.now();
          const tB = b.createdAt?.toMillis?.() || Date.now();
          return tA - tB;
        });
        setMessages(list);
        setLoadingMessages(false);
      },
      (err) => {
        setLoadingMessages(false);
        setMessagesError('Unable to load messages for this conversation.');
        handleFirestoreError(
          err,
          OperationType.LIST,
          `conversations/${activeConversation.id}/messages`
        );
      }
    );

    return () => unsub();
  }, [authReady, user, activeConversation]);

  // Smooth auto-scroll when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeConversation?.id]);

  const handleSelectConversation = (convId: string) => {
    setSelectedConvId(convId);
    setSearchParams({ conversationId: convId });
    setMobileThreadOpen(true);
    setSendError(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !draftText.trim() || sending) return;
    setSendError(null);
    setSending(true);
    const pendingText = draftText;
    try {
      await sendChatMessage(activeConversation, pendingText);
      setDraftText('');
    } catch (err: unknown) {
      setSendError(extractReadableErrorMessage(err, 'Failed to send message.'));
    } finally {
      setSending(false);
    }
  };

  if (!authReady) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-[520px] rounded-md black-box animate-pulse" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="black-box-strong rounded-md p-8 space-y-5 text-white">
          <h1 className="font-display font-semibold text-2xl text-white">
            Sign In for Buyer &amp; Seller Chat
          </h1>
          <p className="text-sm text-neutral-300 font-normal">
            Connect directly with verified sellers and buyers to coordinate in-game deliveries and answer questions in real time.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="btn-navy inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm shadow-md"
          >
            <UserIcon className="w-4 h-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      </main>
    );
  }

  const counterpartName = activeConversation
    ? activeConversation.buyerUid === user.uid
      ? activeConversation.sellerName
      : activeConversation.buyerName
    : '';
  const counterpartRole = activeConversation
    ? activeConversation.buyerUid === user.uid
      ? 'Verified Seller'
      : 'Marketplace Buyer'
    : '';

  return (
    <main className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-vintage font-semibold text-2xl sm:text-3xl text-on-silk-white text-white flex items-center gap-2.5">
            <MessageCircle className="w-7 h-7 text-red-500 shrink-0" />
            <span>Buyer &amp; Seller Chat</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/95 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-normal mt-0.5">
            Direct real-time messaging between verified buyers and sellers on Beatrix.gl.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="btn-navy-outline px-4 py-2 rounded-md text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </Link>
        </div>
      </div>

      {/* Main Split Chat Container */}
      <div className="black-box-strong rounded-md overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[640px] max-h-[78vh] min-h-[460px] text-white">
        {/* Left Pane: Conversations Inbox */}
        <aside
          className={`md:col-span-4 lg:col-span-4 border-r border-red-950/70 bg-black/55 flex flex-col min-h-0 ${
            mobileThreadOpen ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-red-950/70 space-y-3">
            <div className="relative">
              <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-1.5 h-1.5 border-t-2 border-l-2 border-red-500 z-10" />
              <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-1.5 h-1.5 border-t-2 border-r-2 border-red-500 z-10" />
              <Search className="w-4 h-4 text-red-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search buyer, seller, or offer..."
                aria-label="Search conversations"
                className="w-full black-input rounded-md pl-10 pr-4 py-2 text-xs text-white font-medium placeholder:text-neutral-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-red-950/50">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="text-sm font-semibold text-white">No conversations yet</div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Visit any marketplace offer and click &ldquo;Chat with Seller&rdquo;, or reply to buyers from your orders.
                </p>
                <Link
                  to="/"
                  className="btn-navy inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium"
                >
                  Browse Offers
                </Link>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isBuyer = conv.buyerUid === user.uid;
                const name = isBuyer ? conv.sellerName : conv.buyerName;
                const roleLabel = isBuyer ? 'Seller' : 'Buyer';
                const selected = activeConversation?.id === conv.id;

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                      selected
                        ? 'bg-red-950/45 border border-red-500/50'
                        : 'hover:bg-neutral-900/70 border border-transparent'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-md btn-navy text-white font-semibold text-sm flex items-center justify-center shrink-0">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-medium text-sm text-white truncate">
                          {name}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-neutral-900 text-neutral-200 border border-red-500/35 shrink-0">
                          {roleLabel}
                        </span>
                      </div>
                      {conv.listingTitle && (
                        <div className="text-[11px] font-medium text-red-400 truncate">
                          Re: {conv.listingTitle}
                        </div>
                      )}
                      <div className="text-xs text-neutral-400 truncate">
                        {conv.lastMessage || 'New conversation — send a message'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Pane: Active Message Thread */}
        <section
          className={`md:col-span-8 lg:col-span-8 flex flex-col min-h-0 bg-neutral-950/60 ${
            mobileThreadOpen ? 'flex' : 'hidden md:flex'
          }`}
        >
          {!activeConversation ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <h2 className="font-display font-semibold text-lg text-white">
                Select a Conversation
              </h2>
              <p className="text-xs text-neutral-300 max-w-sm">
                Choose a buyer or seller thread on the left to exchange live delivery updates or pre-purchase questions.
              </p>
            </div>
          ) : (
            <>
              {/* Conversation Header */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-red-950/70 bg-black/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileThreadOpen(false)}
                    className="md:hidden p-2 rounded-md black-subbox text-white shrink-0"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 rounded-md btn-navy text-white font-semibold text-sm flex items-center justify-center shrink-0">
                    {counterpartName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display font-medium text-sm sm:text-base text-white truncate">
                        {counterpartName}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/45 shrink-0">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{counterpartRole}</span>
                      </span>
                    </div>
                    {activeConversation.listingTitle && (
                      <div className="text-[11px] text-neutral-300 font-normal truncate">
                        Topic: {activeConversation.listingTitle}
                      </div>
                    )}
                  </div>
                </div>

                {activeConversation.listingId && (
                  <Link
                    to={`/listing/${activeConversation.listingId}`}
                    className="btn-navy-outline px-3 py-1.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
                  >
                    <span>View Offer</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
                {messagesError && (
                  <div className="p-3 rounded-md bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{messagesError}</span>
                  </div>
                )}

                {loadingMessages ? (
                  <div className="py-12 text-center text-xs text-neutral-300 font-medium">
                    Loading conversation...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-12 text-center space-y-2 text-neutral-300">
                    <div className="text-sm font-medium text-white">Start the conversation</div>
                    <p className="text-xs max-w-sm mx-auto">
                      Send a message below to discuss item availability, server region, or order delivery.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderUid === user.uid;
                    const timeStr = msg.createdAt?.toDate
                      ? msg.createdAt.toDate().toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Sending...';

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[82%] sm:max-w-[70%] rounded-md px-4 py-2.5 text-xs sm:text-sm leading-relaxed break-words shadow-xs ${
                            isMine
                              ? 'btn-navy text-white rounded-br-none'
                              : 'black-subbox text-white rounded-bl-none'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-medium mb-0.5 ${
                              isMine ? 'text-red-200' : 'text-red-400'
                            }`}
                          >
                            {msg.senderName}
                          </div>
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-400 mt-1 px-1">
                          {timeStr}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Composer */}
              <form
                onSubmit={handleSend}
                className="p-3 sm:p-4 border-t border-red-950/70 bg-black/75 space-y-2"
              >
                {sendError && (
                  <div className="text-xs font-medium text-rose-400 px-2">{sendError}</div>
                )}
                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    maxLength={FIELD_LIMITS.CHAT_MESSAGE_MAX}
                    placeholder={`Message ${counterpartName}...`}
                    aria-label={`Message ${counterpartName}`}
                    className="flex-1 black-input rounded-md px-4 py-2.5 text-xs sm:text-sm text-white font-normal placeholder:text-neutral-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draftText.trim()}
                    className="btn-navy px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? 'Sending' : 'Send'}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
};
