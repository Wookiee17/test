// Shared read-only From/To display used in all activity log tab forms.
// From = current logged-in user (from localStorage + profile API), To = contact.

import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/utils';

interface ActivityFromToProps {
  contactName?: string;
  contactEmail?: string;
  contactAvatarUrl?: string;
  showTo?: boolean;
  direction?: string;
}

function getInitials(str: string): string {
  return str.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || '?';
}

// Module-level cache so we only fetch once per session.
// Pre-seed from sessionStorage so sibling components get it immediately.
let cachedUserAvatarUrl: string | null | undefined =
  typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem('sl_user_avatar') ?? undefined) : undefined;

function Avatar({ initials, color, avatarUrl }: { initials: string; color: string; avatarUrl?: string | null }) {
  const [imgError, setImgError] = useState(false);

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={initials}
        onError={() => setImgError(true)}
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
          border: `1px solid ${color}40`,
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        background: `${color}20`,
        border: `1px solid ${color}40`,
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 10,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

export function ActivityFromTo({ contactName, contactEmail, contactAvatarUrl, showTo, direction }: ActivityFromToProps) {
  const rawUserName = localStorage.getItem('userName') || localStorage.getItem('email') || 'Me';
  const userInitials = getInitials(rawUserName);
  const contactDisplay = contactName || contactEmail || 'Contact';
  const contactInitials = getInitials(contactDisplay);
  const isInbound = (direction || '').toUpperCase() === 'INBOUND';

  const [userAvatarUrl, setUserAvatarUrl] = useState<string | null>(
    cachedUserAvatarUrl === undefined ? null : cachedUserAvatarUrl
  );

  // Fetch current user profile picture once and cache it
  useEffect(() => {
    if (cachedUserAvatarUrl !== undefined) {
      setUserAvatarUrl(cachedUserAvatarUrl);
      return;
    }
    const authToken = localStorage.getItem('authToken');
    if (!authToken) { cachedUserAvatarUrl = null; return; }

    fetch(`${API_BASE_URL}/4113F7B2?x-client=saleslife`, {
      headers: { authtoken: authToken, accept: 'application/json' },
    })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        const url = data?.success && data?.data ? (data.data as string) : null;
        cachedUserAvatarUrl = url;
        if (url) sessionStorage.setItem('sl_user_avatar', url);
        setUserAvatarUrl(url);
      })
      .catch(() => { cachedUserAvatarUrl = null; });
  }, []);

  const fromInitials = isInbound ? contactInitials : userInitials;
  const fromName     = isInbound ? contactDisplay  : rawUserName;
  const fromAvatar   = isInbound ? contactAvatarUrl : userAvatarUrl;
  const fromColor    = isInbound ? '#a78bfa' : '#2cb6d0';

  const toInitials = isInbound ? userInitials : contactInitials;
  const toName     = isInbound ? rawUserName  : contactDisplay;
  const toAvatar   = isInbound ? userAvatarUrl : contactAvatarUrl;
  const toColor    = isInbound ? '#2cb6d0' : '#a78bfa';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5 p-3 rounded-lg border border-input bg-muted/30">
        <span className="text-xs text-muted-foreground w-8 flex-shrink-0">From</span>
        <Avatar initials={fromInitials} color={fromColor} avatarUrl={fromAvatar} />
        <span className="text-sm font-medium truncate">{fromName}</span>
      </div>
      {showTo && (
        <div className="flex items-center gap-2.5 p-3 rounded-lg border border-input bg-muted/30">
          <span className="text-xs text-muted-foreground w-8 flex-shrink-0">To</span>
          <Avatar initials={toInitials} color={toColor} avatarUrl={toAvatar} />
          <span className="text-sm font-medium truncate">{toName}</span>
        </div>
      )}
    </div>
  );
}
