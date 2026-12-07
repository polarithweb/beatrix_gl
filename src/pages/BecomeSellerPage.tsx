import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  User as UserIcon,
  Phone,
  MessageSquare,
  MapPin,
  FileText,
  Wallet as WalletIcon,
  Sparkles,
  X,
  Store,
  MessageCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { compressImageToDataUrl, extractReadableErrorMessage } from '../types';

export const BecomeSellerPage: React.FC = () => {
  const {
    user,
    signInWithGoogle,
    sellerRecord,
    isSeller,
    sellerApplication,
    submitSellerApplication,
  } = useMarketplace();

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [nationalIdUrl, setNationalIdUrl] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const initializedNameForUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (user?.uid && initializedNameForUidRef.current !== user.uid) {
      initializedNameForUidRef.current = user.uid;
      if (user.displayName) {
        setFullName((prev) => prev || user.displayName || '');
      }
    }
  }, [user?.uid, user?.displayName]);

  useEffect(() => {
    if (sellerApplication && sellerApplication.status === 'Rejected') {
      setFullName((prev) => prev || sellerApplication.fullName || '');
      setAddress((prev) => prev || sellerApplication.address || '');
      setPhoneNumber((prev) => prev || sellerApplication.phoneNumber || '');
      setWhatsappNumber((prev) => prev || sellerApplication.whatsappNumber || '');
      setNationalIdUrl((prev) => prev || sellerApplication.nationalIdUrl || '');
    }
  }, [sellerApplication]);

  const handleIdFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const compressedDataUrl = await compressImageToDataUrl(file, 1400, 900, 0.78);
      setNationalIdUrl(compressedDataUrl);
    } catch (err: unknown) {
      setUploadError(extractReadableErrorMessage(err, 'Failed to process ID document'));
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!agreedTerms) {
      setUploadError('Please agree to the seller verification terms.');
      return;
    }
    if (!nationalIdUrl) {
      setUploadError('Please upload a clear image of your government approved national ID.');
      return;
    }

    setSubmitting(true);
    setUploadError(null);
    try {
      await submitSellerApplication({
        fullName,
        address,
        phoneNumber,
        whatsappNumber,
        nationalIdUrl,
      });
    } catch (err: unknown) {
      setUploadError(extractReadableErrorMessage(err, 'Submission failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  // State 1: Active Verified Seller
  if (isSeller && sellerRecord) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="black-box-strong rounded-md p-6 sm:p-10 text-center text-white">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-emerald-950/85 text-emerald-300 text-xs font-medium uppercase tracking-wider mb-2 border border-emerald-500/45">
            Verified Seller on Beatrix.gl
          </span>
          <h1 className="font-display font-semibold text-2xl sm:text-3xl text-white">
            Welcome, {sellerRecord.fullName}!
          </h1>
          <p className="mt-2 text-sm sm:text-base text-neutral-300 font-normal max-w-xl mx-auto">
            Your Google account is permanently authorized as a verified seller. Whenever you log in to Beatrix.gl, you retain your verified status, listing permissions, and wallet access.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-xl mx-auto">
            <div className="black-subbox p-4 rounded-md">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Seller ID / UID
              </span>
              <p className="font-mono text-xs font-medium text-white mt-1 truncate">
                {sellerRecord.userId}
              </p>
            </div>
            <div className="black-subbox p-4 rounded-md">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Registered Email
              </span>
              <p className="text-xs font-medium text-white mt-1 truncate">
                {sellerRecord.userEmail}
              </p>
            </div>
            {sellerRecord.whatsappNumber && (
              <div className="black-subbox p-4 rounded-md">
                <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                  WhatsApp Contact
                </span>
                <p className="text-xs font-medium text-white mt-1">
                  {sellerRecord.whatsappNumber}
                </p>
              </div>
            )}
            {sellerRecord.phoneNumber && (
              <div className="black-subbox p-4 rounded-md">
                <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                  Phone
                </span>
                <p className="text-xs font-medium text-white mt-1">
                  {sellerRecord.phoneNumber}
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/seller"
              className="btn-navy inline-flex items-center gap-2 px-6 py-3 rounded-md text-white font-medium text-sm shadow-md transition-all"
            >
              <Store className="w-4 h-4" />
              <span>Open Selling Studio</span>
            </Link>
            <Link
              to="/wallet"
              className="btn-navy-outline inline-flex items-center gap-2 px-6 py-3 rounded-md font-medium text-sm transition-all"
            >
              <WalletIcon className="w-4 h-4" />
              <span>Wallet &amp; Withdraw</span>
            </Link>
            <Link
              to="/chat"
              className="btn-pink inline-flex items-center gap-2 px-5 py-3 rounded-md font-medium text-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Buyer Chat</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 2: Under Review Phase
  if (sellerApplication && sellerApplication.status === 'Pending') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="black-box-strong rounded-md p-6 sm:p-10 text-center text-white">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-amber-950/85 text-amber-300 text-xs font-medium uppercase tracking-wider mb-2 border border-amber-500/45">
            Review Phase
          </span>
          <h1 className="font-display font-semibold text-2xl sm:text-3xl text-white">
            Application Under Review
          </h1>
          <p className="mt-2 text-sm sm:text-base text-neutral-300 font-normal max-w-lg mx-auto">
            Your verification request has been forwarded to the Beatrix.gl administration team. Our team verifies your government-approved national ID and details before unlocking seller privileges.
          </p>

          <div className="mt-8 p-6 black-subbox rounded-md max-w-lg mx-auto text-left space-y-3">
            <h3 className="font-display font-semibold text-sm text-white border-b border-red-950/70 pb-2">
              Submitted Details
            </h3>
            <div className="text-xs space-y-2 text-neutral-300 font-normal">
              <div>
                <span className="text-neutral-400 font-medium">Full Legal Name:</span>{' '}
                <span className="font-medium text-white">{sellerApplication.fullName}</span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">Google Account:</span>{' '}
                <span className="font-medium text-white">{sellerApplication.userEmail}</span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">WhatsApp:</span>{' '}
                <span className="font-medium text-white">{sellerApplication.whatsappNumber}</span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">Phone:</span>{' '}
                <span className="font-medium text-white">{sellerApplication.phoneNumber}</span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">Address:</span>{' '}
                <span className="font-medium text-white">{sellerApplication.address}</span>
              </div>
              <div className="pt-2">
                <span className="text-neutral-400 font-medium block mb-1">Uploaded National ID:</span>
                <img
                  src={sellerApplication.nationalIdUrl}
                  alt="National ID Preview"
                  className="w-36 h-24 object-cover rounded-md border border-red-500/45 shadow-xs"
                />
              </div>
            </div>
          </div>

          <div className="mt-8">
            <Link
              to="/"
              className="btn-navy inline-flex items-center gap-2 px-6 py-2.5 rounded-md text-white font-medium text-xs sm:text-sm shadow-md"
            >
              <span>Back to Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 3: Banned
  if (sellerRecord?.status === 'Banned' || sellerApplication?.status === 'Banned') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="black-box-strong rounded-md p-8 border border-rose-500/70 shadow-md text-center text-white">
          <h1 className="font-display font-semibold text-2xl text-white">
            Seller Account Suspended
          </h1>
          <p className="mt-2 text-sm text-neutral-300 font-normal">
            Your seller permissions on Beatrix.gl have been suspended by the platform administrator. For inquiries or appeal, please contact support.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 sm:py-12 min-w-0">
      {/* Header Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md black-subbox text-white text-xs font-medium uppercase tracking-wider mb-3 max-w-full">
          <Sparkles className="w-3.5 h-3.5 text-red-400 shrink-0" />
          <span className="truncate">Beatrix.gl Partner Program</span>
        </div>
        <h1 className="font-vintage font-semibold text-3xl sm:text-4xl text-on-silk-white text-white tracking-tight">
          Become a Verified Seller
        </h1>
        <p className="mt-2 text-sm sm:text-base text-white/95 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-normal max-w-lg mx-auto">
          Start offering gaming currencies, accounts, items, and services. Complete your KYC verification with Google, contact numbers, and national ID.
        </p>
      </div>

      {/* Main Registration Card */}
      <div className="black-box-strong rounded-md p-5 sm:p-10 min-w-0 overflow-hidden text-white">
        {/* Google Sign-In Check */}
        {!user ? (
          <div className="black-subbox p-6 rounded-md text-center space-y-4">
            <div>
              <h3 className="font-display font-semibold text-base text-white">
                Step 1: Sign In with Google
              </h3>
              <p className="text-xs text-neutral-300 font-normal mt-1 max-w-sm mx-auto">
                Your seller privileges will be permanently linked to your authenticated Google account.
              </p>
            </div>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-navy inline-flex items-center gap-2 px-6 py-3 rounded-md text-white font-medium text-sm shadow-md"
            >
              <UserIcon className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 min-w-0">
            <div className="black-subbox p-3.5 sm:p-4 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0 overflow-hidden">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-md btn-navy flex items-center justify-center text-white font-semibold shrink-0">
                  {user.displayName ? user.displayName.charAt(0) : 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-white truncate">
                    {user.displayName || 'Google User'}
                  </div>
                  <div className="text-[11px] font-mono font-normal text-neutral-400 truncate">
                    {user.email}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 max-w-full text-[11px] font-medium text-emerald-300 bg-emerald-950/80 px-2.5 py-1 rounded-md border border-emerald-500/45">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Google Authenticated</span>
              </span>
            </div>

            {!user.emailVerified && (
              <div className="p-4 rounded-md bg-rose-950/85 border border-rose-500/60 text-rose-200 text-xs font-medium flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <div className="font-semibold text-rose-100">Verified Email Required</div>
                  <p className="mt-0.5 text-rose-200/90 font-normal">
                    Please sign in with a verified Google account before submitting seller KYC verification.
                  </p>
                </div>
              </div>
            )}

            {sellerApplication?.status === 'Rejected' && (
              <div className="p-4 rounded-md bg-amber-950/80 border border-amber-500/50 text-amber-200 text-xs font-medium flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <div>
                  <div className="font-semibold text-amber-100">Previous Application Rejected</div>
                  <p className="mt-0.5 text-amber-200/90 font-normal">
                    Your previous verification request was not approved. Update your details or upload a clearer government ID image below and resubmit for review.
                  </p>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="p-3.5 rounded-md bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span className="break-words">{uploadError}</span>
              </div>
            )}

            {/* Field: Full Legal Name */}
            <div className="min-w-0">
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1.5 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Full Legal Name (as on National ID) *</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Johnathan Alexander Doe"
                maxLength={120}
                className="w-full min-w-0 black-input rounded-md px-4 py-2.5 text-sm text-white font-normal placeholder:text-neutral-400 focus:outline-none"
              />
            </div>

            {/* Field: Phone Number & WhatsApp Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
              <div className="min-w-0">
                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>Phone Number *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  maxLength={30}
                  className="w-full min-w-0 black-input rounded-md px-4 py-2.5 text-sm text-white font-normal placeholder:text-neutral-400 focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>WhatsApp Number *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="e.g. +91 98765 43210 (with country code)"
                  maxLength={30}
                  className="w-full min-w-0 black-input rounded-md px-4 py-2.5 text-sm text-white font-normal placeholder:text-neutral-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Field: Full Physical Address */}
            <div className="min-w-0">
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Full Physical Address *</span>
              </label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Apartment #, Street, City, State, Postal Code, Country"
                maxLength={400}
                className="w-full min-w-0 black-input rounded-md px-4 py-2.5 text-sm text-white font-normal placeholder:text-neutral-400 focus:outline-none resize-none"
              />
            </div>

            {/* Field: National ID Document Upload */}
            <div className="min-w-0">
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Government Approved National ID *</span>
              </label>
              <p className="text-[11px] text-neutral-300 font-normal mb-2">
                Upload your Passport, Aadhaar, Driver&apos;s License, or National ID Card. Must clearly show full name and photo.
              </p>

              {nationalIdUrl ? (
                <div className="relative black-subbox p-3 rounded-md block sm:inline-block max-w-full">
                  <img
                    src={nationalIdUrl}
                    alt="National ID Preview"
                    className="w-full max-w-sm max-h-48 rounded-md object-contain border border-red-500/45"
                  />
                  <button
                    type="button"
                    onClick={() => setNationalIdUrl('')}
                    className="absolute top-1 right-1 p-1.5 bg-rose-600 text-white rounded-md shadow-md hover:bg-rose-700 transition-colors"
                    title="Remove ID"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="mt-1 text-center text-[10px] font-medium text-emerald-400">
                    ✓ Document ready for review
                  </div>
                </div>
              ) : (
                <label className="black-subbox rounded-md p-6 border-2 border-dashed border-red-500/45 hover:border-red-500 flex flex-col items-center justify-center cursor-pointer transition-colors group">
                  <span className="text-xs font-medium text-white">
                    Click to select National ID file
                  </span>
                  <span className="text-[10px] text-neutral-400 font-normal mt-0.5">
                    Supports JPG, PNG, WEBP (automatically optimized)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleIdFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Checkbox Terms */}
            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded-sm accent-red-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-xs text-neutral-300 font-normal leading-relaxed">
                  I confirm that all information provided is accurate and represents my legal identity. I agree to fulfill orders honestly and abide by Beatrix.gl buyer protection policies.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-navy w-full py-3.5 px-6 rounded-md text-white font-medium text-sm shadow-md transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Submitting KYC Application...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit Seller Verification Application</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

