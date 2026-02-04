import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, RefreshCw, CheckCircle } from 'lucide-react';
import { sendEmailVerification } from 'firebase/auth';

export default function EmailVerification() {
  const { currentUser, logout } = useAuth();
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (currentUser) {
        await currentUser.reload();
        if (currentUser.emailVerified) {
          window.location.reload();
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleResendEmail = async () => {
    if (!currentUser) return;

    try {
      setSending(true);
      setMessage('');
      await sendEmailVerification(currentUser);
      setMessage('Verification email sent! Please check your inbox.');
    } catch (error: any) {
      setMessage('Failed to send email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!currentUser) return;

    try {
      setChecking(true);
      await currentUser.reload();

      if (currentUser.emailVerified) {
        setMessage('Email verified successfully! Redirecting...');
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setMessage('Email not verified yet. Please check your inbox and click the verification link.');
      }
    } catch (error) {
      setMessage('Failed to check verification status. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-600 rounded-full p-4">
            <Mail className="w-12 h-12 text-white" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Verify Your Email</h2>
        <p className="text-center text-gray-600 mb-6">
          We've sent a verification link to
        </p>
        <p className="text-center text-blue-600 font-semibold mb-6">
          {currentUser?.email}
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <Mail className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-gray-700">
              <p className="mb-2">Please check your email and click the verification link to continue.</p>
              <p>The page will automatically refresh once your email is verified.</p>
            </div>
          </div>
        </div>

        {message && (
          <div className={`border rounded-lg px-4 py-3 mb-6 ${
            message.includes('successfully') || message.includes('sent')
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-yellow-50 border-yellow-200 text-yellow-700'
          }`}>
            <div className="flex items-center">
              {message.includes('successfully') && <CheckCircle className="w-5 h-5 mr-2" />}
              {message}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleCheckVerification}
            disabled={checking}
            className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-semibold py-3 rounded-lg transition duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-5 h-5 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Checking...' : 'I Have Verified'}
          </button>

          <button
            onClick={handleResendEmail}
            disabled={sending}
            className="w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg border-2 border-gray-300 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? 'Sending...' : 'Resend Verification Email'}
          </button>

          <button
            onClick={handleLogout}
            className="w-full text-gray-600 hover:text-gray-800 font-medium py-2 transition"
          >
            Use Different Email
          </button>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Didn't receive the email?</p>
          <p className="mt-1">Check your spam folder or click resend above.</p>
        </div>
      </div>
    </div>
  );
}
